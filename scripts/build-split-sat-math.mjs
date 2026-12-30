// Generates Split's SAT Math import SQL and the fed-* entries of Split's offline
// fallback bank from FocusED SAT Math modules 2-11, the source of truth.
//
// Usage (run from the FocusED repository root):
//   node scripts/build-split-sat-math.mjs                     preview summary
//   node scripts/build-split-sat-math.mjs --apply             write Split files (../split)
//   node scripts/build-split-sat-math.mjs --apply --split-dir ../split
//   node scripts/build-split-sat-math.mjs --check             fail if Split files are stale
//   node scripts/build-split-sat-math.mjs --live              compare live Split Supabase rows
//
// --live reads NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY (or
// SPLIT_SUPABASE_URL / SPLIT_SUPABASE_ANON_KEY). The key is the public browser key;
// no secret or service-role key is used.
//
// The FocusED modules do not carry Split's subtopic labels, so
// content/sat-math-split-skills.mjs is the explicit label map. New FocusED SAT Math
// questions need an entry there before this builder will run.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { satMathMock } from '../content/mock-exams.mjs';
import { satMathModules } from '../content/sat-math-modules.mjs';
import { SPLIT_SKILLS } from '../content/sat-math-split-skills.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const focusedRoot = path.resolve(here, '..');
const DEFAULT_SPLIT_DIR = path.resolve(focusedRoot, '..', 'split');
export const SPLIT_SQL_PATH = 'supabase/split_focused_sat_math_import.sql';
export const SPLIT_BANK_PATH = 'public/data/focused_sat_math_bank.json';
export const FED_PREFIX = 'fed-';
const ORIGINAL_SPLIT_ROWS = 1160;
const DIFFICULTY = 'Medium';

export const SPLIT_DOMAINS = Object.freeze({
    Algebra: 'Algebra',
    'Advanced math': 'Advanced Math',
    'Problem-solving and data analysis': 'Problem-Solving and Data Analysis',
    'Geometry and trigonometry': 'Geometry and Trigonometry',
});

// Exact duplicates that were active in Split's legacy bank when the FocusED bank
// was first imported (kept the lowest id in each group, hid the extra row). If a
// future FocusED question duplicates an active Split row, add that Split id here
// (or deactivate it separately) and re-apply; --live reports active duplicates.
export const DEACTIVATED_DUPLICATES = Object.freeze([
    'adv-0179', 'adv-0260', 'adv-0042', 'adv-0144', 'adv-0030', 'adv-0234', 'adv-0076',
    'adv-0167', 'adv-0272', 'adv-0064', 'adv-0151', 'adv-0268', 'adv-0191', 'adv-0120',
    'adv-0143', 'adv-0127', 'adv-0254', 'adv-0213', 'adv-0150', 'adv-0186', 'adv-0246',
    'adv-0203', 'adv-0267', 'adv-0250', 'alg-0232',
]);

const LETTERS = ['A', 'B', 'C', 'D'];

