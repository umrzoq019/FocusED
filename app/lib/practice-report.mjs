import { mockAnswerCorrect } from './mock-exam.mjs';
import { gradeClass, MAX_QUESTIONS, normaliseSkill } from './mock-report.mjs';

const ttl = 60 * 60 * 1000;
const tzc = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit' });
export const practiceReportKey = actor => 'focused:practice-report:v1:' + encodeURIComponent(actor);

export function objectiveReportItems(exam, answers) {
    return exam.questions.flatMap(question => {
        const answer = answers[question.id];
        const correct = mockAnswerCorrect(question, answer);
        if (correct === null) return [];
        return [{ topic: question.domain, subtopic: question.skill, correct, answered: Boolean(String(answer ?? '').trim()) }];
    });
}

export function readPracticeReport(raw, at = Date.now()) {
    try {
        if (typeof raw !== 'string' || !raw.length || raw.length > 100000) return null;
        const data = JSON.parse(raw);
        if (!data || typeof data.title !== 'string' || !data.title.trim() || !Array.isArray(data.items) ||
            !data.items.length || data.items.length > MAX_QUESTIONS ||
            !Number.isFinite(data.openedAt) || data.openedAt > at || at - data.openedAt > ttl ||
            !Number.isFinite(data.finishedAt) || data.finishedAt < 0 || data.finishedAt > data.openedAt) return null;
        const items = data.items.map(row => {
            if (!row || typeof row.answered !== 'boolean' || typeof row.correct !== 'boolean' || row.correct && !row.answered) throw new Error();
            return {
                topic: typeof row.topic === 'string' ? row.topic.trim().slice(0, 160) : '',
                subtopic: typeof row.subtopic === 'string' ? row.subtopic.trim().slice(0, 160) : '',
                skill: normaliseSkill(row.skill), correct: row.correct, answered: row.answered,
            };
        });
        return { title: data.title.trim().slice(0, 100), finishedAt: data.finishedAt, items };
    } catch { return null; }
}

export function createPracticeReport(snapshot, name, generalTopic) {
    const key = { questions: snapshot.items.map((item, index) => ({
        label: String(index + 1), topic: item.topic || generalTopic, subtopic: item.subtopic, skill: item.skill,
        type: 'choice', options: ['1', '0'], answers: ['1'],
    })) };
    const given = snapshot.items.map(item => item.answered ? item.correct ? '1' : '0' : '');
    return { key, graded: gradeClass(key, [{ name, answers: given }]), date: tzc.format(new Date(snapshot.finishedAt)) };
}
