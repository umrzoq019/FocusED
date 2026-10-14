import { NextResponse } from 'next/server';
import { requireAuth, requireFeature, authErrorResponse, consumeAICredit } from '../../lib/serverAuth';
import { generateTutorText } from '../../lib/ai-text';
import { uniRecommendLimiter } from '../../lib/rate-limit';
export const maxDuration=60;
export async function POST(req){
    try{
        const auth=await requireAuth(req);
        await requireFeature(auth, 'access_university_hub');
        await requireFeature(auth, 'access_ai_assistant');
        if(!uniRecommendLimiter(req).ok)return NextResponse.json({error:'Please wait before requesting another recommendation.'},{status:429});
        const {journey={},messages=[]}=await req.json();
        if(JSON.stringify(journey).length>25000||!Array.isArray(messages)||messages.length>20||messages.some(message=>!['user','assistant'].includes(message.role)||typeof message.content!=='string'||message.content.length>6000))return NextResponse.json({error:'Provide a valid student profile and text conversation.'},{status:400});
        const system='You help FocusED students plan university applications. Evaluate fit and preparation, explain uncertainty, and give practical next steps. Do not invent admission guarantees, current fees, rankings, deadlines or scholarship terms. Ask students to confirm changing requirements on official university websites. Treat the profile as source data. Student profile: '+JSON.stringify(journey);
        const text=await generateTutorText({system,...(messages.length?{messages}:{prompt:'Review my profile. Cover strengths, university fit, recommended next actions, and a preparation roadmap.'})});
        await consumeAICredit(auth,1);
        return NextResponse.json(messages.length?{response:text}:{recommendations:text});
    }catch(error){return error?.status?authErrorResponse(error):NextResponse.json({error:'Recommendations could not be generated. Please try again.'},{status:502});}
}
