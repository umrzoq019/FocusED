import { telegramRequest } from '../../scripts/lib/telegram-api.mjs';
import { courseSubjectHref } from './course-content-links.mjs';
import { FOCUSED_ORIGIN, FOCUSED_BOT_USERNAME } from './focused-study-bot.mjs';
import { channelChatId } from './telegram-daily.mjs';
import { escapeHtml, tashkentParts } from './telegram-text.mjs';

// The official bot's question rotation in the FocusED channel. Every eligible
// English practice question is posted once, in random subject order, until the
// bank runs out; new questions join the rotation automatically.

export const QUESTION_SLOTS = Object.freeze([10, 16, 21]); // Tashkent hours, beside the 13:00 and 18:00 SAT quizzes.
const SLOT_WINDOW_HOURS = 3;

export function dueQuestionSlot(now = Date.now(), slots = QUESTION_SLOTS) {
    const { date, hour } = tashkentParts(now);
    const slot = [...slots].reverse().find(h => hour >= h && hour < h + SLOT_WINDOW_HOURS);
    return slot === undefined ? null : { date, hour: slot, key: `api_telegram_question_${date}_${String(slot).padStart(2, '0')}` };
}

export function questionPostPayload(row) {
    const subject = { id: row.subject_id, exam_type: row.exam_type };
    const href = courseSubjectHref(subject, 'practice', row.unit_id);
    const text = `<b>${escapeHtml(row.subject_name)}</b>\n${escapeHtml(row.unit_name)}\n\n${escapeHtml(row.question.trim())}\n\n<b>Worked answer</b> (tap to reveal)\n<tg-spoiler>${escapeHtml(row.answer.trim())}</tg-spoiler>`;
    return {
        chat_id: channelChatId, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true },
        reply_markup: { inline_keyboard: [[{ text: 'Practise this topic', url: FOCUSED_ORIGIN + (href || '/exam-prep') }], [{ text: 'More questions in the bot', url: `https://t.me/${FOCUSED_BOT_USERNAME}?start=quiz` }]] },
    };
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
