export const videos = {
    tour: {
        title: 'The full FocusED walkthrough',
        shortTitle: 'Full platform tour',
        duration: '10:38',
        seconds: 637.8,
        description: 'Follow a teaching workflow from creating a paper to checking work and running a classroom. Then explore lessons, exam practice and the tools that connect them.',
        file: '/media/focused-full-tour-2026-11.mp4',
        captions: '/media/focused-full-tour-2026-11-en.vtt',
        poster: '/media/focused-full-tour-2026-11-poster.jpg',
        width: 1920,
        height: 1080,
        size: '35.6 MB',
    },
    launch: {
        title: 'Meet FocusED',
        shortTitle: 'Launch film',
        duration: '1:22',
        seconds: 82.2,
        description: 'A quick introduction to one workspace for studying, preparing for exams and teaching. See the exam creator, checker, online classroom and study tools in action.',
        file: '/media/focused-launch-2026-11.mp4',
        captions: '/media/focused-launch-2026-11-en.vtt',
        poster: '/media/focused-launch-2026-11-poster.jpg',
        width: 1080,
        height: 1920,
        size: '5.5 MB',
    },
};

export const chapters = [
    { start: 0, title: 'One connected teaching workflow' },
    { start: 43.745, title: 'Exam creator: scope, questions and marking' },
    { start: 121.785, title: 'Exam checker and question-level feedback' },
    { start: 197.465, title: 'Online classroom, assignments and lesson board' },
    { start: 271.665, title: 'Lessons, visual explanations and topic practice' },
    { start: 358.165, title: 'IELTS Reading' },
    { start: 379.945, title: 'IELTS Listening' },
    { start: 402.605, title: 'IELTS Writing' },
    { start: 429.105, title: 'SAT practice and integrated Desmos' },
    { start: 459.505, title: 'Uzbek national preparation' },
    { start: 485.465, title: 'Notes, flashcards, focus tools and FocusED AI' },
    { start: 517.2, title: 'University research and applications' },
    { start: 550.725, title: 'Community and approved parent access' },
    { start: 566.525, title: 'Dynamic course and question authoring' },
    { start: 583.845, title: 'Administration and permissions' },
    { start: 601.025, title: 'Languages, mobile and installation' },
    { start: 623.725, title: 'Choose your next task' },
];

export function chapterAt(seconds) {
    let index = 0;
    while (index + 1 < chapters.length && chapters[index + 1].start <= seconds) index += 1;
    return index;
}

export function formatTime(seconds) {
    const whole = Math.floor(seconds);
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
