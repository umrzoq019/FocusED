import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SPLIT_SKILLS } from '../content/sat-math-split-skills.mjs';
import {
    DEACTIVATED_DUPLICATES, FED_PREFIX, SPLIT_BANK_PATH, SPLIT_SQL_PATH,
    buildFallbackBank, buildImportSql, buildSplitSatMath, checkArtifacts, compareLiveRows,
    formatFallbackBank, sqlLiteral,
} from './build-split-sat-math.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

// Every FocusED SAT Math question (modules 2-11) maps to one Split row.
const { questions, rows } = buildSplitSatMath();
assert.equal(questions.length, 220);
assert.equal(rows.length, 220);
assert.equal(rows.filter(row => row.question_type === 'mcq').length, 122);
assert.equal(rows.filter(row => row.question_type === 'spr').length, 98);
assert.equal(new Set(rows.map(row => row.id)).size, rows.length, 'duplicate fed-* ids');
assert.deepEqual(Object.keys(SPLIT_SKILLS).sort(), questions.map(question => question.id).sort());
const knownSkills = new Set([
    'Linear equations in one variable', 'Linear functions', 'Systems of two linear equations', 'Linear inequalities',
    'Nonlinear functions', 'Equivalent expressions', 'Nonlinear equations & systems',
    'Probability', 'Ratios, rates & units', 'One-variable data', 'Percentages', 'Inference from sample statistics',
    'Area & volume', 'Circles', 'Right triangles & trigonometry', 'Lines, angles & triangles',
]);
assert.deepEqual(new Set(rows.map(row => row.skill)), knownSkills);
assert.deepEqual(new Set(rows.map(row => row.domain)), new Set([
    'Algebra', 'Advanced Math', 'Problem-Solving and Data Analysis', 'Geometry and Trigonometry',
]));
for (const row of rows) {
    assert.ok(row.id.startsWith(FED_PREFIX));
    assert.equal(row.difficulty, 'Medium', 'FocusED import keeps the existing Medium label');
    assert.equal(row.active, true);
    assert.equal(row.desmos_tip, '');
    assert.equal(row.watch_out, '');
    assert.equal(row.requires_figure, false);
    assert.ok(row.stem.length > 0 && row.explanation.length > 0);
    if (row.question_type === 'mcq') {
        assert.deepEqual(Object.keys(row.choices), ['A', 'B', 'C', 'D']);
        assert.ok(['A', 'B', 'C', 'D'].includes(row.answer));
        assert.ok(row.choices[row.answer].length > 0);
    } else {
        assert.deepEqual(row.choices, {});
        assert.ok(row.answer.length > 0);
    }
}
assert.equal(new Set(DEACTIVATED_DUPLICATES).size, 25);
assert.equal(DEACTIVATED_DUPLICATES.some(id => id.startsWith(FED_PREFIX)), false);

