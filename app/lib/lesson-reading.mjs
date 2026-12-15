import { parseLessonDiagram } from './lesson-diagrams.mjs';
import { parseLessonActivity } from './lesson-activity.mjs';
import { parseLessonVisual } from './lesson-visuals.mjs';
export { lessonVisualSuggestions } from './lesson-visuals.mjs';
// Deliberately small lesson parser. Every block retains its exact
// source slice; HTML, embedded scripts and arbitrary Markdown extensions are
// never interpreted. Existing teaching is presented, not rewritten.
const numberedLine = /^\s*(\d{1,3})[.)]\s+(.+)$/;
const listLine = /^(\s{0,8})(?:([-*+•])|(\d{1,3})[.)])\s+(.+)$/;
const fenceLine = /^\s*(`{3,}|~{3,})([\w+-]*)\s*$/;
const displayMathLine = /^\s*(\$\$|\\\[)\s*$/;
const markdownHeading = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/;
const bareHeading = /^(?:Learning outcomes|Self-check(?:s|s with answers)?|Common (?:errors|mistakes)(?: and .+)?|Checking (?:routine|diagrams).+|An elimination routine|Original (?:model|process model|map model|long-turn model).+|Coverage and study expectations|Study in this sequence|How to use this course|Official scope and format references)$/i;
const exampleHeading = /^Worked example(?:\s+\d+)?\s+[—–]\s+.{1,140}$/i;
const workshopHeading = /^(?:Study method|Method notes|Worked solution|Answers|Review your reasoning|Try independently: .{1,140})$/;
const calloutPrefix = /^(Worked example(?:\s+\d+)?|Self-check(?:s with answers)?|Common errors|Common mistakes|Answers?|Solution|Checkpoint|Check your understanding)\s*:\s*/i;
const proseWarning = /^(Common errors|Common mistakes)(?=\s+(?:include|are)\b)/i;

function kindOf(text) {
    if (/^Worked solution$/.test(text)) return 'answer';
    if (/^worked example/i.test(text)) return 'example';
    if (/self-check|checkpoint|check your understanding/i.test(text) || /^Independent practice with worked answers$/i.test(text)) return 'check';
    if (/common (?:errors|mistakes)/i.test(text)) return 'warning';
    if (/^(?:answers?|solution)/i.test(text)) return 'answer';
    if (/^learning outcomes/i.test(text)) return 'outcomes';
    if (/^original .*model/i.test(text)) return 'model';
    return null;
}

function isNumberedHeading(lines, index) {
    const match = lines[index].match(numberedLine);
    const next = lines[index + 1];
    return Boolean(match && match[2].length <= 110 && !/[.!?;]$/.test(match[2]) && next?.trim()
        && !listLine.test(next) && !/^\s*Answers?\s*:/i.test(next));
}

function cellsOf(line) {
    const cells = []; let cell = '';
    for (let index = 0; index < line.length; index += 1) {
        if (line[index] === '\\' && line[index + 1] === '|') { cell += '|'; index += 1; }
        else if (line[index] === '|') { cells.push(cell.trim()); cell = ''; }
        else cell += line[index];
    }
    cells.push(cell.trim());
    if (line.trim().startsWith('|')) cells.shift();
    if (line.trim().endsWith('|')) cells.pop();
    return cells;
}

function isTable(lines, index) {
    if (!lines[index].includes('|') || !lines[index + 1]?.includes('|')) return false;
    const header = cellsOf(lines[index]), separator = cellsOf(lines[index + 1]);
    return header.length > 1 && header.length === separator.length && separator.every(cell => /^:?-{3,}:?$/.test(cell));
}

function javaStart(line) {
    return /^\s*(?:(?:public|private|protected|final|abstract)\s+)*(?:class|interface|enum)\s+[A-Za-z_$][\w$]*(?:\s+[^{}]+)?\s*\{/.test(line);
}

function javaBraces(line, state) {
    let change = 0;
    for (let index = 0; index < line.length; index += 1) {
        const character = line[index], next = line[index + 1];
        if (state.comment) { if (character === '*' && next === '/') { state.comment = false; index += 1; } continue; }
        if (state.quote) {
            if (character === '\\') index += 1;
            else if (character === state.quote) state.quote = null;
            continue;
        }
        if (character === '/' && next === '/') break;
        if (character === '/' && next === '*') { state.comment = true; index += 1; }
        else if (character === '"' || character === "'") state.quote = character;
        else if (character === '{') change += 1;
        else if (character === '}') change -= 1;
    }
    return change;
}

function structuralStart(lines, index) {
    return fenceLine.test(lines[index]) || displayMathLine.test(lines[index]) || markdownHeading.test(lines[index]) || isTable(lines, index)
        || javaStart(lines[index]) || listLine.test(lines[index]) || bareHeading.test(lines[index].trim()) || exampleHeading.test(lines[index].trim()) || workshopHeading.test(lines[index].trim());
}

/** Returns an ordered document with inspectable source offsets and no HTML. */
export function parseLessonContent(content) {
    const source = typeof content === 'string' ? content.replace(/\r\n?/g, '\n') : '';
    const lines = source.split('\n'), offsets = []; let offset = 0;
    for (const line of lines) { offsets.push(offset); offset += line.length + 1; }
    const blocks = []; let index = 0;
    const push = (type, start, end, values = {}) => {
        const sourceStart = offsets[start], sourceEnd = offsets[end - 1] + lines[end - 1].length;
        blocks.push({ type, raw: source.slice(sourceStart, sourceEnd), sourceStart, sourceEnd, ...values });
    };
    while (index < lines.length) {
        if (!lines[index].trim()) { index += 1; continue; }
        const start = index, fenced = lines[index].match(fenceLine), heading = lines[index].match(markdownHeading);
        const displayMath = lines[index].match(displayMathLine);
        if (displayMath) {
            const endMarker = displayMath[1] === '$$' ? '$$' : '\\]';
            let end = index + 1;
            while (end < lines.length && lines[end].trim() !== endMarker) end += 1;
            if (end < lines.length) {
                index = end + 1; push('math', start, index, { text: lines.slice(start + 1, end).join('\n') }); continue;
            }
        }
        if (fenced) {
            index += 1; const first = index;
            const close = new RegExp('^\\s*' + fenced[1][0] + '{' + fenced[1].length + ',}\\s*$');
            while (index < lines.length && !close.test(lines[index])) index += 1;
            const text = lines.slice(first, index).join('\n');
            const closed = index < lines.length;
            if (closed) index += 1;
            const diagram = fenced[2] === 'diagram' ? parseLessonDiagram(text) : null;
            const activity = closed && fenced[2] === 'activity' ? parseLessonActivity(text) : null;
            const visual = closed && fenced[2] === 'visual' ? parseLessonVisual(text) : null;
            push(diagram ? 'diagram' : activity ? 'activity' : visual ? 'visual' : 'code', start, index, diagram ? { diagram } : activity ? { activity } : visual ? { visual } : { text, language: fenced[2] }); continue;
        }
        if (heading) {
            index += 1; push('heading', start, index, { text: heading[2], level: Math.min(4, Math.max(2, heading[1].length)), kind: kindOf(heading[2]) }); continue;
        }
        if (bareHeading.test(lines[index].trim()) || exampleHeading.test(lines[index].trim()) || workshopHeading.test(lines[index].trim()) || isNumberedHeading(lines, index)) {
            index += 1; const text = lines[start].trim();
            push('heading', start, index, { text, level: 2, kind: kindOf(text) }); continue;
        }
        if (isTable(lines, index)) {
            const headers = cellsOf(lines[index]); index += 2;
            const rows = [];
            while (index < lines.length && lines[index].trim() && lines[index].includes('|')) { rows.push(cellsOf(lines[index])); index += 1; }
            push('table', start, index, { headers, rows }); continue;
        }
        if (javaStart(lines[index])) {
            // Only unmistakable standalone declarations become code. Prose with
            // an inline equation, semicolon, or Java keyword remains prose.
            let depth = 0; const state = { quote: null, comment: false };
            do {
                depth += javaBraces(lines[index], state);
                index += 1;
            } while (index < lines.length && depth > 0);
            push('code', start, index, { text: lines.slice(start, index).join('\n'), language: 'java' }); continue;
        }
        const firstItem = lines[index].match(listLine);
        if (firstItem) {
            const ordered = Boolean(firstItem[3]), items = [];
            while (index < lines.length) {
                const match = lines[index].match(listLine);
                if (!match || Boolean(match[3]) !== ordered || isNumberedHeading(lines, index)) break;
                items.push({ text: match[4], marker: match[3] ? match[3] + '.' : match[2], indent: match[1].length }); index += 1;
            }
            push('list', start, index, { ordered, start: ordered ? Number(firstItem[3]) : undefined, items }); continue;
        }
        index += 1;
        while (index < lines.length && lines[index].trim() && !structuralStart(lines, index)) index += 1;
        const text = lines.slice(start, index).join('\n'), prefix = text.match(calloutPrefix) || text.match(proseWarning);
        const preface = start === 0 && (index - start === 4 && lines[index - 1] === 'Original FocusED teaching · English'
            || index - start === 5 && /^Board: /.test(lines[start + 1]) && /^Qualification\/syllabus: /.test(lines[start + 2])
            && /^Exam years\/format: /.test(lines[start + 3]) && lines[index - 1] === 'Teaching language: English');
        if (preface) push('metadata', start, index, { text });
        else if (prefix) push('callout', start, index, { label: prefix[1], text: text.slice(prefix[0].length).trimStart(), kind: kindOf(prefix[1]) });
        else push('paragraph', start, index, { text });
    }
    const outline = []; let checking = false;
    blocks.forEach((block, blockIndex) => {
        if (block.type === 'heading') checking = block.kind === 'check';
        const previous = blocks[blockIndex - 1];
        if (checking && block.type === 'callout' && block.kind === 'answer'
            && previous?.type === 'list' && previous.ordered && previous.items.length === 1) block.practiceAnswer = true;
        if (block.type === 'heading' || block.type === 'callout' && block.kind !== 'answer') {
            const label = block.type === 'heading' ? block.text : block.label;
            const anchor = 'section-' + (outline.length + 1);
            block.anchor = anchor; outline.push({ anchor, label, blockIndex, kind: block.kind });
        }
    });
    const wordCount = source.trim() ? source.trim().split(/\s+/u).length : 0;
    return { source, blocks, outline, wordCount, readingMinutes: Math.max(1, Math.ceil(wordCount / 220)) };
}

/** Formatting tokens only; React renders all values as escaped text. */
export function lessonInlineSegments(value) {
    const source = String(value ?? ''), segments = [];
    const token = /(`[^`\n]+`|\*\*[^*\n]+\*\*|__[^_\n]+__|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\))/g;
    let cursor = 0;
    for (const match of source.matchAll(token)) {
        if (match.index > cursor) segments.push({ type: 'text', text: source.slice(cursor, match.index) });
        const text = match[0];
        if (text.startsWith('`')) segments.push({ type: 'code', text: text.slice(1, -1) });
        else if (text.startsWith('**') || text.startsWith('__')) segments.push({ type: 'strong', text: text.slice(2, -2) });
        else {
            const link = text.match(/^\[([^\]]+)\]\((.+)\)$/); let safe = false;
            try { const url = new URL(link[2]); safe = ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password; } catch {}
            segments.push(safe ? { type: 'link', text: link[1], href: link[2] } : { type: 'text', text });
        }
        cursor = match.index + text.length;
    }
    if (cursor < source.length) segments.push({ type: 'text', text: source.slice(cursor) });
    return segments;
}

