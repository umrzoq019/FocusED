import { createHash } from 'node:crypto';
import { courseSubjectHref } from './course-content-links.mjs';
import { FOCUSED_ORIGIN, FOCUSED_BOT_USERNAME, dispatchStudyUpdate } from './focused-study-bot.mjs';
import { clip, markdownToPlain, paginate } from './telegram-text.mjs';
import { filterByPaper, paperFromText, paperLabel, subjectPapers, unitPapers } from './exam-papers.mjs';

// The in-chat study library of @focused_edu_bot: public FocusED preparation
// content (subjects, units, lessons and practice questions) browsed with
// buttons. Reads only content that the website already shows to visitors.

const EXAM_ORDER = ['SAT', 'IELTS', 'A-level', 'IGCSE', 'AP', 'IB', 'DTM', 'Presidential'];
const EXAM_LABEL = { 'A-level': 'AS & A Level', DTM: 'DTM / National certificate', Presidential: 'Presidential schools' };
const PAGE = 8;
const CACHE_MS = 10 * 60000;

export const handleOf = id => createHash('sha256').update(String(id)).digest('base64url').slice(0, 10);

/** Catalogue loader backed by the service client; cached per warm worker. */
export function createPrepLibrary(admin, { now = () => Date.now() } = {}) {
    let cache = null;
    async function catalog() {
        if (cache && cache.expires > now()) return cache.value;
        const [subjects, units, questions, lessons] = await Promise.all([
            admin.from('prep_subjects').select('id,name,exam_type'),
            admin.from('prep_units').select('id,subject_id,name,ord,created_at,papers'),
            admin.from('prep_questions').select('id,unit_id').order('id').limit(20000),
            admin.from('prep_materials').select('unit_id').eq('type', 'Text').limit(20000),
        ]);
        for (const result of [subjects, units, questions, lessons]) if (result.error) throw new Error('The study library could not be loaded.');
        const questionIds = new Map(), lessonUnits = new Set(lessons.data.map(row => row.unit_id));
        for (const row of questions.data) { if (!questionIds.has(row.unit_id)) questionIds.set(row.unit_id, []); questionIds.get(row.unit_id).push(row.id); }
        const unitRows = units.data.map(unit => ({ ...unit, papers: unitPapers(unit), handle: handleOf(unit.id), questionIds: questionIds.get(unit.id) || [], hasLesson: lessonUnits.has(unit.id) }))
            .filter(unit => unit.questionIds.length || unit.hasLesson)
            .sort((a, b) => (a.ord ?? 1e9) - (b.ord ?? 1e9) || String(a.created_at).localeCompare(String(b.created_at)) || a.id.localeCompare(b.id));
        const subjectRows = subjects.data.map(subject => ({ ...subject, handle: handleOf(subject.id), units: unitRows.filter(unit => unit.subject_id === subject.id) }))
            .filter(subject => subject.units.length).map(subject => ({ ...subject, papers: subjectPapers(subject.units) })).sort((a, b) => a.name.localeCompare(b.name));
        const value = { subjects: subjectRows, units: unitRows, bySubject: new Map(subjectRows.map(s => [s.handle, s])), byUnit: new Map(unitRows.map(u => [u.handle, u])), subjectById: new Map(subjectRows.map(s => [s.id, s])) };
        cache = { value, expires: now() + CACHE_MS };
        return value;
    }
    return {
        catalog,
        async lesson(unitId) {
            const { data, error } = await admin.from('prep_materials').select('title,url,sort_order').eq('unit_id', unitId).eq('type', 'Text').order('sort_order', { ascending: true }).limit(10);
            if (error) throw new Error('The lesson could not be loaded.');
            return (data || []).map(row => markdownToPlain(row.url)).filter(Boolean).join('\n\n');
        },
        async question(questionId) {
            const { data, error } = await admin.from('prep_questions').select('id,question,answer').eq('id', questionId).maybeSingle();
            if (error) throw new Error('The question could not be loaded.');
            return data;
        },
    };
}

function webLink(subject, unit, view) {
    const href = courseSubjectHref(subject, view, unit?.id);
    return href ? FOCUSED_ORIGIN + href : FOCUSED_ORIGIN + '/exam-prep';
}
const cb = (text, data) => ({ text, callback_data: data });
const examLabel = type => EXAM_LABEL[type] || type;

