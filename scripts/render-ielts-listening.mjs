// Optional offline authoring helper; never runs in the application or release build.
import { spawn } from 'node:child_process';
import { mkdir, writeFile, readFile, stat } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { createHash } from 'node:crypto';
import { IELTS_LISTENING_SETS } from '../content/ielts-listening-practice.mjs';
const root = resolve('.'), scratch = resolve('.codex-temp/ielts-listening-tts');
const piper = resolve(scratch, 'runtime/piper/piper.exe'), model = resolve(scratch, 'en_GB-cori-medium.onnx');
const ffmpeg = resolve('.codex-temp/video-tools/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe');
const destination = resolve('public/audio/ielts-listening');
if (relative(root, destination).startsWith('..')) throw new Error('Audio output must stay in the workspace.');
const run = (command, args, stdin) => new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { cwd: root, windowsHide: true, stdio: ['pipe', 'ignore', 'pipe'] });
    let stderr = ''; child.stderr.on('data', chunk => { stderr = (stderr + chunk).slice(-3000); });
    child.on('error', reject); child.on('exit', code => code === 0 ? resolvePromise(stderr) : reject(new Error(`${command}: exit ${code}: ${stderr}`)));
    child.stdin.end(stdin || '');
});
await mkdir(destination, { recursive: true });
const manifest = [];
for (const set of IELTS_LISTENING_SETS) {
    const wav = resolve(scratch, `${set.key}.wav`), mp3 = resolve(destination, `${set.key}.mp3`);
    // Blank lines separate paragraphs; the spoken wording matches the visible transcript.
    await run(piper, ['--model', model, '--output_file', wav, '--length_scale', '1.05', '--sentence_silence', '0.4'], set.transcript.replace(/\n+/g, ' ') + '\n');
    await run(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '80k', '-ac', '1', '-ar', '22050', mp3]);
    // Fully decode the output, rather than treating a filename as a valid recording.
    await run(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-i', mp3, '-f', 'null', '-']);
    const bytes = await readFile(mp3), pcm = await readFile(wav);
    const dataOffset = pcm.indexOf(Buffer.from('data'));
    const seconds = dataOffset >= 0 ? pcm.readUInt32LE(dataOffset + 4) / (22050 * 2) : null;
    manifest.push({ key: set.key, file: set.audio, bytes: (await stat(mp3)).size, seconds, sha256: createHash('sha256').update(bytes).digest('hex'), transcriptSha256: createHash('sha256').update(set.transcript).digest('hex') });
    console.log(JSON.stringify(manifest.at(-1)));
}
await writeFile(resolve(destination, 'manifest.json'), JSON.stringify({ version: 1, generated: new Date().toISOString(), originalText: true, syntheticVoice: 'Piper en_GB-cori-medium', tracks: manifest }, null, 2) + '\n');
