export const TUTOR_STREAM_TYPE = 'application/x-ndjson';

export async function readTutorStream(body, onDelta) {
    if (!body) throw new Error('The tutor response was empty. Please retry.');
    const reader = body.pipeThrough(new TextDecoderStream()).getReader();
    let remaining = '';
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) throw new Error('The tutor response was interrupted. Please retry.');
            remaining += value;
            const lines = remaining.split('\n');
            remaining = lines.pop();
            for (const line of lines) {
                if (!line) continue;
                const message = JSON.parse(line);
                if (message.type === 'delta') onDelta(message.text);
                else if (message.type === 'error') throw new Error(message.error || 'The tutor could not respond. Please retry.');
                else if (message.type === 'done') return message;
            }
        }
    } finally {
        await reader.cancel().catch(() => {});
        reader.releaseLock();
    }
}
