import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { channelReadiness, dailyQuestionBanks, dailyQuizzes, dailyPollPayload, dueDailyCatchUp, pollOptionLabels, publishDailyQuiz, quizDelivery, quizImageContent, runDailyCatchUp } from '../app/lib/telegram-daily.mjs';
import { telegramRequest } from './lib/telegram-api.mjs';

const beforeMidnight = Date.parse('2026-12-10T18:59:59Z');
const [quiz, englishQuiz] = dailyQuizzes(beforeMidnight);
assert.equal(quiz.date, '2026-12-10');
assert.equal(englishQuiz.date, quiz.date);
assert.ok(dailyQuizzes(beforeMidnight + 1000).every(item => item.date === '2026-12-11'));
assert.equal(quiz.key, 'api_telegram_daily_2026-12-10');
assert.equal(englishQuiz.key, 'api_telegram_daily_2026-12-10_rw');
const { schedules } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
for (const [item, hour] of [[quiz, 13], [englishQuiz, 18]]) {
    assert.deepEqual(schedules[item.schedule], {
        schedule: '0 ' + hour + ' * * *', timezone: 'Asia/Tashkent', function: 'api/cron/telegram-daily',
    });
    assert.equal(item.slotHour, hour);
}
const trackDetails = [
    { track: 'math', title: 'SAT Math', anchor: 'math' },
    { track: 'english', title: 'SAT Reading and Writing', anchor: 'reading-writing' },
];
for (const { track } of trackDetails) {
    const bank = dailyQuestionBanks[track];
    assert.ok(track === 'math' ? bank.length >= 100 : bank.length >= 130, track + ' daily pool is too small');
    assert.equal(new Set(bank.map(question => question.id)).size, bank.length, track + ' pool has duplicate ids');
}

// Every question in both daily pools must produce a valid poll and image content.
for (const { track, title, anchor } of trackDetails) {
    for (const question of dailyQuestionBanks[track]) {
        const item = { ...quiz, track, title, question, imagePath: '/api/telegram/question-image/' + encodeURIComponent(question.id),
            practiceUrl: 'https://focused-edu.vercel.app/mock-exams/sat#' + anchor };
        const payload = dailyPollPayload(item);
        assert.equal(payload.question, question.prompt);
        assert.deepEqual(payload.correct_option_ids, [question.options.indexOf(question.answer)]);
        assert.equal(payload.chat_id, '@focused019');
        assert.equal(payload.media.type, 'photo');
        assert.equal(payload.media.media, 'https://focused-edu.vercel.app' + item.imagePath);
        assert.equal(payload.is_anonymous, true);
        assert.ok(payload.explanation.length <= 200);
        assert.equal(payload.reply_markup, undefined, 'no inline keyboard, so the post keeps its comments');
        assert.ok(payload.description.includes('https://focused-edu.vercel.app/mock-exams/sat#' + anchor));
        assert.equal(payload.options.length, question.options.length);
        assert.deepEqual(payload.options.map(option => option.text), pollOptionLabels(question.options));
        if (track === 'english') assert.ok(!payload.description.includes(question.text), 'the passage is in the image, not the poll');
        assert.deepEqual(quizImageContent(question.id), { title, domain: question.domain, text: question.text || '', prompt: question.prompt, options: question.options });
        assert.deepEqual(quizImageContent(question.id).options, question.options, 'the image always keeps every option');
    }
}

// Short choices stay as full poll options; long choices become only A, B, C, D,
// with the complete text still carried by the image.
assert.deepEqual(pollOptionLabels(['3', '5', '7', '11']), ['3', '5', '7', '11']);
assert.deepEqual(pollOptionLabels(['short', 'The mean increases by 2, and the median is unchanged.', 'c', 'd']), ['A', 'B', 'C', 'D']);
const longQuestion = dailyQuestionBanks.math.find(question => question.options.some(option => option.length > 40));
assert.ok(longQuestion);
const longPayload = dailyPollPayload({ ...quiz, question: longQuestion });
assert.deepEqual(longPayload.options.map(option => option.text), ['A', 'B', 'C', 'D']);
assert.deepEqual(longPayload.correct_option_ids, [longQuestion.options.indexOf(longQuestion.answer)]);
assert.deepEqual(quizImageContent(longQuestion.id).options, longQuestion.options);

// No question repeats inside a full cycle, and a cycle covers the entire pool.
const cycleStart = Date.UTC(2026, 11, 30, 8); // 13:00 Tashkent, the first day of the new cycle
for (const { track } of trackDetails) {
    const bank = dailyQuestionBanks[track];
    const seen = [];
    const domains = new Set();
    for (let day = 0; day < bank.length; day++) {
        const item = dailyQuizzes(cycleStart + day * 86400000).find(candidate => candidate.track === track);
        seen.push(item.question.id);
        domains.add(item.question.domain);
        const payload = dailyPollPayload(item);
        assert.equal(payload.question, item.question.prompt);
        assert.ok(payload.description.length <= 1024);
        assert.ok(payload.explanation.length > 0 && payload.explanation.length <= 200);
        assert.equal(payload.reply_markup, undefined);
    }
    assert.equal(new Set(seen).size, bank.length, track + ' repeated a question inside one cycle');
    assert.deepEqual(new Set(seen), new Set(bank.map(question => question.id)));
    if (track === 'english') assert.equal(domains.size, 4);
}
assert.equal(quizImageContent('missing'), null);

