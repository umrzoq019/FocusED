import { getAISettings } from './serverAuth';
import { ExamValidationError, parseAIJSON } from './exam-validation.mjs';
import { generateTutorText } from './ai-text';
export async function generateExamJSON({ system, prompt, files = [], temperature = 0.3, schema, timeoutMs = 50_000, deadline }) {
    // Settings retrieval is part of the same call budget as the provider request.
    const callDeadline = Math.min(Date.now() + timeoutMs, deadline ?? Infinity);
    const remaining = () => {
        const milliseconds = callDeadline - Date.now();
        if (milliseconds < 1) throw new ExamValidationError('The exam request reached its time limit. Your setup is preserved; no credits were charged.', 504);
        return milliseconds;
    };
    const settings = await getAISettings({ signal: AbortSignal.timeout(remaining()) });
    if (!settings.apiKey) throw new ExamValidationError('AI is not configured. Ask your administrator to configure the provider.', 503);
    if (files.some(file => file.type.startsWith('audio/')) && !['google', 'gemini'].includes(settings.provider)) {
        throw new ExamValidationError('Audio feedback requires a Gemini audio-capable model configured by the platform administrator.', 503);
    }
    const model = (settings.model || 'gemini-flash-latest').replace(/^models\//, '');
    let text;
    try {
        text = await generateTutorText({ system, prompt, files, json: true, schema, temperature, timeoutMs: remaining(), maxOutputTokens: 12_000, settings: { ...settings, model } });
    } catch (error) {
        if (error?.outputInvalid === true) throw new ExamValidationError('The model returned incomplete JSON or fields that did not match the required question and marking schema. Regenerate a complete assessment.', 502);
        throw error;
    }
    return { data: parseAIJSON(text), model };
}
