// Google applies request limits per model, so a model that has hit its limit is not the
// only way to answer: another Flash model has its own allowance. These are the models
// tried, in order, when the configured one is rate limited, over its daily quota, busy or
// not available. No Gemini model is unlimited; this spreads load, it does not remove limits.
export const DEFAULT_GOOGLE_MODEL = 'gemini-flash-latest';
export const DEFAULT_GOOGLE_FALLBACKS = Object.freeze(['gemini-flash-lite-latest']);
export const MAX_FALLBACK_MODELS = 3;

const cleanModel = value => String(value ?? '').trim().replace(/^models\//, '');
const validModel = value => /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(value);

/**
 * Models to try after `model`, from AI_FALLBACK_MODELS (comma separated), else the older
 * single AI_FALLBACK_MODEL, else the defaults. "none" or "off" turns fallbacks off.
 */
export function googleFallbackModels(model, env = process.env) {
    const configured = String(env.AI_FALLBACK_MODELS ?? '').trim();
    if (/^(none|off)$/i.test(configured)) return [];
    const legacy = cleanModel(env.AI_FALLBACK_MODEL);
    const wanted = configured ? configured.split(',') : legacy ? [legacy] : DEFAULT_GOOGLE_FALLBACKS;
    const primary = cleanModel(model);
    return [...new Set(wanted.map(cleanModel).filter(validModel))].filter(name => name !== primary).slice(0, MAX_FALLBACK_MODELS);
}
