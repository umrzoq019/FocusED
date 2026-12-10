import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText, streamText, Output, jsonSchema, NoObjectGeneratedError } from 'ai';
import { getAISettings, AuthError } from './serverAuth';
import { describeAIError } from './ai-errors.mjs';
import { withRateLimitRecovery } from './ai-recovery.mjs';
import { googleFallbackModels } from './ai-model-defaults.mjs';
import OpenAI from 'openai';

export async function* streamTutorText({ system, messages, signal }) {
    let emitted = false;
    try {
        const settings = await getAISettings({ signal });
        signal.throwIfAborted();
        if (settings.provider === 'openai') {
            const client = new OpenAI({ apiKey: settings.apiKey, baseURL: settings.baseURL, timeout: 43_000, maxRetries: 0 });
            const result = await client.chat.completions.create({
                model: settings.model, messages: [{ role: 'system', content: system }, ...messages],
                max_completion_tokens: 3000, stream: true,
            }, { signal });
            let finished = false;
            for await (const chunk of result) {
                const choice = chunk.choices[0];
                if (choice?.finish_reason === 'stop' || choice?.finish_reason === 'length') finished = true;
                if (choice?.delta?.content) { emitted = true; yield choice.delta.content; }
            }
            if (!finished) throw new AuthError('The tutor response ended early. Please retry.', 502);
        } else if (['google', 'gemini'].includes(settings.provider)) {
            const google = createGoogleGenerativeAI({ apiKey: settings.apiKey });
            const open = async model => {
                const result = streamText({ model: google(model), system, messages, maxOutputTokens: 3000, maxRetries: 0, abortSignal: signal, onError() {} });
                const parts = result.fullStream[Symbol.asyncIterator]();
                try {
                    for (let part = await parts.next(); !part.done; part = await parts.next()) {
                        if (part.value.type === 'error') throw part.value.error;
                        if (part.value.type === 'text-delta' && part.value.text) return { parts, first: part.value.text };
                    }
                    signal.throwIfAborted();
                    throw new AuthError('The tutor returned no answer. Please retry.', 502);
                } catch (error) { await parts.return?.(); throw error; }
            };
            const { parts, first } = await withRateLimitRecovery(open, { model: settings.model, fallbackModels: googleFallbackModels(settings.model), signal });
            let finished = false;
            try {
                emitted = true;
                yield first;
                for (let part = await parts.next(); !part.done; part = await parts.next()) {
                    if (part.value.type === 'error') throw part.value.error;
                    if (part.value.type === 'text-delta') yield part.value.text;
                    if (part.value.type === 'finish' && ['stop', 'length'].includes(part.value.finishReason)) finished = true;
                }
            } finally { await parts.return?.(); }
            if (!finished) throw new AuthError('The tutor response ended early. Please retry.', 502);
        } else {
            throw new AuthError('Choose Google or OpenAI in administrator settings.', 503);
        }
        signal.throwIfAborted();
        if (!emitted) throw new AuthError('The tutor returned no answer. Please retry.', 502);
    } catch (error) {
        if (error instanceof AuthError && !signal.aborted) throw error;
        const failure = describeAIError(signal.aborted ? signal.reason : error);
        throw new AuthError(failure.message, failure.status);
    }
}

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
