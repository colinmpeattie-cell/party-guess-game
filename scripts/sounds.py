"""Makes the app's sound effects: some cut out of generated takes (Mirelo SFX 2.0 and ElevenLabs
Music, through Higgsfield), some drawn in code at the end of this file.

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


low = onset(take('buzz-02'))
save('buzz', np.tanh(4 * low / np.abs(low).max()), .6, .55, .2)      # overdriven, so small speakers carry it
save('boom', onset(take('boom-00')), .95, 1.3, .5)
save('cheer', take('cheer-02'), .75, 1.9, .5)
save('scratch', take('scratch-02', 0, .36), .55, .36, .03)
save('whoosh', take('whoosh-01', .1), .4, .42, .12)
flick = onset(take('deal-01', 0, .2))[:int(.1 * SR)]
save('deal', mix(*[(i * .08, pitch(flick, p), g) for i, (p, g) in enumerate(((0, .8), (1.5, .9), (-1, .85), (2, 1)))]), .4, .4, .05)
save('leader', onset(take('leader-3'), .05), .75, 1.7, .6)
save('win', take('options/win-funk'), .8, 3.4, .02)


# --- Drawn in code ---
def tone(f0, f1, seconds, decay, kind='sin', bend=30):
    """A note that slides from f0 to f1 and dies away."""
    t = np.arange(int(seconds * SR)) / SR
    y = np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * bend)) / SR)
    return (np.tanh(6 * y) if kind == 'square' else y) * np.exp(-t * decay)


def noise(seconds, decay, low, high, seed=1):
    """A burst of hiss between two pitches."""
    n = int(seconds * SR)
    spec, f = np.fft.rfft(np.random.default_rng(seed).normal(size=n)), np.fft.rfftfreq(n, 1 / SR)
    spec[(f < low) | (f > high)] = 0
    y = np.fft.irfft(spec, n)
    return y / np.abs(y).max() * np.exp(-np.arange(n) / SR * decay)


def marimba(f):
    return mix((0, tone(f, f, .3, 14), 1), (0, tone(f * 4, f * 4, .3, 42), .35), (0, noise(.01, 400, 800, 6000), .2))


save('tap', mix((0, tone(300, 170, .08, 75), 1), (0, noise(.012, 380, 600, 3500), .25)), .5, .08, .008)
save('pop', mix((0, marimba(523), .8), (.075, marimba(784), 1)), .42, .4, .008)
# 3, 2, 1: a tick, then a tock half a second later, higher each time.
for n, f in ((3, 900), (2, 1100), (1, 1350)):
    save(f'count{n}', mix((0, noise(.05, 110, 1200, 7000), 1), (0, tone(f, f * .95, .12, 45), .9),
                          (.5, noise(.04, 130, 1500, 8000, 3), .5), (.5, tone(f * .75, f * .7, .1, 50), .5)), .45, .6, .008)
# The climb takes .54 seconds, and the chord lands as the card shows its face (STING_MS in QuestionView).
save('reveal', mix(*[(i * .088, tone(f, f, .085, 9, 'square'), .35 + .08 * i) for i, f in enumerate((523, 659, 784, 1047, 1319, 1568))],
                   *[(.54, tone(f, f, .7, 5, 'square'), .45) for f in (1047, 1319, 1568, 2093)]), .32, 1.24, .008)


# Points: a marimba runs up while the numbers count, and lands on a chord. A right answer gets the chord alone.
def chord(ring=1.):
    return mix(*[(i * .012, tone(f, f, .75, 6 / ring), g) for i, (f, g) in enumerate(((1047, 1), (1319, .8), (1568, .7), (2093, .5)))],
               *[(i * .012, marimba(f), .8) for i, f in enumerate((1047, 1319, 1568))])


run = (523, 587, 659, 784, 880, 1047, 1175, 1319, 1568)
save('count', mix(*[(i * .061, marimba(f), .45 + .05 * i) for i, f in enumerate(run)], (.56, chord(), .32)), .45, 1.25, .2)
save('ding', chord(1.3), .5, .85, .3)


def slide(f0, f1, seconds):
    """A soft note that glides evenly from f0 to f1."""
    f = f0 * (f1 / f0) ** np.linspace(0, 1, int(seconds * SR))
    p = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(p) + .25 * np.sin(2 * p)


# Climbing the leaderboard: a springy leap. Falling a long way: a whistle down for .3 seconds, then the crash.
up = slide(300, 950, .2); save('climb', up * np.linspace(.3, 1, len(up)) * np.linspace(1, .2, len(up)), .3, .2, .04)
down = slide(1300, 180, .3)
rubble = mix(*[(.03 + .4 * r ** 1.5, tone(150 + 260 * abs(np.sin(9 * i)), 90, .08, 40) + noise(.08, 60, 300, 3500, i + 3), 1 - .75 * r) for i, r in enumerate(np.linspace(0, 1, 13))])
save('crash', mix((0, down * np.linspace(.2, .5, len(down)), .8), (.3, np.tanh(2 * tone(170, 48, .5, 9)), 1.1), (.3, noise(.35, 16, 150, 5000), .9), (.3, rubble, .45)), .85, 1., .25)


def crackle(seconds, seed=4):
    """A fuse burning: a thin hiss full of small sparks. It wraps around, so it loops without a seam."""
    rng, n = np.random.default_rng(seed), int(seconds * SR)
    spec, f = np.fft.rfft(rng.normal(size=n)), np.fft.rfftfreq(n, 1 / SR)
    spec[(f < 2500) | (f > 11000)] = 0
    hiss = np.fft.irfft(spec, n); out = hiss / np.abs(hiss).max() * .16
    for i in range(int(seconds * 42)):
        low = rng.uniform(900, 3500)
        spark = noise(.03, rng.uniform(140, 420), low, low * 3.5, i) * min(1, .16 * np.exp(rng.normal() * .8))
        out[(rng.integers(n) + np.arange(len(spark))) % n] += spark
    return out


fuse = np.tanh(5 * crackle(4))
with wave.open(f'{OUT}/fuse.wav', 'wb') as w:                       # no fade: the end has to meet the start
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((fuse / np.abs(fuse).max() * .6 * 32767).astype('<i2').tobytes())