const rows = new Map();
const admin = {
    from(table) {
        assert.equal(table, 'system_settings');
        return {
            select: () => ({ eq: (_column, key) => ({
                maybeSingle: async () => ({ data: rows.has(key) ? { value: rows.get(key) } : null }),
            }) }),
            insert: async ({ key, value }) => {
                if (rows.has(key)) return { error: { code: '23505' } };
                rows.set(key, value);
                return {};
            },
            delete: () => ({ eq: (_column, key) => ({ eq: async (_field, value) => {
                if (rows.get(key) === value) rows.delete(key);
                return {};
            } }) }),
            update: ({ value }) => ({ eq: async (_column, key) => {
                rows.set(key, value);
                return {};
            } }),
        };
    },
};

let sends = 0;
async function telegram(_token, method, payload) {
    if (method === 'getMe') return { username: 'focused_edu_bot', id: 1 };
    if (method === 'getChatMember') {
        assert.deepEqual(payload, { chat_id: '@focused019', user_id: 1 });
        return { status: 'administrator', can_post_messages: true };
    }
    assert.equal(method, 'sendPoll');
    const deliveredQuiz = [quiz, englishQuiz].find(item => item.question.prompt === payload.question);
    assert.ok(deliveredQuiz);
    assert.deepEqual(payload, dailyPollPayload(deliveredQuiz));
    sends += 1;
    return { message_id: deliveredQuiz.track === 'math' ? 100 : 101 };
}
assert.equal(await channelReadiness('', telegram), 'missing_token');
assert.equal(await channelReadiness('token', async () => ({ username: 'wrong_bot' })), 'wrong_bot');
assert.equal(await channelReadiness('token', async (token, method) =>
    method === 'getChatMember' ? { status: 'administrator', can_post_messages: false } : telegram(token, method)), 'missing_permission');
const post = () => publishDailyQuiz(admin, 'token', quiz, telegram);
await Promise.all([post(), post()]);
assert.equal(sends, 1);
const result = { state: 'posted', postUrl: 'https://t.me/focused019/100' };
assert.deepEqual(await post(), result);
assert.equal(sends, 1);

rows.clear();
const rejectedFetch = async () => new Response(JSON.stringify({ ok: false, error_code: 400 }), { status: 400 });
assert.equal((await publishDailyQuiz(admin, 'token', quiz, (token, method, payload) => method === 'sendPoll'
    ? telegramRequest(token, method, payload, { fetchImpl: rejectedFetch })
    : telegram(token, method, payload), { retryDelayMs: 0 })).state, 'rejected');
assert.equal((await quizDelivery(admin, quiz)).state, 'unposted');
assert.deepEqual(await post(), result);

rows.clear();
assert.equal((await publishDailyQuiz(admin, 'token', quiz, (token, method, payload) => {
    if (method === 'sendPoll') throw new Error('Connection interrupted');
    return telegram(token, method, payload);
})).state, 'pending');
assert.equal((await post()).state, 'pending');
assert.equal(sends, 2);
await Promise.all([
    publishDailyQuiz(admin, 'token', englishQuiz, telegram),
    publishDailyQuiz(admin, 'token', englishQuiz, telegram),
]);
assert.deepEqual(await quizDelivery(admin, englishQuiz), { state: 'posted', postUrl: 'https://t.me/focused019/101' });
assert.equal((await quizDelivery(admin, quiz)).state, 'pending');
assert.equal(sends, 3);

// A rejected send is retried once; the retry clears a transient Telegram fetch failure.
rows.clear();
let attempts = 0;
const flaky = (token, method, payload) => {
    if (method === 'sendPoll') {
        attempts += 1;
        if (attempts === 1) return telegramRequest(token, method, payload, { fetchImpl: rejectedFetch });
    }
    return telegram(token, method, payload);
};
const retried = await publishDailyQuiz(admin, 'token', quiz, flaky, { retryDelayMs: 0 });
assert.equal(attempts, 2);
assert.deepEqual(retried, result);
assert.deepEqual(await quizDelivery(admin, quiz), result);

// The tick safety net: nothing before the slot plus grace, then only the due tracks.
const tashkent = (day, hour, minute) => Date.UTC(2026, 11, day, hour - 5, minute);
assert.deepEqual(dueDailyCatchUp(tashkent(10, 13, 19)).map(item => item.track), []);
assert.deepEqual(dueDailyCatchUp(tashkent(10, 13, 21)).map(item => item.track), ['math']);
assert.deepEqual(dueDailyCatchUp(tashkent(10, 18, 21)).map(item => item.track), ['math', 'english']);
assert.deepEqual(dueDailyCatchUp(tashkent(11, 0, 5)).map(item => item.track), []);

// After the grace period the tick posts a missed quiz, skips one already posted and never duplicates.
rows.clear();
const beforeCatchUp = sends;
let catches = await runDailyCatchUp(admin, 'token', { now: tashkent(10, 13, 21), request: telegram });
assert.deepEqual(catches, [{ track: 'math', state: 'posted', postUrl: 'https://t.me/focused019/100' }]);
assert.equal(sends, beforeCatchUp + 1);
catches = await runDailyCatchUp(admin, 'token', { now: tashkent(10, 13, 26), request: telegram });
assert.deepEqual(catches, [{ track: 'math', state: 'posted', postUrl: 'https://t.me/focused019/100' }]);
assert.equal(sends, beforeCatchUp + 1);
catches = await runDailyCatchUp(admin, 'token', { now: tashkent(10, 18, 21), request: telegram });
assert.deepEqual(catches, [
    { track: 'math', state: 'posted', postUrl: 'https://t.me/focused019/100' },
    { track: 'english', state: 'posted', postUrl: 'https://t.me/focused019/101' },
]);
assert.equal(sends, beforeCatchUp + 2);
console.log('Both Telegram quiz payloads, schedules, permissions, retry, tick catch-up and independent deduplication passed.');
