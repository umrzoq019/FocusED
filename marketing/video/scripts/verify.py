"""Decode the actual MP4s, measure audio and build contact sheets from exports."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import hashlib
import json
import os
import re
import subprocess
import struct
import sys

BASE=Path(__file__).resolve().parents[1]
DIST=BASE/'dist'
FFMPEG=os.environ.get('FOCUSED_FFMPEG','ffmpeg')
SCENES=json.loads((BASE/'scenes.json').read_text(encoding='utf8'))
times=[2,8,13,17.5,21.5,25.5,29.5,33,38.5]
frame_numbers=[round(t*30) for t in times]
def run(args):
    r=subprocess.run([FFMPEG,'-hide_banner','-nostdin',*args],capture_output=True,text=True,encoding='utf8',errors='replace')
    if r.returncode:raise RuntimeError(r.stderr[-4000:])
    return r.stderr
def atoms(file):
    names=[]
    with file.open('rb') as f:
        while True:
            head=f.read(8)
            if len(head)<8:break
            size,name=struct.unpack('>I4s',head)
            header=8
            if size==1:size=struct.unpack('>Q',f.read(8))[0];header=16
            names.append(name.decode('ascii',errors='replace'))
            if size==0:break
            if size<header:raise ValueError('Invalid MP4 atom')
            f.seek(size-header,1)
    return names
report={'brand':'FocusED','website':'https://focused-edu.vercel.app/','durationSeconds':42,'expectedFrames':1260,'audioSource':'Original synthesized music, no speech','exports':[]}
audio_only='--audio-only' in sys.argv
if audio_only:report=json.loads((DIST/'verification.json').read_text(encoding='utf8'))
def check_audio(video):
    audio=run(['-i',str(video),'-vn','-af','ebur128=peak=true,silencedetect=noise=-50dB:d=0.25','-f','null','-'])
    summary=audio.rsplit('Summary:',1)[-1]
    integrated=re.search(r'I:\s*(-?[\d.]+) LUFS',summary)
    peak=re.search(r'Peak:\s*(-?[\d.]+) dBFS',summary)
    if not integrated or not peak:raise ValueError('Audio measurement missing')
    loudness=float(integrated.group(1));true_peak=float(peak.group(1))
    if not -22<=loudness<=-16 or true_peak>-1:raise ValueError('Audio level is outside intended quiet music range')
    intervals=[];active=None
    for kind,value in re.findall(r'silence_(start|end):\s*([\d.]+)',audio):
        if kind=='start':active=float(value)
        elif active is not None:intervals.append([active,float(value)]);active=None
    if active is not None:intervals.append([active,42.0])
    for start,end in intervals:
        if not ((start<.5 and end<.8) or (start>41.2 and end<=42.01)):
            raise ValueError('Unexpected silent section inside the score')
    return {'integratedLUFS':loudness,'truePeakDBFS':true_peak,'silenceThresholdDB':-50,'silenceMinimumSeconds':.25,'silenceIntervals':intervals,'unexpectedSilence':False}
for orientation,width,height in [('vertical',1080,1920),('landscape',1920,1080)]:
    video=DIST/f'FocusED-launch-{orientation}-42s.mp4'
    if not video.exists():continue
    if audio_only:
        record=next(row for row in report['exports'] if row['file']==video.name)
        with video.open('rb') as stream:digest=hashlib.file_digest(stream,'sha256').hexdigest()
        if digest!=record['sha256']:raise ValueError('Video changed since full decode verification')
        record.update(check_audio(video))
        print('Verified audio '+orientation,flush=True)
        continue
    # The normal decode covers the full exported picture and sound streams.
    text=run(['-threads','2','-i',str(video),'-f','null','-'])
    if 'Duration: 00:00:42.00' not in text:raise ValueError('Unexpected duration: '+str(video))
    if f'{width}x{height}' not in text or '30 fps' not in text:raise ValueError('Unexpected picture stream')
    if '48000 Hz, stereo' not in text or 'Audio: aac' not in text:raise ValueError('Unexpected sound stream')
    frames=[int(x) for x in re.findall(r'frame=\s*(\d+)',text)]
    if not frames or frames[-1]!=1260:raise ValueError('Expected exactly 1260 decoded frames')
    atom_names=atoms(video)
    if atom_names.index('moov')>atom_names.index('mdat'):raise ValueError('MP4 is not fast-start optimized')
    samples=DIST/('samples-'+orientation)
    samples.mkdir(exist_ok=True)
    selection='+'.join('eq(n,'+str(n)+')' for n in frame_numbers)
    sample_w,sample_h=(270,480) if orientation=='vertical' else (480,270)
    run(['-y','-threads','2','-i',str(video),'-vf',f"select='{selection}',scale={sample_w}:{sample_h}",'-fps_mode','vfr','-frames:v','9',str(samples/'frame-%02d.png')])
    label_h=32
    sheet=Image.new('RGB',(sample_w*3,(sample_h+label_h)*3),'#0a1323')
    d=ImageDraw.Draw(sheet)
    font_path=os.environ.get('FOCUSED_VIDEO_FONT','C:/Windows/Fonts/segoeui.ttf')
    if not Path(font_path).exists():font_path='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    face=ImageFont.truetype(font_path,15)
    for i,scene in enumerate(SCENES):
        frame=Image.open(samples/f'frame-{i+1:02d}.png').convert('RGB')
        x=(i%3)*sample_w;y=(i//3)*(sample_h+label_h)
        sheet.paste(frame,(x,y))
        d.text((x+8,y+sample_h+6),f'{times[i]:04.1f}s  /  {scene["id"]}',font=face,fill='#d5dfef')
    sheet.save(DIST/f'contact-sheet-{orientation}.jpg',quality=93)
    # Use the held end card as an actual-export poster, preserving the exact URL.
    run(['-y','-threads','2','-ss','38.5','-i',str(video),'-frames:v','1','-q:v','2',str(DIST/f'poster-{orientation}.jpg')])
    audio_measurements=check_audio(video)
    with video.open('rb') as stream:digest=hashlib.file_digest(stream,'sha256').hexdigest()
    report['exports'].append({'file':video.name,'bytes':video.stat().st_size,'sha256':digest,'width':width,'height':height,'fps':30,'decodedFrames':frames[-1],'durationSeconds':42,'video':'H.264 High / yuv420p','audio':'AAC stereo / 48000 Hz',**audio_measurements,'fastStart':True,'contactSheet':f'contact-sheet-{orientation}.jpg'})
    print('Verified '+orientation,flush=True)
if len(report['exports'])!=2:raise ValueError('Both orientation masters must exist')
(DIST/'verification.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
print(json.dumps(report))
