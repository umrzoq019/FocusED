export const CLASS_SESSION_COLUMNS = 'id,class_id,title,description,meeting_url,starts_at,ends_at,status,created_at,updated_at';
export const CLASS_SESSION_PAGE_SIZE = 50;

export class ClassSessionError extends Error {
    constructor(message, status = 400) { super(message); this.status = status; }
}

export function sessionRecordId(value, label = 'Session') {
    if (typeof value !== 'string' || !value.trim() || value.length > 200 || /[\s\u0000-\u001f\u007f/\\?#]/.test(value)) {
        throw new ClassSessionError(`${label} ID is invalid.`);
    }
    return value;
}

export function validateMeetingUrl(value) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > 2048 || /[\s\\\u0000-\u001f\u007f]/.test(value.trim())) {
        throw new ClassSessionError('Enter a valid HTTPS meeting link, up to 2,048 characters.');
    }
    let url;
    try { url = new URL(value.trim()); } catch { throw new ClassSessionError('Enter a valid HTTPS meeting link.'); }
    const host = url.hostname.toLowerCase().replace(/\.$/, '');
    if (url.protocol !== 'https:' || url.username || url.password || (url.port && url.port !== '443') ||
        !host.includes('.') || /^\d+(\.\d+){3}$/.test(host) || host.includes(':') ||
        /(^|\.)(localhost|local|internal|test|invalid)$/.test(host) ||
        !/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(host) || host.split('.').some(label => !label || label.startsWith('-') || label.endsWith('-'))) {
        throw new ClassSessionError('Use an HTTPS link on a public meeting service, without login credentials in the URL.');
    }
    return url.href;
}

function dateTime(value, label) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) {
        throw new ClassSessionError(`${label} must include a valid date, time and timezone.`);
    }
    const timestamp = Date.parse(value);
    const year = Number(value.slice(0, 4));
    const month = Number(value.slice(5, 7));
    const day = Number(value.slice(8, 10));
    const days = month >= 1 && month <= 12 ? new Date(Date.UTC(year, month, 0)).getUTCDate() : 0;
    if (!Number.isFinite(timestamp) || year < 2000 || year > 2100 || timestamp < Date.UTC(2000, 0, 1) || timestamp >= Date.UTC(2101, 0, 1) || day < 1 || day > days ||
        Number(value.slice(11, 13)) > 23 || Number(value.slice(14, 16)) > 59 || (value[16] === ':' && Number(value.slice(17, 19)) > 59)) {
        throw new ClassSessionError(`${label} is not a valid date and time.`);
    }
    return new Date(timestamp).toISOString();
}

export function normalizeClassSession(input, existing = null) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new ClassSessionError('Enter the session details.');
    const read = (camel, snake) => Object.hasOwn(input, camel) ? input[camel] : Object.hasOwn(input, snake) ? input[snake] : existing?.[snake];
    const title = read('title', 'title');
    const description = read('description', 'description') ?? '';
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 160) throw new ClassSessionError('Enter a session title, up to 160 characters.');
    if (typeof description !== 'string' || description.length > 4000) throw new ClassSessionError('Keep the session description within 4,000 characters.');
    const startsAt = dateTime(read('startsAt', 'starts_at'), 'Start');
    const endsAt = dateTime(read('endsAt', 'ends_at'), 'End');
    if (Date.parse(endsAt) <= Date.parse(startsAt) || Date.parse(endsAt) - Date.parse(startsAt) > 86_400_000) {
        throw new ClassSessionError('End the session after its start, within 24 hours.');
    }
    const status = read('status', 'status') ?? 'scheduled';
    if (!['scheduled', 'cancelled'].includes(status)) throw new ClassSessionError('Choose Scheduled or Cancelled.');
    return { title: title.trim(), description: description.trim(), meeting_url: validateMeetingUrl(read('meetingUrl', 'meeting_url')), starts_at: startsAt, ends_at: endsAt, status };
}

export function canManageClassSessions(profile, classroom) {
    if (!profile || profile.disabled_at || !classroom) return false;
    if (profile.role === 'admin') return profile.is_primary_admin === true || profile.isPrimaryAdmin === true || profile.admin_permissions == null || profile.admin_permissions.can_manage_classes === true;
    return profile.role === 'teacher' && classroom.teacher_id === profile.id;
}

export function classSessionState(session, now = Date.now()) {
    if (session?.status === 'cancelled') return 'cancelled';
    const starts = Date.parse(session?.starts_at);
    const ends = Date.parse(session?.ends_at);
    if (!Number.isFinite(starts) || !Number.isFinite(ends) || ends <= starts) return 'unavailable';
    if (now >= ends) return 'finished';
    return now >= starts ? 'live' : 'upcoming';
}

export function canJoinClassSession(session, now = Date.now()) {
    if (!['upcoming', 'live'].includes(classSessionState(session, now))) return false;
    try { validateMeetingUrl(session.meeting_url); return true; } catch { return false; }
}
