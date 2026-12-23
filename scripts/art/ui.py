"""Draws the pixel UI pieces the app uses (backgrounds, player icons, bomb, fuse, trophy)
into assets/ui and assets/icons.
Run: python3 scripts/art/ui.py    Needs: numpy, scipy, opencv-python, pillow"""
import math
import os
import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from flame import heat, paint

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
W, H = 234, 507                      # one art pixel is 5 screen pixels on a 390pt phone
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
PINK, GOLD, GOLD_D, CREAM, INKY = '#FF4F93', '#FFC23A', '#B9762A', '#FFF6E0', '#031B21'
BX, BY = 20, 98                      # the bomb's centre, also where the blast starts

def pen(im):
    d = ImageDraw.Draw(im); d.fontmode = '1'; return d

def noise(shape, sigma, seed, aspect=1.0):
    n = ndi.gaussian_filter(np.random.default_rng(seed).random(shape), (sigma, sigma * aspect), mode='wrap')
    return (n - n.min()) / (n.max() - n.min())

def background(cx, cy, ramp, spread):
    """Stepped, dithered rings of light around one point of the screen."""
    y, x = np.mgrid[0:H, 0:W].astype(float)
    bayer = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
    v = np.hypot((x - cx) * 1.05, y - cy) / spread + np.tile(bayer, (H // 4 + 1, W // 4 + 1))[:H, :W] * .55
    return Image.fromarray(np.array([rgb(c) for c in ramp], np.uint8)[np.clip(v.astype(int), 0, 4)]).convert('RGBA')

def pixels(rgba, w, h, colors, box_=None):
    """Shrink any picture to true pixels with a limited palette."""
    im = rgba.crop(box_) if box_ else rgba
    a = np.array(im.convert('RGBA')).astype(np.float32); al = a[..., 3:] / 255
    s = lambda v: cv2.resize(v, (w, h), interpolation=cv2.INTER_AREA)
    sa = s(al); col = s(a[..., :3] * al) / np.maximum(sa, .01)[..., None]
    col = np.clip((col - 128) * 1.18 + 134, 0, 255).astype(np.uint8)
    solid = sa > .5
    cv2.setRNGSeed(1)
    _, lb, cen = cv2.kmeans(col[solid].astype(np.float32), colors, None, (3, 30, .5), 3, cv2.KMEANS_PP_CENTERS)
    out = np.zeros((h, w, 4), np.uint8); out[solid] = np.hstack([cen[lb.ravel()].astype(np.uint8), np.full((solid.sum(), 1), 255, np.uint8)])
    return Image.fromarray(out)

# two sheets of icons, 4 across; '-' is a drawing the game doesn't use
SHEETS = (('icon-sheet.png', 'trex skeleton shark robot alien astronaut - - - - - - - dragon - panda'),
          ('icon-sheet-2.png', 'cat bunny unicorn flamingo swan fox cow butterfly'))
ICONS = {k: (f, i) for f, keys in SHEETS for i, k in enumerate(keys.split()) if k != '-'}
FACE = {}
def face_cut(key):
    """One player icon from its sheet: flat background removed, square, standing on its bottom edge."""
    if key not in FACE:
        f, i = ICONS[key]; sheet = Image.open(os.path.join(HERE, f)).convert('RGB')
        c = sheet.width // 4; h = c if f == 'icon-sheet.png' else sheet.height // 2
        a = np.array(sheet.crop((i % 4 * c, i // 4 * h, i % 4 * c + c, i // 4 * h + h))).astype(int)
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        if f == 'icon-sheet.png': fg = ~((r > 150) & (b > 150) & (g < 95) & (r + b - 2 * g > 260))
        else: fg = ~((g > 130) & (g - np.maximum(r, b) > 60))
        fg = ndi.binary_erosion(fg, iterations=2); lab, _ = ndi.label(fg); fg = lab == np.bincount(lab.ravel())[1:].argmax() + 1
        im = Image.fromarray(np.dstack([a, fg * 255]).astype(np.uint8)); im = im.crop(im.getchannel('A').getbbox())
        n = max(im.size); sq = Image.new('RGBA', (n, n)); sq.paste(im, ((n - im.width) // 2 if f == 'icon-sheet.png' else 0, (n - im.height) // (2 if key == 'butterfly' else 1))); FACE[key] = sq
    return FACE[key]

def draw_bomb(d, r, hot):
    """Round bomb; the app writes the seconds on it. hot 0..1 heats it from indigo to red."""
    mix = lambda a, b: tuple(round(p + (q - p) * hot) for p, q in zip(rgb(a), rgb(b)))
    body, lo, rim = mix('#17333F', '#F0285A'), mix('#0A1D26', '#9C1040'), mix('#8FE9E2', '#FFC2D0')
    yy, xx = np.mgrid[-24:25, -24:25]
    disc = lambda cx, cy, rad: np.hypot(xx - cx, yy - cy) < rad
    # neck the fuse goes into
    d.rectangle((BX + r - 4, BY - 7, BX + r + 5, BY + 6), fill='#031B21')
    d.rectangle((BX + r - 4, BY - 6, BX + r + 4, BY + 5), fill=GOLD_D)
    d.rectangle((BX + r - 4, BY - 6, BX + r + 4, BY - 2), fill=GOLD)
    for m, c in ((disc(0, 2, r + 1), '#031B21'), (disc(0, 0, r + 1), '#041C23'), (disc(0, 0, r), lo), (disc(0, 0, r) & disc(-2, -2, r - .5), body),
                 (disc(0, 0, r - 1) & ~disc(1.6, 1.6, r - 1) & (xx + yy < -r * .8), rim)):
        for j, i in zip(*np.where(m)): d.point((BX + i - 24, BY + j - 24), c)

def trophy(im, cx, y):
    a = np.array(im); yy, xx = np.mgrid[0:H, 0:W]; u, v = xx - cx, yy - y
    cup = (v >= 0) & (v < 34) & (np.abs(u) <= np.where(v < 14, 21, 21 * np.sqrt(np.clip(1 - ((v - 14) / 22) ** 2, 0, 1))))
    ring = lambda s: (np.hypot((u - s * 24) / 1.0, v - 12) < 11) & (np.hypot((u - s * 24), v - 12) > 6) & (u * s > 18)
    stem = (np.abs(u) <= 3) & (v >= 32) & (v < 42); base = (np.abs(u) <= 13) & (v >= 42) & (v < 50)
    lip = (np.abs(u) <= 24) & (v >= -4) & (v < 2)
    allm = cup | ring(1) | ring(-1) | stem | base | lip
    a[ndi.binary_dilation(allm, iterations=1)] = (*rgb(INKY), 255); a[allm] = (*rgb(GOLD), 255)
    a[allm & (u > 8) & (v >= 2)] = (*rgb('#D98A1E'), 255); a[cup & (u > -16) & (u < -11) & (v > 4) & (v < 22)] = (*rgb('#FFF3B0'), 255)
    a[base & (v > 45)] = (*rgb(GOLD_D), 255); a[lip & (v < -2)] = (*rgb('#FFE79A'), 255)
    im.paste(Image.fromarray(a))

NOISE = noise((H + 40, W + 40), 7, 21)
def draw_blast(im, t):
    """Fireball from the bomb: grows fast, then burns out from the middle into smoke."""
    a = np.array(im); yy, xx = np.mgrid[0:H, 0:W]
    n = NOISE[20:20 + H, 20:20 + W]
    r = np.hypot(xx - BX, (yy - BY) * .92) - (n - .5) * 95 * min(1, t * 5)
    grow = 1 - (1 - min(t / .55, 1)) ** 3
    out, hole = 26 + 300 * grow, -40 + 430 * max(0, t - .16) ** 1.0
    q = (r - hole) / max(out - hole, 1)
    dith = ((xx + yy) % 2) * .07
    on = (r < out) & (q > 0) & (out - hole > 30)
    q = (q + dith) * (1 - .75 * min(1, max(0, t - .4) / .45))      # cools to smoke as it clears
    for lim, c in ((0, '#0F5A62'), (.16, '#7C2140'), (.32, PINK), (.48, '#FF7A2E'), (.66, GOLD), (.84, '#FFF8DC')):
        a[on & (q > lim)] = (*rgb(c), 255)
    if t < .1: a[r < 60] = (*rgb('#FFF8DC'), 255)
    im = Image.fromarray(a); d = pen(im)
    for i in range(26):                                            # shards and embers
        g = np.random.default_rng(i + 50); an, sp = g.uniform(-1.3, 1.5), g.uniform(120, 420)
        x, y = BX + math.cos(an) * sp * t, BY + math.sin(an) * sp * t + 260 * t * t
        s = max(1, round(4 * (1 - t / 1.1)))
        if t < 1: d.rectangle((x, y, x + s, y + s), fill=[GOLD, '#FF7A2E', '#17333F', CREAM][i % 4])
    return im

def save(im, name, k=5):
    path = f'{ROOT}/assets/{name}.png'
    os.makedirs(os.path.dirname(path), exist_ok=True)
    big = im.resize((im.width * k, im.height * k), Image.NEAREST)
    if len(big.getcolors(1 << 20) or []) <= 256:                   # few flat colors: a palette file is far smaller
        solid = big.getchannel('A').getextrema()[0] == 255
        big = big.convert('RGB').quantize(256, dither=0) if solid else big.quantize(256, method=2, dither=0)
    big.save(path, optimize=True)

def blank(w, h): return Image.new('RGBA', (w, h))

if __name__ == '__main__':
    save(background(117, 100, ('#0E545B', '#0B4A51', '#094148', '#073940', '#063238'), 80), 'ui/bg-teal')
    save(background(117, 225, ('#17703A', '#125C38', '#0E4B38', '#0A3E3A', '#073238'), 70), 'ui/bg-right')
    save(background(117, 225, ('#7C2140', '#631B35', '#4B172B', '#3A1323', '#2E101C'), 70), 'ui/bg-wrong')

    for key in ICONS:
        a = np.pad(np.array(pixels(face_cut(key), 58, 58, 24)), ((1, 0), (1, 1), (0, 0)))
        a[ndi.binary_dilation(a[..., 3] > 0) & (a[..., 3] == 0)] = (*rgb('#0B2129'), 255)
        save(Image.fromarray(a), f'icons/{key}', 4)

    for i, hot in enumerate((0, .35, .65, 1)):
        im = blank(W, H); draw_bomb(pen(im), 15, hot)
        save(im.crop((BX - 18, BY - 18, BX + 22, BY + 20)), f'ui/bomb-{i}')
    for i in range(8):                                             # the timer's flame points away from the rope, which ends at (4, 12)
        yy, xx = np.mgrid[0:18, 0:24]
        save(Image.fromarray(paint(heat(xx - 4., yy - 11.5, 19, 0, i / 8), 0)), f'ui/flame-{i}')

    # A long strip of rope, and the ash it leaves. The app shows as much as is left to burn.
    # Its wave repeats every 60 art pixels: y = 3 sin(2 pi x / 60).
    rope, ash = blank(420, 14), blank(420, 14); d, e = pen(rope), pen(ash)
    for x in range(420):
        y = 7 + round(3 * math.sin(2 * math.pi * x / 60))
        d.rectangle((x, y - 3, x, y + 4), fill=INKY)
        for k in range(-2, 3):
            tw = (x + k) % 6
            d.point((x, y + k), '#8A5530' if tw == 0 else '#C98B4E' if k > 0 or tw == 1 else '#F3CF96')
        if x % 5 < 2: e.point((x, y + 1), INKY); e.point((x, y), '#7CC9C4')
    save(rope, 'ui/rope', 4); save(ash, 'ui/ash', 4)

    for i in range(8): save(draw_blast(blank(W, H), .03 + i * .125), f'ui/blast-{i}', 2)

    art = ["GGGGGGG..", "GgggggG..", "GgG...G.G", "Gg.GG....", "Gg.GgG...", "Gg..GG...", "GGG......", ".........", "..G......"]
    im = blank(9, 9); d = pen(im)
    for j, row in enumerate(art):
        for i, c in enumerate(row):
            if c != '.': d.point((i, j), GOLD if c == 'G' else GOLD_D)
    save(im, 'ui/corner')

    im = blank(W, H); trophy(im, 117, 100); save(im.crop((80, 92, 155, 152)), 'ui/trophy')
