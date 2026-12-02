"""Replaces third-party product names inside screenshots with NXT branding.
Run once after tools/build_media.py:  python3 -I tools/rebrand/rebrand.py
- NXT Tasks:     'ToDo Report' logo (top-left) and footer text
- NXT LifeVault: app logo (top-left) and the word in the documents list
Thumbnails (-sm.webp) are regenerated from the patched images."""
import os, statistics
from PIL import Image, ImageDraw, ImageFont, ImageStat
HERE = os.path.dirname(os.path.abspath(__file__))
MEDIA = os.path.join(HERE, '..', '..', 'frontend', 'public', 'media')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'

def badge(name, max_w, max_h, tint):
    b = Image.open(os.path.join(HERE, name + '.png')).convert('RGBA')
    r = min(max_w / b.width, max_h / b.height, 1)
    b = b.resize((int(b.width * r), int(b.height * r)), Image.LANCZOS)
    if tint != (1, 1, 1):  # darken for screenshots with a modal overlay
        px = b.load()
        for y in range(b.height):
            for x in range(b.width):
                c = px[x, y]; px[x, y] = (int(c[0] * tint[0]), int(c[1] * tint[1]), int(c[2] * tint[2]), c[3])
    return b

def fill(im, box, sample=None):
    if sample is None:  # most common colour in the box = background
        c = max(im.crop(box).getcolors(1 << 20), key=lambda t: t[0])[1]
    else:
        c = im.getpixel(sample)
    ImageDraw.Draw(im).rectangle(box, fill=c); return c

def has_text(im, box):
    return ImageStat.Stat(im.crop(box).convert('L')).stddev[0] > 12

def save(im, path):
    im.save(path, 'WEBP', quality=80, method=6)
    sm = im.resize((720, round(im.height * 720 / im.width)), Image.LANCZOS)
    sm.save(path.replace('.webp', '-sm.webp'), 'WEBP', quality=80, method=6)

def tasks():
    d = os.path.join(MEDIA, 'nxt-tasks'); normal = None
    for f in sorted(os.listdir(d)):
        if not f.endswith('.webp') or f.endswith('-sm.webp') or f.startswith('demo'): continue
        p = os.path.join(d, f); im = Image.open(p).convert('RGB')
        bg = fill(im, (12, 8, 205, 66), (6, 6))
        normal = normal or (255, 255, 255)
        tint = tuple(min(1, bg[i] / normal[i]) for i in range(3))
        b = badge('nxt-tasks', 185, 44, tint); im.paste(b, (16, 37 - b.height // 2), b)
        box = (850, 955, 960, 981)
        if has_text(im, box):
            dark = min(im.crop(box).get_flattened_data(), key=sum)
            fill(im, box)
            ImageDraw.Draw(im).text((858, 959), 'NXT Tasks', font=ImageFont.truetype(FONT, 15), fill=dark)
        save(im, p); print('patched', f)

def lifevault():
    d = os.path.join(MEDIA, 'nxt-lifevault')
    for f in sorted(os.listdir(d)):
        if not f.endswith('.webp') or f.endswith('-sm.webp') or f.startswith('demo'): continue
        p = os.path.join(d, f); im = Image.open(p).convert('RGB')
        fill(im, (4, 2, 205, 80), (2, 2))
        b = badge('nxt-lifevault', 190, 46, (1, 1, 1)); im.paste(b, (10, 40 - b.height // 2), b)
        if f == 'documents.webp':
            # 'NijMitra User Guide' -> 'NXT User Guide'
            box = (712, 362, 792, 394); dark = min(im.crop(box).get_flattened_data(), key=sum)
            fill(im, box); ImageDraw.Draw(im).text((738, 366), 'NXT', font=ImageFont.truetype(FONT.replace('Sans.ttf', 'Sans-Bold.ttf'), 18), fill=dark)
        save(im, p); print('patched', f)

tasks(); lifevault()
