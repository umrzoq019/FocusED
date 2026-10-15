"""Render original FocusED promotional cards and an original synthesized score.

Only real screenshots from capture.mjs are used as product UI. Pillow is the only
third-party dependency. Screenshot captures and rendered binaries are ignored.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import array
import argparse
import json
import math
import os
import wave

ROOT = Path(__file__).resolve().parents[3]
BASE = ROOT / 'marketing' / 'video'
CAPTURES = BASE / 'captures'
CARDS = BASE / 'cards'
DIST = BASE / 'dist'
for folder in (CARDS, DIST):
    folder.mkdir(parents=True, exist_ok=True)

REGULAR = os.environ.get('FOCUSED_VIDEO_FONT', 'C:/Windows/Fonts/segoeui.ttf')
BOLD = os.environ.get('FOCUSED_VIDEO_FONT_BOLD', 'C:/Windows/Fonts/segoeuib.ttf')
if not Path(REGULAR).exists():
    REGULAR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else REGULAR, size)

WHITE = '#f3f7ff'
MUTED = '#b5c4d9'
TEAL = '#78e6d5'
VIOLET = '#b4a3ff'
SCENES = [
    dict(id='intro', at=0, duration=4, label='A CLEARER STUDY PATH', title=['Your ambition.', 'A clearer path.'], image='home', note='A levels  /  IELTS  /  AP Calculus', detail='One focused learning workspace.'),
    dict(id='read', at=4, duration=6, label='01  /  UNDERSTAND', title=['Understand', 'the topic.'], image='read', note='Start with the explanation.', detail='Real AP Calculus AB lesson'),
    dict(id='examples', at=10, duration=6, label='02  /  FOLLOW THE METHOD', title=['See the', 'reasoning.'], image='examples', note='Work through an example.', detail='Original FocusED worked examples'),
    dict(id='attempt', at=16, duration=3.5, label='03  /  TRY IT YOURSELF', title=['Try. Check.', 'Review.'], image='recall-attempt', note='Write your own reasoning first.', detail='Demonstration answer · self-check practice'),
    dict(id='answer', at=19.5, duration=3.5, label='03  /  COMPARE YOUR WORK', title=['Find your', 'next step.'], image='recall-answer', note='Compare the steps. Revisit the method.', detail='Self-review, rather than an exam score'),
    dict(id='papers', at=23, duration=5, label='04  /  KNOW YOUR SOURCES', title=['Official links.', 'Clear labels.'], image='papers', note='Official resources. Original practice.', detail='Publisher papers are linked, not rehosted.'),
    dict(id='exam', at=28, duration=3.5, label='YOUR WORKSPACE', title=['Create your', 'practice paper.'], image='exam-creator', note='Bring your practice together.', detail='Designated demonstration account'),
    dict(id='university', at=31.5, duration=3.5, label='BEYOND THE NEXT EXAM', title=['Plan your', 'university path.'], image='university', note='Give your applications a direction.', detail='Designated demonstration account'),
    dict(id='end', at=35, duration=7, label='CHOOSE ONE TOPIC. START STUDYING.', title=['Make your next', 'step a focused one.'], image='read', note='https://focused-edu.vercel.app/', detail='FocusED'),
]

def background(w, h):
    # Original soft glows and restrained grid; no stock or generated imagery.
    small = Image.new('RGB', (w//4, h//4))
    px = small.load()
    for y in range(small.height):
        for x in range(small.width):
            u, v = x/small.width, y/small.height
            a = math.exp(-((u-.88)**2/.20+(v-.12)**2/.06))
            b = math.exp(-((u-.05)**2/.22+(v-.87)**2/.09))
            px[x,y] = (int(9+22*a+1*b), int(17+11*a+14*b), int(31+41*a+12*b))
    im = small.resize((w,h), Image.Resampling.BICUBIC)
    d = ImageDraw.Draw(im, 'RGBA')
    for x in range(0,w,120): d.line((x,0,x,h), fill=(180,210,255,8))
    for y in range(0,h,120): d.line((0,y,w,y), fill=(180,210,255,8))
    return im

def brand(d, x, y, size=52):
    face = font(size, True)
    d.text((x,y), 'Focus', font=face, fill=WHITE)
    advance = d.textlength('Focus', font=face)
    d.text((x+advance,y), 'ED', font=face, fill=VIOLET)

def lines(d, values, x, y, size, leading=1.10, fill=WHITE):
    for n, value in enumerate(values):
        d.text((x,y+n*size*leading), value, font=font(size,True), fill=fill)

def screen(im, scene, x, y, w, h):
    d = ImageDraw.Draw(im)
    radius = 24
    shadow = Image.new('RGBA', im.size)
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle((x-3,y+15,x+w+3,y+h+22),radius=radius,fill=(0,0,0,145))
    im.paste(Image.alpha_composite(im.convert('RGBA'), shadow.filter(ImageFilter.GaussianBlur(22))).convert('RGB'))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((x-2,y-2,x+w+2,y+h+2),radius=radius,fill='#30415e')
    card = Image.new('RGB',(w,h),'#0c1423')
    cd = ImageDraw.Draw(card)
    cd.rectangle((0,0,w,47),fill='#192337')
    for i,col in enumerate(('#cb7b89','#d0b074','#78bba8')): cd.ellipse((20+i*19,18,27+i*19,25),fill=col)
    cd.text((94,10),'focused-edu.vercel.app',font=font(19),fill='#c7d4e7')
    raw = Image.open(CAPTURES / (scene['image']+'.png')).convert('RGB')
    # Close crops make real lesson text readable in a phone video. These bounds
    # remove adjacent navigation only; they never replace or repaint product UI.
    crops = {
        'read': (33,77,763,1000), 'examples': (33,77,763,1000),
        'recall-attempt': (52,270,742,1000), 'recall-answer': (52,350,742,1000),
        'exam-creator': (265,25,1080,1000), 'university': (300,345,1060,1000),
    }
    if scene['image'] in crops: raw = raw.crop(crops[scene['image']])
    # Preserve aspect and actual pixels. Crop the lower viewport only as needed.
    ratio = w/raw.width
    raw = raw.resize((w, round(raw.height*ratio)),Image.Resampling.LANCZOS)
    card.paste(raw,(0,47))
    mask = Image.new('L',(w,h),0)
    ImageDraw.Draw(mask).rounded_rectangle((0,0,w,h),radius=radius,fill=255)
    im.paste(card,(x,y),mask)

def card(scene, orientation):
    portrait = orientation=='vertical'
    w,h = (1080,1920) if portrait else (1920,1080)
    im = background(w,h)
    d = ImageDraw.Draw(im)
    if portrait:
        brand(d,78,104,57)
        d.text((78,222),scene['label'],font=font(24,True),fill=TEAL)
        size = 91 if scene['id']!='end' else 76
        lines(d,scene['title'],78,279,size)
        d.rounded_rectangle((78,513,178,519),radius=3,fill=TEAL)
        if scene['id']=='end':
            screen(im,scene,78,590,924,760)
            d=ImageDraw.Draw(im)
            d.text((78,1438),'Your next topic is waiting.',font=font(39),fill=WHITE)
            # Exact current domain, including scheme and trailing slash.
            d.rounded_rectangle((67,1520,1013,1630),radius=22,fill='#1b3340',outline='#4b988f',width=2)
            face=font(43,True)
            tw=d.textlength(scene['note'],font=face)
            d.text(((w-tw)/2,1544),scene['note'],font=face,fill=TEAL)
        else:
            screen(im,scene,78,589,924,885)
            d=ImageDraw.Draw(im)
            d.text((78,1540),scene['note'],font=font(34,True),fill=WHITE)
            d.text((78,1603),scene['detail'],font=font(25),fill=MUTED)
        d=ImageDraw.Draw(im)
        d.line((78,1750,1002,1750),fill='#2c3b52',width=2)
        d.text((78,1780),'LEARN WITH PURPOSE.',font=font(22,True),fill=MUTED)
        d.text((720,1780),'FocusED',font=font(23,True),fill=VIOLET)
    else:
        brand(d,90,77,52)
        d.text((92,235),scene['label'],font=font(25,True),fill=TEAL)
        lines(d,scene['title'],88,302,79 if scene['id']!='end' else 63)
        d.rounded_rectangle((92,514,192,520),radius=3,fill=TEAL)
        face=font(29,True)
        note = scene['note']
        if scene['id']=='end':
            # Landscape CTA sits across the full width below the actual screen.
            d.text((92,585),'Choose one topic.',font=font(33),fill=WHITE)
            d.text((92,635),'Start studying.',font=font(33),fill=WHITE)
            d.rounded_rectangle((80,862,1840,991),radius=20,fill='#1b3340',outline='#4b988f',width=2)
            tw=d.textlength(note,font=font(48,True))
            d.text(((w-tw)/2,892),note,font=font(48,True),fill=TEAL)
        else:
            # Split on sentence boundaries to keep readable safe-area text.
            if d.textlength(note,font=face)>670:
                parts=note.split('. ')
                if len(parts)>1: lines(d,[parts[0]+'.', '. '.join(parts[1:])],92,592,29,1.5)
                else:
                    words=note.split(); half=len(words)//2
                    lines(d,[' '.join(words[:half]),' '.join(words[half:])],92,592,29,1.5)
            else:d.text((92,592),note,font=face,fill=WHITE)
            d.text((92,731),scene['detail'],font=font(20),fill=MUTED)
            d.text((92,929),'LEARN WITH PURPOSE.',font=font(21,True),fill=MUTED)
        screen(im,scene,820,100,1010,727 if scene['id']=='end' else 860)
    im.save(CARDS/f'{orientation}-{scene["id"]}.png',optimize=True)

def music():
    """Original quiet E-minor pad and pentatonic plucks; no samples or AI service."""
    rate=44100
    duration=42
    chords=((164.8138,195.9977,246.9417),(130.8128,164.8138,195.9977),(195.9977,246.9417,293.6648),(146.8324,184.9972,220.0))
    melody=(329.6276,391.9954,493.8833,587.3295,493.8833,391.9954,329.6276,293.6648)
    buf=array.array('h')
    for i in range(rate*duration):
        t=i/rate
        chord=chords[int(t/3.5)%4]
        phase=t%3.5
        padenv=min(1.,phase/.45)*min(1.,(3.5-phase)/.60)
        pad=sum(math.sin(2*math.pi*f*t)+.18*math.sin(2*math.pi*2*f*t) for f in chord)*.027*padenv
        step=int(t/.875); note=melody[step%len(melody)]; local=t%.875
        pluck=.075*math.exp(-local*8)*(math.sin(2*math.pi*note*local)+.14*math.sin(2*math.pi*note*2*local))
        # No drum samples; a soft low sine supplies a restrained pulse.
        beat=t%.4375
        pulse=.025*math.sin(2*math.pi*55*beat)*math.exp(-beat*25)
        fade=min(1.,t/1.2)*min(1.,(duration-t)/2.2)
        value=max(-.7,min(.7,(pad+pluck+pulse)*fade))
        # Small stereo width without a hard pan or out-of-phase bass.
        width=math.sin(2*math.pi*.19*t)*.035
        buf.append(int(32767*value*(1-width)))
        buf.append(int(32767*value*(1+width)))
    with wave.open(str(DIST/'focused-original-score.wav'),'wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(rate); f.writeframes(buf.tobytes())

parser=argparse.ArgumentParser()
parser.add_argument('--cards-only',action='store_true')
parser.add_argument('--only',choices=[row['id'] for row in SCENES])
args=parser.parse_args()
selected=[row for row in SCENES if not args.only or row['id']==args.only]
for orientation in ('vertical','landscape'):
    for scene in selected: card(scene,orientation)
if not args.cards_only:music()
(BASE/'scenes.json').write_text(json.dumps(SCENES,indent=2)+'\n',encoding='utf8')
print(json.dumps({'cards':len(selected)*2,'scoreSeconds':42,'source':'real FocusED screenshots; original synthesized music'}))
