// Public, original micro-practice only. No account data, history, AI or broadcasts.
import { dailyQuestions } from '../../content/daily-questions.mjs';
import { TELEGRAM_FEATURES, TELEGRAM_FEATURE_GROUPS, featureByCommand, featureGroup } from './telegram-features.mjs';
import { dailyIndex } from './quick-question.mjs';
export const FOCUSED_ORIGIN = 'https://focused-edu.vercel.app';
export const FOCUSED_BOT_USERNAME = 'focused_edu_bot';
export const STUDY_BOT_COMMANDS = [
    ['start', 'Open FocusED'], ['app', 'Open the full FocusED learning workspace'],
    ['courses', 'Your courses and progress'], ['creator', 'Create a chapter-scoped exam'],
    ['checker', 'Check a paper and review its marking'], ['university', 'University comparison and admission planning'],
    ['community', 'Open study groups'], ['messages', 'Open your private FocusED messages'],
    ['study', 'Choose a FocusED study area'],
    ['practice', 'Try original maths, IELTS or computing practice'], ['answer', 'Check an answer: question-id A, B or C'],
    ['plan', 'Make a 10–120 minute study plan'], ['updates', 'Read the FocusED platform introduction'],
    ['site', 'Open the FocusED website'], ['privacy', 'Read how this companion handles requests'],
    ['stop', 'Stop and see messaging controls'], ['help', 'Show commands and examples'],
    ['menu', 'Everything in FocusED, by topic'], ['sat', 'SAT Math question of the day and the SAT practice centre'],
    ['ielts', 'IELTS practice centre and a strategy question'], ['practicehub', 'Search every module, drill and paper'],
    ['learn', 'Free lessons, no account needed'], ['resources', 'Free guides and study material'], ['library', 'The national school library'],
    ['flashcards', 'Review your flashcards'], ['notes', 'Your notes'], ['studyplans', 'Your study plans'], ['studyroom', 'A focused study timer'],
    ['mistakes', 'Your mistake log'], ['report', 'Mock exam report generator for teachers'], ['metrics', 'Your progress in numbers'], ['archive', 'Your study archive'],
    ['assistant', 'The AI assistant'], ['notices', 'Announcements from your school'], ['parent', 'The parent portal'],
    ['dashboard', 'Your FocusED dashboard'], ['admin', 'The admin hub (administrators only)'], ['contact', 'Contact the FocusED team'],
].map(([command, description]) => ({ command, description }));