/** Group original blocks in order for progressive reading. A heading starts a
 * new step; long sections split only between blocks, never inside authored
 * text, tables, code, diagrams or activities. */
export function lessonGuidedSections(document) {
    const sections = []; let current = [], characters = 0;
    const flush = () => { if (current.length) sections.push(current); current = []; characters = 0; };
    for (const block of document?.blocks || []) {
        const length = block.raw?.length || 0;
        const headingOnly = current.length > 0 && current.every(item => item.type === 'heading');
        // A title followed immediately by a subheading is introductory context,
        // not a useful study step on its own. Keep that heading chain with its
        // first body block; all substantive sections retain the existing bounds.
        if (current.length && !headingOnly && (block.type === 'heading' || current.length >= 5 || characters + length > 2200)) flush();
        current.push(block); characters += length;
    }
    flush();
    return sections;
}

/** Split only an explicit, consecutive answered self-check sequence. */
export function lessonSelfChecks(value) {
    const source = String(value ?? ''), matches = [...source.matchAll(/\((\d{1,2})\)\s+/g)];
    if (matches.length < 2 || matches[0].index !== 0 || matches.some((match, index) => Number(match[1]) !== index + 1)) return null;
    const checks = matches.map((match, index) => {
        const text = source.slice(match.index + match[0].length, matches[index + 1]?.index ?? source.length).trim();
        const answer = text.match(/\bAnswer:\s*/);
        return answer ? { marker: '(' + match[1] + ')', question: text.slice(0, answer.index).trim(), answer: text.slice(answer.index + answer[0].length).trim() } : null;
    });
    return checks.every(check => check?.question && check.answer) ? checks : null;
}

