import { NextResponse } from 'next/server';
import { requireAuth,authErrorResponse,getAdminClient,AuthError } from '../../lib/serverAuth';
import { membershipStatus,publicPlan } from '../../lib/serverMonetization';
export const dynamic='force-dynamic';
export async function GET() {
    try { return NextResponse.json(await publicPlan(getAdminClient()),{headers:{'Cache-Control':'public, max-age=60, stale-while-revalidate=300'}}); }
    catch(error) { return authErrorResponse(error); }
}
export async function POST(req) {
    try {
        const auth=await requireAuth(req),body=await req.json().catch(()=>null);
        if(!body || Array.isArray(body) || typeof body!=='object')throw new AuthError('Provide a valid premium request.',400);
        if(body.action==='status') {
            const [status,{data:orders,error}]=await Promise.all([membershipStatus(auth),auth.admin.from('premium_orders').select('id,plan,base_uzs,due_uzs,status,decision_note,created_at').eq('user_id',auth.profile.id).order('created_at',{ascending:false}).limit(12)]);
            if(error) throw new AuthError('Your premium requests could not be loaded.',503);
            return NextResponse.json({...status,orders},{headers:{'Cache-Control':'no-store'}});
        }
        if(body.action!=='order' || !['monthly','annual'].includes(body.plan) || typeof body.code!=='string' || body.code.length>40 || typeof body.note!=='string' || body.note.length>1000) throw new AuthError('Choose a valid plan and provide a short request.',400);
        const {data,error}=await auth.admin.rpc('focused_create_order',{profile_id:auth.profile.id,selected_plan:body.plan,promo:body.code,customer_note:body.note,free_only:body.freeOnly===true});
        if(error) throw new AuthError(error.message || 'Your premium request could not be submitted.',400);
        return NextResponse.json(data);
    } catch(error) {return authErrorResponse(error);}
}
