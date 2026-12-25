"""Turns option pictures into 4cast's card art.

    python3 scripts/art/cutout.py SOURCE_DIR MASK_DIR OUT_DIR [deck/item ...]

SOURCE_DIR/<deck>/<item>.jpg is the picture, MASK_DIR/<deck>__<item>.png its cut-out mask
(white = keep; see matte.py). There are two kinds of result:

- A thing (a dog, a taco): cut out on a clear background. <item>.webp
- A place (a house, a beach): the whole view, filling the card. Listed in scenes.txt. <item>.scene.webp

Run scripts/gen-image-map.mjs afterwards.
"""
import glob, os, sys
from multiprocessing import Pool
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = {line.split('#')[0].strip() for line in open(f'{HERE}/studio.txt')} - {''}
THING, SCENE = 420, (396, 440)  # longest side, and the size of a view, in pixels

def daylight(im, solid):
    """Takes the orange sunset cast out and lifts the light, so the pictures sit on bright cards."""
    x = im.astype(np.float32)
    # Half-gray surfaces tell the cast from things that really are orange.
    lo, hi = x.min(2), x.max(2)
    gray = solid & ((hi - lo) < 70) & (hi > 60)
    if gray.sum() > solid.sum() * .04:
        mean = x[gray].mean(0)
        x *= np.clip(mean.mean() / mean, .82, 1.25) ** .8
    hsv = cv2.cvtColor(np.clip(x, 0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
    v = hsv[..., 2] / 255
    top = max(np.percentile(v[solid], 98), .55)
    v = np.clip(v / top, 0, 1)
    mid = np.median(v[solid])
    if mid < .55: v = v ** max(.72, np.log(.55) / np.log(max(mid, .05)))  # dark things stay dark
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.12, 0, 255)
    hsv[..., 2] = v * 255
    return cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB)

def subject(mask):
    """The main subject, without specks."""
    lab, n = ndi.label(mask > 100)
    if not n: raise ValueError('empty mask: list this picture in scenes.txt')
    sizes = np.bincount(lab.ravel()); sizes[0] = 0
    keep = ndi.binary_dilation(np.isin(lab, np.where(sizes >= sizes.max() * .06)[0]), iterations=3)
    return np.where(keep, mask, 0).astype(np.float32) / 255

def thing(im, mask, studio=False):
    a = subject(mask)
    # Tighten the edge, then carry the subject's own color out under it, so no old background shows.
    a = np.clip((cv2.GaussianBlur(a, (0, 0), 1) - .55) / .4, 0, 1)
    solid = a > .97
    if solid.sum() < 500: solid = a > .5
    px = im[..., ::-1] if studio else daylight(im, solid)
    near = ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    px = px[near[0], near[1]]
    ys, xs = np.where(a > .05)
    sl = slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)
    out = Image.fromarray(np.dstack([px, (a * 255).astype(np.uint8)])[sl])
    k = THING / max(out.size)
    return out.resize((round(out.width * k), round(out.height * k)), Image.LANCZOS)

def scene(im, focus):
    """The view cropped to the card's shape around `focus` (0 to 1 across)."""
    h, w = im.shape[:2]
    cw = round(h * SCENE[0] / SCENE[1])
    x = int(np.clip(focus * w - cw / 2, 0, w - cw))
    im = im[:, x:x + cw]
    return Image.fromarray(daylight(im, np.ones(im.shape[:2], bool))).resize(SCENE, Image.LANCZOS)

def scenes():
    """scenes.txt: 'deck/item [focus]' per line, or 'deck' for every item in it. {key: focus or None}"""
    lines = [line.split('#')[0].split() for line in open(f'{HERE}/scenes.txt')]
    return {key: float(rest[0]) if rest else None for key, *rest in filter(None, lines)}

def job(a):
    src, masks, out, key, view, focus = a
    im, mask = cv2.imread(f'{src}/{key}.jpg'), cv2.imread(f"{masks}/{key.replace('/', '__')}.png", 0)
    if view:
        xs = np.where(mask > 127)[1]
        focus = focus if focus is not None else (xs.min() + xs.max()) / 2 / mask.shape[1] if len(xs) > mask.size * .05 else .5
        art = scene(im, focus)
    else:
        art = thing(im, mask, key in STUDIO)
    os.makedirs(os.path.dirname(f'{out}/{key}'), exist_ok=True)
    art.save(f"{out}/{key}{'.scene' if view else ''}.webp", quality=80, method=4)

if __name__ == '__main__':
    cv2.setNumThreads(1)
    src, masks, out, *keys = sys.argv[1:]
    keys = keys or sorted(f[len(src) + 1:-4] for f in glob.glob(f'{src}/*/*.jpg'))
    views = scenes()
    with Pool(4) as p: p.map(job, [(src, masks, out, k, k in views or k.split('/')[0] in views, views.get(k)) for k in keys], chunksize=8)
    print(len(keys), 'pictures')