// SQL generation: idempotent upsert, full row contents, escaped literals.
assert.equal(sqlLiteral("O'Brien"), "'O''Brien'");
const sql = buildImportSql(rows);
assert.ok(sql.startsWith('-- FocusED SAT Math question bank -> Split question bank.\n'));
assert.ok(sql.endsWith('commit;\n'));
assert.equal((sql.match(/\n  \('fed-/g) || []).length, 220);
assert.ok(sql.includes('on conflict (id) do update set'));
assert.ok(sql.includes('update public.split_questions'));
for (const row of rows) {
    assert.ok(sql.includes(`  (${sqlLiteral(row.id)}, ${sqlLiteral(row.domain)}, ${sqlLiteral(row.skill)}, 'Medium', '${row.question_type}', `),
        `missing SQL row for ${row.id}`);
    assert.ok(sql.includes(sqlLiteral(JSON.stringify(row.choices))), `missing choices for ${row.id}`);
    assert.ok(sql.includes(sqlLiteral(row.answer)), `missing answer for ${row.id}`);
    assert.ok(sql.includes(sqlLiteral(row.stem)), `missing stem for ${row.id}`);
    assert.ok(sql.includes(sqlLiteral(row.explanation)), `missing explanation for ${row.id}`);
}
for (const id of DEACTIVATED_DUPLICATES) assert.ok(sql.includes(`  ${sqlLiteral(id)}`));
const multiline = rows.find(row => row.id === 'fed-sm6-04');
assert.ok(multiline.stem.includes('\n'), 'multi-line source stem stays multi-line');
assert.ok(sql.includes(sqlLiteral(multiline.stem)));

// Fallback bank: replace any old fed-* rows, keep legacy rows first, sort fed-* by id.
const legacy = {
    id: 'sat_legacy_001', source: 'FocusED Clean KaTeX', is_official_college_board: false,
    domain: 'Algebra', skill: 'Linear equations in one variable', difficulty: 'Easy', question_type: 'mcq',
    stem: 'If $x + 1 = 2$, what is $x$?', choices: { A: '$1$', B: '$2$', C: '$3$', D: '$4$' },
    answer: 'A', explanation: 'Subtract 1.', desmos_tip: '', watch_out: '', requires_figure: false,
};
const staleFed = {
    ...legacy, id: 'fed-old-01', source: 'FocusED', difficulty: 'Medium', stem: 'Old row', choices: {}, question_type: 'spr', answer: '7',
};
const merged = buildFallbackBank({ schema_version: '2.0-local', total_questions: 2, questions: [legacy, staleFed] }, rows);
assert.equal(merged.schema_version, '2.0-local');
assert.equal(merged.total_questions, 221);
assert.equal(merged.questions[0].id, legacy.id);
const fedIds = merged.questions.slice(1).map(question => question.id);
assert.equal(fedIds.length, 220);
assert.deepEqual(fedIds, [...fedIds].sort());
assert.equal(fedIds.includes('fed-old-01'), false);
assert.deepEqual(merged.questions[0], legacy, 'legacy fallback rows are preserved untouched');
const formatted = formatFallbackBank(merged);
assert.deepEqual(JSON.parse(formatted), merged);
assert.ok(formatted.includes('"choices": { "A": "'));
assert.ok(formatted.includes('\n      "choices": {},\n'));
assert.ok(formatted.endsWith('\n'));

// Live comparison: exact matches pass, including CRLF-only stem differences.
const live = rows.map(row => ({ ...row, choices: { ...row.choices } }));
assert.deepEqual(compareLiveRows(rows, live), []);
const crlfLive = live.map(row => ({ ...row, stem: row.stem.replace(/\n/g, '\r\n') }));
assert.deepEqual(compareLiveRows(rows, crlfLive), []);
assert.deepEqual(compareLiveRows(rows, live.map(row => row.id === 'fed-sm6-04' ? { ...row, stem: row.stem.replace('\n', ' ') } : row)),
    ['fed-sm6-04: stem differs']);
assert.deepEqual(compareLiveRows(rows, live.map(row => row.id === 'fed-sm2-01' ? { ...row, answer: 'D' } : row)),
    ['fed-sm2-01: answer differs']);
assert.deepEqual(compareLiveRows(rows, live.filter(row => row.id !== 'fed-sm2-01')),
    ['fed-sm2-01: missing from live Split bank']);
assert.deepEqual(compareLiveRows(rows, [...live, { ...live[0], id: 'fed-extra-01', stem: 'extra' }]),
    ['fed-extra-01: unexpected fed-* row in live Split bank']);
assert.deepEqual(compareLiveRows(rows, [...live, { id: 'adv-0179', active: true, stem: 'dupe' }]),
    ['adv-0179: exact-duplicate row should be inactive']);
assert.deepEqual(compareLiveRows(rows, [...live, { id: 'adv-0179', active: false, stem: 'dupe' }]), []);
assert.deepEqual(compareLiveRows(rows, [...live, { id: 'legacy-dup', active: true, stem: rows[0].stem }]),
    [`duplicate active stems in live Split bank: ${rows[0].id}, legacy-dup`]);

// When the sibling Split checkout exists (local development), its committed files
// must match the generator output byte for byte.
const siblingSplit = path.resolve(here, '..', '..', 'split');
if (existsSync(path.join(siblingSplit, SPLIT_SQL_PATH)) && existsSync(path.join(siblingSplit, SPLIT_BANK_PATH))) {
    assert.deepEqual(checkArtifacts(siblingSplit).problems, []);
}

console.log('Split SAT Math sync generator, fallback merge, artifact parity and live-drift checks passed.');