/** Existing worked examples only. Heading examples include their following
 * teaching blocks; a self-contained callout never absorbs unrelated prose. */
export function lessonWorkedExamples(document) {
    const workshop = workshopMatch(document);
    if (workshop) {
        const start = workshop.index, end = start + workshop[0].indexOf('\n\nTry independently:');
        const blocks = document.blocks.filter(block=>block.sourceStart>=start&&block.sourceEnd<=end);
        return [{key:'example-'+start,label:blocks[0]?.label||'Worked example',blocks}];
    }
    const examples = [];
    for (let index = 0; index < document.blocks.length; index += 1) {
        const block = document.blocks[index];
        if (!['example', 'model'].includes(block.kind) || !['heading', 'callout'].includes(block.type)) continue;
        const blocks = [block];
        let next = index + 1;
        if (block.type === 'heading') {
            while (next < document.blocks.length && !['heading', 'callout'].includes(document.blocks[next].type)) blocks.push(document.blocks[next++]);
        }
        if (document.blocks[next]?.type === 'heading' && document.blocks[next].text === 'Worked solution') {
            blocks.push(document.blocks[next++]);
            while (next < document.blocks.length && !['heading','callout'].includes(document.blocks[next].type)) blocks.push(document.blocks[next++]);
        }
        examples.push({ key: 'example-' + block.sourceStart, label: block.label || block.text, blocks });
    }
    return examples;
}