export function sqlLiteral(value) {
    if (value === null || value === undefined) throw new Error('SQL literal cannot be null or undefined');
    return "'" + String(value).replace(/'/g, "''") + "'";
}

export function sourceQuestions() {
    return [satMathMock, ...satMathModules].flatMap(module => module.questions);
}

/** Validate the FocusED source and return Split-shaped expected rows in module order. */
export function buildSplitSatMath() {
    const questions = sourceQuestions();
    const seen = new Set();
    const problems = [];
    const rows = questions.map(question => {
        const where = question?.id || '(missing id)';
        const known = ['Algebra', 'Advanced math', 'Problem-solving and data analysis', 'Geometry and trigonometry'];
        if (seen.has(question?.id)) problems.push(`${where}: duplicate question id`);
        seen.add(question?.id);
        if (!question?.id || typeof question.id !== 'string') problems.push(`${where}: missing id`);
        if (!known.includes(question?.domain)) problems.push(`${where}: unknown domain ${JSON.stringify(question?.domain)}`);
        if (!question?.prompt || typeof question.prompt !== 'string') problems.push(`${where}: missing prompt`);
        if (!question?.explanation || typeof question.explanation !== 'string') problems.push(`${where}: missing explanation`);
        if (!SPLIT_SKILLS[question?.id]) problems.push(`${where}: no Split skill label in content/sat-math-split-skills.mjs`);

        let choices = {};
        let answer;
        let questionType;
        if (question?.type === 'choice') {
            questionType = 'mcq';
            if (!Array.isArray(question.options) || question.options.length !== 4 || question.options.some(option => typeof option !== 'string' || option.length === 0)) {
                problems.push(`${where}: multiple-choice question needs four non-empty options`);
            } else if (new Set(question.options).size !== 4) {
                problems.push(`${where}: multiple-choice options must be distinct`);
            } else if (!Array.isArray(question.answers) || question.answers.length !== 1 || !question.options.includes(question.answers[0])) {
                problems.push(`${where}: correct answer must be one of the four options`);
            } else {
                choices = Object.fromEntries(question.options.map((option, index) => [LETTERS[index], option]));
                answer = LETTERS[question.options.indexOf(question.answers[0])];
            }
        } else if (question?.type === 'numeric') {
            questionType = 'spr';
            if (!Array.isArray(question.answers) || question.answers.length !== 1 || String(question.answers[0]).length === 0) {
                problems.push(`${where}: numeric question needs exactly one non-empty answer`);
            } else {
                answer = String(question.answers[0]);
            }
        } else {
            problems.push(`${where}: unsupported question type ${JSON.stringify(question?.type)}`);
        }

        return {
            id: FED_PREFIX + question?.id,
            domain: SPLIT_DOMAINS[question?.domain],
            skill: SPLIT_SKILLS[question?.id],
            difficulty: DIFFICULTY,
            question_type: questionType,
            stem: question?.prompt,
            choices,
            answer,
            explanation: question?.explanation,
            desmos_tip: '',
            watch_out: '',
            requires_figure: false,
            active: true,
        };
    });

    const staleSkills = Object.keys(SPLIT_SKILLS).filter(id => !seen.has(id));
    if (staleSkills.length) problems.push(`stale skill labels for missing FocusED questions: ${staleSkills.join(', ')}`);
    if (problems.length) throw new Error('FocusED SAT Math source is not ready for Split:\n  ' + problems.join('\n  '));

    return { questions, rows };
}

export function buildImportSql(rows) {
    const values = rows.map((row, index) => {
        const fields = [
            sqlLiteral(row.id), sqlLiteral(row.domain), sqlLiteral(row.skill), sqlLiteral(row.difficulty),
            sqlLiteral(row.question_type), sqlLiteral(row.stem), sqlLiteral(JSON.stringify(row.choices)),
            sqlLiteral(row.answer), sqlLiteral(row.explanation), sqlLiteral(row.desmos_tip),
            sqlLiteral(row.watch_out), String(Boolean(row.requires_figure)), String(Boolean(row.active)),
        ];
        return '  (' + fields.join(', ') + ')' + (index === rows.length - 1 ? '' : ',');
    }).join('\n');
    const deactivated = DEACTIVATED_DUPLICATES.map(id => `  ${sqlLiteral(id)}`).join(',\n');
    const activeResult = ORIGINAL_SPLIT_ROWS - DEACTIVATED_DUPLICATES.length + rows.length;
    return [
        '-- FocusED SAT Math question bank -> Split question bank.',
        `-- Upserts ${rows.length} original FocusED SAT Math questions (FocusED modules 2-11) as "fed-*" rows and`,
        `-- deactivates ${DEACTIVATED_DUPLICATES.length} exact-duplicate rows from Split's legacy bank (keeping the lowest id in each group).`,
        '-- Generated by scripts/build-split-sat-math.mjs from FocusED content (modules 2-11). Do not hand-edit.',
        `-- Idempotent: safe to run again. Expected active bank: ${ORIGINAL_SPLIT_ROWS} - ${DEACTIVATED_DUPLICATES.length} + ${rows.length} = ${activeResult}.`,
        '',
        'begin;',
        '',
        'insert into public.split_questions (id, domain, skill, difficulty, question_type, stem, choices, answer, explanation, desmos_tip, watch_out, requires_figure, active)',
        'values',
        values,
        'on conflict (id) do update set',
        '  domain = excluded.domain,',
        '  skill = excluded.skill,',
        '  difficulty = excluded.difficulty,',
        '  question_type = excluded.question_type,',
        '  stem = excluded.stem,',
        '  choices = excluded.choices,',
        '  answer = excluded.answer,',
        '  explanation = excluded.explanation,',
        '  desmos_tip = excluded.desmos_tip,',
        '  watch_out = excluded.watch_out,',
        '  requires_figure = excluded.requires_figure,',
        '  active = excluded.active,',
        '  updated_at = now();',
        '',
        `-- Hide ${DEACTIVATED_DUPLICATES.length} exact-duplicate legacy rows instead of deleting history.`,
        'update public.split_questions',
        'set active = false, updated_at = now()',
        'where id = any (array[',
        deactivated,
        ']) and active = true;',
        '',
        'commit;',
        '',
    ].join('\n');
}

function fallbackQuestion(row) {
    return {
        id: row.id,
        source: 'FocusED',
        is_official_college_board: false,
        domain: row.domain,
        skill: row.skill,
        difficulty: row.difficulty,
        question_type: row.question_type,
        stem: row.stem,
        choices: row.choices,
        answer: row.answer,
        explanation: row.explanation,
        desmos_tip: row.desmos_tip,
        watch_out: row.watch_out,
        requires_figure: row.requires_figure,
    };
}

function inlineChoices(choices) {
    const entries = Object.entries(choices || {});
    if (entries.length === 0) return '{}';
    return '{ ' + entries.map(([key, value]) => `${JSON.stringify(key)}: ${JSON.stringify(value)}`).join(', ') + ' }';
}

/** Format the bank the same way as the committed Split JSON (inline choices). */
export function formatFallbackBank(bank) {
    const blocks = bank.questions.map(question => {
        const entries = Object.entries(question);
        const lines = entries.map(([key, value], index) => {
            const comma = index === entries.length - 1 ? '' : ',';
            if (key === 'choices') return `      "choices": ${inlineChoices(value)}${comma}`;
            return `      ${JSON.stringify(key)}: ${JSON.stringify(value)}${comma}`;
        });
        return '    {\n' + lines.join('\n') + '\n    }';
    });
    return `{\n  "schema_version": ${JSON.stringify(bank.schema_version)},\n  "total_questions": ${bank.questions.length},\n  "questions": [\n${blocks.join(',\n')}\n  ]\n}\n`;
}

/** Merge generated fed-* rows into Split's existing fallback bank, preserving legacy rows. */
export function buildFallbackBank(existingBank, rows) {
    if (!existingBank || !Array.isArray(existingBank.questions)) throw new Error('Split fallback bank has an unexpected shape');
    const legacy = existingBank.questions.filter(question => !String(question.id).startsWith(FED_PREFIX));
    const fed = rows.map(fallbackQuestion).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const questions = [...legacy, ...fed];
    return { schema_version: existingBank.schema_version || '2.0-local', total_questions: questions.length, questions };
}

function readSplitFiles(splitDir) {
    const sqlFile = path.join(splitDir, SPLIT_SQL_PATH);
    const bankFile = path.join(splitDir, SPLIT_BANK_PATH);
    for (const file of [sqlFile, bankFile]) {
        if (!existsSync(file)) throw new Error(`Split file not found: ${file}. Pass --split-dir pointing at the Split-by-FocusED checkout.`);
    }
    return {
        sqlFile, bankFile,
        sql: readFileSync(sqlFile, 'utf8'),
        bankRaw: readFileSync(bankFile, 'utf8'),
        bank: JSON.parse(readFileSync(bankFile, 'utf8')),
    };
}

/** Raise an error listing where the committed Split artifacts differ from FocusED. */
export function checkArtifacts(splitDir) {
    const { rows } = buildSplitSatMath();
    const expectedSql = buildImportSql(rows);
    const files = readSplitFiles(splitDir);
    const expectedBank = formatFallbackBank(buildFallbackBank(files.bank, rows));
    const problems = [];
    // Git on Windows may check out CRLF while the committed files are LF; content is what matters.
    if (normalizeNewlines(files.sql) !== normalizeNewlines(expectedSql)) problems.push(`${SPLIT_SQL_PATH} is stale (run --apply)`);
    if (normalizeNewlines(files.bankRaw) !== normalizeNewlines(expectedBank)) problems.push(`${SPLIT_BANK_PATH} is stale (run --apply)`);
    return { problems, expectedSql, expectedBank, files };
}

export function applyArtifacts(splitDir) {
    const { rows } = buildSplitSatMath();
    const expectedSql = buildImportSql(rows);
    const files = readSplitFiles(splitDir);
    const expectedBank = formatFallbackBank(buildFallbackBank(files.bank, rows));
    mkdirSync(path.dirname(files.sqlFile), { recursive: true });
    mkdirSync(path.dirname(files.bankFile), { recursive: true });
    writeFileSync(files.sqlFile, expectedSql, 'utf8');
    writeFileSync(files.bankFile, expectedBank, 'utf8');
    return { sql: expectedSql, bank: expectedBank, rowCount: rows.length };
}

const LIVE_FIELDS = ['domain', 'skill', 'difficulty', 'question_type', 'stem', 'answer', 'explanation', 'desmos_tip', 'watch_out', 'requires_figure', 'active'];

// The original SQL was applied through the Supabase editor, which stored CRLF in
// multi-line stems. Content parity ignores that newline-only difference; anything
// else still counts as drift.
function normalizeNewlines(value) {
    return typeof value === 'string' ? value.replace(/\r\n/g, '\n') : value;
}

function sameValue(actual, expected) {
    return normalizeNewlines(actual) === normalizeNewlines(expected);
}

function sameChoices(actual, expected) {
    const a = Object.entries(actual || {}).sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0));
    const b = Object.entries(expected || {}).sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0));
    return JSON.stringify(a) === JSON.stringify(b) && a.every(([key, value], index) => key === b[index][0] && sameValue(value, b[index][1]));
}

