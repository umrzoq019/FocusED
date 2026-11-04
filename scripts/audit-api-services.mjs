// Read-only service configuration audit. Never logs credential values or calls
// generation, delivery, payment or Telegram send endpoints.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

if (process.argv.length !== 3 || process.argv[2] !== '--read-only') {
    console.log('Read-only configuration/metadata audit: node scripts/audit-api-services.mjs --read-only');
    process.exit(0);
}
dotenv.config({ path: '.env.local', quiet: true });
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(new URL(url).hostname, 'ibizdudgcrimzqmhzpui.supabase.co');
const db = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const { data, error } = await db.from('system_settings').select('key,value').in('key', ['ai_provider', 'ai_model', 'ai_base_url', 'api_google_gemini', 'api_openai', 'api_contact_mail', 'contact_mail_from']);
assert.ok(!error, 'Service configuration could not be read.');
const settings = Object.fromEntries(data.map(row => [row.key, row.value?.trim()]));
const provider = settings.ai_provider || 'google';
const model = (settings.ai_model || (provider === 'openai' ? 'gpt-4.1-mini' : 'gemini-flash-latest')).replace(/^models\//, '');
const key = provider === 'openai' ? settings.api_openai || process.env.OPENAI_API_KEY : settings.api_google_gemini || process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY;
const report = { checkedAt: new Date().toISOString(), origin: 'https://focused-edu.vercel.app', project: 'ibizdudgcrimzqmhzpui', generationCalls: 0, sends: 0, mutations: 0,
    ai: { provider, model, keyConfigured: Boolean(key), customBaseURLConfigured: Boolean(settings.ai_base_url), modelMetadataAvailable: false }, publicEndpoints: {} };
if (['google', 'gemini'].includes(provider) && key && /^[A-Za-z0-9._-]{1,120}$/.test(model)) {
    const result = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model), { headers: { 'x-goog-api-key': key }, signal: AbortSignal.timeout(15000) });
    report.ai.modelMetadataHTTP = result.status;
    if (result.ok) {
        const metadata = await result.json();
        report.ai.modelMetadataAvailable = metadata.name === 'models/' + model;
        report.ai.generateContentSupported = metadata.supportedGenerationMethods?.includes('generateContent') === true;
    }
}
for (const [path, fields] of [['/api/auth/providers', ['phone']], ['/api/contact', ['success', 'emailConfigured']], ['/api/telegram', ['ready']]]) {
    try {
        const result = await fetch(report.origin + path, { signal: AbortSignal.timeout(20000), cache: 'no-store' });
        const payload = await result.json();
        report.publicEndpoints[path] = { http: result.status, ...Object.fromEntries(fields.filter(field => typeof payload[field] === 'boolean').map(field => [field, payload[field]])) };
        if (path === '/api/auth/providers') report.publicEndpoints[path].providers = Object.fromEntries(['google', 'github', 'apple'].map(provider => [provider, payload.providers?.[provider] === true]));
    } catch { report.publicEndpoints[path] = { available: false }; }
}
mkdirSync('.codex-temp', { recursive: true });
writeFileSync('.codex-temp/api-services-audit.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
