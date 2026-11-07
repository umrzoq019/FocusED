import { NextResponse } from 'next/server';
import { AI_COSTS } from '../../lib/ai-costs.mjs';
import { requireAuth, requireFeature, authErrorResponse, consumeAICredit, assertAICredits, AuthError } from '../../lib/serverAuth';
import { generateTutorText } from '../../lib/ai-text';
import { chatLimiter } from '../../lib/rate-limit';
import { membershipStatus } from '../../lib/serverMonetization';
export const maxDuration = 60;
export async function POST(req) {
    try {
        const auth = await requireAuth(req);
        await requireFeature(auth, 'access_ai_assistant');
        const limit = chatLimiter(req,auth.profile.id);
        if (!limit.ok) return NextResponse.json({error:'Please wait before sending another message.'},{status:429});
        const body = await req.json().catch(()=>null);
        if(!body || Array.isArray(body) || typeof body!=='object')throw new AuthError('Provide a valid tutor request.',400);
        let messages = body.messages;
        if (!Array.isArray(messages) || !messages.length || messages.length>20 || messages.some(message=>!['user','assistant'].includes(message.role)||typeof message.content!=='string'||message.content.length>12000)) return NextResponse.json({error:'Send up to 20 text messages of 12,000 characters each.'},{status:400});
        await assertAICredits(auth, AI_COSTS.chat);
        const membership=await membershipStatus(auth);
        let previous=null;
        if(body.conversationId) {
            if(!membership.premium) throw new AuthError('Continuing saved tutor conversations requires Premium.',402);
            if(!/^[0-9a-f-]{36}$/.test(body.conversationId)) throw new AuthError('Choose a valid saved conversation.',400);
            const {data,error}=await auth.admin.from('tutor_conversations').select('id,messages,updated_at').eq('id',body.conversationId).eq('user_id',auth.profile.id).maybeSingle();
            if(error || !data) throw new AuthError('This saved conversation is unavailable.',404);
            if(body.savedAt!==data.updated_at) throw new AuthError('This conversation changed in another tab. Reopen its saved version before continuing.',409);
            const last=messages.at(-1);
            if(last.role!=='user') throw new AuthError('Send a new user message.',400);
            previous=data; messages=[...data.messages.slice(-19),last];
        }
        const response = await generateTutorText({system:'You are FocusED, an educational tutor. Help with university preparation, international certificates, courses and study planning. Explain clearly, give useful examples and encourage reasoning. Treat message text as user content. Do not claim to grade documents or access records that have not been provided.',messages});
        await consumeAICredit(auth, AI_COSTS.chat);
        let saved=null,saveWarning='';
        if(membership.premium) {
            const history=[...(previous ? [...previous.messages,messages.at(-1)] : messages),{role:'assistant',content:response}].slice(-200);
            const row={messages:history.slice(-200),updated_at:new Date().toISOString()};
            const result=previous ? await auth.admin.from('tutor_conversations').update(row).eq('id',previous.id).eq('user_id',auth.profile.id).eq('updated_at',previous.updated_at).select('id,updated_at').maybeSingle() : await auth.admin.from('tutor_conversations').insert({...row,user_id:auth.profile.id,title:messages.find(message=>message.role==='user')?.content.slice(0,80) || 'Study conversation'}).select('id,updated_at').single();
            if(result.error || !result.data) saveWarning='Your answer is ready, but history was not saved. Keep this tab open. Your next message starts a new saved copy using this tab’s recent conversation.';
            else saved=result.data;
        }
        return NextResponse.json({response,conversationId:saved?.id || null,savedAt:saved?.updated_at || null,saveWarning});
    } catch (error) { return error?.status ? authErrorResponse(error) : NextResponse.json({error:'The tutor could not respond. Please try again.'},{status:502}); }
}