function normalizeStem(stem) {
    return String(stem ?? '').replace(/\s+/g, ' ').trim();
}

/** Compare expected rows and duplicate rules against live Split rows fetched from Supabase. */
export function compareLiveRows(rows, liveRows) {
    const byId = new Map(liveRows.map(row => [row.id, row]));
    const expectedIds = new Set(rows.map(row => row.id));
    const problems = [];
    for (const expected of rows) {
        const actual = byId.get(expected.id);
        if (!actual) { problems.push(`${expected.id}: missing from live Split bank`); continue; }
        if (!sameChoices(actual.choices, expected.choices)) problems.push(`${expected.id}: choices differ`);
        for (const field of LIVE_FIELDS) {
            if (!sameValue(actual[field], expected[field])) problems.push(`${expected.id}: ${field} differs`);
        }
    }
    for (const id of expectedIds) if (!byId.has(id)) continue;
    for (const row of liveRows) {
        if (String(row.id).startsWith(FED_PREFIX) && !expectedIds.has(row.id)) problems.push(`${row.id}: unexpected fed-* row in live Split bank`);
    }
    for (const id of DEACTIVATED_DUPLICATES) {
        const row = byId.get(id);
        if (row && row.active !== false) problems.push(`${id}: exact-duplicate row should be inactive`);
    }
    const activeByStem = new Map();
    for (const row of liveRows) {
        if (row.active !== true) continue;
        const key = normalizeStem(row.stem);
        if (!activeByStem.has(key)) activeByStem.set(key, []);
        activeByStem.get(key).push(row.id);
    }
    for (const ids of activeByStem.values()) {
        if (ids.length > 1 && ids.some(id => expectedIds.has(id))) problems.push(`duplicate active stems in live Split bank: ${ids.join(', ')}`);
    }
    return problems;
}

