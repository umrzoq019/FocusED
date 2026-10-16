import { NextResponse } from 'next/server';
import { requireAuth, AuthError, authErrorResponse } from '../../lib/serverAuth';

export const dynamic = 'force-dynamic';
const noStore = { 'Cache-Control': 'private, no-store' };

export async function GET(req) {
    try {
        const auth = await requireAuth(req);
        const { data, error } = await auth.supabase.from('conversation_preferences').select('conversation_id,hidden_through').eq('user_id', auth.profile.id);
        if (error) throw new AuthError('Your conversation preferences could not be loaded.', 503);
        return NextResponse.json({ hidden: data || [] }, { headers: noStore });
    } catch (error) { return authErrorResponse(error); }
}

export async function POST(req) {
    try {
        const auth = await requireAuth(req);
        let body;
        try { body = await req.json(); } catch { throw new AuthError('Choose a conversation.', 400); }
        if (typeof body?.conversationId !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(body.conversationId) || body.conversationId === auth.profile.id) throw new AuthError('Choose a valid conversation.', 400);
        const target = body.conversationId;
        if (body.action === 'restore') {
            const { error } = await auth.supabase.from('conversation_preferences').delete().eq('user_id', auth.profile.id).eq('conversation_id', target);
            if (error) throw new AuthError('The conversation could not be restored.', 503);
            return NextResponse.json({ success: true }, { headers: noStore });
        }
        if (body.action !== 'hide') throw new AuthError('Choose hide or restore.', 400);
        const [{ data: messages, error: messageError }, { data: groups, error: groupError }] = await Promise.all([
            auth.supabase.from('messages').select('id').or('from_id.eq.' + target + ',to_id.eq.' + target).limit(1),
            auth.supabase.from('community_groups').select('id').eq('id', target).limit(1),
        ]);
        if (messageError || groupError) throw new AuthError('Conversation access could not be verified.', 503);
        if (!messages?.length && !groups?.length) throw new AuthError('This conversation is unavailable.', 404);
        const hiddenThrough = new Date().toISOString();
        const { error } = await auth.supabase.from('conversation_preferences').upsert({ user_id: auth.profile.id, conversation_id: target, hidden_through: hiddenThrough }, { onConflict: 'user_id,conversation_id' });
        if (error) throw new AuthError('The conversation could not be removed. Try again.', 503);
        return NextResponse.json({ success: true, hiddenThrough }, { headers: noStore });
    } catch (error) { return authErrorResponse(error); }
}
