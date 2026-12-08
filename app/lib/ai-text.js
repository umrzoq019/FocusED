import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText, Output, jsonSchema, NoObjectGeneratedError } from 'ai';
import { getAISettings, AuthError } from './serverAuth';
import { describeAIError } from './ai-errors.mjs';
import { withRateLimitRecovery } from './ai-recovery.mjs';
import { googleFallbackModels } from './ai-model-defaults.mjs';
import OpenAI from 'openai';

// OpenAI strict output requires closed objects and every property required.
// Preserve optional fields as nullable rather than changing their meaning.
function openAISchema(schema) {
    if (!schema || typeof schema !== 'object') return schema;
    const result = { ...schema };
    if (schema.properties) {
        const required = new Set(schema.required || []);
        result.properties = Object.fromEntries(Object.entries(schema.properties).map(([name, value]) => {
            const converted = openAISchema(value);
            return [name, required.has(name) ? converted : { anyOf: [converted, { type: 'null' }] }];
        }));
        result.required = Object.keys(result.properties);
        result.additionalProperties = false;
    }
    if (schema.items) result.items = openAISchema(schema.items);
    if (schema.anyOf) result.anyOf = schema.anyOf.map(openAISchema);
    return result;
}

export async function generateTutorText({system, messages, prompt, json = false, schema, files = [], maxOutputTokens = 6000, temperature = 0.3, timeoutMs = 50_000, settings: suppliedSettings}) {
    // Settings lookup and provider retries share one wall-clock budget. In
    // particular, the tutor must not spend its whole function lifetime waiting
    // for settings before its provider timeout has even started.
    const abortSignal = AbortSignal.timeout(timeoutMs);
    const conversation = messages || [{ role: 'user', content: prompt || '' }];
    try {
    const settings = suppliedSettings || await getAISettings({ signal: abortSignal });
    abortSignal.throwIfAborted();
    if (settings.provider === 'openai') {
        const client = new OpenAI({ apiKey: settings.apiKey, baseURL: settings.baseURL, timeout: timeoutMs, maxRetries: 1 });
        const content = [{ type: 'text', text: prompt || 'Use the attached documents for the requested educational task.' }];
        for (const file of files) {
            if (file.type === 'text/plain') content.push({ type: 'text', text: `Document ${file.name}:\n${Buffer.from(file.base64, 'base64').toString('utf8')}` });
            else if (file.type.startsWith('image/')) content.push({ type: 'image_url', image_url: { url: `data:${file.type};base64,${file.base64}` } });
            else content.push({ type: 'file', file: { filename: file.name.endsWith('.pdf') ? file.name : `${file.name}.pdf`, file_data: `data:application/pdf;base64,${file.base64}` } });
        }
        const result = await client.chat.completions.create({ model: settings.model,
            messages: [{ role: 'system', content: system || 'You are an educational assistant.' }, ...conversation, ...(files.length ? [{ role: 'user', content }] : [])],
            max_completion_tokens: maxOutputTokens, ...(json ? { response_format: schema ? { type: 'json_schema', json_schema: { name: 'focused_output', strict: true, schema: openAISchema(schema) } } : { type: 'json_object' } } : {}),
        }, { signal: abortSignal });
        const text = result.choices[0]?.message?.content;
        if (!text) throw new AuthError('The configured AI model returned no text. Try another model in Settings.', 502);
        return text;
    }
    if (!['google','gemini'].includes(settings.provider)) throw new AuthError('Choose Google or OpenAI in administrator settings.', 503);
    const google = createGoogleGenerativeAI({apiKey:settings.apiKey});
    const content = [{ type: 'text', text: prompt || 'Use the attached documents.' }];
    for (const file of files) {
        if (file.type === 'text/plain') content.push({ type: 'text', text: `Document ${file.name}:\n${Buffer.from(file.base64, 'base64').toString('utf8')}` });
        else if (file.type.startsWith('image/')) content.push({ type: 'image', image: file.base64, mediaType: file.type });
        else content.push({ type: 'file', data: file.base64, mediaType: file.type, filename: file.name });
    }
    const result = await withRateLimitRecovery(model => generateText({model:google(model), system, messages: files.length ? [...conversation, { role: 'user', content }] : conversation,
        maxOutputTokens, maxRetries:0, abortSignal, temperature,
        ...(json ? { output: schema ? Output.object({ schema: jsonSchema(schema) }) : Output.json() } : {})}), { model: settings.model, fallbackModels: googleFallbackModels(settings.model), signal: abortSignal, onFallback: ({ from, to, status }) => console.warn(`AI model ${from} was unavailable (${status}); answered with ${to}.`) });
    if (!result.text) throw new AuthError('The configured AI model returned no text. Try another model in Settings.', 502);
    return result.text;
    } catch (error) {
        if (abortSignal.aborted) {
            const failure = describeAIError(abortSignal.reason);
            throw new AuthError(failure.message, failure.status);
        }
        if (error instanceof AuthError) throw error;
        if (NoObjectGeneratedError?.isInstance(error)) {
            const failure = new AuthError('The AI model returned incomplete or invalid structured output. Please retry.', 502);
            failure.outputInvalid = true;
            throw failure;
        }
        const failure = describeAIError(error);
        throw new AuthError(failure.message, failure.status);
    }
}