export const STUDY_QUESTIONS = Object.freeze([
    { id: 'maths-derivative', subject: 'maths', prompt: 'If f(x) = x³, what is f′(2)?', choices: ['6', '12', '8'], answer: 'B', explanation: 'The power rule gives f′(x) = 3x². At x = 2, 3 × 4 = 12.' },
    { id: 'maths-limit', subject: 'maths', prompt: 'What is the limit of (√(9 + x) − 3) / x as x approaches 0?', choices: ['1/6', '0', '3'], answer: 'A', explanation: 'Multiply by the conjugate. For nonzero x the expression is 1 / (√(9 + x) + 3), which approaches 1/6. A limit does not require the original expression to have a value at zero.' },
    { id: 'maths-integral', subject: 'maths', prompt: 'What is the definite integral of 2x from x = 0 to x = 3?', choices: ['6', '3', '9'], answer: 'C', explanation: 'An antiderivative is x². Evaluate the upper endpoint minus the lower endpoint: 3² − 0² = 9.' },
    { id: 'ielts-evidence', subject: 'ielts', prompt: 'In a reading task, a statement sounds plausible but the passage gives no evidence for or against it. Which response fits a True / False / Not Given task?', choices: ['True', 'Not Given', 'False'], answer: 'B', explanation: 'Not Given means the passage does not establish whether the statement is true or false. Use the text rather than outside knowledge. This is a strategy drill, not an official IELTS question.' },
    { id: 'ielts-overview', subject: 'ielts', prompt: 'What should an Academic Writing Task 1 overview usually emphasize?', choices: ['The main trends or key features', 'Every individual number', 'Your personal opinion about the topic'], answer: 'A', explanation: 'The overview identifies the main trends, differences or key features. Select and compare supporting details elsewhere. This strategy drill does not predict a band score.' },
    { id: 'ielts-cohesion', subject: 'ielts', prompt: 'Which revision most directly improves a paragraph whose ideas jump between unrelated points?', choices: ['Add a linking word to every sentence', 'Use longer words throughout', 'Group related ideas and make their relationship clear'], answer: 'C', explanation: 'Coherence starts with a logical order and connected ideas. Linking words help only when they express a real relationship. This drill is not an examiner judgement.' },
    { id: 'computing-binary', subject: 'computing', prompt: 'What is the decimal value of the binary number 10110?', choices: ['20', '18', '22'], answer: 'C', explanation: 'The place values are 16, 8, 4, 2 and 1. Add the positions containing 1: 16 + 4 + 2 = 22.' },
    { id: 'computing-bcd', subject: 'computing', prompt: 'Using four bits per decimal digit, what is the binary-coded decimal (BCD) representation of decimal 25?', choices: ['0001 1001', '0010 0101', '0010 0011'], answer: 'B', explanation: 'BCD encodes each decimal digit separately. The digit 2 is 0010 and the digit 5 is 0101, giving 0010 0101. Positional binary 0001 1001 represents 25 in a different encoding.' },
    { id: 'computing-kib', subject: 'computing', prompt: 'How many bytes are in 2 KiB, using the binary prefix kibi (Ki)?', choices: ['2048', '2000', '1024'], answer: 'A', explanation: 'One kibibyte (KiB) is 2¹⁰ = 1024 bytes, so 2 KiB = 2048 bytes. The decimal unit kB uses 1000 bytes per kilobyte; KiB and kB are different units.' },
]);
const SUBJECTS = { maths: 'Mathematics', ielts: 'IELTS study strategies', computing: 'Computing: data representation', sat: 'SAT Math' };
// SAT Math questions come from the platform's own practice modules (content/daily-questions.mjs), four options each.
const SAT_QUESTIONS = Object.freeze(dailyQuestions.map(item => ({ id: item.id, subject: 'sat', prompt: item.prompt, choices: item.options, answer: String.fromCharCode(65 + item.options.indexOf(item.answer)), explanation: item.explanation })));
const questionsFor = subject => (subject === 'sat' ? SAT_QUESTIONS : STUDY_QUESTIONS.filter(question => question.subject === subject));
const findQuestion = id => STUDY_QUESTIONS.find(item => item.id === id) || SAT_QUESTIONS.find(item => item.id === id);
const HELP = 'FocusED study companion\n\n/app — open the complete learning workspace in Telegram\n/menu — every FocusED feature, by topic (also /sat, /ielts, /learn, /library and more)\n/courses — courses and your progress\n/creator — create an exam\n/checker — check a paper\n/university — university and admission planning\n/community — study groups\n/messages — private FocusED conversations\n/study — choose a study area\n/practice maths — original maths practice\n/practice ielts — reading and writing strategies\n/practice computing — binary, BCD and storage units\n/answer maths-derivative B — check an answer\n/plan 25 — a 25-minute study session\n/site — open FocusED in a browser\n/privacy — request and data information\n/stop — messaging controls\n\nThe Mini App uses the same FocusED sign-in, progress and access rules as the website. Chat practice here is original micro-practice, not an official paper, full course or exam grade. Its computing drills cover data representation. Chat replies do not call an AI provider.\n\n' + FOCUSED_ORIGIN + '/';

