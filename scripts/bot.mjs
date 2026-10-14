import TelegramBot from './lib/telegram-adapter.mjs';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';

// Load env
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const token = process.env.TELEGRAM_BOT_TOKEN;
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const geminiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

if (!token) {
    console.error('TELEGRAM_BOT_TOKEN is missing!');
    process.exit(1);
}

const bot = new TelegramBot(token);
const supabase = createClient(supabaseUrl, supabaseKey);
const genAI = new GoogleGenerativeAI(geminiKey);
const AVAILABLE_MODELS = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-pro"];
let modelName = AVAILABLE_MODELS[0];
let model = genAI.getGenerativeModel({ model: modelName });

const userSessions = new Map(); // chat_id -> { mode, lang, temp_data }

// ─── LOCALIZATION ──────────────────────────────────────────────────────────
const STRINGS = {
    en: {
        welcome: "🚀 *Welcome to FocusED AI Bot!* \n\nI am your personal AI study assistant.",
        menu_ai: "🤖 AI Assistant",
        menu_classes: "🏫 My Classes",
        menu_profile: "👤 My Profile",
        menu_premium: "✨ Premium",
        menu_contact: "📞 Contact Admins",
        menu_teacher: "🛠 Teacher Tools",
        menu_lang: "🌐 Change Language",
        select_lang: "Please select your language:",
        lang_changed: "✅ Language changed to English.",
        not_connected: "❌ Please /connect your account first.",
        ai_active: "✨ *AI Assistant Active.* \nYou can now send me any question!",
        ai_error: "⚠️ AI Assistant is busy. Try again in 1 minute.",
        teacher_panel: "🛠 *Teacher Control Panel*",
        btn_create_class: "➕ Create Class",
        btn_my_codes: "🔑 View Join Codes",
        btn_how_upload: "📝 How to Upload",
        create_class_name: "Please enter the *Name* of your new class (e.g. Mathematics):",
        create_class_subject: "Great! Now enter the *Subject* (e.g. Algebra):",
        class_created: "✅ *Class Created!*",
        contact_info: "📞 *Support & Contact* \n\n✈️ *Telegram:* `isha_insha`\n🌐 *Platform DM:* `venerable`",
        premium_info: "💎 *FocusED Premium* \n\nBenefits:\n- Unlimited AI Tokens\n- Priority Support\n\nTo upgrade, send your username to `isha_insha`"
    },
    uz: {
        welcome: "🚀 *FocusED AI Botiga xush kelibsiz!* \n\nMen sizning shaxsiy AI yordamchingizman.",
        menu_ai: "🤖 AI Assistant",
        menu_classes: "🏫 Sinfxonalarim",
        menu_profile: "👤 Profilim",
        menu_premium: "✨ Premium",
        menu_contact: "📞 Admin bilan aloqa",
        menu_teacher: "🛠 O'qituvchi asboblari",
        menu_lang: "🌐 Tilni o'zgartirish",
        select_lang: "Iltimos, tilni tanlang:",
        lang_changed: "✅ Til o'zbekchaga o'zgartirildi.",
        not_connected: "❌ Iltimos, avval hisobingizni /connect buyrug'i bilan ulang.",
        ai_active: "✨ *AI Assistant faol.* \nMenga istalgan savol yuborishingiz mumkin!",
        ai_error: "⚠️ AI Assistant band. Bir daqiqadan so'ng urinib ko'ring.",
        teacher_panel: "🛠 *O'qituvchi boshqaruv paneli*",
        btn_create_class: "➕ Sinf yaratish",
        btn_my_codes: "🔑 Kodlarni ko'rish",
        btn_how_upload: "📝 Yuklash bo'yicha qo'llanma",
        create_class_name: "Yangi sinf *Nominiki* kiriting (masalan: Matematika):",
        create_class_subject: "Ajoyib! Endi *Fanni* kiriting (masalan: Algebra):",
        class_created: "✅ *Sinf yaratildi!*",
        contact_info: "📞 *Yordam va Aloqa* \n\n✈️ *Telegram:* `isha_insha`\n🌐 *Platforma DM:* `venerable`",
        premium_info: "💎 *FocusED Premium* \n\nAfzalliklari:\n- Cheksiz AI tokenlari\n- Priority qo'llab-quvvatlash\n\nYangilash uchun foydalanuvchi nomingizni `isha_insha` ga yuboring"
    },
    ru: {
        welcome: "🚀 *Добро пожаловать в FocusED AI Bot!* \n\nЯ ваш личный ИИ-помощник в обучении.",
        menu_ai: "🤖 ИИ-Помощник",
        menu_classes: "🏫 Мои классы",
        menu_profile: "👤 Профиль",
        menu_premium: "✨ Премиум",
        menu_contact: "📞 Связь с админом",
        menu_teacher: "🛠 Инструменты учителя",
        menu_lang: "🌐 Сменить язык",
        select_lang: "Пожалуйста, выберите язык:",
        lang_changed: "✅ Язык изменен на русский.",
        not_connected: "❌ Пожалуйста, сначала подключите аккаунт командой /connect.",
        ai_active: "✨ *ИИ-Помощник активен.* \nВы можете отправить мне любой вопрос!",
        ai_error: "⚠️ ИИ занят. Попробуйте еще раз через минуту.",
        teacher_panel: "🛠 *Панель управления учителя*",
        btn_create_class: "➕ Создать класс",
        btn_my_codes: "🔑 Коды доступа",
        btn_how_upload: "📝 Инструкции по загрузке",
        create_class_name: "Введите *Название* вашего нового класса (напр. Математика):",
        create_class_subject: "Отлично! Теперь введите *Предмет* (напр. Алгебра):",
        class_created: "✅ *Класс создан!*",
        contact_info: "📞 *Поддержка и контакты* \n\n✈️ *Telegram:* `isha_insha`\n🌐 *Платформа DM:* `venerable`",
        premium_info: "💎 *FocusED Premium* \n\nПреимущества:\n- Безлимитные ИИ токены\n- Приоритетная поддержка\n\nДля перехода на Премиум отправьте свой логин `isha_insha`"
    }
};

