import katex from 'katex';
import { normalizeStudyMath, splitLegacyStudyMath, studyMathLiteralSpans } from './study-math-normalize.mjs';

/** Only explicitly delimited TeX is interpreted. Legacy Unicode mathematics,
 * prices, ordinary prose and code retain their exact original representation. */
export function splitStudyMath(value) {
    const source = String(value ?? ''), segments = [];
    const token = /(?<!\\)(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([^\n]+?\\\)|\$(?!\$)[^\n$]+?\$)/g;
    let cursor = 0;
    for (const match of source.matchAll(token)) {
        const raw = match[0], display = raw.startsWith('$$') || raw.startsWith('\\['), width = raw.startsWith('$') && !display ? 1 : 2;
        const text = raw.slice(width, -width);
        // Do not turn a pair of currency amounts into a formula.
        if (raw.startsWith('$') && !/[\\^_={}<>+*/−∫∑√²³×÷±≤≥∞]/u.test(text) && !/^[\d\s.,-]+$|^[a-zA-Z]{1,3}$/.test(text)) continue;
        if (match.index > cursor) segments.push({ type: 'text', text: source.slice(cursor, match.index) });
        segments.push({ type: 'math', text, raw, display }); cursor = match.index + raw.length;
    }
    if (cursor < source.length) segments.push({ type: 'text', text: source.slice(cursor) });
    return segments;
}

export function renderStudyMath(text, display = false) {
    if (typeof text !== 'string' || !text.trim() || text.length > 4000) return null;
    try {
        return katex.renderToString(normalizeStudyMath(text), { displayMode: Boolean(display), output: 'htmlAndMathml', trust: false,
            strict: 'error', throwOnError: true, maxExpand: 1000, maxSize: 20, macros: {} });
    } catch { return null; }
}

export function splitStudyMathText(value, { legacy = true } = {}) {
    const source=String(value??''),segments=[];
    const append=rows=>{for(const row of rows){const previous=segments.at(-1);if(row.type==='text'&&previous?.type==='text')previous.text+=row.text;else segments.push(row);}};
    const parse=text=>append(splitStudyMath(text).flatMap(segment=>segment.type==='text'&&legacy?splitLegacyStudyMath(segment.text):[segment]));
    let cursor=0;
    for(const span of studyMathLiteralSpans(source)){
        if(span.start>cursor)parse(source.slice(cursor,span.start));
        append([{type:'text',text:span.text}]);cursor=span.end;
    }
    if(cursor<source.length)parse(source.slice(cursor));
    return segments;
}
