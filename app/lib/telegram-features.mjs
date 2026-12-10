// The one list of FocusED features the Telegram bot and its Mini App offer. Every page in the website sidebar has to be here
// (scripts/test-telegram-features.mjs fails when one is missing), so the bot does not fall behind the platform.
// Opening a page always goes through the website's own sign-in and access rules; nothing here grants access.
export const TELEGRAM_FEATURE_GROUPS = Object.freeze([
    { key: 'study', title: 'Learn', items: [
        { key: 'learn', href: '/courses', title: 'Courses', detail: 'Lessons, worked examples and your progress', icon: 'book', command: 'courses' },
        { key: 'lessons', href: '/learn', title: 'Free lessons', detail: 'Short lessons you can try without an account', icon: 'lightbulb', command: 'learn' },
        { key: 'practice', href: '/exam-prep', title: 'Exam preparation', detail: 'Choose your certificate and practise by topic', icon: 'target' },
        { key: 'resources', href: '/resources', title: 'Free resources', detail: 'Guides and study material to read or download', icon: 'gift', command: 'resources' },
        { key: 'library', href: '/national-library', title: 'National library', detail: 'Books and reading from the school library', icon: 'book', command: 'library' },
        { key: 'cards', href: '/flashcards', title: 'Flashcards', detail: 'Review cards from your enrolled courses', icon: 'cards', command: 'flashcards' },
        { key: 'notes', href: '/notes', title: 'Notes', detail: 'Keep your own notes next to your courses', icon: 'document', command: 'notes' },
        { key: 'plans', href: '/study-plans', title: 'Study plans', detail: 'Plan your weeks and see what is next', icon: 'calendar', command: 'studyplans' },
        { key: 'studyroom', href: '/study-room', title: 'Study room', detail: 'A focused timer and space to work', icon: 'clock', command: 'studyroom' },
    ] },
    { key: 'practice', title: 'Practice and tests', items: [
        { key: 'hub', href: '/mock-exams', title: 'Practice hub', detail: 'Search every module, drill and paper in one place', icon: 'target', command: 'practicehub' },
        { key: 'sat', href: '/mock-exams/sat', title: 'SAT practice centre', detail: 'Skills map, weekly plan, drills and full modules', icon: 'calculator', command: 'sat' },
        { key: 'ielts', href: '/mock-exams/ielts', title: 'IELTS practice centre', detail: 'Reading, listening, writing and speaking practice', icon: 'headphones', command: 'ielts' },
        { key: 'mistakes', href: '/mistake-log', title: 'Mistake log', detail: 'Write down what went wrong and how to fix it', icon: 'warning', command: 'mistakes' },
        { key: 'report', href: '/mock-exams/report', title: 'Mock exam report generator', detail: 'Class and student reports from an answer key (teachers)', icon: 'chart', command: 'report' },
        { key: 'metrics', href: '/metrics', title: 'My metrics', detail: 'Your progress in numbers', icon: 'chart', command: 'metrics' },
        { key: 'archive', href: '/study-archive', title: 'Study archive', detail: 'Everything you have finished, in one place', icon: 'archive', command: 'archive' },
    ] },
    { key: 'tools', title: 'Create and check', items: [
        { key: 'checker', href: '/exam-creator?view=checker', title: 'Check a paper', detail: 'Mark objective answers and review written feedback', icon: 'check' },
        { key: 'creator', href: '/exam-creator', title: 'Create an exam', detail: 'Set chapters, question types and total marks', icon: 'document' },
        { key: 'assistant', href: '/assistant', title: 'AI assistant', detail: 'Ask questions and work through difficult ideas', icon: 'sparkle', command: 'assistant' },
    ] },
    { key: 'people', title: 'Classes and community', items: [
        { key: 'classrooms', href: '/classes', title: 'Classrooms', detail: 'Join lessons, share work and manage your classes', icon: 'users' },
        { key: 'messages', href: '/messages', title: 'Messages', detail: 'Your private conversations and attachments', icon: 'chat' },
        { key: 'community', href: '/community', title: 'Community', detail: 'Study groups, discussion and shared resources', icon: 'users' },
        { key: 'notices', href: '/notices', title: 'Notices', detail: 'Announcements from your school and teachers', icon: 'bell', command: 'notices' },
        { key: 'parent', href: '/parent', title: 'Parent portal', detail: 'Follow your child’s progress (parent accounts)', icon: 'eye', command: 'parent' },
    ] },
    { key: 'future', title: 'University', items: [
        { key: 'university', href: '/university', title: 'University hub', detail: 'Compare universities and plan your applications', icon: 'graduation' },
    ] },
    { key: 'account', title: 'Account and help', items: [
        { key: 'admin', href: '/admin', title: 'Admin hub', detail: 'Manage content, people and settings (administrators only)', icon: 'settings', command: 'admin' },
        { key: 'dashboard', href: '/dashboard', title: 'Dashboard', detail: 'Your home in FocusED', icon: 'dashboard', command: 'dashboard' },
        { key: 'profile', href: '/profile', title: 'Your profile', detail: 'Certificates, social links and account settings', icon: 'user' },
        { key: 'premium', href: '/premium', title: 'Premium', detail: 'Plans, current limits and promotion codes', icon: 'star' },
        { key: 'help', href: '/help', title: 'Help', detail: 'How every feature works', icon: 'info' },
        { key: 'contact', href: '/contact', title: 'Contact', detail: 'Reach the FocusED team', icon: 'mail', command: 'contact' },
        { key: 'install', href: '/install', title: 'Install the app', detail: 'Add FocusED to your phone or computer', icon: 'phone' },
    ] },
]);

export const TELEGRAM_FEATURES = Object.freeze(TELEGRAM_FEATURE_GROUPS.flatMap(group => group.items.map(item => ({ ...item, group: group.key }))));
export const featureGroup = key => TELEGRAM_FEATURE_GROUPS.find(group => group.key === key) || null;
export const featureByCommand = command => TELEGRAM_FEATURES.find(item => item.command === command) || null;
