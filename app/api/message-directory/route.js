import { NextResponse } from 'next/server';
import { requireAuth, AuthError, authErrorResponse } from '../../lib/serverAuth';
import { loginIdentifier } from '../../lib/login-identifier.mjs';
import { exactMessageUsername } from '../../lib/message-conversations.mjs';

export const dynamic = 'force-dynamic';
export async function GET(req) {
    try {
        const auth = await requireAuth(req);
        const params = new URL(req.url).searchParams;
        const raw = params.get('username'), recipientId = params.get('recipientId');
        let participants = null;
        if (raw === null && recipientId === null && params.get('view') === 'conversations') {
            const { data, error } = await auth.supabase.from('messages').select('from_id,to_id').eq('is_group', false).order('timestamp', { ascending: false }).limit(500);
            if (error) throw new AuthError('Conversation names could not be loaded. Try again.', 503);
            participants = [...new Set((data || []).map(message => message.from_id === auth.profile.id ? message.to_id : message.from_id).filter(id => id && id !== auth.profile.id))];
            if (!participants.length) return NextResponse.json({ contacts: [] }, { headers: { 'Cache-Control': 'private, no-store' } });
        }
        let query = auth.admin.from('users').select('id,first_name,surname,username,avatar,role').is('disabled_at', null).neq('id', auth.profile.id);
        if (raw !== null) {
            let username;
            try { username = exactMessageUsername(raw); } catch (error) { throw new AuthError(error.message, 400); }
            query = query.ilike('username', loginIdentifier(username).pattern).limit(1);
        } else if (recipientId !== null) {
            if (!/^[A-Za-z0-9_-]{1,100}$/.test(recipientId)) throw new AuthError('Choose a valid contact.', 400);
            query = query.eq('id', recipientId).limit(1);
        } else if (participants) query = query.in('id', participants).limit(500);
        else query = query.eq('role', 'admin').order('created_at').limit(1);
        const { data, error } = await query;
        if (error) throw new AuthError('The contact could not be looked up. Try again.', 503);
        const contacts = (data || []).map(person => ({ id: person.id, firstName: person.first_name, surname: person.surname, username: person.username, avatar: person.avatar, role: person.role }));
        return NextResponse.json({ contacts }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) { return authErrorResponse(error); }
}