function workshopMatch(document) {
    if (!document.source.includes('Original FocusED teaching and practice · English')) return null;
    return document.source.match(/^Worked example: [^\n]+\n([\s\S]+?)\n\nWorked solution\n([\s\S]+?)\n\nTry independently: [^\n]+\n([\s\S]+?)\n\nSelf-check: [^\n]+\n([\s\S]+?)\n\nAnswers\nIndependent task: ([\s\S]+?)\n\nSelf-check: ([\s\S]+?)\n\nReview your reasoning\n/m);
}

function letterChecks(text) {
    const parts = String(text).split(/\nAnswers:\s*/);
    if (parts.length !== 2) return null;
    const questions = [...parts[0].matchAll(/(?:^|\s)([A-Z])\.\s+/g)];
    const answers = [...parts[1].matchAll(/(?:^|\s)([A-Z]):\s+/g)];
    if (questions.length < 2 || questions.length !== answers.length) return null;
    if (questions.some((row, index) => row[1] !== String.fromCharCode(65 + index) || answers[index][1] !== row[1])) return null;
    return questions.map((row, index) => ({
        marker: row[1] + '.',
        question: parts[0].slice(row.index + row[0].length, questions[index + 1]?.index ?? parts[0].length).trim(),
        answer: parts[1].slice(answers[index].index + answers[index][0].length, answers[index + 1]?.index ?? parts[1].length).trim(),
    })).filter(row => row.question && row.answer);
}

/** Extracts answered checks without inventing prompts, answers or scores.
 * Supports the original AP inline, Cambridge ordered and IELTS letter formats. */
export function lessonRecallCards(document) {
    const cards = []; let checking = false;
    // The depth workshop uses an explicit, authored question/solution contract.
    // Match that full contract rather than guessing where an arbitrary answer ends.
    const workshop = workshopMatch(document);
    if (workshop) for (const [index,question,answer] of [[1,workshop[1],workshop[2]],[2,workshop[3],workshop[5]],[3,workshop[4],workshop[6]]]) cards.push({key:'workshop-'+index,marker:index+'.',question:question.trim(),answer:answer.trim()});
    document.blocks.forEach((block, index) => {
        if (block.type === 'heading') checking = block.kind === 'check';
        if (block.type === 'callout' && block.kind === 'check') {
            for (const check of lessonSelfChecks(block.text) || []) cards.push({ key: block.sourceStart + '-' + check.marker, ...check });
        }
        if (!checking) return;
        if (block.type === 'list' && block.ordered && block.items.length === 1) {
            const answer = document.blocks[index + 1];
            if (answer?.type === 'callout' && answer.kind === 'answer') cards.push({ key: String(block.sourceStart), marker: block.items[0].marker, question: block.items[0].text, answer: answer.text });
        }
        if (block.type === 'paragraph') for (const check of letterChecks(block.text) || []) cards.push({ key: block.sourceStart + '-' + check.marker, ...check });
    });
    return cards;
}

// Many lessons open with a heading that repeats the material title already shown above the
// reader ("Lesson: 2. Kinematics" over "# Kinematics"). Drop that one heading; keep everything else.
const titleKey = (value) => String(value || '').toLowerCase().replace(/^lesson\s*:\s*/u, '')
    .replace(/^\d+(?:\.\d+)*\.?\s+/u, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export function withoutRepeatedTitle(document, title) {
    const first = document?.blocks?.[0];
    const key = titleKey(title);
    if (!key || first?.type !== 'heading' || titleKey(first.text) !== key) return document;
    const blocks = document.blocks.slice(1);
    const outline = document.outline.filter((row) => row.blockIndex !== 0).map((row) => ({ ...row, blockIndex: row.blockIndex - 1 }));
    return { ...document, blocks, outline };
}
