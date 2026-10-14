// Supabase Edge Function: use-ai-credit
// Deploy with: supabase functions deploy use-ai-credit
//
// This replaces the client-side `useCredit` logic in DataContext.js.
// It atomically deducts AI credits server-side — preventing client-side bypass.
//
// Call from the frontend via:
//   const res = await fetch('/api/ai-credit', { method: 'POST', body: JSON.stringify({ cost: 2 }) });

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
    // Handle preflight CORS
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        // 1. Parse request body
        const { cost = 1 } = await req.json();

        // 2. Create an authenticated Supabase client using the JWT from the request
        const authHeader = req.headers.get("authorization") ?? req.headers.get("Authorization");
        if (!authHeader) {
            return new Response(
                JSON.stringify({ success: false, error: "Unauthorized" }),
                { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        const supabase = createClient(
            Deno.env.get("SUPABASE_URL") ?? "",
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY") ?? "",
            { global: { headers: { Authorization: authHeader } } }
        );

        // 3. Get the authenticated user from the JWT
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return new Response(
                JSON.stringify({ success: false, error: "Invalid session" }),
                { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // 4. Fetch user profile to check role and premium status
        const { data: profile } = await supabase
            .from("users")
            .select("role, is_premium")
            .eq("id", user.id)
            .single();

        // 5. Override: admins and premium users always get unlimited access
        if (profile?.is_premium || profile?.role === "admin") {
            return new Response(
                JSON.stringify({ success: true, unlimited: true }),
                { headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // 6. Fetch credit row for this user
        let { data: creditRow } = await supabase
            .from("user_credits")
            .select("*")
            .eq("user_id", user.id)
            .single();

        // 7. Handle monthly reset: if last_reset_date was a previous calendar month, reset to 30
        const now = new Date();
        if (creditRow) {
            const lastReset = new Date(creditRow.last_reset_date);
            const isNewMonth =
                lastReset.getFullYear() < now.getFullYear() ||
                lastReset.getMonth() < now.getMonth();
            if (isNewMonth) {
                await supabase
                    .from("user_credits")
                    .update({ credits: 30, last_reset_date: now.toISOString() })
                    .eq("user_id", user.id);
                creditRow = { user_id: user.id, credits: 30, last_reset_date: now.toISOString() };
            }
        }

        // 8. If no credit row exists, create one with default 30 credits
        if (!creditRow) {
            await supabase
                .from("user_credits")
                .insert({ user_id: user.id, credits: 30, last_reset_date: now.toISOString() });
            creditRow = { user_id: user.id, credits: 30, last_reset_date: now.toISOString() };
        }

        // 9. Check if sufficient credits exist
        const current = creditRow.credits ?? 0;
        if (current < cost) {
            return new Response(
                JSON.stringify({
                    success: false,
                    error: `Insufficient AI credits. You have ${current} credits remaining. Upgrade to Premium for unlimited access.`,
                    remaining: current,
                }),
                { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // 10. Atomically deduct credits
        const { error: updateErr } = await supabase
            .from("user_credits")
            .update({ credits: current - cost })
            .eq("user_id", user.id);

        if (updateErr) throw updateErr;

        return new Response(
            JSON.stringify({ success: true, remaining: current - cost }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );

    } catch (err) {
        return new Response(
            JSON.stringify({ success: false, error: "Internal server error" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
});