function homeView(cat) {
    const types = EXAM_ORDER.filter(type => cat.subjects.some(subject => subject.exam_type === type));
    const extra = [...new Set(cat.subjects.map(subject => subject.exam_type))].filter(type => !types.includes(type));
    const rows = [];
    const all = [...types, ...extra];
    for (let i = 0; i < all.length; i += 2) rows.push(all.slice(i, i + 2).map(type => cb(examLabel(type), 'L:x:' + type.slice(0, 40))));
    rows.push([cb('Random question', 'L:rand')]);
    const lessons = cat.units.filter(unit => unit.hasLesson).length, questions = cat.units.reduce((sum, unit) => sum + unit.questionIds.length, 0);
    return { text: `FocusED study library\n\n${cat.subjects.length} subjects, ${lessons} lessons and ${questions} practice questions. Pick an exam, or type a topic to search.`, keyboard: rows };
}
function examView(cat, type) {
    const subjects = cat.subjects.filter(subject => subject.exam_type === type);
    if (!subjects.length) return null;
    return { text: `${examLabel(type)}\n\nChoose a subject.`, keyboard: [...subjects.map(subject => [cb(clip(subject.name, 60), 'L:s:' + subject.handle + ':0')]), [cb('All exams', 'L:home')]] };
}
function subjectView(subject, page) {
    const pages = Math.max(1, Math.ceil(subject.units.length / PAGE));
    const p = Math.min(Math.max(0, page), pages - 1);
    const slice = subject.units.slice(p * PAGE, p * PAGE + PAGE);
    const rows = slice.map(unit => [cb(clip(unit.name, 60), 'L:u:' + unit.handle)]);
    const nav = [];
    if (p > 0) nav.push(cb('Previous', 'L:s:' + subject.handle + ':' + (p - 1)));
    if (p < pages - 1) nav.push(cb('More units', 'L:s:' + subject.handle + ':' + (p + 1)));
    if (nav.length) rows.push(nav);
    if (subject.papers.length) rows.push([cb('Topical questions by paper', 'L:t:' + subject.handle)]);
    rows.push([cb(examLabel(subject.exam_type), 'L:x:' + subject.exam_type.slice(0, 40))]);
    return { text: `${subject.name}\n\n${subject.units.length} units${pages > 1 ? ` · page ${p + 1} of ${pages}` : ''}. Choose a unit to read its lesson or practice its questions.`, keyboard: rows };
}
function unitView(cat, unit) {
    const subject = cat.subjectById.get(unit.subject_id);
    const rows = [];
    const actions = [];
    if (unit.hasLesson) actions.push(cb('Read the lesson', 'L:r:' + unit.handle + ':0'));
    if (unit.questionIds.length) actions.push(cb(`Practice (${unit.questionIds.length})`, 'L:q:' + unit.handle + ':0'));
    if (actions.length) rows.push(actions);
    rows.push([{ text: 'Open on FocusED', web_app: { url: webLink(subject, unit, 'study') } }]);
    rows.push([cb('Back to ' + clip(subject.name, 40), 'L:s:' + subject.handle + ':' + Math.floor(subject.units.indexOf(unit) / PAGE))]);
    return { text: `${unit.name}\n${subject.name}\n\n${unit.hasLesson ? 'Read the short lesson first, then test yourself. ' : ''}${unit.questionIds.length ? `${unit.questionIds.length} practice question${unit.questionIds.length === 1 ? '' : 's'} with worked answers.` : ''}`.trim(), keyboard: rows };
}

