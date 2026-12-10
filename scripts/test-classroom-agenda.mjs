import test from 'node:test';
import assert from 'node:assert/strict';
import { classroomAgenda } from '../app/lib/classroom-agenda.mjs';

const now = Date.parse('2026-12-10T10:00:00Z');
const at = minutes => new Date(now + minutes * 60_000).toISOString();
const assessment = (id, fields = {}) => ({ id, name: id, ...fields });
const ownPaper = fields => ({ learner: fields });
const studentAgenda = summatives => classroomAgenda({ summatives }, { userId: 'learner', canManage: false, now });

test('The learner agenda uses the earliest effective deadline and excludes expired attempts', () => {
    const rows = studentAgenda([
        assessment('Later', { available_until: at(40) }),
        assessment('Upcoming', { available_from: at(20), available_until: at(30) }),
        assessment('Draft', { available_until: at(60), time_limit: 30, studentPapers: ownPaper({ started_at: at(-15) }) }),
        assessment('Past timer', { time_limit: 10, studentPapers: ownPaper({ started_at: at(-10) }) }),
        assessment('Past close', { available_until: at(0) }),
        assessment('Open soonest', { available_until: at(10) }),
        assessment('No date'),
    ]);
    assert.deepEqual(rows.map(({ id, status, at: time }) => [id, status, time]), [
        ['Draft', 'resume', now + 15 * 60_000],
        ['Open soonest', 'open', now + 10 * 60_000],
        ['Later', 'open', now + 40 * 60_000],
        ['No date', 'open', null],
        ['Upcoming', 'upcoming', now + 20 * 60_000],
    ]);
});

test('A learner sees only their own released confirmed feedback, including a zero mark', () => {
    const submission = { is_submitted: true, submitted_at: at(-10), mark: 0 };
    const rows = studentAgenda([
        assessment('Ready', { results_mode: 'immediate', studentPapers: ownPaper(submission) }),
        assessment('After close', { results_mode: 'after_close', available_until: at(-1), studentPapers: ownPaper(submission) }),
        assessment('Manual private', { results_visible: false, studentPapers: ownPaper(submission) }),
        assessment('After close waiting', { results_mode: 'after_close', available_until: at(1), studentPapers: ownPaper(submission) }),
        assessment('Provisional', { results_visible: true, studentPapers: ownPaper({ ...submission, is_ai_submission: true }) }),
        assessment('Other student', { available_until: at(-1), results_visible: true, studentPapers: { other: submission } }),
    ]);
    assert.deepEqual(rows.map(({ id, status }) => [id, status]), [['After close', 'feedback'], ['Ready', 'feedback']]);
});

test('The teacher queue counts pending and provisional work from enrolled students only', () => {
    const submitted = { submitted_at: at(-25) };
    const summatives = [
        assessment('One', { studentPapers: { first: submitted } }),
        assessment('Two', { studentPapers: { first: submitted, second: { ...submitted, mark: 7, grading_method: 'ai' } } }),
        assessment('None', { studentPapers: { first: { ...submitted, mark: 0 }, second: { started_at: at(-30) }, former: submitted } }),
    ];
    const rows = classroomAgenda({ summatives, students: [{ userId: 'first' }, { userId: 'second' }] },
        { userId: 'teacher', canManage: true, now });
    assert.deepEqual(rows, [
        { id: 'Two', name: 'Two', status: 'review', count: 2 },
        { id: 'One', name: 'One', status: 'review', count: 1 },
    ]);
});
