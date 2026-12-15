'use client';
import AICost from '../components/AICost';

import { useRef, useEffect, useState } from 'react';
import { useTutor } from '../lib/useTutor';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { IconAI } from '../components/AppIcons';
import { FOCUSED_AI_MODES, FOCUSED_AI_MODE_COPY, openingQuestion } from '../lib/focused-ai.mjs';
import { localStudyRecord, takePendingAsk } from '../lib/focused-ai-client.mjs';
import styles from './assistant.module.css';

const COPY = {
    en: {
        title: 'FocusED AI', lead: 'Explains questions, grades writing and finds the topics costing you marks.',
        modes: 'What do you need?', newChat: 'New conversation', saved: 'Saved conversations', delete: 'Delete',
        premiumNote: 'Your conversations save automatically. Continue from another device.', freeNote: 'Free conversations stay in this visit. Premium adds private saved history.',
        message: 'Message FocusED AI', placeholder: 'Ask about a topic, a question or your plan…', send: 'Send', retry: 'Retry message', perMessage: 'per message',
        verify: 'FocusED AI can be wrong. Check important facts against your notes or mark scheme.',
        loaded: 'Working on', clear: 'Clear',
        modeHelp: {
            tutor: 'Ask anything you are studying. FocusED AI explains, checks your reasoning and quizzes you.',
            explain: 'Paste a question and your answer. FocusED AI explains why each option is right or wrong.',
            hint: 'Stuck? Get one hint at a time. The answer stays hidden until you ask for it.',
            grader: 'Paste an IELTS task or a personal statement. You get an estimated band or line-by-line feedback.',
            coach: 'FocusED AI reads your saved mistakes and practice results and plans what to drill next.',
        },
        question: 'Question', questionHint: 'Paste the full question, including any data or passage.', options: 'Answer options (optional)', optionsHint: 'One option per line.',
        yourAnswer: 'Your answer (optional)', markScheme: 'Mark scheme or correct answer (optional)', explainNow: 'Explain this question', hintNow: 'Give me a hint',
        taskType: 'Writing type', task: 'Task or prompt', essay: 'Your writing', words: 'words', gradeNow: 'Grade my writing',
        types: { 'ielts-task-2': 'IELTS Writing Task 2', 'ielts-task-1': 'IELTS Writing Task 1', statement: 'Personal statement', essay: 'Application essay' },
        coachNow: 'Find my weak spots', coachNote: 'Uses mistakes and practice results saved to your account and this browser. Nothing is shared.',
        suggestions: ['Explain cellular respiration simply', 'Quiz me on quadratic functions', 'How should I plan IELTS Task 2 in 40 minutes?'],
        empty: 'How can FocusED AI help today?',
    },
    uz: {
        title: 'FocusED AI', lead: 'Savollarni tushuntiradi, yozma ishlarni baholaydi va ball yo‘qotayotgan mavzularni topadi.',
        modes: 'Sizga nima kerak?', newChat: 'Yangi suhbat', saved: 'Saqlangan suhbatlar', delete: 'O‘chirish',
        premiumNote: 'Suhbatlaringiz avtomatik saqlanadi. Boshqa qurilmada davom ettiring.', freeNote: 'Bepul suhbatlar shu tashrifda qoladi. Premium saqlangan tarixni qo‘shadi.',
        message: 'FocusED AI’ga xabar', placeholder: 'Mavzu, savol yoki rejangiz haqida so‘rang…', send: 'Yuborish', retry: 'Qayta yuborish', perMessage: 'har bir xabar',
        verify: 'FocusED AI xato qilishi mumkin. Muhim faktlarni konspekt yoki baholash mezoni bilan tekshiring.',
        loaded: 'Ishlanmoqda', clear: 'Tozalash',
        modeHelp: {
            tutor: 'O‘rganayotgan har qanday mavzu haqida so‘rang. FocusED AI tushuntiradi va mulohazangizni tekshiradi.',
            explain: 'Savol va javobingizni joylang. FocusED AI har bir variant nega to‘g‘ri yoki noto‘g‘ri ekanini tushuntiradi.',
            hint: 'Qiynaldingizmi? Bittadan maslahat oling. Javob siz so‘ramaguningizcha yashirin qoladi.',
            grader: 'IELTS topshirig‘i yoki shaxsiy bayonni joylang. Taxminiy band yoki qatorma-qator fikr olasiz.',
            coach: 'FocusED AI saqlangan xatolaringiz va natijalaringizni o‘qib, keyingi mashqni rejalashtiradi.',
        },
        question: 'Savol', questionHint: 'Savolni to‘liq, ma’lumot yoki matni bilan joylang.', options: 'Javob variantlari (ixtiyoriy)', optionsHint: 'Har qatorda bitta variant.',
        yourAnswer: 'Javobingiz (ixtiyoriy)', markScheme: 'Baholash mezoni yoki to‘g‘ri javob (ixtiyoriy)', explainNow: 'Savolni tushuntirish', hintNow: 'Maslahat bering',
        taskType: 'Yozma ish turi', task: 'Topshiriq', essay: 'Matningiz', words: 'so‘z', gradeNow: 'Yozganimni baholash',
        types: { 'ielts-task-2': 'IELTS Writing Task 2', 'ielts-task-1': 'IELTS Writing Task 1', statement: 'Shaxsiy bayon', essay: 'Ariza esse' },
        coachNow: 'Zaif tomonlarimni topish', coachNote: 'Hisobingiz va shu brauzerda saqlangan xatolar hamda natijalardan foydalanadi. Hech narsa ulashilmaydi.',
        suggestions: ['Hujayra nafasini sodda tushuntiring', 'Kvadrat funksiyalar bo‘yicha savol bering', 'IELTS Task 2 ni 40 daqiqada qanday rejalashtiraman?'],
        empty: 'FocusED AI bugun qanday yordam bersin?',
    },
    ru: {
        title: 'FocusED AI', lead: 'Разбирает вопросы, оценивает письменные работы и находит темы, на которых вы теряете баллы.',
        modes: 'Что нужно?', newChat: 'Новый разговор', saved: 'Сохранённые разговоры', delete: 'Удалить',
        premiumNote: 'Разговоры сохраняются автоматически. Продолжайте на другом устройстве.', freeNote: 'Бесплатные разговоры остаются в этом визите. Premium добавляет сохранённую историю.',
        message: 'Сообщение для FocusED AI', placeholder: 'Спросите о теме, вопросе или плане…', send: 'Отправить', retry: 'Повторить', perMessage: 'за сообщение',
        verify: 'FocusED AI может ошибаться. Сверяйте важные факты с конспектом или критериями.',
        loaded: 'В работе', clear: 'Убрать',
        modeHelp: {
            tutor: 'Спрашивайте о любой теме. FocusED AI объясняет, проверяет рассуждения и задаёт вопросы.',
            explain: 'Вставьте вопрос и свой ответ. FocusED AI объяснит, почему каждый вариант верен или неверен.',
            hint: 'Застряли? Получайте по одной подсказке. Ответ скрыт, пока вы сами не попросите.',
            grader: 'Вставьте задание IELTS или мотивационное письмо. Получите примерный балл или построчный разбор.',
            coach: 'FocusED AI изучит сохранённые ошибки и результаты и составит план тренировки.',
        },
        question: 'Вопрос', questionHint: 'Вставьте вопрос целиком, вместе с данными или текстом.', options: 'Варианты ответа (необязательно)', optionsHint: 'По одному варианту в строке.',
        yourAnswer: 'Ваш ответ (необязательно)', markScheme: 'Критерии или правильный ответ (необязательно)', explainNow: 'Разобрать вопрос', hintNow: 'Дать подсказку',
        taskType: 'Тип работы', task: 'Задание', essay: 'Ваш текст', words: 'слов', gradeNow: 'Оценить текст',
        types: { 'ielts-task-2': 'IELTS Writing Task 2', 'ielts-task-1': 'IELTS Writing Task 1', statement: 'Мотивационное письмо', essay: 'Эссе для поступления' },
        coachNow: 'Найти слабые места', coachNote: 'Использует ошибки и результаты из вашего аккаунта и этого браузера. Ничего не передаётся другим.',
        suggestions: ['Объясните клеточное дыхание просто', 'Проверьте меня по квадратичным функциям', 'Как спланировать IELTS Task 2 за 40 минут?'],
        empty: 'Чем FocusED AI может помочь сегодня?',
    },
};
COPY.ko = { ...COPY.en, lead: '문제를 해설하고, 글쓰기를 채점하고, 점수를 잃는 주제를 찾아 줍니다.', modes: '무엇이 필요하세요?', newChat: '새 대화', message: 'FocusED AI에게 메시지', send: '보내기', empty: '오늘 FocusED AI가 무엇을 도와드릴까요?', explainNow: '이 문제 해설', hintNow: '힌트 받기', gradeNow: '내 글 채점', coachNow: '약점 찾기' };
COPY.zh = { ...COPY.en, lead: '讲解题目、批改写作，并找出让你失分的知识点。', modes: '你需要什么？', newChat: '新对话', message: '给 FocusED AI 发消息', send: '发送', empty: '今天 FocusED AI 能帮你什么？', explainNow: '讲解这道题', hintNow: '给我提示', gradeNow: '批改我的写作', coachNow: '找出弱项' };