// Topical practice: choose a paper, then a topic; questions open one at a time with worked answers.
function topicalHomeView(cat) {
    const subjects = cat.subjects.filter(subject => subject.papers.length);
    if (!subjects.length) return homeView(cat);
    return { text: 'Topical questions by paper\n\nChoose a subject, then the paper you are preparing for. You can also type, for example, /topical physics paper 4.', keyboard: [...subjects.map(subject => [cb(clip(subject.name, 60), 'L:t:' + subject.handle)]), [cb('Browse the library', 'L:home')]] };
}
function paperPickView(subject) {
    if (!subject.papers.length) return subjectView(subject, 0);
    const rows = subject.papers.map(paper => {
        const count = filterByPaper(subject.units, paper).reduce((sum, unit) => sum + unit.questionIds.length, 0);
        return [cb(clip(`${paperLabel(subject.id, paper)} (${count})`, 60), 'L:p:' + subject.handle + ':' + paper)];
    });
    rows.push([cb('All units', 'L:s:' + subject.handle + ':0'), cb('Other subjects', 'L:t')]);
    return { text: `${subject.name}\n\nWhich paper? Each topic is tagged with the papers it is examined in. The number is how many practice questions there are.`, keyboard: rows };
}
function paperView(subject, paper) {
    const units = filterByPaper(subject.units, paper).filter(unit => unit.questionIds.length);
    if (!units.length) return null;
    const rows = units.slice(0, 30).map(unit => [cb(clip(`${unit.name} (${unit.questionIds.length})`, 60), 'L:q:' + unit.handle + ':0')]);
    rows.push([cb('Random question from this paper', 'L:pr:' + subject.handle + ':' + paper)]);
    rows.push([cb('Other papers', 'L:t:' + subject.handle)]);
    const total = units.reduce((sum, unit) => sum + unit.questionIds.length, 0);
    return { text: `${subject.name}\n${paperLabel(subject.id, paper)}\n\n${units.length} topics, ${total} questions. Choose a topic to practise it question by question.`, keyboard: rows };
}
function topicalRequest(cat, text) {
    const paper = paperFromText(text);
    const words = String(text || '').replace(/\b(?:paper|p)\s*[1-9]\b/gi, ' ');
    const subject = searchCatalog(cat, words).find(hit => hit.kind === 's' && hit.item.papers.length)?.item
        || cat.subjects.filter(item => item.papers.length).find(item => words.toLowerCase().split(/\s+/).some(word => word.length > 2 && item.name.toLowerCase().includes(word)));
    if (!subject) return null;
    return paper && subject.papers.includes(paper) ? paperView(subject, paper) : paperPickView(subject);
}

export function searchCatalog(cat, term) {
    const words = String(term || '').toLowerCase().split(/\s+/).filter(word => word.length > 1).slice(0, 6);
    if (!words.length) return [];
    const score = name => words.reduce((sum, word) => sum + (name.toLowerCase().includes(word) ? 1 : 0), 0);
    const hits = [
        ...cat.subjects.map(subject => ({ kind: 's', item: subject, score: score(subject.name + ' ' + subject.exam_type) + 0.5 })),
        ...cat.units.map(unit => ({ kind: 'u', item: unit, score: score(unit.name + ' ' + (cat.subjectById.get(unit.subject_id)?.name || '')) })),
    ].filter(hit => hit.score >= Math.min(words.length, 2) || (words.length === 1 && hit.score >= 1));
    return hits.sort((a, b) => b.score - a.score).slice(0, PAGE);
}
function searchView(cat, term) {
    const hits = searchCatalog(cat, term);
    if (!hits.length) return { text: `Nothing matched “${clip(term, 60)}”. Try a shorter topic such as “enzymes”, “vectors” or “IELTS writing”.`, keyboard: [[cb('Browse the library', 'L:home')]] };
    return {
        text: `Results for “${clip(term, 60)}”`,
        keyboard: [...hits.map(hit => hit.kind === 's'
            ? [cb(clip(hit.item.name, 58), 'L:s:' + hit.item.handle + ':0')]
            : [cb(clip(hit.item.name + ' · ' + (cat.subjectById.get(hit.item.subject_id)?.name || ''), 60), 'L:u:' + hit.item.handle)]), [cb('Browse the library', 'L:home')]],
    };
}

