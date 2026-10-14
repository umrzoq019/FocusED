// app/api/ai-credit/route.js
// Next.js server-side proxy that forwards credit deductions to the Supabase Edge Function.
// This keeps secret keys off the client and allows future ratelimiting at the Next.js level.

import { NextResponse } from 'next/server';

export async function POST(req) {
    try {
        const { cost = 1 } = await req.json();

        // Forward the Authorization header from the client
        const authorization = req.headers.get('authorization');
        if (!authorization) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const functionUrl = `${supabaseUrl}/functions/v1/use-ai-credit`;

        const res = await fetch(functionUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': authorization,
                'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
            },
            body: JSON.stringify({ cost }),
        });

        const data = await res.json();
        return NextResponse.json(data, { status: res.status });
    } catch (err) {
        console.error('[ai-credit]', err);
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
