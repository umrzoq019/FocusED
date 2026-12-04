import { NextResponse } from 'next/server';
import { requireAuth, authErrorResponse, AuthError } from '../../lib/serverAuth';
import { promoLimiter } from '../../lib/rate-limit';
export async function POST(req) {
    try {
        const auth=await requireAuth(req);
        // Limit by account, not address, so codes cannot be guessed by cycling networks.
        if(!promoLimiter(req,`promo:${auth.profile.id}`).ok) throw new AuthError('Too many code attempts. Please wait a few minutes and try again.',429);
        const {code}=await req.json();
        if(typeof code!=='string'||code.length>80) return NextResponse.json({error:'Enter a valid promotional code.'},{status:400});
        const {data:modern,error:lookupError}=await auth.admin.from('premium_promo_codes').select('code,plan_scope').eq('code',code.trim().toUpperCase()).maybeSingle();
        if(lookupError) throw new AuthError('Promotional codes could not be verified.',503);
        if(modern){
            const {data,error}=await auth.admin.rpc('focused_create_order',{profile_id:auth.profile.id,selected_plan:modern.plan_scope==='annual'?'annual':'monthly',promo:modern.code,customer_note:'Free-access code redeemed from profile',free_only:true});
            if(error)throw new AuthError(error.message || 'This promotion could not be redeemed.',400);
            return NextResponse.json({...data,message:'Your Premium promotion is active.'});
        }
        const {data,error}=await auth.admin.rpc('redeem_promo',{profile_id:auth.profile.id,promo_code:code.trim().toUpperCase()});
        if(error)throw error;
        return NextResponse.json(data,{status:data.success?200:400});
    }catch(error){return authErrorResponse(error);}
}
