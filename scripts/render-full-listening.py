"""Optional offline authoring tool. Requires local piper-tts + licensed models.

Run from the repository root with PYTHONPATH pointing to the local Piper install.
Models stay in .codex-temp/full-listening-tts and are never deployed.
"""
from pathlib import Path
import hashlib
import io
import json
import subprocess
import wave

import onnxruntime
from piper import PiperVoice, SynthesisConfig
from piper.config import PiperConfig

ROOT = Path(__file__).resolve().parents[1]
SCRATCH = ROOT / '.codex-temp/full-listening-tts'
DEST = ROOT / 'public/audio/ielts-listening-full'
if Path.cwd().resolve() != ROOT:
    raise RuntimeError('Run from the repository root')
DEST.mkdir(parents=True, exist_ok=True)

source = subprocess.check_output(['node', '--input-type=module', '-e', "import{FULL_IELTS_LISTENING as e}from'./content/ielts-listening-full.mjs';console.log(JSON.stringify({version:e.version,audio:e.audio,segments:[...e.introduction,...e.parts.flatMap(p=>p.script.map(s=>({...s,part:p.number})))]}));"], cwd=ROOT)
content = json.loads(source)
voices = {}
for name in ['alba', 'cori']:
    model = SCRATCH / f'en_GB-{name}-medium.onnx'
    config = PiperConfig.from_dict(json.loads(Path(str(model) + '.json').read_text()))
    options = onnxruntime.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    voices[name] = PiperVoice(session=onnxruntime.InferenceSession(str(model), sess_options=options, providers=['CPUExecutionProvider']), config=config)

rate = 22050
manifest = []
cursor = 0
wav = SCRATCH / 'full-practice-1.wav'
with wave.open(str(wav), 'wb') as output:
    output.setnchannels(1)
    output.setsampwidth(2)
    output.setframerate(rate)
    for index, segment in enumerate(content['segments']):
        name = 'cori' if segment['speaker'] == 'adviser' else 'alba'
        buffer = io.BytesIO()
        with wave.open(buffer, 'wb') as chunk:
            voices[name].synthesize_wav(segment['text'], chunk, syn_config=SynthesisConfig(length_scale=1.0, noise_scale=0.5, noise_w_scale=0.7))
        buffer.seek(0)
        with wave.open(buffer, 'rb') as chunk:
            if chunk.getframerate() != rate or chunk.getnchannels() != 1 or chunk.getsampwidth() != 2:
                raise RuntimeError('Unexpected synthesized audio format')
            frames = chunk.getnframes()
            output.writeframes(chunk.readframes(frames))
        pause = int(segment.get('pauseAfter', 0) * rate)
        output.writeframes(bytes(pause * 2))
        manifest.append({'segment': index + 1, 'part': segment.get('part'), 'speaker': segment['speaker'], 'voice': name, 'start': round(cursor / rate, 3), 'spokenSeconds': round(frames / rate, 3), 'pauseSeconds': pause / rate, 'textSha256': hashlib.sha256(segment['text'].encode()).hexdigest()})
        cursor += frames + pause
        print(json.dumps({'segment': index + 1, 'segments': len(content['segments']), 'durationSoFar': round(cursor / rate, 1)}), flush=True)

mp3 = DEST / 'full-practice-1.mp3'
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(wav), '-codec:a', 'libmp3lame', '-b:a', '64k', '-ac', '1', '-ar', str(rate), str(mp3)], check=True)
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', str(mp3), '-f', 'null', '-'], check=True)
actual = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'json', str(mp3)]))['format']
words = sum(len(segment['text'].split()) for segment in content['segments'])
summary = {'version': content['version'], 'generated': __import__('datetime').datetime.now(__import__('datetime').timezone.utc).isoformat(), 'audio': content['audio'], 'seconds': float(actual['duration']), 'bytes': int(actual['size']), 'sha256': hashlib.sha256(mp3.read_bytes()).hexdigest(), 'spokenWords': words, 'intentionalPauseSeconds': sum(item['pauseSeconds'] for item in manifest), 'completeDecodePassed': True, 'syntheticVoices': ['Piper en_GB-cori-medium', 'Piper en_GB-alba-medium'], 'segments': manifest}
(DEST / 'manifest.json').write_text(json.dumps(summary, indent=2) + '\n')
print(json.dumps({key: value for key, value in summary.items() if key != 'segments'}), flush=True)
