import { AuthError } from './serverAuth';
import { describeAIError } from './ai-errors.mjs';

export async function listGoogleTextModels(apiKey) {
    if (!apiKey) throw new AuthError('Add a Google API key before loading available models.', 400);
    try {
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000', {
            headers: { 'x-goog-api-key': apiKey }, cache: 'no-store', signal: AbortSignal.timeout(15000),
        });
        if (!response.ok) {
            const failure = describeAIError({ status: response.status });
            throw new AuthError(failure.message, failure.status);
        }
        const data = await response.json();
        return (data.models || []).filter(model => model.supportedGenerationMethods?.includes('generateContent') &&
            /^models\/gemini-/.test(model.name) && !/(?:image|tts|transcribe|audio|live|computer-use|robotics|deep-research)/.test(model.name))
            .map(model => ({ id: model.name.replace(/^models\//, ''), label: model.displayName || model.name.replace(/^models\//, '') }));
    } catch (error) {
        if (error instanceof AuthError) throw error;
        const failure = describeAIError(error);
        throw new AuthError(failure.message, failure.status);
    }
}

export async function validateGoogleTextModel(apiKey, model) {
    const models = await listGoogleTextModels(apiKey);
    if (!models.some(item => item.id === model.replace(/^models\//, ''))) {
        throw new AuthError('This Google model is unavailable for text generation. Choose one of the available models.', 400);
    }
}
