import { mockAnswerCorrect } from './mock-exam.mjs';
import { gradeClass, MAX_QUESTIONS, normaliseSkill } from './mock-report.mjs';
import { assessmentHref, assessmentLanguage, assessmentTopics, assessmentTracks } from './uzbekistan-assessments.mjs';
import { SITE_ORIGIN } from './public-site.mjs';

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

// SAT module practice: one row per question; the answer text never leaves the page.
export function satReportItems(questions, attempt, isCorrect) {
    return questions.map(question => {
        const answer = String(attempt.answers?.[question.id] ?? '');
        const answered = Boolean(answer.trim());
        return {
            topic: String(question.unitKey || '').replaceAll('-', ' '), subtopic: question.skill,
            correct: answered && Boolean(isCorrect(question, answer)), answered,
        };
    });
}

// Short listening drills: `results` is scoreListening output (one row per question).
export function listeningReportItems(questions, results, topic) {
    return questions.map((question, index) => {
        const answered = Boolean(String(results[index]?.response ?? '').trim());
        return { topic, subtopic: question.skill || '', correct: answered && Boolean(results[index]?.correct), answered };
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
        const assessmentGrade = typeof data.assessmentGrade === 'string' && Object.hasOwn(assessmentTracks, data.assessmentGrade)
            ? data.assessmentGrade : undefined;
        return { title: data.title.trim().slice(0, 100), finishedAt: data.finishedAt, items, assessmentGrade };
    } catch { return null; }
}

export function createPracticeReport(snapshot, name, generalTopic, language = 'en') {
    const locale = assessmentLanguage(language);
    const track = assessmentTracks[snapshot.assessmentGrade];
    const title = track?.title[locale] || snapshot.title;
    const key = { questions: snapshot.items.map((item, index) => ({
        label: String(index + 1), topic: (track && assessmentTopics[item.topic]?.[locale]) || item.topic || generalTopic,
        subtopic: item.subtopic, skill: item.skill,
        type: 'choice', options: ['1', '0'], answers: ['1'],
    })) };
    const given = snapshot.items.map(item => item.answered ? item.correct ? '1' : '0' : '');
    return {
        key, graded: gradeClass(key, [{ name, answers: given }]), date: tzc.format(new Date(snapshot.finishedAt)), title,
        practiceUrl: track ? SITE_ORIGIN + assessmentHref(snapshot.assessmentGrade) : undefined,
    };
}
