"""Packs the frames from trophy3d.py into one looping picture.

    python3 trophy_frames.py FRAMES_DIR     writes assets/ui/trophy.webp (moving) and trophy-still.webp
"""
import os, sys
import numpy as np
from PIL import Image

SRC, UI = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'ui')
WIDTH = 600
HALF, MS = 36, 45                       # frames in half a sway, time per frame


def frame(k):
    """One frame, brightened, with the base and the 4 turned black."""
    body = Image.open(f'{SRC}/{k:03d}.png').convert('RGBA')
    h, s, v = (np.array(c) for c in body.convert('RGB').convert('HSV').split())
    base = (h > 112) & (h < 142) & (s > 90)
    four = (h > 215) & (s > 60)
    dark = base | four
    v = np.where(dark, v * 0.26, 255 * (v / 255) ** 0.72).astype(np.uint8)
    s = np.where(dark, 0, s).astype(np.uint8)
    out = Image.merge('HSV', [Image.fromarray(c) for c in (h, s, v)]).convert('RGB')
    out.putalpha(body.getchannel('A'))
    return out


half = [frame(k) for k in range(HALF + 1)]
boxes = np.array([im.getbbox() for im in half])
x0, y0, x1, y1 = *boxes[:, :2].min(0).tolist(), *boxes[:, 2:].max(0).tolist()
half = [im.resize((WIDTH, round(WIDTH * (y1 - y0) / (x1 - x0))), Image.LANCZOS, (x0, y0, x1, y1)) for im in half]
ims = half + half[-2:0:-1]              # there and back again
out = f'{UI}/trophy.webp'
ims[0].save(out, save_all=True, append_images=ims[1:], duration=MS, loop=0, quality=86, alpha_quality=92, method=4)
half[HALF // 4].save(f'{UI}/trophy-still.webp', quality=90)
print(half[0].size, os.path.getsize(out) // 1024, 'KB')
