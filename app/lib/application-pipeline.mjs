// Groups the private shortlist into four application stages and works out how
// close each deadline is. Statuses stay the server-validated APPLICATION_STATUSES;
// stages are only a view over them. A submitted application has no one-click
// move: the student records the actual decision (offer, waitlist, declined).

export const PIPELINE_STAGES = Object.freeze([
    { id: 'researching', label: 'Researching', statuses: ['researching'], advanceTo: 'preparing' },
    { id: 'drafting', label: 'Drafting', statuses: ['preparing'], advanceTo: 'submitted' },
    { id: 'submitted', label: 'Submitted', statuses: ['submitted', 'interview'], advanceTo: null },
    { id: 'decision', label: 'Decision', statuses: ['offer', 'waitlist', 'declined', 'enrolled'], advanceTo: null },
]);

export const STATUS_LABELS = Object.freeze({ researching: 'Researching', preparing: 'Drafting', submitted: 'Submitted', interview: 'Interview', offer: 'Offer', waitlist: 'Waitlist', declined: 'Declined', enrolled: 'Enrolled' });

export const stageOf = status => PIPELINE_STAGES.find(stage => stage.statuses.includes(status)) || PIPELINE_STAGES[0];

const DAY = 86400000;
const dayNumber = value => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
    if (!match) return null;
    const time = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return Number.isFinite(time) ? Math.round(time / DAY) : null;
};
export const localToday = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

/** Days until a YYYY-MM-DD deadline and how urgent it is. Past deadlines are only urgent before submission. */
export function deadlineInfo(deadline, today, status = 'researching') {
    const due = dayNumber(deadline), now = dayNumber(today);
    if (due === null || now === null) return null;
    const days = due - now, open = ['researching', 'preparing'].includes(status);
    const text = days === 0 ? 'Due today' : days === 1 ? 'Due tomorrow' : days > 1 ? `${days} days left` : `${-days} day${days === -1 ? '' : 's'} ago`;
    const level = !open ? 'done' : days < 0 ? 'overdue' : days <= 14 ? 'soon' : 'later';
    return { days, text: open && days < 0 ? `Overdue by ${-days} day${days === -1 ? '' : 's'}` : text, level };
}

export function applicationPipeline(shortlist, today) {
    const rows = (Array.isArray(shortlist) ? shortlist : []).filter(row => row && (row.name || row.universityId));
    const items = rows.map(row => ({ id: row.id, name: row.name || 'Unnamed university', programme: row.programme || '', status: row.status, stage: stageOf(row.status).id, deadline: row.deadline || '', due: deadlineInfo(row.deadline, today, row.status) }));
    const byDeadline = (a, b) => (a.due?.days ?? Infinity) - (b.due?.days ?? Infinity) || a.name.localeCompare(b.name);
    const stages = PIPELINE_STAGES.map(stage => ({ ...stage, items: items.filter(item => item.stage === stage.id).sort(byDeadline) }));
    const upcoming = items.filter(item => item.due && ['overdue', 'soon', 'later'].includes(item.due.level)).sort(byDeadline).slice(0, 3);
    const missingDeadline = items.filter(item => !item.due && ['researching', 'drafting'].includes(item.stage)).length;
    return { total: items.length, stages, upcoming, missingDeadline };
}

// Calendar export (RFC 5545). One all-day event per open application with a
// future deadline, with reminders two weeks and two days before. UIDs are
// stable, so importing the file again updates events instead of duplicating them.
const icsText = value => String(value).replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const encoder = new TextEncoder();
/** Folds a content line at 75 octets without splitting a UTF-8 character. */
export function foldIcsLine(line) {
    const parts = [];
    let current = '', size = 0;
    for (const char of line) {
        const bytes = encoder.encode(char).length, limit = parts.length ? 74 : 75;
        if (size + bytes > limit) { parts.push(current); current = ''; size = 0; }
        current += char; size += bytes;
    }
    parts.push(current);
    return parts.join('\r\n ');
}
const compactDate = day => day.replace(/-/g, '');
const nextDay = day => { const [y, m, d] = day.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10); };

export function deadlineEvents(shortlist, today) {
    return applicationPipeline(shortlist, today).stages.flatMap(stage => stage.items)
        .filter(item => item.due && ['soon', 'later'].includes(item.due.level))
        .sort((a, b) => a.due.days - b.due.days || a.name.localeCompare(b.name));
}

export function deadlineCalendar(shortlist, today, now = new Date(), origin = 'https://focused-edu.vercel.app') {
    const events = deadlineEvents(shortlist, today);
    if (!events.length) return null;
    const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FocusED//University hub//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:FocusED application deadlines'];
    for (const item of events) {
        const title = `Application deadline: ${item.name}`;
        const details = [item.programme && `Programme: ${item.programme}`, `Status: ${STATUS_LABELS[item.status] || item.status}`, 'Confirm the exact date and time zone on the official admissions page.', `Track it at ${origin}/university`].filter(Boolean).join('\n');
        lines.push('BEGIN:VEVENT', `UID:${icsText(item.id)}-deadline@focused-edu.vercel.app`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${compactDate(item.deadline)}`, `DTEND;VALUE=DATE:${compactDate(nextDay(item.deadline))}`,
            `SUMMARY:${icsText(title)}`, `DESCRIPTION:${icsText(details)}`, `URL:${origin}/university`, 'TRANSP:TRANSPARENT');
        for (const [days, label] of [[14, 'in two weeks'], [2, 'in two days']]) {
            if (item.due.days > days) lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `TRIGGER:-P${days}D`, `DESCRIPTION:${icsText(`${item.name} application is due ${label}`)}`, 'END:VALARM');
        }
        lines.push('END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    return { count: events.length, text: lines.map(foldIcsLine).join('\r\n') + '\r\n' };
}
