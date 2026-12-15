// Text helpers shared by the FocusED Telegram bots. No network access.

export const TASHKENT_OFFSET_MINUTES = 5 * 60; // Asia/Tashkent has no daylight saving time.

export function escapeHtml(value) {
    return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const UZBEK_WORDS = ['va', 'uchun', 'bilan', 'kerak', 'qanday', 'yangi', 'darslar', 'darslik', 'imtihon', 'mavjud', 'emas', 'hamda', 'endi', 'bugun', 'savol', 'javob', 'bepul', 'kurslar', 'mashq', 'mashqlar', 'tayyorlov', 'boshlang', 'barcha', 'qiling', 'oching'];
const UZBEK_APOSTROPHE = /(?:^|[^a-z])(?:o|g)[‘’ʻʼ'`]\p{L}/iu;

/** Channel posts are English only. Returns null when the text passes, or a reason. */
export function englishOnlyProblem(text) {
    const plain = String(text || '').replace(/https?:\/\/\S+/g, ' ').replace(/@\w+/g, ' ');
    if (/\p{Script=Cyrillic}/u.test(plain)) return 'it contains Cyrillic text';
    if (/[\p{Script=Hangul}\p{Script=Han}\p{Script=Arabic}]/u.test(plain)) return 'it contains non-English script';
    if (UZBEK_APOSTROPHE.test(plain)) return 'it looks like Uzbek (o‘ / g‘ spelling)';
    const words = new Set(plain.toLowerCase().match(/\p{L}+/gu) || []);
    const hits = UZBEK_WORDS.filter(word => words.has(word));
    if (hits.length >= 2) return 'it looks like Uzbek (' + hits.slice(0, 3).join(', ') + ')';
    return null;
}

/** Lesson markdown to readable Telegram plain text. */
export function markdownToPlain(markdown) {
    const lines = String(markdown || '').replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    for (const raw of lines) {
        let line = raw.trimEnd();
        if (/^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(line)) continue; // table separator
        if (/^\s*\|.*\|\s*$/.test(line)) line = line.trim().replace(/^\||\|$/g, '').split('|').map(cell => cell.trim()).join(' · ');
        line = line.replace(/^#{1,6}\s+/, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/__(.+?)__/g, '$1')
            .replace(/(^|\s)\*(\S[^*]*?)\*(?=\s|$|[.,;:])/g, '$1$2').replace(/`([^`]+)`/g, '$1')
            .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '$1 ($2)')
            .replace(/^(\s*)[-*]\s+/, '$1• ');
        out.push(line);
    }
    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** Split text into pages no longer than max characters, preferring paragraph breaks. */
export function paginate(text, max = 3500) {
    const pages = [];
    let rest = String(text || '').trim();
    while (rest.length > max) {
        let cut = rest.lastIndexOf('\n\n', max);
        if (cut < max * 0.5) cut = rest.lastIndexOf('\n', max);
        if (cut < max * 0.5) cut = rest.lastIndexOf(' ', max);
        if (cut <= 0) cut = max;
        pages.push(rest.slice(0, cut).trim());
        rest = rest.slice(cut).trim();
    }
    if (rest) pages.push(rest);
    return pages;
}

export function clip(text, max) {
    const value = String(text || '').trim();
    return value.length <= max ? value : value.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
}

/** Tashkent wall-clock parts for an instant. */
export function tashkentParts(ms = Date.now()) {
    const local = new Date(ms + TASHKENT_OFFSET_MINUTES * 60000);
    return { date: local.toISOString().slice(0, 10), hour: local.getUTCHours(), minute: local.getUTCMinutes() };
}

/** Parse "YYYY-MM-DD HH:MM" or "HH:MM" (next occurrence) in Tashkent time. */
export function parseTashkentTime(input, now = Date.now()) {
    const value = String(input || '').trim();
    let match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})$/.exec(value);
    let ms;
    if (match) {
        const [, y, mo, d, h, mi] = match.map(Number);
        if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return null;
        ms = Date.UTC(y, mo - 1, d, h, mi) - TASHKENT_OFFSET_MINUTES * 60000;
        if (new Date(ms + TASHKENT_OFFSET_MINUTES * 60000).getUTCDate() !== d) return null;
    } else if ((match = /^(\d{1,2}):(\d{2})$/.exec(value))) {
        const h = Number(match[1]), mi = Number(match[2]);
        if (h > 23 || mi > 59) return null;
        const today = tashkentParts(now).date;
        ms = Date.parse(today + 'T00:00:00Z') + (h * 60 + mi - TASHKENT_OFFSET_MINUTES) * 60000;
        if (ms <= now) ms += 86400000;
    } else return null;
    return ms;
}

export function formatTashkent(ms) {
    const local = new Date(ms + TASHKENT_OFFSET_MINUTES * 60000).toISOString();
    return local.slice(0, 10) + ' ' + local.slice(11, 16) + ' Tashkent';
}
