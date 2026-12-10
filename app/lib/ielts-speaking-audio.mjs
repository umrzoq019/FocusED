export const SPEAKING_SAMPLE_RATE = 12000;
export const SPEAKING_MAX_SECONDS = 120;
export const SPEAKING_MIN_SECONDS = 3;

export async function speakingAudioBase64(blob) {
    const context = new AudioContext({ sampleRate: SPEAKING_SAMPLE_RATE });
    try {
        const audio = await context.decodeAudioData(await blob.arrayBuffer());
        if (audio.duration < SPEAKING_MIN_SECONDS || audio.duration > SPEAKING_MAX_SECONDS + .5) {
            throw new Error('Choose a recording between 3 seconds and 2 minutes.');
        }
        const samples = Math.min(audio.length, SPEAKING_SAMPLE_RATE * SPEAKING_MAX_SECONDS);
        const size = samples * 2;
        const output = new Uint8Array(44 + size);
        const view = new DataView(output.buffer);
        for (const [offset, label] of [[0, 'RIFF'], [8, 'WAVE'], [12, 'fmt '], [36, 'data']]) {
            for (let i = 0; i < label.length; i++) output[offset + i] = label.charCodeAt(i);
        }
        view.setUint32(4, 36 + size, true);
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, SPEAKING_SAMPLE_RATE, true);
        view.setUint32(28, SPEAKING_SAMPLE_RATE * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        view.setUint32(40, size, true);
        const channels = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i));
        for (let i = 0; i < samples; i++) {
            let sample = 0;
            for (const channel of channels) sample += channel[i];
            sample = Math.max(-1, Math.min(1, sample / channels.length));
            view.setInt16(44 + i * 2, sample < 0 ? sample * 32768 : sample * 32767, true);
        }
        const pieces = [];
        for (let start = 0; start < output.length; start += 8192) {
            pieces.push(String.fromCharCode(...output.subarray(start, start + 8192)));
        }
        return btoa(pieces.join(''));
    } finally {
        await context.close().catch(() => {});
    }
}
