"""Turns option pictures into 4cast's pixel card art.

    python3 scripts/art/pixelate.py SOURCE_DIR MASK_DIR OUT_DIR [deck/item ...]

SOURCE_DIR/<deck>/<item>.jpg is the picture, MASK_DIR/<deck>__<item>.png its cut-out mask
(white = keep; see matte.py). There are two kinds of result:

- A thing (a dog, a taco): cut out, outlined and standing on its own small shadow. <item>.png
- A place (a house, a beach): the whole view, edge to edge, with the sky removed so the
  card's color shows as the sky. Listed in scenes.txt. <item>.scene.png

One art pixel is SCALE image pixels, because React Native smooths pictures it enlarges.
"""
import glob, os, sys
from multiprocessing import Pool
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
MAXW, MAXH, SCALE = 132, 160, 4
SCENE_W, SCENE_H = 132, 176
INK = (11, 33, 41)

def subject(mask):
    """The main subject: drops specks, fills pinholes, keeps real gaps such as handles."""
    fg = mask > 127
    lab, n = ndi.label(fg)
    if not n: raise ValueError('empty mask: list this picture in scenes.txt')
    sizes = np.bincount(lab.ravel()); sizes[0] = 0
    fg = np.isin(lab, np.where(sizes >= sizes.max() * .06)[0])
    holes, _ = ndi.label(~fg)
    small = np.where(np.bincount(holes.ravel()) < 500)[0]
    return fg | (np.isin(holes, small) & (holes > 0))

def sky(im):
    """The smooth sky that touches the top of the picture, and pockets of it between trees."""
    h, w = im.shape[:2]
    s = cv2.bilateralFilter(im, 7, 22, 5)
    m = np.zeros((h + 2, w + 2), np.uint8)
    edges = cv2.Canny(cv2.cvtColor(s, cv2.COLOR_BGR2GRAY), 30, 70)
    m[1:-1, 1:-1][cv2.dilate(edges, np.ones((2, 2))) > 0] = 1
    for x in range(2, w, 6):
        for y in (2, 8):
            if m[y + 1, x + 1] == 0:
                cv2.floodFill(s, m, (x, y), 0, (3,) * 3, (3,) * 3, 4 | (255 << 8) | cv2.FLOODFILL_MASK_ONLY)
    k = ndi.binary_closing(np.pad(m[1:-1, 1:-1] == 255, 8, mode='edge'), iterations=4)[8:-8, 8:-8]
    if not k.any(): return k
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    ref = np.full((h, 3), -999, np.float32); last = ref[0]
    for y in range(h):
        if k[y].sum() > 12: last = np.median(lab[y][k[y]], 0)
        ref[y] = last
    near = np.abs(lab - ref[:, None]).max(2) < 14
    near[np.where(k.any(1))[0].max() + 1:] = False
    k |= ndi.binary_opening(near)
    # Wisps of cloud left floating in the sky go too.
    bits, _ = ndi.label(~k)
    size = np.bincount(bits.ravel())
    return k | (size[bits] < 700)

def tone(bgr, solid, scene):
    """Crisper, brighter and more colorful. Lifts very dark subjects so their details show."""
    x = bgr.astype(np.float32)
    if scene:  # take out about half of the orange sunset cast
        mean = x[solid].mean(0)
        x *= np.clip(mean.mean() / mean, .8, 1.3) ** .55
    x = np.clip(x, 0, 255).astype(np.uint8)
    x = cv2.addWeighted(x, 1.7, cv2.GaussianBlur(x, (0, 0), 1.4), -.7, 0)
    hsv = cv2.cvtColor(x, cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.25, 0, 255)
    v = hsv[..., 2] / 255
    v = np.clip((v + .25 * (v - .5)) * 1.12, 0, 1)
    mid, goal = np.median(v[solid]), .5 if scene else .36
    if mid < goal: v = v ** max(.55, np.log(goal) / np.log(max(mid, .02)))
    hsv[..., 2] = v * 255
    return cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB)

def pixels(im, keep, size, colors, scene=False):
    """Shrinks to the art grid and limits the colors. Returns the picture and its solid pixels."""
    a = keep.astype(np.float32)
    sa = cv2.resize(a, size, interpolation=cv2.INTER_AREA)
    sc = cv2.resize(im.astype(np.float32) * a[..., None], size, interpolation=cv2.INTER_AREA) / np.maximum(sa, .01)[..., None]
    solid = sa > .5
    px = tone(np.clip(sc, 0, 255).astype(np.uint8), solid, scene)
    cv2.setRNGSeed(1)
    _, lb, cen = cv2.kmeans(px[solid].astype(np.float32), colors, None, (3, 20, .5), 2, cv2.KMEANS_PP_CENTERS)
    px[solid] = cen[lb.ravel()].astype(np.uint8)
    return px, solid