async function questionView(library, cat, unit, index, reveal) {
    const total = unit.questionIds.length;
    if (!total) return null;
    const n = ((index % total) + total) % total;
    const row = await library.question(unit.questionIds[n]);
    if (!row) return null;
    const subject = cat.subjectById.get(unit.subject_id);
    const head = `${unit.name} · question ${n + 1} of ${total}\n\n${clip(row.question, 1800)}`;
    const text = reveal ? `${head}\n\nWorked answer\n${clip(row.answer, 2000)}` : `${head}\n\nTry it on paper first, then reveal the answer.`;
    const rows = [];
    if (!reveal) rows.push([cb('Show the answer', 'L:a:' + unit.handle + ':' + n)]);
    rows.push([cb('Next question', 'L:q:' + unit.handle + ':' + ((n + 1) % total)), cb('Unit', 'L:u:' + unit.handle)]);
    rows.push([{ text: 'Timed practice on FocusED', web_app: { url: webLink(subject, unit, 'practice') } }]);
    return { text, keyboard: rows };
}
async function lessonView(library, cat, unit, page) {
    const pages = paginate(await library.lesson(unit.id), 3300);
    if (!pages.length) return null;
    const p = Math.min(Math.max(0, page), pages.length - 1);
    const rows = [];
    const nav = [];
    if (p > 0) nav.push(cb('Previous page', 'L:r:' + unit.handle + ':' + (p - 1)));
    if (p < pages.length - 1) nav.push(cb('Next page', 'L:r:' + unit.handle + ':' + (p + 1)));
    if (nav.length) rows.push(nav);
    if (unit.questionIds.length) rows.push([cb('Practice this unit', 'L:q:' + unit.handle + ':0')]);
    rows.push([cb('Unit', 'L:u:' + unit.handle)]);
    return { text: `${pages[p]}${pages.length > 1 ? `\n\nPage ${p + 1} of ${pages.length}` : ''}`, keyboard: rows };
}
function randomUnit(cat, random = Math.random) {
    const pool = cat.units.filter(unit => unit.questionIds.length && !['DTM', 'Presidential'].includes(cat.subjectById.get(unit.subject_id)?.exam_type));
    return pool.length ? pool[Math.floor(random() * pool.length)] : null;
}

function message(chatId, view, extra = {}) {
    return { method: 'sendMessage', payload: { chat_id: chatId, text: view.text, link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: view.keyboard }, ...extra } };
}
function edit(chatId, messageId, view) {
    return { method: 'editMessageText', payload: { chat_id: chatId, message_id: messageId, text: view.text, link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: view.keyboard } } };
}

export const MAIN_KEYBOARD = Object.freeze({
    keyboard: [[{ text: 'Library' }, { text: 'Topical questions' }], [{ text: 'Random question' }, { text: 'Search' }], [{ text: 'Open FocusED', web_app: { url: FOCUSED_ORIGIN + '/telegram' } }]],
    resize_keyboard: true, is_persistent: true, input_field_placeholder: 'Type a topic to search',
});
const KEYBOARD_TEXT = { library: 'library', 'topical questions': 'topical', 'random question': 'rand', search: 'search' };

const isPrivate = (chat, from) => chat?.type === 'private' && Number.isSafeInteger(chat.id) && chat.id > 0 && from?.id === chat.id && from.is_bot !== true;

/**
 * Library layer in front of the stateless study dispatcher. Returns Telegram
 * actions for this private chat only.
 */
