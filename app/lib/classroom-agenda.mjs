import { canViewExamResults, getExamDeadline, isPaperSubmitted, needsAIGradeReview } from './exam-validation.mjs';

const timestamp = value => {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : null;
};
const priority = { resume: 0, open: 1, upcoming: 2, feedback: 3 };

export function classroomAgenda(classroom, { userId, canManage, now = Date.now() }) {
    const assessments = classroom.summatives || [];
    if (canManage) {
        const enrolled = new Set((classroom.students || []).map(student => student.userId));
        return assessments.flatMap(assessment => {
            const count = Object.entries(assessment.studentPapers || {}).filter(([id, paper]) =>
                enrolled.has(id) && isPaperSubmitted(paper) && (paper.mark == null || needsAIGradeReview(paper))).length;
            return count ? [{ id: assessment.id, name: assessment.name, status: 'review', count }] : [];
        }).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    }

    return assessments.flatMap(assessment => {
        const paper = assessment.studentPapers?.[userId];
        const row = { id: assessment.id, name: assessment.name };
        if (isPaperSubmitted(paper)) {
            return canViewExamResults(assessment, paper, false, now) && paper.mark != null
                ? [{ ...row, status: 'feedback', at: timestamp(paper.submitted_at) }] : [];
        }

        const opens = timestamp(assessment.available_from ?? assessment.availableFrom);
        const timedDeadline = getExamDeadline(assessment, paper);
        const closes = timestamp(assessment.available_until ?? assessment.availableUntil);
        const dates = [timedDeadline, closes].filter(value => value !== null);
        const deadline = dates.length ? Math.min(...dates) : null;
        if (deadline !== null && deadline <= now) return [];
        if (opens !== null && opens > now) return [{ ...row, status: 'upcoming', at: opens }];
        return [{ ...row, status: paper?.started_at ? 'resume' : 'open', at: deadline }];
    }).sort((a, b) => priority[a.status] - priority[b.status] ||
        (a.status === 'feedback' ? (b.at ?? 0) - (a.at ?? 0) : (a.at ?? Infinity) - (b.at ?? Infinity)) ||
        a.name.localeCompare(b.name));
}