const wordCount = value => (value.trim().match(/\S+/g) || []).length;
const messageText = message => message.parts ? message.parts.filter(part => part.type === 'text' || part.type === 'reasoning').map(part => part.text).join('') : message.content;

export default function AssistantPage() {
    const { user } = useAuth();
    const { language } = useLanguage();
    const copy = COPY[language] || COPY.en, modeCopy = FOCUSED_AI_MODE_COPY[language] || FOCUSED_AI_MODE_COPY.en;

    const [input, setInput] = useState('');
    const [mode, setMode] = useState('tutor');
    const [context, setContext] = useState(null);
    const [form, setForm] = useState({ prompt: '', options: '', selected: '', markScheme: '', taskType: 'ielts-task-2', task: '', essay: '' });
    const actor = user?.id || '', owner = useRef(actor), inputOwner = useRef(actor), attempt = useRef(0), sending = useRef(false), pendingRead = useRef(false);
    if (owner.current !== actor) { owner.current = actor; attempt.current++; sending.current = false; }
    useEffect(() => { inputOwner.current = actor; setInput(''); setContext(null); }, [actor]);
    useEffect(() => () => { attempt.current++; }, []);
    const visibleInput = inputOwner.current === actor ? input : '';

    const { messages, sendMessage, status, error: tutorError, history, premium, saveNotice, openConversation, newConversation, deleteConversation } = useTutor();
    const isLoading = status === 'submitted' || status === 'streaming';
    const messagesEndRef = useRef(null);

    const studyRecord = chosen => {
        if (chosen !== 'coach') return undefined;
        try { return localStudyRecord(window.localStorage, actor); } catch { return undefined; }
    };

    const send = async (text, chosenMode = mode, chosenContext = context, restore = false) => {
        if (owner.current !== actor || !text.trim() || isLoading || sending.current) return false;
        const version = ++attempt.current;
        const current = () => owner.current === actor && attempt.current === version;
        sending.current = true;
        try {
            await sendMessage({ role: 'user', content: text }, { mode: chosenMode, context: chosenContext || undefined, studyRecord: studyRecord(chosenMode) });
            return true;
        } catch (error) {
            console.error('Failed to send message:', error);
            if (restore && current()) setInput(text);
            return false;
        } finally { if (current()) sending.current = false; }
    };

    const handleSubmit = async event => {
        if (event) event.preventDefault();
        if (owner.current !== actor || inputOwner.current !== actor || !input.trim()) return;
        const text = input;
        setInput('');
        await send(text, mode, context, true);
    };

    const start = (chosenMode, chosenContext) => {
        newConversation();
        setMode(chosenMode);
        setContext(chosenContext);
        send(openingQuestion(chosenMode, chosenContext, language), chosenMode, chosenContext);
    };

    // A question card on a page without the floating panel hands its request over here.
    useEffect(() => {
        if (pendingRead.current || !actor) return;
        pendingRead.current = true;
        let pending = null;
        try { pending = takePendingAsk(window.sessionStorage); } catch { pending = null; }
        if (pending && FOCUSED_AI_MODES.includes(pending.mode) && pending.context) { start(pending.mode, pending.context); return; }
        // "Drill my weak topics" links land here with ?coach=1 and start the coach straight away.
        const params = new URLSearchParams(window.location.search);
        if (params.get('coach') === '1') {
            window.history.replaceState(null, '', window.location.pathname);
            start('coach', null);
        }
    }, [actor]);

    useEffect(() => { if (messages.length) messagesEndRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' }); }, [messages]);

    const field = key => event => setForm(current => ({ ...current, [key]: event.target.value }));
    const chooseMode = next => { setMode(next); setContext(null); };
    const submitQuestion = event => {
        event.preventDefault();
        if (!form.prompt.trim()) return;
        start(mode, { label: copy.question, prompt: form.prompt, options: form.options.split('\n').map(line => line.trim()).filter(Boolean), selected: form.selected, markScheme: mode === 'hint' ? '' : form.markScheme });
    };
    const submitWriting = event => {
        event.preventDefault();
        if (!form.essay.trim()) return;
        start('grader', { exam: form.taskType.startsWith('ielts') ? 'IELTS' : 'University application', label: copy.types[form.taskType], task: form.task || copy.types[form.taskType], essay: form.essay });
    };
    const conversation = messages.length > 0 || status === 'submitted';

    return <div className={styles.page}>
        <header className={styles.header}>
            <span className={styles.mark} aria-hidden="true"><IconAI size={26} /></span>
            <div><h1>{copy.title}</h1><p>{copy.lead}</p></div>
        </header>

        <div className={styles.layout}>
            <aside className={styles.side}>
                <h2 id="focused-ai-modes" className={styles.sideHeading}>{copy.modes}</h2>
                <div className={styles.modes} role="radiogroup" aria-labelledby="focused-ai-modes">
                    {FOCUSED_AI_MODES.map(value => <button key={value} type="button" role="radio" aria-checked={mode === value} className={styles.mode} onClick={() => chooseMode(value)} disabled={isLoading}>
                        <strong>{modeCopy[value]}</strong><span>{copy.modeHelp[value]}</span>
                    </button>)}
                </div>
                <div className={styles.history}>
                    <button className="btn btn-secondary btn-sm" onClick={() => { newConversation(); setContext(null); }} disabled={isLoading}>{copy.newChat}</button>
                    <p>{premium ? copy.premiumNote : copy.freeNote}</p>
                    {premium && history.length > 0 && <details><summary>{copy.saved} ({history.length})</summary><ul>{history.map(chat => <li key={chat.id}><button className={styles.historyItem} disabled={isLoading} onClick={() => openConversation(chat.id)}>{chat.title}</button><button className={styles.historyDelete} disabled={isLoading} aria-label={`${copy.delete} ${chat.title}`} onClick={() => deleteConversation(chat.id)}>×</button></li>)}</ul></details>}
                    {saveNotice && <p role="status">{saveNotice}</p>}
                </div>
            </aside>

            <section className={styles.main} aria-label={copy.title}>
                {context && <div className={styles.context}><span>{copy.loaded}: <strong>{context.label || context.exam || modeCopy[mode]}</strong></span><button type="button" onClick={() => setContext(null)}>{copy.clear}</button></div>}
                <div className={styles.thread} aria-live="polite">
                    {!conversation && (mode === 'explain' || mode === 'hint') && <form className={styles.tool} onSubmit={submitQuestion}>
                        <p className={styles.toolLead}>{copy.modeHelp[mode]}</p>
                        <label>{copy.question}<textarea rows={6} maxLength={4000} value={form.prompt} onChange={field('prompt')} aria-describedby="fa-question-hint" /></label>
                        <small id="fa-question-hint">{copy.questionHint}</small>
                        <label>{copy.options}<textarea rows={3} maxLength={2400} value={form.options} onChange={field('options')} aria-describedby="fa-options-hint" /></label>
                        <small id="fa-options-hint">{copy.optionsHint}</small>
                        <label>{copy.yourAnswer}<input value={form.selected} maxLength={4000} onChange={field('selected')} /></label>
                        {mode === 'explain' && <label>{copy.markScheme}<textarea rows={3} maxLength={6000} value={form.markScheme} onChange={field('markScheme')} /></label>}
                        <div><button type="submit" className="btn btn-primary" disabled={isLoading || !form.prompt.trim()}>{mode === 'hint' ? copy.hintNow : copy.explainNow}</button></div>
                    </form>}
                    {!conversation && mode === 'grader' && <form className={styles.tool} onSubmit={submitWriting}>
                        <p className={styles.toolLead}>{copy.modeHelp.grader}</p>
                        <label>{copy.taskType}<select value={form.taskType} onChange={field('taskType')}>{Object.entries(copy.types).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
                        <label>{copy.task}<textarea rows={3} maxLength={2000} value={form.task} onChange={field('task')} /></label>
                        <label>{copy.essay}<textarea rows={12} maxLength={12000} value={form.essay} onChange={field('essay')} aria-describedby="fa-word-count" /></label>
                        <small id="fa-word-count">{wordCount(form.essay)} {copy.words}</small>
                        <div><button type="submit" className="btn btn-primary" disabled={isLoading || !form.essay.trim()}>{copy.gradeNow}</button></div>
                    </form>}
                    {!conversation && mode === 'coach' && <div className={styles.tool}>
                        <p className={styles.toolLead}>{copy.modeHelp.coach}</p>
                        <p className={styles.note}>{copy.coachNote}</p>
                        <div><button type="button" className="btn btn-primary" disabled={isLoading} onClick={() => start('coach', null)}>{copy.coachNow}</button></div>
                    </div>}
                    {!conversation && mode === 'tutor' && <div className={styles.empty}>
                        <h2>{copy.empty}</h2><p>{copy.modeHelp.tutor}</p>
                        <div className={styles.suggestions}>{copy.suggestions.map(text => <button key={text} type="button" onClick={() => setInput(text)}>{text}</button>)}</div>
                    </div>}
                    {messages.map(message => <div key={message.id} className={styles.message} data-role={message.role === 'user' ? 'user' : 'assistant'}>
                        {message.role !== 'user' && <span className={styles.avatar} aria-hidden="true"><IconAI size={18} /></span>}
                        <div className={styles.bubble}>{messageText(message)}</div>
                    </div>)}
                    {status === 'submitted' && <div className={styles.message} data-role="assistant"><span className={styles.avatar} aria-hidden="true"><IconAI size={18} /></span><div className={styles.bubble}><span className="spinner" style={{ width: 18, height: 18 }} /></div></div>}
                    <div ref={messagesEndRef} />
                </div>

                {tutorError && <div role="alert" className={styles.error}><span>{tutorError}</span>{visibleInput.trim() && <button type="button" className="btn btn-outline btn-sm" onClick={handleSubmit} disabled={isLoading}>{copy.retry}</button>}</div>}
                {(conversation || mode === 'tutor') && <form className={styles.composer} onSubmit={handleSubmit}>
                    <textarea value={visibleInput} rows={2} onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent?.isComposing) handleSubmit(event); }} aria-label={copy.message} placeholder={copy.placeholder} disabled={isLoading} maxLength={8000} />
                    <button type="submit" className="btn btn-primary" disabled={isLoading || !visibleInput.trim()}>{copy.send}</button>
                </form>}
                <p className={styles.footnote}><AICost feature="chat" /> {copy.perMessage}. {copy.verify}</p>
            </section>
        </div>
    </div>;
}