async function fetchLiveRows(env = process.env) {
    const url = (env.SPLIT_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL || '').replace(/\/+$/, '');
    const key = env.SPLIT_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || '';
    if (!url || !key) throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (or SPLIT_SUPABASE_*) to use --live.');
    const fields = 'id,' + LIVE_FIELDS.join(',') + ',choices';
    const rows = [];
    for (let offset = 0; ; offset += 1000) {
        const endpoint = `${url}/rest/v1/split_questions?select=${fields}&order=id&limit=1000&offset=${offset}`;
        const response = await fetch(endpoint, { headers: { apikey: key, Authorization: 'Bearer ' + key } });
        if (!response.ok) throw new Error(`Live Split bank request failed: HTTP ${response.status} ${(await response.text()).slice(0, 300)}`);
        const page = await response.json();
        if (!Array.isArray(page)) throw new Error('Live Split bank returned an unexpected response');
        rows.push(...page);
        if (page.length < 1000) break;
    }
    return rows;
}

function parseArgs(argv) {
    const options = { apply: false, check: false, live: false, help: false, splitDir: DEFAULT_SPLIT_DIR };
    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index];
        if (arg === '--apply') options.apply = true;
        else if (arg === '--check') options.check = true;
        else if (arg === '--live') options.live = true;
        else if (arg === '--help' || arg === '-h') options.help = true;
        else if (arg === '--split-dir') {
            if (!argv[index + 1]) throw new Error('--split-dir needs a directory');
            options.splitDir = path.resolve(process.cwd(), argv[++index]);
        } else if (arg.startsWith('--split-dir=')) options.splitDir = path.resolve(process.cwd(), arg.slice('--split-dir='.length));
        else throw new Error(`Unknown option: ${arg}`);
    }
    return options;
}