function send(chatId, text, replyMarkup) {
    return { method: 'sendMessage', payload: { chat_id: chatId, text, link_preview_options: { is_disabled: true }, ...(replyMarkup ? { reply_markup: replyMarkup } : {}) } };
}
function links(rows) { return { inline_keyboard: rows.map(([text, pathname]) => [{ text, url: FOCUSED_ORIGIN + pathname }]) }; }
function appLinks(rows) { return { inline_keyboard: rows.map(([text, pathname]) => [{ text, web_app: { url: FOCUSED_ORIGIN + pathname } }]) }; }
function appReply(chatId, pathname, label, uz = false) {
    return send(chatId, uz ? 'FocusED ilovasini Telegram ichida oching. Saytdagi akkauntingiz bilan kiring; kurslar, natijalar va tarif cheklovlari bir xil.' : 'Open FocusED inside Telegram. Sign in with your website account; your courses, progress and plan limits are shared.', appLinks([[label, pathname], [uz ? 'Barcha imkoniyatlar' : 'All features', '/telegram']]));
}
function practiceMenu(chatId) {
    return send(chatId, 'Choose a short original practice task. You can also type /practice maths, /practice ielts or /practice computing.', {
        inline_keyboard: Object.entries(SUBJECTS).map(([key, label]) => [{ text: label, callback_data: `practice:${key}:0` }]),
    });
}
function practiceQuestion(chatId, subject, index = 0) {
    const questions = questionsFor(subject);
    if (!questions.length || !Number.isSafeInteger(index) || index < 0 || index > 999) return practiceMenu(chatId);
    const question = questions[index % questions.length];
    const choices = question.choices.map((choice, i) => `${String.fromCharCode(65 + i)}. ${choice}`).join('\n');
    return send(chatId, `${SUBJECTS[subject]} · original micro-practice\nTask ID: ${question.id}\n\n${question.prompt}\n\n${choices}\n\nChoose a button or type /answer ${question.id} A (replace A with your choice).`, {
        inline_keyboard: [
            question.choices.map((_, i) => { const letter = String.fromCharCode(65 + i); return { text: letter, callback_data: `answer:${question.id}:${letter}` }; }),
            [{ text: 'Next task', callback_data: `practice:${subject}:${(index + 1) % questions.length}` }],
            [{ text: subject === 'sat' ? 'Open the SAT practice centre' : 'Continue on FocusED', url: FOCUSED_ORIGIN + (subject === 'sat' ? '/mock-exams/sat' : '/exam-prep') }],
        ],
    });
}
function checkAnswer(chatId, id, choice) {
    const question = findQuestion(id);
    const letter = choice?.toUpperCase();
    if (!question || !/^[A-D]$/.test(letter || '') || letter.charCodeAt(0) - 65 >= question.choices.length) return send(chatId, 'Use the task ID and A, B or C, for example /answer maths-derivative B. Get a task with /practice.');
    const subjectQuestions = questionsFor(question.subject);
    return send(chatId, `${letter === question.answer ? 'Correct.' : 'Review this one.'}\nTask ID: ${question.id}\nAnswer: ${question.answer}. ${question.choices[question.answer.charCodeAt(0) - 65]}\n\n${question.explanation}\n\nOriginal FocusED micro-practice. This checks one answer; it is not an official assessment or a predicted exam score.`, {
        inline_keyboard: [[{ text: 'Try another task', callback_data: `practice:${question.subject}:${(subjectQuestions.findIndex(item => item.id === id) + 1) % subjectQuestions.length}` }]],
    });
}
export function makeStudyPlan(minutes = 25) {
    if (!Number.isSafeInteger(minutes) || minutes < 10 || minutes > 120) return null;
    const read = Math.floor(minutes / 5), example = read, review = read, practice = minutes - read - example - review;
    return { minutes, read, example, practice, review };
}
const GROUP_KEYS = TELEGRAM_FEATURE_GROUPS.map(group => group.key);
function menuMain(chatId) {
    const rows = [];
    for (let i = 0; i < TELEGRAM_FEATURE_GROUPS.length; i += 2) rows.push(TELEGRAM_FEATURE_GROUPS.slice(i, i + 2).map(group => ({ text: group.title, callback_data: 'menu:' + group.key })));
    rows.push([{ text: 'Open the full FocusED workspace', web_app: { url: FOCUSED_ORIGIN + '/telegram' } }]);
    return send(chatId, 'Everything in FocusED\n\nPick a topic. Each button opens that page inside Telegram; where it asks, sign in with your website account. Access rules, credits and plans are the same as on the website.', { inline_keyboard: rows });
}
function menuGroup(chatId, key) {
    const group = featureGroup(key);
    if (!group) return menuMain(chatId);
    const rows = group.items.map(item => [{ text: item.title, web_app: { url: FOCUSED_ORIGIN + item.href } }]);
    rows.push([{ text: 'Back to the menu', callback_data: 'menu:main' }]);
    return send(chatId, group.title + '\n\n' + group.items.map(item => `• ${item.title}: ${item.detail}`).join('\n'), { inline_keyboard: rows });
}
function privateUser(chat, sender) {
    return chat?.type === 'private' && Number.isSafeInteger(chat.id) && chat.id > 0 && sender?.id === chat.id && sender.is_bot !== true;
}

