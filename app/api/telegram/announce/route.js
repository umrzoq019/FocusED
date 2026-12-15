import { NextResponse } from 'next/server';
import { telegramUpload } from '../../../../scripts/lib/telegram-api.mjs';
import { verifyGithubOidc } from '../../../lib/github-oidc.mjs';
import { FOCUSED_ORIGIN } from '../../../lib/focused-study-bot.mjs';
import { getAdminClient } from '../../../lib/serverAuth';
import { channelChatId, channelUrl } from '../../../lib/telegram-daily.mjs';
import { englishOnlyProblem } from '../../../lib/telegram-text.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Release announcements: the announce-update workflow screenshots the updated
// page after the production deploy and sends it here. Only that workflow on
// main can call this, proven by a GitHub OIDC token bound to the commit.
export const ANNOUNCE_AUDIENCE = 'focused-telegram-announce';
const fail = (error, status) => NextResponse.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request) {
    const token = process.env.TELEGRAM_AUTOMATION_BOT_TOKEN;
    if (!token) return fail('Publishing bot is not configured.', 503);
    let claims;
    try {
        claims = await verifyGithubOidc((request.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''), {
            audience: ANNOUNCE_AUDIENCE, repository: 'umrzoq019/FocusED', ref: 'refs/heads/main',
            workflowPath: '.github/workflows/announce-update.yml', eventName: 'push',
        });
    } catch { return fail('Unauthorized.', 401); }

    let form;
    try { form = await request.formData(); } catch { return fail('Send multipart form data.', 400); }
    const caption = String(form.get('caption') || '').trim(), path = String(form.get('path') || '/'), sha = String(form.get('sha') || ''), image = form.get('image');
    if (sha !== claims.sha) return fail('The commit does not match the workflow run.', 400);
    if (!caption || caption.length > 1000) return fail('The caption must be 1–1000 characters.', 400);
    const problem = englishOnlyProblem(caption);
    if (problem) return fail('Channel posts are English only: ' + problem + '.', 422);
    if (!/^\/[A-Za-z0-9\-._~/?=&%]*$/.test(path) || path.startsWith('//') || path.length > 200) return fail('Invalid page path.', 400);
    if (!(image instanceof Blob) || image.size < 1000 || image.size > 4_000_000 || !['image/jpeg', 'image/png'].includes(image.type)) return fail('Attach a JPEG or PNG screenshot under 4 MB.', 400);

    const admin = getAdminClient(), key = 'api_telegram_announce_' + sha.slice(0, 12);
    const { error: claimError } = await admin.from('system_settings').insert({ key, value: 'pending' });
    if (claimError?.code === '23505') return NextResponse.json({ state: 'duplicate' });
    if (claimError) return fail('The announcement could not be reserved.', 503);

    const upload = new FormData();
    upload.set('chat_id', channelChatId);
    upload.set('caption', caption);
    upload.set('photo', image, 'focused-update.' + (image.type === 'image/png' ? 'png' : 'jpg'));
    upload.set('reply_markup', JSON.stringify({ inline_keyboard: [[{ text: 'See it on FocusED', url: FOCUSED_ORIGIN + path }]] }));
    try {
        const result = await telegramUpload(token, 'sendPhoto', upload);
        await admin.from('system_settings').update({ value: String(result.message_id) }).eq('key', key);
        return NextResponse.json({ state: 'posted', url: channelUrl + '/' + result.message_id });
    } catch (error) {
        if (error.telegramRejected) await admin.from('system_settings').delete().eq('key', key).eq('value', 'pending');
        return fail('Telegram did not accept the announcement.', 502);
    }
}
