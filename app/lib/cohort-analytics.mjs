// Class-wide progress across every summative, for the teacher's Reports tab:
// average and completion per test, each student's scores over time, and who needs attention.
import { buildClassroomReport } from './classroom-report.mjs';

const when = summative => String(summative?.availableFrom || summative?.createdAt || summative?.dueDate || '');

/** Summatives oldest first, so trends read left to right. */
export function orderedSummatives(summatives = []) {
    return [...summatives].sort((a, b) => when(a).localeCompare(when(b)) || String(a.name || '').localeCompare(String(b.name || '')));
}

/**
 * `practice` maps userId → { thisWeek, lastWeek } correct practice answers (optional).
 * A student needs attention when their latest score is under `threshold`, it fell by 10 or
 * more points since their previous test, or they missed the two most recent tests.
 */
export function cohortOverview(summatives = [], students = [], { threshold = 50, practice = {} } = {}) {
    const ordered = orderedSummatives(summatives);
    const reports = ordered.map(summative => ({ summative, report: buildClassroomReport(summative, students) }));
    const tests = reports.map(({ summative, report }) => {
        const submitted = report.graded.length;
        return {
            id: summative.id, name: summative.name || 'Summative',
            average: submitted ? report.graded[0].classAverage : null,
            submitted, size: students.length,
            completion: students.length ? Math.round(submitted / students.length * 100) : 0,
        };
    });
    const rows = students.map(student => {
        const scores = reports.map(({ report }) => report.graded.find(row => row.id === student.userId)?.percent ?? null);
        const taken = scores.filter(score => score !== null);
        const latest = taken.at(-1) ?? null, previous = taken.length > 1 ? taken.at(-2) : null;
        const change = latest !== null && previous !== null ? latest - previous : null;
        const missedRecent = tests.length >= 2 && scores.slice(-2).every(score => score === null);
        const reasons = [];
        if (latest !== null && latest < threshold) reasons.push(`Latest score ${latest}%`);
        if (change !== null && change <= -10) reasons.push(`Down ${Math.abs(change)} points`);
        if (missedRecent) reasons.push('Missed the last two tests');
        const activity = practice[student.userId] || null;
        return { id: student.userId, name: student.name || 'Student', scores, latest, change, taken: taken.length, reasons, practice: activity };
    });
    const averages = tests.map(test => test.average).filter(value => value !== null);
    const classChange = averages.length > 1 ? averages.at(-1) - averages[0] : null;
    const completion = tests.length ? Math.round(tests.reduce((sum, test) => sum + test.completion, 0) / tests.length) : null;
    const practising = rows.filter(row => (row.practice?.thisWeek || 0) > 0).length;
    return {
        tests, rows,
        latestAverage: averages.at(-1) ?? null, classChange, completion,
        attention: rows.filter(row => row.reasons.length).sort((a, b) => b.reasons.length - a.reasons.length || (a.latest ?? 101) - (b.latest ?? 101)),
        practising,
    };
}

/** A short message a teacher can paste into a group chat to invite students. */
export function inviteMessage({ className = 'our class', code, origin = 'https://focused-edu.vercel.app' }) {
    const link = `${origin}/classes?join=${encodeURIComponent(code)}`;
    return `Join ${className} on FocusED: ${link}\nOr open Classrooms → Join a class and enter the code ${code}.`;
}