// ─── UTILS ─────────────────────────────────────────────────────────────────
async function getUser(chatId) {
    const session = userSessions.get(chatId) || { lang: 'en' };
    const { data: profile } = await supabase.from('users').select('id,first_name,surname,username,role,language,is_premium,disabled_at').eq('telegram_id', chatId.toString()).maybeSingle();
    const user = profile && !profile.disabled_at ? profile : null;

    if (user && STRINGS[user.language]) {
        session.lang = user.language;
    }
    userSessions.set(chatId, session);
    return { user, lang: session.lang };
}

function getKeyboard(user, lang) {
    const s = STRINGS[lang];
    const kb = [
        [{ text: s.menu_ai }, { text: s.menu_classes }],
        [{ text: s.menu_profile }, { text: s.menu_premium }],
        [{ text: s.menu_contact }, { text: s.menu_lang }]
    ];
    if (user && (user.role === 'teacher' || user.role === 'admin')) {
        kb.push([{ text: s.menu_teacher }]);
    }
    return { keyboard: kb, resize_keyboard: true };
}

// ─── Keep process alive ────────────────────────────────────────────────────
process.on('unhandledRejection', (reason, promise) => console.error('Rejection:', promise, reason));
process.on('uncaughtException', (err) => console.error('Exception:', err));
bot.on('polling_error', (error) => console.error('Polling Error:', error.code));

// ─── BOT HANDLERS ──────────────────────────────────────────────────────────
bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    const { user, lang } = await getUser(chatId);
    bot.sendMessage(chatId, STRINGS[lang].welcome, {
        parse_mode: 'Markdown',
        reply_markup: getKeyboard(user, lang)
    });
});

bot.onText(/\/connect(?:\s|$)/, async (msg) => {
    // A public username is not proof of account ownership. Keep existing links,
    // but do not let a chat claim another person's platform identity.
    return bot.sendMessage(msg.chat.id, 'Sign in securely on https://focused-edu.vercel.app/profile. New Telegram account linking is not enabled yet.');
});



