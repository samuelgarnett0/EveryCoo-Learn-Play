"""App icons from branding/app-icon-source.jpg: Android launcher icons (adaptive, round, legacy), the Play Store
512 icon and the splash. Run: python3 -I scripts/make-icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw
ROOT = Path(__file__).resolve().parent.parent
src = Image.open(ROOT / 'branding/app-icon-source.jpg').convert('RGB')
bg = src.getpixel((20, 20))
RES = ROOT / 'android/app/src/main/res'
DENS = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}

def fit(size, scale):
    """The picture at `scale` of a size×size square, on its own background colour."""
    c = Image.new('RGB', (size, size), bg)
    s = round(size * scale); im = src.resize((s, s), Image.LANCZOS)
    c.paste(im, ((size - s) // 2, (size - s) // 2)); return c

for d, k in DENS.items():
    out = RES / f'mipmap-{d}'; out.mkdir(parents=True, exist_ok=True)
    fit(round(108 * k), 72 / 108 * 1.12).save(out / 'ic_launcher_foreground.png')   # adaptive: safe zone is the middle 72dp
    leg = fit(round(48 * k), 1.0); leg.save(out / 'ic_launcher.png')
    m = Image.new('L', leg.size, 0); ImageDraw.Draw(m).ellipse((0, 0, leg.width - 1, leg.height - 1), fill=255)
    r = Image.new('RGBA', leg.size, (0, 0, 0, 0)); r.paste(leg, (0, 0), m); r.save(out / 'ic_launcher_round.png')
(RES / 'values/ic_launcher_background.xml').write_text(f'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#{bg[0]:02x}{bg[1]:02x}{bg[2]:02x}</color>\n</resources>\n')
src.resize((512, 512), Image.LANCZOS).save(ROOT / 'branding/play-store-icon-512.png')
src.resize((192, 192), Image.LANCZOS).save(ROOT / 'public/icon-192.png')
# splash: Coo's circle on cream (day) and on the night colour
for folder, col in (('drawable', (251, 244, 230)), ('drawable-night', (27, 29, 36))):
    (RES / folder).mkdir(exist_ok=True)
    sp = Image.new('RGB', (1080, 1920), col); ic = src.resize((520, 520), Image.LANCZOS)
    m = Image.new('L', ic.size, 0); ImageDraw.Draw(m).ellipse((0, 0, 519, 519), fill=255)
    sp.paste(ic, (280, 700), m); sp.save(RES / folder / 'splash.png')
print('icons done', bg)
