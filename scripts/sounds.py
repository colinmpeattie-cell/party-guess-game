"""Cuts the app's sound effects out of the generated takes (Mirelo SFX 2.0, through Higgsfield).

    python3 scripts/sounds.py TAKES_DIR        writes assets/sounds/*.wav (44.1 kHz mono)
"""
import os, sys, wave
import numpy as np

SRC, OUT, SR = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sounds'), 44100


def take(name, start=0., end=None):
    with wave.open(f'{SRC}/{name}.wav') as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
    return x[int(start * SR):None if end is None else int(end * SR)]


def onset(x, level=.12):
    """Drops the silence before the first hit, so a sound starts when it is asked for."""
    return x[max(0, int(np.argmax(np.abs(x) > level * np.abs(x).max())) - 60):]


def pitch(x, semitones):
    return np.interp(np.arange(0, len(x) - 1, 2 ** (semitones / 12)), np.arange(len(x)), x)


def mix(*parts):
    """Lays (time in seconds, sound, loudness) on top of each other."""
    out = np.zeros(max(int(t * SR) + len(x) for t, x, _ in parts))
    for t, x, g in parts: out[int(t * SR):int(t * SR) + len(x)] += x * g
    return out


def save(name, x, peak, seconds, fade=.08):
    x = x[:int(seconds * SR)].copy()
    n = min(len(x), int(fade * SR)); x[-n:] *= np.linspace(1, 0, n) ** 2
    x[:44] *= np.linspace(0, 1, 44)
    with wave.open(f'{OUT}/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x / np.abs(x).max() * peak * 32767).astype('<i2').tobytes())


bell = onset(take('ding-00'))
save('ding', mix((0, bell, .8), (.09, pitch(bell, 5), 1)), .7, .9, .4)
low = onset(take('buzz-02'))
save('buzz', np.tanh(4 * low / np.abs(low).max()), .6, .55, .2)      # overdriven, so small speakers carry it
save('boom', onset(take('boom-00')), .95, 1.3, .5)
save('cheer', take('cheer-02'), .75, 1.9, .5)
save('scratch', take('scratch-02', 0, .36), .55, .36, .03)
save('tick', onset(take('tick-02')), .45, .12, .06)
save('whoosh', take('whoosh-01', .1), .4, .42, .12)
save('tap', onset(take('tap-02')), .28, .09, .05)
save('pop', onset(take('pop-00')), .45, .14, .06)
flick = onset(take('deal-01', 0, .2))[:int(.1 * SR)]
save('deal', mix(*[(i * .08, pitch(flick, p), g) for i, (p, g) in enumerate(((0, .8), (1.5, .9), (-1, .85), (2, 1)))]), .4, .4, .05)
coin = onset(take('count-02', 0, .3))
save('count', mix(*[(i * .062, pitch(coin[:int(.12 * SR)], i * 1.3), .6) for i in range(9)], (.56, pitch(coin, 12), 1)), .4, .85, .2)
save('win', onset(take('win-01'), .05), .8, 2.6, .8)