def shadow(solid):
    """A soft shadow where the thing touches the ground, following its lower edge."""
    h, w = solid.shape
    yy, xx = np.mgrid[0:h, 0:w]
    ys = np.where(solid.any(1))[0]
    top, base = ys.min(), ys.max()
    feet = np.where(solid[base - max(3, round((base - top) * .09)):base + 1].any(0))[0]
    x0, x1 = feet.min(), feet.max()
    rx, ry = (x1 - x0) / 2 + 5, np.clip((x1 - x0) * .07, 3, 6)
    d = ((xx - (x0 + x1) / 2) / rx) ** 2 + ((yy - base + 1) / ry) ** 2
    out = (d <= .7) | ((d <= 1.15) & ((xx + yy) % 2 == 0))
    low = np.where(solid.any(0), h - 1 - solid[::-1].argmax(0), -99)     # lowest solid pixel per column
    under = (yy > low) & (yy <= low + 3) & (low > base - (base - top) * .4)
    return out | under

def thing(im, mask):
    fg = subject(mask)
    ys, xs = np.where(fg)
    sl = slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)
    c, a = im[sl], fg[sl]
    k = min(MAXW / c.shape[1], MAXH / c.shape[0])
    px, solid = pixels(c, a, (round(c.shape[1] * k), round(c.shape[0] * k)), 40)
    px, solid = np.pad(px, ((1, 7), (1, 1), (0, 0))), np.pad(solid, ((1, 7), (1, 1)))
    out = np.zeros((*solid.shape, 4), np.uint8)
    out[shadow(solid)] = (*INK, 115)
    out[ndi.binary_dilation(solid)] = (*INK, 255)
    out[solid] = np.dstack([px, np.full(solid.shape, 255, np.uint8)])[solid]
    return out

def scene(im, focus, keep_sky):
    """The view cropped to the card's shape around `focus` (0 to 1 across)."""
    h, w = im.shape[:2]
    cw = round(h * SCENE_W / SCENE_H)
    x = int(np.clip(focus * w - cw / 2, 0, w - cw))
    keep = np.ones((h, w), bool) if keep_sky else ~sky(im)
    px, solid = pixels(im[:, x:x + cw], keep[:, x:x + cw], (SCENE_W, SCENE_H), 56, True)
    out = np.dstack([px, solid.astype(np.uint8) * 255])
    if not keep_sky: out[ndi.binary_dilation(solid) & ~solid] = (*INK, 255)
    out[out[..., 3] == 0] = 0
    return out

def scenes():
    """scenes.txt: 'deck/item [sky] [focus]' per line. 'sky' keeps the sky (night, fireworks, indoors)."""
    out = {}
    for line in open(f'{HERE}/scenes.txt'):
        key, *rest = line.split('#')[0].split() or ['']
        if key: out[key] = ('sky' in rest, next((float(r) for r in rest if r[0].isdigit()), None))
    return out

def job(a):
    src, masks, out, key, view = a
    im, mask = cv2.imread(f'{src}/{key}.jpg'), cv2.imread(f"{masks}/{key.replace('/', '__')}.png", 0)
    if view:
        xs = np.where(mask > 127)[1]
        focus = view[1] if view[1] is not None else (xs.min() + xs.max()) / 2 / mask.shape[1] if len(xs) > mask.size * .05 else .5
        art = scene(im, focus, view[0])
    else:
        art = thing(im, mask)
    p = Image.fromarray(art)
    p = p.resize((p.width * SCALE, p.height * SCALE), Image.NEAREST)
    os.makedirs(os.path.dirname(f'{out}/{key}'), exist_ok=True)
    p.quantize(96, method=Image.Quantize.FASTOCTREE).save(f"{out}/{key}{'.scene' if view else ''}.png")

if __name__ == '__main__':
    cv2.setNumThreads(1)
    src, masks, out, *keys = sys.argv[1:]
    keys = keys or sorted(f[len(src) + 1:-4] for f in glob.glob(f'{src}/*/*.jpg'))
    views = scenes()
    with Pool(4) as p: p.map(job, [(src, masks, out, k, views.get(k)) for k in keys], chunksize=8)
    print(len(keys), 'pictures')
