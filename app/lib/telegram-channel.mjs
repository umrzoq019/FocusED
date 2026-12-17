import { telegramRequest } from '../../scripts/lib/telegram-api.mjs';
import { courseSubjectHref } from './course-content-links.mjs';
import { FOCUSED_ORIGIN, FOCUSED_BOT_USERNAME } from './focused-study-bot.mjs';
import { channelChatId } from './telegram-daily.mjs';
import { isPseudocodeBlock } from './pseudocode-block.mjs';
import { escapeHtml, tashkentParts } from './telegram-text.mjs';

// The official bot's weekly question in the FocusED channel: one A Level or AP question a week, as plain
// text. It names the board, subject, topic and unit, asks the question, and hides the explanation of the
// idea behind it in a spoiler. No images, emojis or buttons: Telegram hides the comments button on a
// channel post that has an inline keyboard. Each question is posted once; new questions join automatically.

export const WEEKLY_QUESTION_SLOT = Object.freeze({ weekday: 0, hour: 16 }); // Sunday 16:00 Tashkent.
const SLOT_WINDOW_HOURS = 3;

export function dueQuestionSlot(now = Date.now(), slot = WEEKLY_QUESTION_SLOT) {
    const { date, hour } = tashkentParts(now);
    const weekday = new Date(date + 'T00:00:00Z').getUTCDay();
    if (weekday !== slot.weekday || hour < slot.hour || hour >= slot.hour + SLOT_WINDOW_HOURS) return null;
    return { date, hour: slot.hour, key: `api_telegram_question_${date}_${String(slot.hour).padStart(2, '0')}` };
}

const BOARDS = { 'A-level': 'Cambridge International AS & A Level', AP: 'College Board Advanced Placement (AP)' };

export function boardName(examType) {
    return BOARDS[examType] || examType;
}

/** "Physics (9702)" → "Physics 9702"; "Computer Science 9618 · Cambridge AS & A Level" → "Computer Science 9618"; AP names get "AP". */
export function subjectLabel(name, examType) {
    const label = String(name).split(' · ')[0].replace(/\s*\((\d{4})\)\s*$/, ' $1').trim();
    return examType === 'AP' && !/^AP\b/.test(label) ? 'AP ' + label : label;
}

/** "4. Processor fundamentals" → unit 4, topic "Processor fundamentals". */
export function unitParts(unitName, unitOrd) {
    const match = /^(\d+(?:\.\d+)*)\.?\s+(.+)$/.exec(String(unitName).trim());
    return match ? { unit: match[1], topic: match[2] } : { unit: unitOrd ? String(unitOrd) : '', topic: String(unitName).trim() };
}

const block = text => String(text).trim().split(/\n\s*\n/).map(part => isPseudocodeBlock(part) ? `<pre>${escapeHtml(part)}</pre>` : escapeHtml(part)).join('\n\n');

export function questionPostPayload(row) {
    const subject = { id: row.subject_id, exam_type: row.exam_type };
    const href = courseSubjectHref(subject, 'practice', row.unit_id);
    const { unit, topic } = unitParts(row.unit_name, row.unit_ord);
    const heading = [`Board: ${boardName(row.exam_type)}`, `Subject: ${subjectLabel(row.subject_name, row.exam_type)}`, `Topic: ${topic}`, ...(unit ? [`Unit: ${unit}`] : [])].map(escapeHtml).join('\n');
    const text = `${heading}\n\n${block(row.question)}\n\nThe idea, when you have thought about it:\n<tg-spoiler>${escapeHtml(row.answer.trim())}</tg-spoiler>\n\nPractise this unit: ${escapeHtml(FOCUSED_ORIGIN + (href || '/exam-prep'))}`;
    return { chat_id: channelChatId, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } };
}

/** Post the next unposted question when a slot is due. Idempotent per slot. */
export async function runQuestionRotation(admin, token, { now = Date.now(), request = telegramRequest, force = false } = {}) {
    const slot = force ? { key: 'api_telegram_question_manual_' + now } : dueQuestionSlot(now);
    if (!slot) return { state: 'no_slot' };
    if (!token) return { state: 'missing_token' };
    const { data: existing, error: readError } = await admin.from('system_settings').select('value').eq('key', slot.key).maybeSingle();
    if (readError) throw new Error('The question slot could not be read.');
    if (existing) return { state: 'done', slot: slot.key };
    const { error: claimError } = await admin.from('system_settings').insert({ key: slot.key, value: 'pending' });
    if (claimError?.code === '23505') return { state: 'done', slot: slot.key };
    if (claimError) throw new Error('The question slot could not be reserved.');

    const { data: rows, error: pickError } = await admin.rpc('next_channel_question');
    if (pickError) { await admin.from('system_settings').delete().eq('key', slot.key).eq('value', 'pending'); throw new Error('The next question could not be chosen.'); }
    const row = rows?.[0];
    if (!row) { await admin.from('system_settings').update({ value: 'exhausted' }).eq('key', slot.key); return { state: 'exhausted', slot: slot.key }; }
    const { error: reserveError } = await admin.from('telegram_question_posts').insert({ question_id: row.question_id });
    if (reserveError) { await admin.from('system_settings').delete().eq('key', slot.key).eq('value', 'pending'); return { state: 'retry' }; }

    let result;
    try { result = await request(token, 'sendMessage', questionPostPayload(row)); }
    catch (error) {
        if (error.telegramRejected) { // Definitive rejection: release both claims so the next tick can try another question.
            await admin.from('telegram_question_posts').delete().eq('question_id', row.question_id);
            await admin.from('system_settings').delete().eq('key', slot.key).eq('value', 'pending');
            return { state: 'rejected', question: row.question_id };
        }
        return { state: 'pending', question: row.question_id };
    }
    await admin.from('telegram_question_posts').update({ message_id: result.message_id }).eq('question_id', row.question_id);
    await admin.from('system_settings').update({ value: String(result.message_id) }).eq('key', slot.key);
    return { state: 'posted', slot: slot.key, question: row.question_id, messageId: result.message_id };
}