// Direct replies only. Task IDs let answers work across stateless workers.
export function dispatchStudyUpdate(update, { botUsername = FOCUSED_BOT_USERNAME } = {}) {
    if (!update || typeof update !== 'object') return [];
    const query = update.callback_query;
    if (query) {
        if (!privateUser(query.message?.chat, query.from) || typeof query.id !== 'string' || !query.id || query.id.length > 200 || typeof query.data !== 'string' || query.data.length > 64) return [];
        const ack = { method: 'answerCallbackQuery', payload: { callback_query_id: query.id } };
        let match = /^menu:(main|[a-z]{3,12})$/.exec(query.data);
        if (match && (match[1] === 'main' || GROUP_KEYS.includes(match[1]))) return [ack, match[1] === 'main' ? menuMain(query.message.chat.id) : menuGroup(query.message.chat.id, match[1])];
        match = /^practice:(maths|ielts|computing|sat):(\d{1,3})$/.exec(query.data);
        if (match) return [ack, practiceQuestion(query.message.chat.id, match[1], Number(match[2]))];
        match = /^answer:([a-z0-9-]{1,40}):([A-D])$/.exec(query.data);
        if (match && findQuestion(match[1])) return [ack, checkAnswer(query.message.chat.id, match[1], match[2])];
        return [{ method: 'answerCallbackQuery', payload: { callback_query_id: query.id, text: 'This study button is unavailable. Use /practice for a new task.' } }];
    }
    const message = update.message;
    if (!privateUser(message?.chat, message?.from) || typeof message.text !== 'string' || message.text.length > 512) return [];
    const match = /^\/([a-z][a-z0-9_]*)(?:@([a-z0-9_]+))?(?:\s+([\s\S]*))?$/i.exec(message.text.trim());
    if (!match || (match[2] && match[2].toLowerCase() !== botUsername.toLowerCase())) return [];
    const chatId = message.chat.id, command = match[1].toLowerCase(), args = (match[3] || '').trim();
    const uz = /^uz(?:-|$)/i.test(message.from.language_code || '') || command === 'lang' && args.toLowerCase() === 'uz';
    switch (command) {
        case 'start': return [send(chatId, uz ? 'FocusED’ga xush kelibsiz!\n\nKurslar, darslar, imtihon yaratish va tekshirish, universitet tanlash, sinflar va hamjamiyat — barchasini Telegram ichidagi ilovada oching. Mavjud FocusED akkauntingiz bilan kiring.\n\n/practice — qisqa original mashqlar (ingliz tilida)\n/plan 25 — o‘qish rejasi\n/help — buyruqlar\n\nAvtomatik xabarlar va reklama tarqatmalari yoqilmagan.' : 'Welcome to FocusED.\n\nOpen the full platform inside Telegram: courses, lessons, exam creation and checking, university planning, classrooms and community. Sign in with your existing FocusED account.\n\n/practice — short original practice\n/plan 25 — a study plan\n/help — commands\n\nNo automatic messages, subscriptions or broadcasts are enabled.', appLinks([[uz ? 'FocusED’ni ochish' : 'Open FocusED', '/telegram']]))];
        case 'app': return [appReply(chatId, '/telegram', uz ? 'FocusED’ni ochish' : 'Open FocusED', uz)];
        case 'courses': return [appReply(chatId, '/courses', uz ? 'Kurslarim' : 'My courses', uz)];
        case 'creator': return [appReply(chatId, '/exam-creator', uz ? 'Imtihon yaratish' : 'Create an exam', uz)];
        case 'checker': return [appReply(chatId, '/exam-creator?view=checker', uz ? 'Ishni tekshirish' : 'Check a paper', uz)];
        case 'university': return [appReply(chatId, '/university', uz ? 'Universitetlar' : 'University hub', uz)];
        case 'community': return [appReply(chatId, '/community', uz ? 'Hamjamiyat' : 'Community', uz)];
        case 'messages': return [appReply(chatId, '/messages', uz ? 'Xabarlar' : 'Messages', uz)];
        case 'help': return [send(chatId, HELP)];
        case 'menu': return [menuMain(chatId)];
        case 'sat': return [send(chatId, 'SAT Math question of the day. For drills, your skills map, the weekly plan and full modules, open the SAT practice centre.', appLinks([['SAT practice centre', '/mock-exams/sat']])), practiceQuestion(chatId, 'sat', dailyIndex(SAT_QUESTIONS.length))];
        case 'ielts': return [send(chatId, 'IELTS: open the practice centre for reading, listening, writing and speaking, or try one strategy question here.', appLinks([['IELTS practice centre', '/mock-exams/ielts']])), practiceQuestion(chatId, 'ielts', 0)];
        case 'site': return [send(chatId, 'Open FocusED: ' + FOCUSED_ORIGIN + '/', links([['Open FocusED', '/']]))];
        case 'study': return [send(chatId, 'Choose one topic: read the explanation, follow a worked example, then practise and review. Coverage varies across courses. Original practice and publisher-hosted official resources have separate labels.', links([['Explore preparation', '/exam-prep'], ['AS / A level', '/exam-prep/a-level'], ['IELTS', '/exam-prep/ielts'], ['AP', '/exam-prep/ap']]))];
        case 'practice': {
            const parts = args.toLowerCase().split(/\s+/);
            if (!args) return [practiceMenu(chatId)];
            if (!Object.hasOwn(SUBJECTS, parts[0]) || parts.length > 2 || (parts[1] && !/^\d{1,3}$/.test(parts[1]))) return [practiceMenu(chatId)];
            return [practiceQuestion(chatId, parts[0], Number(parts[1] || 0))];
        }
        case 'answer': { const parts = args.split(/\s+/); return [checkAnswer(chatId, parts.length === 2 ? parts[0] : '', parts.length === 2 ? parts[1] : '')]; }
        case 'plan': {
            const plan = makeStudyPlan(args ? (/^\d{1,3}$/.test(args) ? Number(args) : NaN) : 25);
            return [send(chatId, plan ? `${plan.minutes}-minute study plan\n\n${plan.read} min — read one small topic and note the main idea.\n${plan.example} min — follow a worked example and explain each step.\n${plan.practice} min — attempt practice without looking at the solution.\n${plan.review} min — compare your reasoning, correct one mistake and choose your next step.\n\nThis is a suggestion, not a saved schedule or reminder.\n${FOCUSED_ORIGIN}/exam-prep` : 'Choose 10–120 whole minutes, for example /plan 25.')];
        }
        case 'updates': return [send(chatId, 'Read the FocusED learning-workspace introduction and watch the 42-second walkthrough.\n' + FOCUSED_ORIGIN + '/updates/focused-learning-workspace', links([['Read the introduction', '/updates/focused-learning-workspace']]))];
        case 'privacy': return [send(chatId, 'The chat companion answers explicit requests in private chats. Chat replies do not read your FocusED account, keep a chat history, store answers or use an AI provider. Task IDs let practice work without saved sessions.\n\nThe separate Mini App opens the FocusED website inside Telegram. It requires your normal FocusED sign-in and uses the website’s database, permissions and privacy policy. Your Telegram name or ID is not used to sign in. Telegram processes bot messages under its own policies.\n\nNo subscriptions, reminders or broadcasts are enabled. /stop explains how to stop.\n' + FOCUSED_ORIGIN + '/privacy')];
        case 'stop': return [send(chatId, 'Stopped. No session or subscription is stored by this companion, and no automatic messages or broadcasts are enabled. You can block this bot in Telegram to prevent further interaction. Send /start whenever you want to use it again.', { remove_keyboard: true })];
        case 'subscribe': case 'broadcast': case 'unsubscribe': return [send(chatId, 'No subscriptions, broadcasts or automatic announcements are enabled. Use /updates when you want to read the public introduction, or /stop for messaging controls.')];
        case 'connect': return [send(chatId, 'New Telegram account linking is not enabled. Sign in securely on FocusED to use your profile. Existing platform links are unchanged.\n' + FOCUSED_ORIGIN + '/profile', links([['Open your profile securely', '/profile']]))];
        case 'profile': return [send(chatId, 'Sign in securely to view your FocusED profile.', links([['Open your profile', '/profile']]))];
        case 'classes': return [send(chatId, 'Sign in securely to view your FocusED classrooms.', links([['Open your classrooms', '/classes']]))];
        case 'teacher': return [send(chatId, 'Use the authenticated website for classroom management and editable assessments. Subjective AI grades remain provisional and require teacher review.', links([['Open classrooms', '/classes'], ['Open exam workspace', '/exam-creator']]))];
        case 'ai': return [send(chatId, 'Use the authenticated FocusED assistant. AI usage depends on credits/account access; review its answers. This Telegram companion does not call an AI provider.', links([['Open the assistant', '/assistant']]))];
        case 'premium': return [send(chatId, 'Current access rules and any premium options are shown after sign-in. AI usage is limited by credits/account access. No purchase or upgrade is processed in this bot.', links([['Check account access', '/premium']]))];
        case 'install': return [send(chatId, 'See the available FocusED installation options and package information.', links([['Installation options', '/install']]))];
        case 'lang': return [send(chatId, uz ? 'Ilovada tilni yon menyuning pastki qismidan tanlang: o‘zbek, ingliz, rus, koreys yoki xitoy. Sertifikat darslari ingliz tilida bo‘lishi mumkin. Botning asosiy menyusi Telegram tilingizga moslashadi; /lang uz o‘zbekcha kirishni ko‘rsatadi.' : 'Choose English, Uzbek, Russian, Korean or Chinese in the app’s sidebar. Certificate materials may remain in English. The bot’s launch menu follows your Telegram language; /lang uz shows the Uzbek entry.', appLinks([[uz ? 'Ilovani ochish' : 'Open the app', '/telegram']]))];
        default: {
            const feature = featureByCommand(command);
            if (feature) return [appReply(chatId, feature.href, feature.title, uz)];
            return [send(chatId, 'Use /help for study commands or /site to open FocusED. Private account tools are available after signing in on the website.')];
        }
    }
}
