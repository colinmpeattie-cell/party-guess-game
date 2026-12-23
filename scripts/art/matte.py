"""Makes the cut-out masks pixelate.py needs, with the open U2-Net or IS-Net model from rembg.

    python3 scripts/art/matte.py MODEL.onnx SOURCE_DIR MASK_DIR [deck/item ...]

Models: https://github.com/danielgatis/rembg/releases (u2net.onnx suits most pictures,
isnet-general-use.onnx suits thin or busy ones). For a view with no single subject, use an
all-black mask: pixelate.py then keeps the middle of the picture as a postcard.
"""
import glob, os, sys
import cv2, numpy as np, onnxruntime as ort

model, src, out, *keys = sys.argv[1:]
isnet = 'isnet' in os.path.basename(model)
size = 1024 if isnet else 320
mean, std = (.5, 1) if isnet else (np.float32([.485, .456, .406]), np.float32([.229, .224, .225]))
net = ort.InferenceSession(model, providers=['CPUExecutionProvider'])
os.makedirs(out, exist_ok=True)
for key in keys or sorted(f[len(src) + 1:-4] for f in glob.glob(f'{src}/*/*.jpg')):
    im = cv2.cvtColor(cv2.imread(f'{src}/{key}.jpg'), cv2.COLOR_BGR2RGB)
    x = (cv2.resize(im, (size, size)).astype(np.float32) / 255 - mean) / std
    m = net.run(None, {net.get_inputs()[0].name: x.astype(np.float32).transpose(2, 0, 1)[None]})[0][0, 0]
    m = (m - m.min()) / (m.max() - m.min() + 1e-6)
    cv2.imwrite(f"{out}/{key.replace('/', '__')}.png", cv2.resize((m * 255).astype(np.uint8), im.shape[1::-1], interpolation=cv2.INTER_AREA))
