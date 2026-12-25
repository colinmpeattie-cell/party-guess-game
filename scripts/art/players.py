"""Makes the layers the app draws a person from (src/ui/Person.tsx).

    python3 scripts/art/players.py MAPS.json assets/players

MAPS.json holds one map per head and hairstyle, plus "beard": a webp of seven stacked 360x450 planes
(skin, hair, shirt, light, shine, iris, outline). Each head becomes four masks the app tints with the
player's colors, and one picture with the shading, shine and whites of the eyes that goes on top.
"""
import base64, io, json, os, sys
import cv2, numpy as np
from PIL import Image

src, out = sys.argv[1:]
maps = json.load(open(src))
os.makedirs(out, exist_ok=True)
SIZE = (288, 360)

def planes(k):
    return np.asarray(Image.open(io.BytesIO(base64.b64decode(maps[k]))).convert('L'), np.float32).reshape(7, 450, 360)

def save(name, gray, a):
    im = Image.fromarray(np.dstack([gray] * 3 + [a]).clip(0, 255).astype(np.uint8)).resize(SIZE, Image.LANCZOS)
    im.save(f'{out}/{name}.webp', quality=82, alpha_quality=88, method=6)

white = np.full((450, 360), 255, np.float32)
for k in maps:
    skin, hair, shirt, light, shine, iris, al = planes(k)
    if k == 'beard':
        save('beard', white, al)
        continue
    al = al / 255
    save(f'{k}-skin', white, al * 255)
    save(f'{k}-hair', white, hair * al)
    save(f'{k}-shirt', white, shirt * al)
    save(f'{k}-iris', white, iris * al)
    light = (light / 127.5) ** .92
    eye = np.clip(1 - (skin + hair + shirt + iris) / 255, 0, 1)
    eye[(np.mgrid[:450, :360][0] > 270)] = 0
    glow = np.clip(light - 1, 0, 1) * .75
    a = np.where(light < 1, 1 - light, glow)              # how much of the color below is covered
    add = np.where(light < 1, 0, glow * 255) + shine / 255 * 150   # and the light laid over it
    a = np.maximum(a, add / 255)
    a, add = 1 - (1 - a) * (1 - eye), add * (1 - eye) + eye * 255 * np.minimum(light, 1)
    save(f'{k}-light', add / np.maximum(a, .004), a * al * 255)
print(len(os.listdir(out)), 'layers')
