// The public support address. Set NEXT_PUBLIC_SUPPORT_EMAIL to a monitored mailbox (for example one on the FocusED domain).
// The existing address stays as the fallback so messages are never sent to a mailbox nobody reads.
export const CONTACT_RECIPIENT = (process.env.NEXT_PUBLIC_SUPPORT_EMAIL || '').trim().toLowerCase().match(/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/)?.[0] || 'umrzoqprimqulov48@gmail.com';
export const CONTACT_COLUMNS = 'id,user_id,sender_name,sender_email,subject,message,created_at,delivery_status,provider_id,sent_at,admin_status';
const text = (value, name, min, max) => {
    if (typeof value !== 'string') throw new Error(`Enter ${name}.`);
    const normalized = value.replace(/\r\n/g, '\n').trim();
    if (normalized.length < min || normalized.length > max || /\u0000/.test(normalized)) throw new Error(`${name} must contain ${min}–${max} characters.`);
    return normalized;
};
export function validateContact(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Enter valid contact details.');
    if (input.website) throw new Error('Leave the website field empty.');
    const email = text(input.email, 'your email address', 3, 254).toLowerCase();
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || /[\r\n]/.test(email)) throw new Error('Enter a valid reply email address.');
    const id = input.requestId;
    if (typeof id !== 'string' || !/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id)) throw new Error('Refresh the form and try again.');
    const subject = text(input.subject, 'a subject', 3, 160);
    if (/[\r\n]/.test(subject)) throw new Error('Use one line for the subject.');
    return { id, sender_name: text(input.name, 'your name', 2, 100), sender_email: email, subject, message: text(input.message, 'a message', 10, 8000) };
}
export function contactMailto(input = {}) {
    const parameters = new URLSearchParams({ subject: input.subject || 'FocusED enquiry', body: [input.name ? `Name: ${input.name}` : '', input.email ? `Reply email: ${input.email}` : '', '', input.message || ''].filter((value, index) => value || index === 2).join('\n') });
    return `mailto:${CONTACT_RECIPIENT}?${parameters.toString().replaceAll('+', '%20')}`;
}
export async function deliverContact(admin, id, settings = {}, fetcher = fetch) {
    const key = settings.key;
    const from = settings.from;
    if (!key || !from) return { deliveryStatus: 'queued', configured: false };
    const { data: row, error } = await admin.from('contact_requests').update({ delivery_status: 'sending' }).eq('id', id).in('delivery_status', ['queued', 'failed']).select(CONTACT_COLUMNS).maybeSingle();
    if (error) throw new Error('Email delivery could not be started. The saved message remains in the inbox.');
    if (!row) return { deliveryStatus: 'unchanged', configured: true };
    let response;
    try {
        response = await fetcher('https://api.resend.com/emails', {
            method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': `focused-contact-${row.id}` },
            signal: AbortSignal.timeout(12_000), body: JSON.stringify({ from, to: [CONTACT_RECIPIENT], reply_to: row.sender_email, subject: `FocusED: ${row.subject}`, text: `From: ${row.sender_name}\nReply email: ${row.sender_email}\nReference: ${row.id}\n\n${row.message}` }),
        });
    } catch {
        await admin.from('contact_requests').update({ delivery_status: 'uncertain' }).eq('id', id).eq('delivery_status', 'sending');
        return { deliveryStatus: 'uncertain', configured: true };
    }
    let body; try { body = await response.json(); } catch { body = null; }
    const accepted = response.ok && typeof body?.id === 'string' && body.id.length <= 200;
    const status = accepted ? 'sent' : response.ok ? 'uncertain' : 'failed';
    const { error: savedError } = await admin.from('contact_requests').update({ delivery_status: status, ...(accepted ? { provider_id: body.id, sent_at: new Date().toISOString() } : {}) }).eq('id', id).eq('delivery_status', 'sending');
    if (savedError) return { deliveryStatus: 'uncertain', configured: true };
    return { deliveryStatus: status, configured: true };
}
