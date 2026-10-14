const listFields = ['extracurriculars', 'certificates', 'majors', 'safetyUnis', 'reachUnis', 'hardReachUnis', 'testScores'];

export function normalizeUniversityJourney(value = {}) {
    const journey = { ...value, aiRecommendations: typeof value.aiRecommendations === 'string' ? value.aiRecommendations : '' };
    for (const field of listFields) journey[field] = Array.isArray(value[field]) ? value[field] : [];
    return journey;
}

export function universityJourneyPayload(value, userId) {
    if (!userId) throw new Error('Sign in to save your university plan.');
    const journey = normalizeUniversityJourney(value);
    return {
        user_id: userId,
        extracurriculars: journey.extracurriculars,
        certificates: journey.certificates,
        majors: journey.majors,
        safety_unis: journey.safetyUnis,
        reach_unis: journey.reachUnis,
        hard_reach_unis: journey.hardReachUnis,
        test_scores: journey.testScores,
        ai_recommendations: journey.aiRecommendations,
        updated_at: new Date().toISOString(),
    };
}

// Store completion markers in the existing roadmap text so they survive cloud
// refreshes without a second, disconnected checklist or a new schema field.
export function roadmapChecklist(text = '') {
    return text.split('\n').flatMap((line, lineIndex) => {
        const match = /^(\s*[-*]\s+)(?:\[([ xX])\]\s*)?(.+?)\s*$/.exec(line);
        return match ? [{ lineIndex, task: match[3], done: /x/i.test(match[2] || '') }] : [];
    }).slice(0, 10);
}

export function toggleRoadmapTask(text, lineIndex) {
    const lines = text.split('\n');
    const task = roadmapChecklist(text).find(item => item.lineIndex === lineIndex);
    if (!task) return text;
    const prefix = /^(\s*[-*]\s+)/.exec(lines[lineIndex])[1];
    lines[lineIndex] = `${prefix}[${task.done ? ' ' : 'x'}] ${task.task}`;
    return lines.join('\n');
}
