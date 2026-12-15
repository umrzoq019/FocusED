import assert from 'node:assert/strict';
import { deadlineCalendar, deadlineEvents, foldIcsLine } from '../app/lib/application-pipeline.mjs';

let passed = 0;
const test = (name, run) => { run(); passed++; console.log('PASS ' + name); };
const today = '2026-12-15', now = new Date('2026-12-15T10:00:00.000Z');
const shortlist = [
    { id: 'a1', name: 'Seoul National University', programme: 'Economics, B.A.', status: 'preparing', deadline: '2027-01-10' },
    { id: 'a2', name: 'Imperial College London', status: 'researching', deadline: '2026-12-16' },
    { id: 'a3', name: 'Late, Overdue; College', status: 'researching', deadline: '2026-12-01' },
    { id: 'a4', name: 'Submitted University', status: 'submitted', deadline: '2027-01-01' },
    { id: 'a5', name: 'No Date Institute', status: 'researching', deadline: '' },
];

test('only open applications with a deadline today or later become events, nearest first', () => {
    assert.deepEqual(deadlineEvents(shortlist, today).map(item => item.id), ['a2', 'a1']);
    assert.equal(deadlineCalendar([], today, now), null);
    assert.equal(deadlineCalendar([shortlist[2], shortlist[3]], today, now), null);
});

test('calendar is valid RFC 5545 with all-day events, stable UIDs and CRLF endings', () => {
    const calendar = deadlineCalendar(shortlist, today, now, 'https://focused-edu.vercel.app');
    assert.equal(calendar.count, 2);
    const text = calendar.text;
    assert.ok(text.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'));
    assert.ok(text.endsWith('END:VCALENDAR\r\n'));
    assert.equal(text.replace(/\r\n/g, '').includes('\n'), false, 'no bare LF');
    assert.match(text, /UID:a1-deadline@focused-edu\.vercel\.app\r\n/);
    assert.match(text, /DTSTART;VALUE=DATE:20270110\r\nDTEND;VALUE=DATE:20270111\r\n/);
    assert.match(text, /DTSTAMP:20261215T100000Z\r\n/);
    assert.equal((text.match(/BEGIN:VEVENT/g) || []).length, 2);
    for (const line of text.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, 'line too long: ' + line);
});

test('reminders are only added when they still lie in the future', () => {
    const text = deadlineCalendar(shortlist, today, now).text.replace(/\r\n /g, '');
    const [, imperial, seoul] = text.split('BEGIN:VEVENT');
    assert.equal((seoul.match(/BEGIN:VALARM/g) || []).length, 2);
    assert.match(seoul, /TRIGGER:-P14D/);
    assert.equal((imperial.match(/BEGIN:VALARM/g) || []).length, 0);
});

test('text values are escaped and month ends roll over', () => {
    const calendar = deadlineCalendar([{ id: 'x', name: 'Comma, Semi; Back\\slash', status: 'researching', deadline: '2027-02-28' }], today, now);
    const text = calendar.text.replace(/\r\n /g, '');
    assert.match(text, /SUMMARY:Application deadline: Comma\\, Semi\; Back\\\\slash\r\n/);
    assert.match(text, /DTEND;VALUE=DATE:20270301/);
    assert.match(text, /DESCRIPTION:Status: Researching\\nConfirm/);
});

test('folding never splits a multi-byte character', () => {
    const line = 'SUMMARY:' + 'Oʻzbekiston Milliy universiteti — '.repeat(6);
    const folded = foldIcsLine(line);
    assert.equal(folded.replace(/\r\n /g, ''), line);
    for (const part of folded.split('\r\n')) assert.ok(new TextEncoder().encode(part).length <= 75);
});

console.log(`${passed} deadline calendar tests passed`);
