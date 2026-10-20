export const WORKSPACE_FOCUSES = Object.freeze([
    { id: 'all', label: 'All learning', href: '/exam-prep' },
    { id: 'sat', label: 'SAT', href: '/exam-prep/sat', examType: 'SAT' },
    { id: 'ielts', label: 'IELTS', href: '/exam-prep/ielts', examType: 'IELTS' },
    { id: 'a-level', label: 'AS / A level', href: '/exam-prep/a-level', examType: 'A-level' },
    { id: 'ap', label: 'AP', href: '/exam-prep/ap', examType: 'AP' },
    { id: 'igcse', label: 'IGCSE', href: '/exam-prep/igcse', examType: 'IGCSE' },
    { id: 'university', label: 'University preparation', href: '/university' },
]);

export function workspaceFocus(id) {
    return WORKSPACE_FOCUSES.find(focus => focus.id === id) || WORKSPACE_FOCUSES[0];
}

export function focusForPath(path = '') {
    if (path === '/university' || path.startsWith('/university/')) return 'university';
    const slug = path.match(/^\/exam-prep\/([^/]+)(?:\/|$)/)?.[1];
    return WORKSPACE_FOCUSES.some(focus => focus.id === slug) ? slug : null;
}

export function focusStorageKey(userId) {
    return 'focused_workspace_focus_v1:' + encodeURIComponent(String(userId || 'guest'));
}

export function focusCourses(focusId, courses, subjects, links) {
    const selected = workspaceFocus(focusId);
    if (!selected.examType) return courses;
    const subjectIds = new Set(subjects.filter(subject => subject.examType === selected.examType).map(subject => subject.id));
    const courseIds = new Set(links.filter(link => subjectIds.has(link.subjectId)).map(link => link.courseId));
    return courses.filter(course => courseIds.has(course.id));
}

export const focusLabels = {
    en: { label: 'Your focus', all: 'All learning', university: 'University preparation', open: 'Open focus', checker: 'Exam checker', prepare: 'Study & practice', choose: 'Choose a focus' },
    uz: { label: 'Yo‘nalishingiz', all: 'Barcha ta’lim', university: 'Universitetga tayyorgarlik', open: 'Yo‘nalishni ochish', checker: 'Imtihonni tekshirish', prepare: 'Darslar va mashqlar', choose: 'Yo‘nalishni tanlang' },
    ru: { label: 'Моё направление', all: 'Все направления', university: 'Поступление в университет', open: 'Открыть направление', checker: 'Проверка работ', prepare: 'Уроки и практика', choose: 'Выберите направление' },
    ko: { label: '학습 분야', all: '전체 학습', university: '대학 입학 준비', open: '분야 열기', checker: '답안 채점', prepare: '학습 및 연습', choose: '학습 분야 선택' },
    zh: { label: '学习方向', all: '全部学习', university: '大学申请准备', open: '打开学习方向', checker: '试卷批改', prepare: '学习与练习', choose: '选择学习方向' },
};