function helpText() {
    return [
        'Generate Split SAT Math artifacts from FocusED modules 2-11.',
        '',
        '  node scripts/build-split-sat-math.mjs [--apply] [--check] [--live] [--split-dir <dir>]',
        '',
        '  --apply         write the import SQL and fallback bank in the Split checkout',
        '  --check         compare generated output with the committed Split files',
        '  --live          compare generated rows with the live Split Supabase table',
        '  --split-dir     Split checkout path (default: sibling ../split)',
        '',
        'Preview is the default; combine flags as needed. --check and --live exit non-zero on drift.',
    ].join('\n');
}

async function main() {
    const options = parseArgs(process.argv.slice(2));
    if (options.help) { console.log(helpText()); return; }
    const { questions, rows } = buildSplitSatMath();
    const failed = [];
    if (options.apply) {
        const result = applyArtifacts(options.splitDir);
        const mcq = rows.filter(row => row.question_type === 'mcq').length;
        console.log(`Wrote ${result.rowCount} fed-* rows (${mcq} multiple-choice, ${result.rowCount - mcq} numeric) to:`);
        console.log(`  ${path.join(options.splitDir, SPLIT_SQL_PATH)}`);
        console.log(`  ${path.join(options.splitDir, SPLIT_BANK_PATH)}`);
    }
    if (options.check) {
        const { problems } = checkArtifacts(options.splitDir);
        if (problems.length) {
            failed.push(...problems);
            console.error('Split SAT Math artifacts are out of sync:');
            for (const problem of problems) console.error(`  - ${problem}`);
        } else {
            console.log(`Split SAT Math artifacts match FocusED (${rows.length} fed-* rows, fallback bank includes all of them).`);
        }
    }
    if (options.live) {
        const liveRows = await fetchLiveRows();
        const problems = compareLiveRows(rows, liveRows);
        if (problems.length) {
            failed.push(...problems.map(problem => 'live: ' + problem));
            console.error('Live Split Supabase bank is out of sync:');
            for (const problem of problems) console.error(`  - ${problem}`);
        } else {
            console.log(`Live Split Supabase bank matches FocusED (${rows.length} active fed-* rows, ${DEACTIVATED_DUPLICATES.length} duplicate rows inactive, no active duplicate stems).`);
        }
    }
    if (!options.apply && !options.check && !options.live) {
        const mcq = rows.filter(row => row.question_type === 'mcq').length;
        const duplicateCounts = Object.entries(rows.reduce((counts, row) => {
            const key = `${row.domain} | ${row.skill}`;
            counts[key] = (counts[key] || 0) + 1;
            return counts;
        }, {})).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
        console.log(`FocusED SAT Math source: ${questions.length} questions (${mcq} multiple-choice, ${questions.length - mcq} numeric)`);
        console.log(`Skill map: ${Object.keys(SPLIT_SKILLS).length} entries; exact-duplicate legacy rows to hide: ${DEACTIVATED_DUPLICATES.length}`);
        console.log('Split skill mapping:');
        for (const [key, count] of duplicateCounts) console.log(`  ${count.toString().padStart(3)}  ${key}`);
        console.log('Preview only. Use --apply to write Split files, --check to compare committed files, or --live to compare Supabase.');
    }
    if (failed.length) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main().catch(error => {
        console.error(error.message || error);
        process.exitCode = 1;
    });
}