export async function dispatchOfficialUpdate(update, { library, botUsername = FOCUSED_BOT_USERNAME, random = Math.random } = {}) {
    const query = update?.callback_query;
    if (query && typeof query.data === 'string' && query.data.startsWith('L:')) {
        if (!isPrivate(query.message?.chat, query.from) || typeof query.id !== 'string' || !query.id || query.data.length > 64) return [];
        const chatId = query.message.chat.id, messageId = query.message.message_id;
        const ack = { method: 'answerCallbackQuery', payload: { callback_query_id: query.id } };
        const cat = await library.catalog();
        const stale = [{ method: 'answerCallbackQuery', payload: { callback_query_id: query.id, text: 'This list has changed. Open the library again.' } }, message(chatId, homeView(cat))];
        const [, kind, handle, num] = query.data.split(':');
        const n = Number(num || 0);
        if (num !== undefined && !/^\d{1,4}$/.test(num)) return stale;
        let view = null, fresh = false;
        if (kind === 'home') view = homeView(cat);
        else if (kind === 'x') view = examView(cat, query.data.slice(4));
        else if (kind === 's' && cat.bySubject.has(handle)) view = subjectView(cat.bySubject.get(handle), n);
        else if (kind === 'u' && cat.byUnit.has(handle)) view = unitView(cat, cat.byUnit.get(handle));
        else if (kind === 'r' && cat.byUnit.has(handle)) view = await lessonView(library, cat, cat.byUnit.get(handle), n);
        else if (kind === 'q' && cat.byUnit.has(handle)) view = await questionView(library, cat, cat.byUnit.get(handle), n, false);
        else if (kind === 'a' && cat.byUnit.has(handle)) view = await questionView(library, cat, cat.byUnit.get(handle), n, true);
        else if (kind === 't') view = handle && cat.bySubject.has(handle) ? paperPickView(cat.bySubject.get(handle)) : topicalHomeView(cat);
        else if (kind === 'p' && cat.bySubject.has(handle)) view = paperView(cat.bySubject.get(handle), num);
        else if (kind === 'pr' && cat.bySubject.has(handle)) {
            const pool = filterByPaper(cat.bySubject.get(handle).units, num).filter(unit => unit.questionIds.length);
            const unit = pool.length ? pool[Math.floor(random() * pool.length)] : null;
            if (unit) { view = await questionView(library, cat, unit, Math.floor(random() * unit.questionIds.length), false); fresh = true; }
        }
        else if (kind === 'rand') { const unit = randomUnit(cat, random); if (unit) { view = await questionView(library, cat, unit, Math.floor(random() * unit.questionIds.length), false); fresh = true; } }
        if (!view) return stale;
        // Questions open as new messages so earlier ones stay readable; navigation edits in place.
        if (fresh || kind === 'q' && n === 0 || !Number.isSafeInteger(messageId)) return [ack, message(chatId, view)];
        return [ack, edit(chatId, messageId, view)];
    }
    const msg = update?.message;
    if (!query && isPrivate(msg?.chat, msg?.from) && typeof msg.text === 'string' && msg.text.length <= 512) {
        const chatId = msg.chat.id, text = msg.text.trim();
        const command = /^\/([a-z][a-z0-9_]*)(?:@([a-z0-9_]+))?(?:\s+([\s\S]*))?$/i.exec(text);
        if (command && command[2] && command[2].toLowerCase() !== botUsername.toLowerCase()) return [];
        const name = command?.[1].toLowerCase(), args = (command?.[3] || '').trim();
        const keyboardChoice = !command ? KEYBOARD_TEXT[text.toLowerCase()] : null;
        if (name === 'start' && args !== 'quiz') return [...dispatchStudyUpdate(update, { botUsername }), { method: 'sendMessage', payload: { chat_id: chatId, text: 'The study library works right here in the chat: lessons, practice questions with worked answers and search. Use the keyboard below, or just type a topic.', reply_markup: MAIN_KEYBOARD } }];
        if (name === 'topical' || keyboardChoice === 'topical') {
            const cat = await library.catalog();
            return [message(chatId, (args && topicalRequest(cat, args)) || topicalHomeView(cat))];
        }
        if (name === 'library' || keyboardChoice === 'library') return [message(chatId, homeView(await library.catalog()), {})];
        if (name === 'quiz' || name === 'start' || keyboardChoice === 'rand') {
            const cat = await library.catalog(), unit = randomUnit(cat, random);
            const view = unit && await questionView(library, cat, unit, Math.floor(random() * unit.questionIds.length), false);
            return [view ? message(chatId, view) : message(chatId, homeView(cat))];
        }
        if ((name === 'search' && !args) || keyboardChoice === 'search') return [{ method: 'sendMessage', payload: { chat_id: chatId, text: 'Type a topic, for example “photosynthesis”, “integration by parts” or “IELTS task 1”.', reply_markup: { force_reply: true, input_field_placeholder: 'Topic to search' } } }];
        if (name === 'search') return [message(chatId, searchView(await library.catalog(), args))];
        if (!command && !text.startsWith('/') && text.length >= 2 && text.length <= 80) return [message(chatId, searchView(await library.catalog(), text))];
    }
    return dispatchStudyUpdate(update, { botUsername });
}
