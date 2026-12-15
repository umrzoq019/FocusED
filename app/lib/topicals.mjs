// Search and topic filters shared by the Cambridge topical practice pages.
export function filterTopics(topics, query, topicId) {
    const terms = String(query || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
    return topics.filter(topic => {
        const searchText = (topic.title + ' ' + topic.keywords).toLowerCase();
        return (!topicId || topic.id === topicId) && terms.every(term => searchText.includes(term));
    });
}

export const topicMarks = topic => topic.structured.parts.reduce((total, part) => total + part.points.length, 0);

// Groups topics by level ("AS Level", "A Level") in syllabus order; one group when no levels are set.
export function topicGroups(topics) {
    const groups = [];
    for (const topic of topics) {
        const label = topic.level || '';
        const group = groups.find(item => item.label === label);
        if (group) group.topics.push(topic); else groups.push({ label, topics: [topic] });
    }
    return groups;
}
