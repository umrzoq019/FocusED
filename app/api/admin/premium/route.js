import { NextResponse } from 'next/server';
import { requireAuth,authErrorResponse,AuthError } from '../../../lib/serverAuth';
import { planConfig,DEFAULT_PLAN,normalizePromo,UNLIMITED,UNLIMITED_KEYS } from '../../../lib/monetization.mjs';
export async function POST(req) {
    try {
        const auth=await requireAuth(req,{permission:'can_manage_settings'}),body=await req.json().catch(()=>null);
        if(!body || Array.isArray(body) || typeof body!=='object')throw new AuthError('Provide a valid premium administration request.',400);
        if(body.action==='load') {
            const results=await Promise.all([auth.admin.from('premium_plan_config').select('settings').eq('id',true).single(),auth.admin.from('premium_promo_codes').select('*').order('created_at',{ascending:false}).limit(200),auth.admin.from('premium_orders').select('*,users!premium_orders_user_id_fkey(username,first_name)').order('created_at',{ascending:false}).limit(100)]);
            if(results.some(result=>result.error)) throw new AuthError('Premium administration could not be loaded.',503);
            return NextResponse.json({config:planConfig(results[0].data.settings),promos:results[1].data,orders:results[2].data});
        }
        if(body.action==='config') {
            if(!body.config || Object.keys(DEFAULT_PLAN).some(key=>!Number.isInteger(Number(body.config[key])) || Number(body.config[key])<(UNLIMITED_KEYS.includes(key)?UNLIMITED:0) || body.config[key]===null || body.config[key]==='' || Number(body.config[key])>(key.endsWith('_uzs')?100000000:1000))) throw new AuthError('Enter whole-number prices and allowances within the supported range (use -1 for unlimited allowances).',400);
            const {error}=await auth.admin.from('premium_plan_config').update({settings:planConfig(body.config),updated_at:new Date().toISOString()}).eq('id',true);
            if(error) throw new AuthError('Plan settings could not be saved.',503);
        } else if(body.action==='promo') {
            let promo; try {promo=normalizePromo(body.promo || {});}catch(error){throw new AuthError(error.message,400);}
            const {data:existing,error:readError}=await auth.admin.from('premium_promo_codes').select('used_count').eq('code',promo.code).maybeSingle();
            if(readError) throw new AuthError('Code usage could not be verified.',503);
            if(existing && promo.max_uses<existing.used_count) throw new AuthError('The use limit cannot be lower than completed or reserved redemptions.',400);
            const {error}=existing ? await auth.admin.from('premium_promo_codes').update(promo).eq('code',promo.code) : await auth.admin.from('premium_promo_codes').insert(promo);
            if(error) throw new AuthError('This code could not be saved. Check its values and usage limit.',400);
        } else if(body.action==='decision') {
            if(typeof body.approve!=='boolean' || !/^[0-9a-f-]{36}$/.test(body.id || '') || typeof body.note!=='string' || body.note.length>1000) throw new AuthError('Choose a request and enter a short decision note.',400);
            const {error}=await auth.admin.rpc('focused_decide_order',{actor_id:auth.profile.id,order_id:body.id,approve:body.approve,decision_text:body.note});
            if(error) throw new AuthError(error.message || 'This request could not be decided.',400);
        } else throw new AuthError('Choose a supported premium action.',400);
        return NextResponse.json({success:true});
    } catch(error){return authErrorResponse(error);}
}
