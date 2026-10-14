import { NextResponse } from 'next/server';
import { requireAuth, authErrorResponse } from '../../lib/serverAuth';
export async function POST(req) {
    try {
        const auth=await requireAuth(req), {code}=await req.json();
        if(typeof code!=='string'||code.length>80) return NextResponse.json({error:'Enter a valid promotional code.'},{status:400});
        const {data,error}=await auth.admin.rpc('redeem_promo',{profile_id:auth.profile.id,promo_code:code.trim().toUpperCase()});
        if(error)throw error;
        return NextResponse.json(data,{status:data.success?200:400});
    }catch(error){return authErrorResponse(error);}
}
