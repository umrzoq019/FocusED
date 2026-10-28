export const ROUTE_FEATURES = {
    '/courses': 'access_courses', '/exam-creator': 'access_exam_creator',
    '/assistant': 'access_ai_assistant', '/study-plans': 'access_ai_assistant', '/flashcards': 'access_flashcards',
    '/study-room': 'access_study_room', '/university': 'access_university_hub',
    '/messages': 'access_community', '/community/archive': 'access_university_hub', '/community': 'access_community',
    '/classes': 'access_classrooms', '/classroom': 'access_classrooms',
};

export function canAccess(user, permissions, path) {
    if (!user || user.role === 'admin') return true;
    const route = Object.keys(ROUTE_FEATURES).find(route => path.startsWith(route));
    if (!route) return true;
    const setting = permissions.find(item => item.role === user.role && item.feature_key === ROUTE_FEATURES[route]);
    return setting?.enabled !== false;
}
