"""Turns option pictures into 4cast's pixel card art: a cut-out, outlined sprite on a small shadow.

    python3 scripts/art/pixelate.py SOURCE_DIR MASK_DIR OUT_DIR [deck/item ...]

SOURCE_DIR/<deck>/<item>.jpg is the picture, MASK_DIR/<deck>__<item>.png its cut-out mask
(white = keep; see matte.py). Writes OUT_DIR/<deck>/<item>.png. One art pixel is SCALE image
pixels, because React Native smooths pictures when it enlarges them.
"""
import glob, os, sys
from multiprocessing import Pool
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as ndi

MAXW, MAXH, SCALE, COLORS = 104, 126, 5, 26
INK = (11, 33, 41)

def postcard(fg):
    """No clear subject, such as a view of a coast: keep the middle of the picture, in the card's shape."""
    h, w = fg.shape
    cut = round((w - h * MAXW / MAXH) / 2)
    out = np.zeros_like(fg)
    out[:, cut:w - cut] = True
    return out

def subject(mask):
    """The main subject: drops specks, fills pinholes, keeps real gaps such as handles."""
    fg = mask > 127
    if fg.mean() < .05: return postcard(fg)
    lab, n = ndi.label(fg)
    sizes = np.bincount(lab.ravel()); sizes[0] = 0
    fg = np.isin(lab, np.where(sizes >= sizes.max() * .06)[0])
    holes, _ = ndi.label(~fg)
    small = np.where(np.bincount(holes.ravel()) < 500)[0]
    return fg | (np.isin(holes, small) & (holes > 0))

def sprite(im, fg):
    ys, xs = np.where(fg)
    sl = slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)
    c, a = im[sl].astype(np.float32), fg[sl].astype(np.float32)
    k = min(MAXW / c.shape[1], MAXH / c.shape[0])
    size = round(c.shape[1] * k), round(c.shape[0] * k)
    sa = cv2.resize(a, size, interpolation=cv2.INTER_AREA)
    sc = cv2.resize(c * a[..., None], size, interpolation=cv2.INTER_AREA) / np.maximum(sa, .01)[..., None]
    sc = np.clip(sc, 0, 255).astype(np.uint8)
    sharp = cv2.addWeighted(sc, 1.7, cv2.GaussianBlur(sc, (0, 0), 1.6), -.7, 0)
    hsv = cv2.cvtColor(sharp, cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.25, 0, 255)
    v = hsv[..., 2] / 255
    hsv[..., 2] = np.clip((v + .25 * (v - .5)) * 1.12, 0, 1) * 255
    px = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB)
    solid = sa > .5
    cv2.setRNGSeed(1)
    _, lb, cen = cv2.kmeans(px[solid].astype(np.float32), min(COLORS, int(solid.sum())), None, (3, 30, .5), 3, cv2.KMEANS_PP_CENTERS)
    px[solid] = cen[lb.ravel()].astype(np.uint8)
    p, drop = 2, 5
    h, w = solid.shape
    out = np.zeros((h + 2 * p + drop, w + 2 * p, 4), np.uint8)
    yy, xx = np.mgrid[0:out.shape[0], 0:out.shape[1]]
    rx = max(6, w * .42)
    out[((xx - out.shape[1] / 2 + .5) / rx) ** 2 + ((yy - (h + p + .5)) / 5) ** 2 <= 1] = (*INK, 255)
    s2 = np.pad(solid, ((p, p + drop), (p, p)))
    out[ndi.binary_dilation(s2)] = (*INK, 255)
    out[p:p + h, p:p + w][solid] = np.dstack([px, np.full(px.shape[:2], 255, np.uint8)])[solid]
    return Image.fromarray(out)

def job(a):
    src, masks, out, key = a
    deck, item = key.split('/')
    im = cv2.imread(f'{src}/{key}.jpg')
    s = sprite(im, subject(cv2.imread(f'{masks}/{deck}__{item}.png', 0)))
    s = s.resize((s.width * SCALE, s.height * SCALE), Image.NEAREST)
    os.makedirs(f'{out}/{deck}', exist_ok=True)
    s.quantize(64, method=Image.Quantize.FASTOCTREE).save(f'{out}/{key}.png')

if __name__ == '__main__':
    cv2.setNumThreads(1)
    src, masks, out, *keys = sys.argv[1:]
    keys = keys or sorted(f[len(src) + 1:-4] for f in glob.glob(f'{src}/*/*.jpg'))
    with Pool(4) as p: p.map(job, [(src, masks, out, k) for k in keys], chunksize=8)
    print(len(keys), 'pictures')
