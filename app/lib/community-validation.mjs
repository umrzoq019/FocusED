export class CommunityError extends Error { constructor(message, status = 400) { super(message); this.status = status; } }
export const COMMUNITY_PAGE_SIZE = 40;
export const TAG_FONTS = ['system', 'serif', 'mono'];
export function communityInviteCode(value) {
  if (typeof value !== 'string') throw new CommunityError('Enter an invitation code.');
  const code = value.trim().replace(/[\s-]/g, '').toUpperCase();
  if (!/^[A-Z0-9]{16,40}$/.test(code)) throw new CommunityError('Use the complete invitation code from the group owner.');
  return code;
}
export const SOCIAL_FIELDS = [
  ['telegram', 'Telegram', 'https://t.me/'], ['whatsapp', 'WhatsApp', 'https://wa.me/'],
  ['threads', 'Threads', 'https://www.threads.net/@'], ['instagram', 'Instagram', 'https://www.instagram.com/'],
  ['github', 'GitHub', 'https://github.com/'], ['linkedin', 'LinkedIn', 'https://www.linkedin.com/in/'],
  ['x', 'X / Twitter', 'https://x.com/'], ['phone', 'Phone number', 'tel:'], ['website', 'Personal website', null],
];
export function text(value, label, maximum, required = true) {
  if (typeof value !== 'string') throw new CommunityError(`Enter ${label}.`);
  const result = value.trim();
  if ((required && !result) || result.length > maximum || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(result)) throw new CommunityError(`${label} must ${required ? 'contain 1' : 'contain 0'}–${maximum} characters.`);
  return result;
}
export function recordId(value, label = 'Record') {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9_-]{1,200}$/.test(value)) throw new CommunityError(`${label} is invalid.`);
  return value;
}
export function publicLink(value) {
  const trimmed = text(value, 'a link', 1000); let url;
  try { url = new URL(trimmed); } catch { throw new CommunityError('Use a complete HTTPS link.'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.port && url.port !== '443' || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname) || !url.hostname.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label)) || /(^|\.)(localhost|local|internal|invalid|test)$/i.test(url.hostname)) throw new CommunityError('Use a public HTTPS link without account credentials.');
  return url.href;
}
export function normalizeSocialLinks(values) {
  if (!values || typeof values !== 'object' || Array.isArray(values) || Object.keys(values).some(key => !SOCIAL_FIELDS.some(([id]) => id === key))) throw new CommunityError('Choose supported social platforms.');
  const result = {};
  for (const [key, label, prefix] of SOCIAL_FIELDS) {
    if (values[key] == null || values[key] === '') continue;
    const value = text(values[key], label, 1000);
    if (key === 'phone') {
      const phone = value.replace(/[\s()-]/g, '');
      if (!/^\+[1-9]\d{6,14}$/.test(phone)) throw new CommunityError('Phone number must include + and the country code.');
      result[key] = `tel:${phone}`;
    } else if (key === 'whatsapp' && !/^https:/i.test(value)) {
      const phone = value.replace(/[+\s()-]/g, '');
      if (!/^[1-9]\d{6,14}$/.test(phone)) throw new CommunityError('WhatsApp must include a complete international phone number.');
      result[key] = prefix + phone;
    } else if (prefix && !/^https:/i.test(value)) {
      const handle = value.replace(/^@/, '');
      if (!/^[a-zA-Z0-9._-]{1,100}$/.test(handle)) throw new CommunityError(`${label} requires a username or HTTPS profile link.`);
      result[key] = prefix + encodeURIComponent(handle);
    } else result[key] = publicLink(value);
  }
  return result;
}
export function normalizeTag(values) {
  if (!values || typeof values !== 'object' || Array.isArray(values)) throw new CommunityError('Enter tag details.');
  const label = text(values.label, 'Tag name', 32);
  const background = values.background || '#dce9ff', color = values.color || '#183a69', font = values.font || 'system';
  const size = values.size ?? 12, radius = values.radius ?? 8;
  if (![background, color].every(value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)) || !TAG_FONTS.includes(font) || !Number.isInteger(size) || size < 10 || size > 20 || !Number.isInteger(radius) || radius < 0 || radius > 24) throw new CommunityError('Use six-digit colors, an available font, size 10–20 and roundness 0–24.');
  return { label, background, color, font, size, radius };
}
export function normalizeRequest(kind, payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new CommunityError('Enter request details.');
  if (kind === 'group_create') return { name: text(payload.name, 'Group name', 80), description: text(payload.description || '', 'Group description', 2000, false) };
  if (kind === 'group_join') return { reason: text(payload.reason || '', 'Access request', 1000, false) };
  if (kind === 'notice') return { title: text(payload.title, 'Notice title', 160), body: text(payload.body, 'Notice', 10000) };
  if (kind === 'tag') return { label: text(payload.label, 'Requested tag', 32), reason: text(payload.reason || '', 'Tag request reason', 1000, false) };
  throw new CommunityError('Choose a supported request type.');
}
export function messageCursor(value) {
  if (!value) return null;
  const parts = value.split('|');
  if (parts.length !== 2 || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,6})?Z$/.test(parts[0]) || !Number.isFinite(Date.parse(parts[0]))) throw new CommunityError('Message page is invalid.');
  return { time: parts[0], id: recordId(parts[1]) };
}
