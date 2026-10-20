import { NextResponse } from 'next/server';
import { requireAuth,authErrorResponse,AuthError } from '../../lib/serverAuth';
import { membershipStatus } from '../../lib/serverMonetization';
export async function POST(req) {
    try {
        const auth=await requireAuth(req),body=await req.json().catch(()=>null);
        if(!body || Array.isArray(body) || typeof body!=='object')throw new AuthError('Provide a valid history request.',400);
        // Owners can erase their private history after access expires.
        if(body.action!=='delete' && !(await membershipStatus(auth)).premium) throw new AuthError('Saved tutor conversations and continuing them require Premium. Your current conversation remains available during this visit.',402);
        if(body.action==='list') {
            const {data,error}=await auth.admin.from('tutor_conversations').select('id,title,updated_at').eq('user_id',auth.profile.id).order('updated_at',{ascending:false}).limit(50);
            if(error) throw new AuthError('Saved conversations could not be loaded.',503);
            return NextResponse.json({conversations:data});
        }
        if(!/^[0-9a-f-]{36}$/.test(body.id || '')) throw new AuthError('Choose a saved conversation.',400);
        if(body.action==='load') {
            const {data,error}=await auth.admin.from('tutor_conversations').select('id,messages,updated_at').eq('user_id',auth.profile.id).eq('id',body.id).maybeSingle();
            if(error || !data) throw new AuthError('This saved conversation is unavailable.',404);
            return NextResponse.json(data);
        }
        if(body.action==='delete') {
            const {error}=await auth.admin.from('tutor_conversations').delete().eq('user_id',auth.profile.id).eq('id',body.id);
            if(error) throw new AuthError('This conversation could not be deleted.',503);
            return NextResponse.json({success:true});
        }
        throw new AuthError('Choose a supported history action.',400);
    } catch(error){return authErrorResponse(error);}
}
