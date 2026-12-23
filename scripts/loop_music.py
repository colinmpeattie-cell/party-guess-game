"""Cuts a generated track into a piece that loops without a seam.

    python3 scripts/loop_music.py IN.wav OUT.wav [peak]

Finds the length at which the music best matches its own beginning, then blends the join.
"""
import sys, wave
import numpy as np
from scipy.signal import stft

SRC, OUT, PEAK = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else .5
with wave.open(SRC) as w:
    SR = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
x = x[max(0, int(np.argmax(np.abs(x) > .1 * np.abs(x).max())) - 40):]
HOP = 441
S = np.abs(stft(x, SR, nperseg=2048, noverlap=2048 - HOP)[2])[:400]
S = np.log1p(30 * S / S.max()); S -= S.mean(1, keepdims=True)
N = 3 * SR // HOP                       # compares three seconds
head = S[:, :N]; best = (-1, 0)
for k in range(int(14 * SR / HOP), S.shape[1] - N):
    b = S[:, k:k + N]; c = (head * b).sum() / np.sqrt((head ** 2).sum() * (b ** 2).sum() + 1e-9)
    if c > best[0]: best = (c, k)
at = best[1] * HOP; n = SR // 4
near = range(max(0, at - 700), min(at + 700, len(x) - n), 3)     # lines the waves up
at = max(near, key=lambda i: float(x[:n] @ x[i:i + n]))
fade = int(.05 * SR); loop = x[:at].copy(); t = np.linspace(0, 1, fade)
loop[:fade] = loop[:fade] * np.sqrt(t) + x[at:at + fade] * np.sqrt(1 - t)
loop *= PEAK / np.abs(loop).max()
with wave.open(OUT, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((loop * 32767).astype('<i2').tobytes())
print(OUT.split('/')[-1], f'{at / SR:.2f}s match {best[0]:.2f}')
