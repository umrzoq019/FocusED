import { NextResponse } from 'next/server';
import { AI_COSTS } from '../../lib/ai-costs.mjs';
import { requireAuth, requireFeature, authErrorResponse, consumeAICredit, assertAICredits, AuthError } from '../../lib/serverAuth';
import { generateTutorText, streamTutorText } from '../../lib/ai-text';
import { chatLimiter } from '../../lib/rate-limit';
import { membershipStatus } from '../../lib/serverMonetization';
import { TUTOR_STREAM_TYPE } from '../../lib/tutor-stream.mjs';
import { FOCUSED_AI_MODES, buildSystemPrompt, cleanContext, performanceSummary } from '../../lib/focused-ai.mjs';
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
        if (!Array.isArray(messages) || !messages.length || messages.length>20 || messages.some(message=>!message||!['user','assistant'].includes(message.role)||typeof message.content!=='string'||message.content.length>12000) || messages.at(-1).role !== 'user' || !messages.at(-1).content.trim()) return NextResponse.json({error:'Send up to 20 text messages of 12,000 characters each, ending with a new question.'},{status:400});
        const mode = FOCUSED_AI_MODES.includes(body.mode) ? body.mode : 'tutor';
        const context = cleanContext(body.context);
        let studyRecord = '';
        if (mode === 'coach') {
            const { data: mistakes } = await auth.admin.from('mistake_logs').select('question,your_answer,correct_answer,category,subject,created_at').eq('user_id', auth.profile.id).order('created_at', { ascending: false }).limit(60);
            const local = body.studyRecord && typeof body.studyRecord === 'object' ? body.studyRecord : {};
            studyRecord = performanceSummary({ mistakes: mistakes || [], recall: Array.isArray(local.recall) ? local.recall : [], attempts: Array.isArray(local.attempts) ? local.attempts : [] });
        }
        const system = buildSystemPrompt(mode, context, studyRecord);
        await assertAICredits(auth, AI_COSTS.chat);
        const membership=await membershipStatus(auth);
        let previous=null;
        if(body.conversationId) {
            if(!membership.premium) throw new AuthError('Continuing saved tutor conversations requires Premium.',402);
            if(!/^[0-9a-f-]{36}$/.test(body.conversationId)) throw new AuthError('Choose a valid saved conversation.',400);
            const {data,error}=await auth.admin.from('tutor_conversations').select('id,messages,updated_at').eq('id',body.conversationId).eq('user_id',auth.profile.id).maybeSingle();
            if(error || !data) throw new AuthError('This saved conversation is unavailable.',404);
            if(body.savedAt!==data.updated_at) throw new AuthError('This conversation changed in another tab. Reopen its saved version before continuing.',409);
            previous=data; messages=[...data.messages.slice(-19),messages.at(-1)];
        }
        const settle = async response => {
            await consumeAICredit(auth, AI_COSTS.chat);
            let saved=null,saveWarning='';
            if(membership.premium) {
                const history=[...(previous ? [...previous.messages,messages.at(-1)] : messages),{role:'assistant',content:response}].slice(-200);
                const row={messages:history,updated_at:new Date().toISOString()};
                const result=previous ? await auth.admin.from('tutor_conversations').update(row).eq('id',previous.id).eq('user_id',auth.profile.id).eq('updated_at',previous.updated_at).select('id,updated_at').maybeSingle() : await auth.admin.from('tutor_conversations').insert({...row,user_id:auth.profile.id,title:messages.find(message=>message.role==='user')?.content.slice(0,80) || 'Study conversation'}).select('id,updated_at').single();
                if(result.error || !result.data) saveWarning='Your answer is ready, but history was not saved. Keep this tab open. Your next message starts a new saved copy using this tab’s recent conversation.';
                else saved=result.data;
            }
            return {response,conversationId:saved?.id || null,savedAt:saved?.updated_at || null,saveWarning};
        };
        if (!req.headers?.get('accept')?.includes(TUTOR_STREAM_TYPE)) {
            return NextResponse.json(await settle(await generateTutorText({ system, messages, timeoutMs: 43_000 })));
        }
        const disconnected = new AbortController();
        const signal = AbortSignal.any([req.signal, disconnected.signal, AbortSignal.timeout(43_000)]);
        const encoder = new TextEncoder();
        const stream = new ReadableStream({
            async start(controller) {
                const send = record => {
                    if (!disconnected.signal.aborted) controller.enqueue(encoder.encode(JSON.stringify(record) + '\n'));
                };
                try {
                    let response = '';
                    for await (const text of streamTutorText({ system, messages, signal })) {
                        response += text;
                        send({ type: 'delta', text });
                    }
                    signal.throwIfAborted();
                    send({ type: 'done', ...await settle(response) });
                } catch (error) {
                    if (!req.signal.aborted) send({ type: 'error', error: error instanceof AuthError ? error.message : 'FocusED AI could not respond. Please retry.' });
                } finally {
                    if (!disconnected.signal.aborted) controller.close();
                }
            },
            cancel() { disconnected.abort(); },
        });
        return new Response(stream, { headers: { 'Content-Type': TUTOR_STREAM_TYPE, 'Cache-Control': 'no-store, no-transform', 'X-Accel-Buffering': 'no' } });
    } catch (error) { return error?.status ? authErrorResponse(error) : NextResponse.json({error:'FocusED AI could not respond. Please try again.'},{status:502}); }
}
