// Original, uncalibrated module practice. Published records remain authoritative.
import { SAT_MODULE_MANIFEST, SAT_MODULE_VERSION } from '../../content/sat-module-manifest.mjs';

export const SAT_SECTIONS = Object.freeze({
    'reading-writing': { label: 'Reading and Writing', minutes: 32, count: 27 },
    math: { label: 'Math', minutes: 35, count: 22 },
});
export const SAT_CALCULATOR_URL = 'https://www.desmos.com/testing/collegeboard/graphing';
const sectionOf = value => Object.hasOwn(SAT_SECTIONS, value) ? value : null;
export const satManifest = section => sectionOf(section) ? SAT_MODULE_MANIFEST.filter(item => item.section === section) : [];

export function satNumericValue(raw) {
    if (typeof raw !== 'string' || raw.length > 20) return null;
    const value = raw.trim();
    if (!/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:\/-?(?:\d+(?:\.\d*)?|\.\d+))?$/.test(value)) return null;
    const [top, bottom = '1'] = value.split('/').map(Number);
    const result = top / Number(bottom);
    return Number.isFinite(result) && Number(bottom) !== 0 ? result : null;
}
export function satAnswerCorrect(question, answer) {
    if (question.format === 'choice') return /^[A-D]$/.test(answer || '') && answer === question.correct;
    const actual = satNumericValue(answer), expected = satNumericValue(question.correct);
    return actual !== null && expected !== null && Math.abs(actual - expected) <= 1e-9;
}
export function satPromptBlocks(text) {
    // A bounded Markdown table becomes semantic cells, never arbitrary HTML.
    const lines=String(text).split('\n'), blocks=[];let prose=[];
    const flush=()=>{if(prose.length){blocks.push({type:'text',text:prose.join('\n')});prose=[];}};
    const cells=line=>line.trim().slice(1,-1).split('|').map(cell=>cell.trim());
    for(let index=0;index<lines.length;index++) {
        if(/^\s*\|[^\n]+\|\s*$/.test(lines[index]) && /^\s*\|(?:\s*:?-{3,}:?\s*\|){2,8}\s*$/.test(lines[index+1] || '')) {
            const headers=cells(lines[index]),rows=[];let end=index+2;
            while(end<lines.length && /^\s*\|[^\n]+\|\s*$/.test(lines[end]) && rows.length<20){rows.push(cells(lines[end]));end++;}
            if(headers.length>=2 && headers.length<=8 && rows.length && rows.every(row=>row.length===headers.length) && [...headers,...rows.flat()].every(cell=>cell.length<=200)){flush();blocks.push({type:'table',headers,rows});index=end-1;continue;}
        }
        prose.push(lines[index]);
    }
    flush();return blocks;
}