bot.on('message', async (msg) => {
    if (!msg.text || msg.text.startsWith('/')) return;
    const chatId = msg.chat.id;
    const text = msg.text;
    const { user, lang } = await getUser(chatId);
    const s = STRINGS[lang];
    const session = userSessions.get(chatId);

    // 1. Handle Language Switch
    if (text === s.menu_lang || text === '/lang') {
        const opts = {
            reply_markup: {
                inline_keyboard: [
                    [{ text: "🇬🇧 English", callback_data: "lang_en" }],
                    [{ text: "🇺🇿 O'zbekcha", callback_data: "lang_uz" }],
                    [{ text: "🇷🇺 Русский", callback_data: "lang_ru" }]
                ]
            }
        };
        return bot.sendMessage(chatId, s.select_lang, opts);
    }

    // 2. Class Creation Wizard Logic
    if (session.step === 'await_class_name') {
        if (!user || !['teacher','admin'].includes(user.role)) { session.step=null; return bot.sendMessage(chatId,s.not_connected); }
        session.temp_name = text;
        session.step = 'await_class_subject';
        return bot.sendMessage(chatId, s.create_class_subject, { parse_mode: 'Markdown' });
    }
    if (session.step === 'await_class_subject') {
        if (!user || !['teacher','admin'].includes(user.role)) { session.step=null; return bot.sendMessage(chatId,s.not_connected); }
        const subject = text;
        const name = session.temp_name;
        session.step = null;
        try {
            const code = Math.random().toString(36).substring(2, 8).toUpperCase();
            await supabase.from('classes').insert({
                id: `cls_${Date.now()}`,
                name,
                subject,
                teacher_id: user.id,
                teacher_name: `${user.first_name} ${user.surname}`,
                code
            });
            return bot.sendMessage(chatId, `${s.class_created}\n\n*${name}* (${subject})\nCode: \`${code}\``, { parse_mode: 'Markdown' });
        } catch (e) {
            return bot.sendMessage(chatId, "❌ Error creating class.");
        }
    }

    // 3. Menu Options
    if (text === s.menu_ai) {
        session.mode = 'chat';
        return bot.sendMessage(chatId, s.ai_active, { parse_mode: 'Markdown' });
    }

    if (text === s.menu_classes) {
        if (!user) return bot.sendMessage(chatId, s.not_connected);
        const { data: classes } = await supabase.from('classes').select('*');
        const myClasses = classes?.filter(c => c.teacher_id === user.id || (c.students && c.students.includes(user.id))) || [];
        if (myClasses.length === 0) return bot.sendMessage(chatId, "No classes found.");
        let list = `🏫 *${s.menu_classes}*\n\n`;
        myClasses.forEach(c => list += `• *${c.name}* (${c.code})\n`);
        return bot.sendMessage(chatId, list, { parse_mode: 'Markdown' });
    }

    if (text === s.menu_profile) {
        if (!user) return bot.sendMessage(chatId, s.not_connected);
        const p = `👤 *Profile*\n\nName: ${user.first_name} ${user.surname}\nRole: ${user.role.toUpperCase()}\nUser: ${user.username}\nPremium: ${user.is_premium ? '✅' : '❌'}`;
        return bot.sendMessage(chatId, p, { parse_mode: 'Markdown' });
    }

    if (text === s.menu_contact) return bot.sendMessage(chatId, s.contact_info, { parse_mode: 'Markdown' });
    if (text === s.menu_premium) return bot.sendMessage(chatId, s.premium_info, { parse_mode: 'Markdown' });

    if (text === s.menu_teacher) {
        if (!user || (user.role !== 'teacher' && user.role !== 'admin')) return bot.sendMessage(chatId, "❌ Admin/Teacher only.");
        const opts = {
            reply_markup: {
                inline_keyboard: [
                    [{ text: s.btn_create_class, callback_data: "t_create" }],
                    [{ text: s.btn_my_codes, callback_data: "t_codes" }],
                    [{ text: s.btn_how_upload, callback_data: "t_how" }]
                ]
            }
        };
        return bot.sendMessage(chatId, s.teacher_panel, { parse_mode: 'Markdown', ...opts });
    }

    // 4. AI Chat
    if (session.mode === 'chat') {
        bot.sendChatAction(chatId, 'typing');
        try {
            const result = await model.generateContent(text);
            bot.sendMessage(chatId, result.response.text(), { parse_mode: 'Markdown' });
        } catch (e) {
            bot.sendMessage(chatId, s.ai_error);
        }
    }
});

// ─── CALLBACK QUERIES ──────────────────────────────────────────────────────
bot.on('callback_query', async (query) => {
    const chatId = query.message.chat.id;
    const data = query.data;
    const { user, lang } = await getUser(chatId);
    const s = STRINGS[lang];
    const session = userSessions.get(chatId);

    if (data?.startsWith('t_') && (!user || !['teacher','admin'].includes(user.role))) return bot.answerCallbackQuery(query.id,{text:'Teacher access required.'});

    if (data.startsWith('lang_')) {
        const newLang = data.split('_')[1];
        session.lang = newLang;
        if (user) await supabase.from('users').update({ language: newLang }).eq('id', user.id);
        bot.answerCallbackQuery(query.id);
        bot.sendMessage(chatId, STRINGS[newLang].lang_changed, {
            reply_markup: getKeyboard(user, newLang)
        });
    }

    if (data === "t_create") {
        session.step = 'await_class_name';
        bot.sendMessage(chatId, s.create_class_name, { parse_mode: 'Markdown' });
        bot.answerCallbackQuery(query.id);
    }

    if (data === "t_codes") {
        const { data: classes } = await supabase.from('classes').select('name, code').eq('teacher_id', user.id);
        let list = "🔑 *Join Codes*\n\n";
        classes?.forEach(c => list += `• ${c.name}: \`${c.code}\`\n`);
        bot.sendMessage(chatId, list, { parse_mode: 'Markdown' });
        bot.answerCallbackQuery(query.id);
    }

    if (data === "t_how") {
        bot.sendMessage(chatId, s.btn_how_upload + "\n\n1. Web Platform\n2. Select Class\n3. Upload PDF", { parse_mode: 'Markdown' });
        bot.answerCallbackQuery(query.id);
    }
});

console.log('Starting standalone FocusED bot.');
await bot.start();
