import { getAISettings } from './serverAuth';
import { ExamValidationError, parseAIJSON } from './exam-validation.mjs';
import { generateTutorText } from './ai-text';
export async function generateExamJSON({ system, prompt, files = [], temperature = 0.3, schema }) {
    const settings = await getAISettings();
    if (!settings.apiKey) throw new ExamValidationError('AI is not configured. Ask your administrator to configure the provider.', 503);
    const model = (settings.model || 'gemini-flash-latest').replace(/^models\//, '');
    const text = await generateTutorText({ system, prompt, files, json: true, schema, temperature, maxOutputTokens: 12_000, settings: { ...settings, model } });
    return { data: parseAIJSON(text), model };
}