// This format is deliberately readable and editable in the existing question CMS.
export function serializeSatQuestion(item) {
    return {
        id: item.id, unit_id: item.unitId,
        question: `Original FocusED SAT module practice | ${item.section} | ${item.format} | ${item.difficulty}\nSkill: ${item.skill}\n\n${item.prompt}${item.format === 'choice' ? '\n\n' + item.choices.map((choice,index) => `${String.fromCharCode(65+index)}. ${choice}`).join('\n') : ''}`,
        answer: `Answer: ${item.correct}\n\n${item.explanation}`,
    };
}
export function parseSatQuestion(row, manifest) {
    if (!row || row.id !== manifest?.id || row.unit_id !== manifest.unitId || typeof row.question !== 'string' || row.question.length > 16000 || typeof row.answer !== 'string' || row.answer.length > 16000) return null;
    const match = row.question.match(/^Original FocusED SAT module practice \| (math|reading-writing) \| (choice|numeric) \| (easy|medium|hard)\nSkill: ([^\n]{2,150})\n\n([\s\S]+)$/);
    const solution = row.answer.match(/^Answer: ([^\n]{1,20})\n\n([\s\S]+)$/);
    if (!match || !solution || match[1] !== manifest.section || solution[2].trim().length < 20) return null;
    let prompt = match[5].trim(), choices = [];
    if (match[2] === 'choice') {
        const parts = prompt.match(/^([\s\S]+)\n\nA\. ([^\n]+)\nB\. ([^\n]+)\nC\. ([^\n]+)\nD\. ([^\n]+)$/);
        if (!parts || !/^[A-D]$/.test(solution[1])) return null;
        prompt = parts[1]; choices = parts.slice(2);
        if (new Set(choices.map(choice => choice.trim())).size !== 4 || choices.some(choice => choice.length > 2000)) return null;
    } else if (satNumericValue(solution[1]) === null || manifest.section !== 'math') return null;
    if (prompt.length < 20 || prompt.length > 12000) return null;
    return { ...manifest, format: match[2], difficulty: match[3], skill: match[4], prompt, choices, correct: solution[1], explanation: solution[2] };
}
export async function loadSatModule(db, section, signal) {
    const manifest = satManifest(section);
    if (manifest.length !== SAT_SECTIONS[section]?.count) throw new Error('Choose a valid SAT module.');
    const result = await db.from('prep_questions').select('id,unit_id,question,answer').in('id', manifest.map(item => item.id)).abortSignal(signal);
    if (result.error || !Array.isArray(result.data) || result.data.length !== manifest.length) throw new Error('This module is not fully available. Retry, or use the topic practice.');
    const rows = new Map(result.data.map(row => [row.id,row]));
    const questions = manifest.map(item => parseSatQuestion(rows.get(item.id), item));
    if (questions.some(item => !item)) throw new Error('A module question needs an administrator review. Use topic practice while it is corrected.');
    return questions;
}
export function satContentSignature(questions) {
    const text = JSON.stringify(questions.map(({id,unitId,prompt,choices,correct,explanation,format}) => ({id,unitId,prompt,choices,correct,explanation,format})));
    let hash = 2166136261;
    for (let index=0;index<text.length;index++) hash = Math.imul(hash ^ text.charCodeAt(index),16777619);
    return SAT_MODULE_VERSION + ':' + (hash >>> 0).toString(16);
}
export function satAttemptKey(actor, section) {
    return typeof actor === 'string' && actor && actor !== 'guest' && actor.length <= 300 && sectionOf(section) ? `focused_sat_module_v1:${encodeURIComponent(actor)}:${section}` : null;
}
export function createSatAttempt(questions, mode, now=Date.now()) {
    const section = questions[0]?.section;
    if (!sectionOf(section) || questions.length !== SAT_SECTIONS[section].count || !['study','timed'].includes(mode) || !Number.isFinite(now)) throw new Error('Invalid module attempt.');
    return { version:1, signature:satContentSignature(questions), section, mode, startedAt:now, deadline:mode === 'timed' ? now + SAT_SECTIONS[section].minutes*60000 : null, index:0, answers:{}, flags:{}, highlights:{}, eliminated:{}, notes:{}, status:'active', endedAt:null };
}
export function satSecondsRemaining(attempt, now=Date.now()) {
    return attempt?.mode === 'timed' ? Math.max(0, Math.ceil((attempt.deadline-now)/1000)) : null;
}
export function closeSatAttempt(attempt, now=Date.now()) {
    return { ...attempt, status:'complete', endedAt:attempt.deadline ? Math.min(now,attempt.deadline) : now };
}
export function satAttemptExpired(attempt, now=Date.now()) {
    return attempt?.status === 'active' && attempt.mode === 'timed' && satSecondsRemaining(attempt,now) === 0;
}
export function restoreSatAttempt(raw, questions, now=Date.now()) {
    if (typeof raw !== 'string' || raw.length > 100000) return null;
    try {
        const value = JSON.parse(raw), section = questions[0]?.section;
        if (value?.version !== 1 || value.signature !== satContentSignature(questions) || value.section !== section || !['study','timed'].includes(value.mode) || !['active','complete'].includes(value.status) || !Number.isFinite(value.startedAt) || value.startedAt > now+60000 || !Number.isInteger(value.index) || value.index < 0 || value.index >= questions.length) return null;
        if (value.mode === 'timed' && value.deadline !== value.startedAt + SAT_SECTIONS[section].minutes*60000 || value.mode === 'study' && value.deadline !== null) return null;
        if (!value.answers || typeof value.answers !== 'object' || !value.flags || typeof value.flags !== 'object' || !value.highlights || typeof value.highlights !== 'object') return null;
        const answers={},flags={},highlights={},eliminated={},notes={};
        for (const item of questions) {
            const answer=value.answers[item.id];
            if (typeof answer === 'string' && (item.format === 'choice' ? /^[A-D]$/.test(answer) : answer.length <= 20)) answers[item.id]=answer;
            if (value.flags[item.id] === true) flags[item.id]=true;
            if (item.format === 'choice' && Array.isArray(value.eliminated?.[item.id])) eliminated[item.id]=[...new Set(value.eliminated[item.id].filter(letter=>/^[A-D]$/.test(letter)))].slice(0,4);
            if (eliminated[item.id]?.includes(answers[item.id])) delete answers[item.id];
            if (typeof value.notes?.[item.id] === 'string') notes[item.id]=value.notes[item.id].slice(0,10000);
            const highlight=value.highlights[item.id];
            if (typeof highlight === 'string' && highlight.length > 1 && highlight.length <= 500 && item.prompt.includes(highlight)) highlights[item.id]=highlight;
        }
        const attempt={...createSatAttempt(questions,value.mode,value.startedAt),index:value.index,answers,flags,highlights,eliminated,notes,status:value.status,endedAt:value.status === 'complete' && Number.isFinite(value.endedAt) ? value.endedAt : null};
        return satAttemptExpired(attempt,now) ? closeSatAttempt(attempt,now) : attempt;
    } catch { return null; }
}
export function satResult(questions, attempt) {
    const byDomain = {};
    let answered=0,correct=0;
    for (const item of questions) {
        const answer = attempt.answers[item.id] || '', right = satAnswerCorrect(item,answer);
        if (answer.trim()) answered++;
        if (right) correct++;
        const domain = byDomain[item.unitKey] || { total:0, correct:0 };
        domain.total++; if (right) domain.correct++;
        byDomain[item.unitKey] = domain;
    }
    return { total:questions.length,answered,correct,unanswered:questions.length-answered,byDomain };
}

// Eliminating a selected choice clears that answer, so a crossed-out option
// cannot silently remain submitted. Restoring it never guesses a new answer.
export function toggleSatElimination(attempt, question, letter) {
    if (!attempt || attempt.status !== 'active' || question?.format !== 'choice' || !/^[A-D]$/.test(letter)) return attempt;
    const previous=attempt.eliminated?.[question.id] || [], removing=previous.includes(letter);
    const answers={...attempt.answers};
    if (!removing && answers[question.id] === letter) delete answers[question.id];
    return {...attempt,answers,eliminated:{...attempt.eliminated,[question.id]:removing ? previous.filter(value=>value!==letter) : [...previous,letter]}};
}

export function satReadingParts(prompt) {
    const text=String(prompt), split=text.lastIndexOf('\n\n');
    if (split>=0) return {passage:text.slice(0,split),question:text.slice(split+2)};
    const query=text.lastIndexOf('Which ');
    if (query>0) return {passage:text.slice(0,query).trimEnd(),question:text.slice(query)};
    return {passage:'',question:text};
}
