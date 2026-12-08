import { NextResponse } from 'next/server';
import { requireAuth, AuthError, authErrorResponse, getAISettings } from '../../../lib/serverAuth';
import { listGoogleTextModels, validateGoogleTextModel } from '../../../lib/ai-models';
import { generateTutorText } from '../../../lib/ai-text';
import { DEFAULT_GOOGLE_MODEL } from '../../../lib/ai-model-defaults.mjs';
import { createLimiter } from '../../../lib/rate-limit';

export const maxDuration = 60;
const testLimiter = createLimiter(5, 60_000);

async function readSettings(admin) {
  const { data, error } = await admin.from('system_settings').select('key,value').in('key', ['ai_provider', 'ai_model', 'api_google_gemini', 'api_openai']);
  if (error) throw new AuthError('AI configuration could not be loaded.', 503);
  return Object.fromEntries((data || []).map(row => [row.key, row.value?.trim()]));
}
function publicConfiguration(settings) {
  return { provider: settings.ai_provider || 'google', model: settings.ai_model || (settings.ai_provider === 'openai' ? 'gpt-4.1-mini' : DEFAULT_GOOGLE_MODEL), configured: {
    google: !!(settings.api_google_gemini || process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY),
    openai: !!(settings.api_openai || process.env.OPENAI_API_KEY),
  } };
}
export async function GET(req) {
  try {
    const auth = await requireAuth(req, { permission: 'can_manage_settings' });
    const settings = await readSettings(auth.admin);
    const configuration = publicConfiguration(settings);
    if (new URL(req.url).searchParams.get('models') === '1') {
      const apiKey = settings.api_google_gemini || process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY;
      configuration.models = await listGoogleTextModels(apiKey);
    }
    return NextResponse.json(configuration, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return authErrorResponse(error); }
}
export async function PUT(req) {
  try {
    const auth = await requireAuth(req, { permission: 'can_manage_settings' });
    let body;
    try { body = await req.json(); } catch { throw new AuthError('Provide valid AI settings.', 400); }
    const { provider, model, apiKey } = body || {};
    if (!['google', 'openai'].includes(provider)) throw new AuthError('Choose Google or OpenAI as the AI provider.', 400);
    if (typeof model !== 'string' || !/^[a-zA-Z0-9._:/-]{1,120}$/.test(model.trim())) throw new AuthError('Enter a valid model name.', 400);
    if (apiKey !== undefined && (typeof apiKey !== 'string' || apiKey.length > 2048 || /[\r\n]/.test(apiKey))) throw new AuthError('Enter a valid provider key.', 400);
    const normalizedModel = model.trim().replace(/^models\//, '');
    if (provider === 'google') {
      const settings = await readSettings(auth.admin);
      await validateGoogleTextModel(apiKey?.trim() || settings.api_google_gemini || process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY, normalizedModel);
    }
    const rows = [ { key: 'ai_provider', value: provider, label: 'AI provider' }, { key: 'ai_model', value: normalizedModel, label: 'AI model' } ];
    if (apiKey?.trim()) rows.push({ key: provider === 'openai' ? 'api_openai' : 'api_google_gemini', value: apiKey.trim(), label: 'Private AI provider key' });
    const { error } = await auth.admin.from('system_settings').upsert(rows, { onConflict: 'key' });
    if (error) throw new AuthError('AI configuration could not be saved.', 503);
    return NextResponse.json({ success: true, ...publicConfiguration(await readSettings(auth.admin)) });
  } catch (error) { return authErrorResponse(error); }
}

export async function POST(req) {
  try {
    const auth = await requireAuth(req, { permission: 'can_manage_settings' });
    const limit = testLimiter(req, auth.profile.id);
    if (!limit.ok) return NextResponse.json({ error: `Try again in ${limit.retryAfter} seconds.` }, { status: 429 });
    const settings = await getAISettings();
    const started = Date.now();
    const text = await generateTutorText({ settings, system: 'You are testing an educational AI connection.', prompt: 'Return exactly {"ok":true} as JSON.', json: true, maxOutputTokens: 512 });
    let result;
    try { result = JSON.parse(text); } catch { throw new AuthError('The provider returned invalid test data. Choose a model that supports JSON output.', 502); }
    if (result.ok !== true) throw new AuthError('The provider did not complete the connection test. Try another available model.', 502);
    return NextResponse.json({ success: true, provider: settings.provider, model: settings.model, elapsedMs: Date.now() - started }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return authErrorResponse(error); }
}
