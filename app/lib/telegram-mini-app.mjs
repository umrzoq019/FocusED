// Public destinations only. Telegram launch data is never an account credential.
export const TELEGRAM_APP_PATH = '/telegram';
export const TELEGRAM_APP_DESTINATIONS = Object.freeze([
    { key:'learn', href:'/courses', title:'Courses', detail:'Lessons, worked examples and your progress', icon:'book' },
    { key:'speaking', href:'/mock-exams/speaking', title:'IELTS Speaking', detail:'Practise one part or a full mock', icon:'target' },
    { key:'practice', href:'/exam-prep', title:'Exam preparation', detail:'Choose your certificate and practise by topic', icon:'target' },
    { key:'checker', href:'/exam-creator?view=checker', title:'Check a paper', detail:'Mark objective answers and review written feedback', icon:'check' },
    { key:'creator', href:'/exam-creator', title:'Create an exam', detail:'Set chapters, question types and total marks', icon:'file' },
    { key:'cards', href:'/flashcards', title:'Flashcards', detail:'Review cards from your enrolled courses', icon:'cards' },
    { key:'classrooms', href:'/classes', title:'Classrooms', detail:'Join lessons, share work and manage your classes', icon:'users' },
    { key:'university', href:'/university', title:'University hub', detail:'Compare universities and plan your applications', icon:'graduation' },
    { key:'assistant', href:'/assistant', title:'FocusED AI', detail:'Explain questions, grade writing and plan what to practise', icon:'sparkle' },
    { key:'community', href:'/community', title:'Community', detail:'Study groups, discussion and shared resources', icon:'users' },
    { key:'messages', href:'/messages', title:'Messages', detail:'Your private conversations and attachments', icon:'message' },
    { key:'profile', href:'/profile', title:'Your profile', detail:'Certificates, social links and account settings', icon:'user' },
    { key:'premium', href:'/premium', title:'Premium', detail:'Plans, current limits and promotion codes', icon:'star' },
]);

export function wantsTelegramBridge(pathname, hash, remembered) {
    return pathname === TELEGRAM_APP_PATH || remembered === '1' || /(?:^#|&)tgWebApp(?:Data|Platform|Version)=/.test(hash || '');
}

export function telegramDestination(value) {
    return TELEGRAM_APP_DESTINATIONS.find(item => item.key === value)?.href || TELEGRAM_APP_PATH;
}
