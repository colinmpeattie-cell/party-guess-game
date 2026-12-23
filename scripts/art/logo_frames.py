"""Outlines the frames from logo3d.py or trophy3d.py and packs them into one looping picture.

    python3 logo_frames.py FRAMES_DIR [NAME TILT WIDTH]     writes assets/ui/NAME.webp (moving) and NAME-still.webp

With no NAME it makes the opening 4: logo, leaning 9 degrees (top to the right), 760 wide.
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

SRC, UI = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'ui')
NAME, TILT, WIDTH = (sys.argv[2], float(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else ('logo', 9, 760)
HALF, MS = 36, 45                       # frames in half a sway, time per frame
INK, EDGE = (3, 22, 28), 6              # the dark outline that ties it to the rest of the art


def frame(k):
    body = Image.open(f'{SRC}/{k:03d}.png').convert('RGBA').rotate(-TILT, Image.BICUBIC, expand=True)
    ink = Image.new('RGBA', body.size, (*INK, 255))
    ink.putalpha(body.getchannel('A').filter(ImageFilter.MaxFilter(2 * EDGE + 1)).filter(ImageFilter.GaussianBlur(1)))
    ink.alpha_composite(body)
    return ink


half = [frame(k) for k in range(HALF + 1)]
boxes = np.array([im.getbbox() for im in half])
x0, y0, x1, y1 = *boxes[:, :2].min(0).tolist(), *boxes[:, 2:].max(0).tolist()
half = [im.resize((WIDTH, round(WIDTH * (y1 - y0) / (x1 - x0))), Image.LANCZOS, (x0, y0, x1, y1)) for im in half]
ims = half + half[-2:0:-1]              # there and back again
out = f'{UI}/{NAME}.webp'
ims[0].save(out, save_all=True, append_images=ims[1:], duration=MS, loop=0, quality=86, alpha_quality=92, method=4)
half[HALF // 4].save(f'{UI}/{NAME}-still.webp', quality=90)
print(half[0].size, os.path.getsize(out) // 1024, 'KB')
