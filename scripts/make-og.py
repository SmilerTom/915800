# 生成分享卡片图 public/og.png（1200×630），一般只需要跑一次
# 用法：python3 scripts/make-og.py
import random
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1200, 630
random.seed(915800)
img = Image.new('RGB', (W, H), '#07060f')

# 背景：紫粉两团光晕
glow = Image.new('RGB', (W, H), '#07060f')
gd = ImageDraw.Draw(glow)
gd.ellipse((-200, -150, 650, 650), fill='#3a1aa8')
gd.ellipse((650, 120, 1400, 820), fill='#8a2a86')
glow = glow.filter(ImageFilter.GaussianBlur(160))
img = Image.blend(img, glow, 0.85)
d = ImageDraw.Draw(img, 'RGBA')

# 漂浮的泡泡和果冻
JELLY = [('#ff5e7e', '#ffa0a8'), ('#ff9a1f', '#ffd36b'), ('#22c37a', '#94f2c0'), ('#2e8bff', '#8fd0ff'), ('#9a5cff', '#d6b8ff'), ('#14c4c4', '#9ff7ef')]
for i in range(16):
    x, y, r = random.randint(0, W), random.randint(0, H), random.randint(14, 46)
    if 260 < x < 940 and 150 < y < 480:
        continue  # 中间留给文字
    if i % 2:
        d.ellipse((x - r, y - r, x + r, y + r), fill=(200, 210, 255, 40), outline=(255, 255, 255, 110), width=2)
        d.ellipse((x - r * .55, y - r * .6, x - r * .2, y - r * .25), fill=(255, 255, 255, 200))
    else:
        c1, c2 = JELLY[i % len(JELLY)]
        s = r * 1.3
        d.rounded_rectangle((x - s, y - s, x + s, y + s), radius=int(s * .55), fill=c1)
        d.rounded_rectangle((x - s * .7, y - s * .75, x - s * .1, y - s * .45), radius=int(s * .2), fill=(255, 255, 255, 120))

def font(path, size, index=0):
    return ImageFont.truetype(path, size, index=index)

big = font('/System/Library/Fonts/SFNSRounded.ttf', 190)
cn = font('/System/Library/Fonts/Hiragino Sans GB.ttc', 64, 1)
sub = font('/System/Library/Fonts/SFNSRounded.ttf', 40)

def center(text, f, y, fill):
    w = d.textlength(text, font=f)
    d.text(((W - w) / 2, y), text, font=f, fill=fill)

center('915800', big, 150, '#ffffff')
center('游乐场 · Playground', cn, 365, '#ff9ffc')
center('Free mini games · No download · Just play', sub, 465, '#cfc8ef')

img.save('public/og.png', optimize=True)
print('public/og.png', img.size)
