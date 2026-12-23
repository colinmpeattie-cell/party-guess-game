"""Adds the flame to the frames from logo3d.py and packs them into one looping picture.

    python3 logo_frames.py FRAMES_DIR        writes assets/ui/logo.webp (moving) and logo-still.png
"""
import glob, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from flame import embers, heat, paint

SRC, ROOT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
HALF, MS, FLICKS = 36, 45, 5            # frames in half a sway, time per frame, flame loops per sway
INK = (3, 22, 28)
tips = {}
for f in glob.glob(f'{SRC}/tips-*.json'): tips |= json.load(open(f))
N = HALF * 2


def frame(i):
    k = i if i <= HALF else N - i
    body = Image.open(f'{SRC}/{k:03d}.png').convert('RGBA')
    W, H = body.size
    x, y, dx, dy = tips[str(k)]
    x, y, ang = x * W, y * H, math.atan2(dy, dx)
    L = W * .17
    im = Image.new('RGBA', (W, H + PAD)); y += PAD
    # dark outline, so it sits with the rest of the art
    r = round(W * .006)
    small = body.getchannel('A').filter(ImageFilter.MaxFilter(2 * r + 1)).filter(ImageFilter.GaussianBlur(1))
    ink = Image.new('RGBA', body.size, (*INK, 255)); ink.putalpha(small)
    im.alpha_composite(ink, (0, PAD)); im.alpha_composite(body, (0, PAD))
    p = i * FLICKS / N % 1
    # warm glow round the flame
    yy, xx = np.mgrid[0:H + PAD:4, 0:W:4]
    d = np.hypot(xx - x - L * .3 * math.cos(ang), yy - y - L * .3 * math.sin(ang)) / (L * (1.5 + .1 * math.sin(4 * math.pi * p)))
    g = np.zeros((*d.shape, 4), np.uint8); g[..., :3] = (255, 140, 50); g[..., 3] = 105 * np.clip(1 - d, 0, 1) ** 2
    im.alpha_composite(Image.fromarray(g).resize((W, H + PAD), Image.BILINEAR))
    # flame
    x0, y0, x1, y1 = (int(v) for v in (max(0, x - L), max(0, y - L * 1.5), min(W, x + L * 1.6), y + L))
    yy, xx = np.mgrid[y0:y1, x0:x1]
    im.alpha_composite(Image.fromarray(paint(heat(xx - x + L * .1 * math.cos(ang), yy - y, L, ang, p), .05)), (x0, y0))
    pen = ImageDraw.Draw(im)
    for n, (ex, ey, s) in enumerate(embers(i * 3 / N % 1, L, ang)):
        s = s * W * .0075
        if s > 1.2: pen.rectangle((x + ex - s, y + ey - s, x + ex + s, y + ey + s), fill=((255, 226, 140) if n % 2 else (255, 140, 50)) + (255,))
    return im


PAD = 60
if __name__ == '__main__':
    ims = [frame(i) for i in range(N)]
    boxes = np.array([im.getbbox() for im in ims])
    box = (*boxes[:, :2].min(0).tolist(), *boxes[:, 2:].max(0).tolist())
    w, h = 760, round(760 * (box[3] - box[1]) / (box[2] - box[0]))
    ims = [im.crop(box).resize((w, h), Image.LANCZOS) for im in ims]
    out = f'{ROOT}/assets/ui/logo.webp'
    ims[0].save(out, save_all=True, append_images=ims[1:], duration=MS, loop=0, quality=82, alpha_quality=90, method=4, minimize_size=False)
    ims[HALF // 2].save(f'{ROOT}/assets/ui/logo-still.webp', quality=88)
    print(ims[0].size, os.path.getsize(out) // 1024, 'KB')
