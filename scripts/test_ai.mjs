// Read-only health check for the same Google configuration used by FocusED.
// Never print provider keys, request URLs, or raw SDK errors.
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText, Output } from 'ai';
import { describeAIError } from '../app/lib/ai-errors.mjs';

dotenv.config({ path: '.env.local', quiet: true });
try {
    let settings = {};
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && serviceKey) {
        const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
        const { data, error } = await admin.from('system_settings').select('key,value').in('key', ['ai_provider', 'ai_model', 'api_google_gemini']);
        if (error) throw new Error('AI configuration could not be read.');
        settings = Object.fromEntries(data.map(row => [row.key, row.value?.trim()]));
    }
    const provider = settings.ai_provider || 'google';
    if (!['google', 'gemini'].includes(provider)) throw new Error('Select Google in administrator AI Settings to run this health check.');
    const apiKey = settings.api_google_gemini || process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error('No Google provider key is configured.');
    const model = (settings.ai_model || 'gemini-flash-latest').replace(/^models\//, '');
    const started = Date.now();
    const result = await generateText({ model: createGoogleGenerativeAI({ apiKey })(model), prompt: 'Return exactly {"ok":true} as JSON.', output: Output.json(), maxOutputTokens: 512, maxRetries: 0, abortSignal: AbortSignal.timeout(50000) });
    if (JSON.parse(result.text).ok !== true) throw new Error('The provider did not return valid test data.');
    console.log(`Google AI connection verified in ${((Date.now() - started) / 1000).toFixed(1)} seconds.`);
} catch (error) {
    const configurationErrors = ['AI configuration could not be read.', 'Select Google in administrator AI Settings to run this health check.', 'No Google provider key is configured.', 'The provider did not return valid test data.'];
    console.error(configurationErrors.includes(error.message) ? error.message : describeAIError(error).message);
    process.exitCode = 1;
}
