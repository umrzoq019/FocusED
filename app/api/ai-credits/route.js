import { NextResponse } from 'next/server';
import { requireAuth, authErrorResponse, AuthError, monthlyAICredits } from '../../lib/serverAuth';
import { effectiveAICredits } from '../../lib/ai-costs.mjs';

export async function GET(req) {
    try {
        const auth = await requireAuth(req);
        if (auth.profile.role === 'admin' || auth.profile.is_premium) return NextResponse.json({ balance: null, unlimited: true }, { headers: { 'Cache-Control': 'no-store' } });
        const monthly = await monthlyAICredits(auth);
        if (monthly < 0) return NextResponse.json({ balance: null, unlimited: true }, { headers: { 'Cache-Control': 'no-store' } });
        const { data, error } = await auth.admin.from('user_credits').select('credits,last_reset_date,bonus_credits').eq('user_id', auth.profile.id).maybeSingle();
        if (error) throw new AuthError('Your AI token balance could not be loaded.', 503);
        let summary;
        try { summary = effectiveAICredits(auth.profile, data, new Date(), monthly); }
        catch { throw new AuthError('Your AI token balance could not be verified.', 503); }
        return NextResponse.json(summary, { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) { const response = authErrorResponse(error); response.headers.set('Cache-Control', 'no-store'); return response; }
}
