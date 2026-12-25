"""Draws 4cast's music in code: three tunes, each as home loop, question music, reveal and ending.

    python3 scripts/tunes.py OUT_DIR sparkle        writes 44.1 kHz stereo WAV files

The app plays `sparkle`. The other two were not picked. After copying new files into assets, run
scripts/moments.py, which sets how loud everything is.

Each tune opens with the same kind of hook: four notes, for the 4 in 4cast.
Question music is one four-bar score cut from the front, so every length ends on the boom, and the
3, 2, 1 ticks always fall on a beat (120 beats a minute, then 180 in the last round).
"""
import os, sys, wave
import numpy as np

OUT, SR = (sys.argv + ['.'])[1], 44100
rng = np.random.default_rng(4)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda s: np.arange(int(s * SR)) / SR


def band(x, low, high):
    """Keeps only the pitches between low and high, with soft edges."""
    f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-9
    return np.fft.irfft(np.fft.rfft(x) / (1 + (low / f) ** 4) / (1 + (f / high) ** 4), len(x))


def partials(m, seconds, parts, attack=.002):
    """A struck note: (pitch ratio, loudness, how fast it dies) for each overtone."""
    t, f = T(seconds), hz(m)
    y = sum(g * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, g, d in parts if f * r < 16000)
    n = int(.02 * SR); y[-n:] *= np.linspace(1, 0, n)
    return y * np.minimum(1, t / attack)


# --- Instruments ---
def marimba(m, n=0): return partials(m, .7, [(1, 1, 7 + m / 25), (3.93, .3, 26), (9.6, .1, 60)])
def bell(m, n=0): return partials(m, 1.4, [(1, .8, 3.2), (2, .35, 5), (3, .22, 8), (5.4, .13, 14), (8.9, .05, 30)])
def uke(m, n=0): return partials(m, .7, [(k, .9 / k ** 1.25, 4 + 2.2 * k) for k in range(1, 9)], .003) * .8
def mute(m, n=0): return partials(m, .22, [(k, .9 / k, 17 + 4 * k) for k in range(1, 7)], .002) * .9
def bass(m, n=.3): return np.tanh(1.6 * partials(m, max(.18, n), [(1, 1, 3), (2, .5, 6), (3, .22, 10)], .006)) * .8


def whistle(m, n=.4):
    t = T(n + .06); f = hz(m) * (1 - .03 * np.exp(-t * 40)) * (1 + .006 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / .25))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR); y = y + .1 * np.sin(4 * np.pi * np.cumsum(f) / SR) + .05 * band(rng.normal(size=len(t)), 1500, 5000)
    return y * np.minimum(1, t / .035) * np.minimum(1, (t[-1] - t) / .06) * .7


def horn(m, n=.4):
    t = T(n + .12); f = hz(m) * (1 - .02 * np.exp(-t * 30))
    p = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * p) / k * (1 - np.exp(-t * 60 / k)) * np.exp(-t * k * .35) for k in range(1, 12) if hz(m) * k < 9000)
    return y * np.minimum(1, t / .015) * np.minimum(1, (t[-1] - t) / .12) * .6


def hiss(seconds, low, high, decay): return band(rng.normal(size=int(seconds * SR)), low, high) * np.exp(-T(seconds) * decay)
def shaker(*_): x = hiss(.07, 5000, 14000, 45); return x / abs(x).max() * .5
def hat(*_): x = hiss(.04, 7000, 15000, 110); return x / abs(x).max() * .5
def snare(*_): x = hiss(.16, 900, 9000, 28); return x / abs(x).max() * .6 + np.sin(2 * np.pi * 190 * T(.16)) * np.exp(-T(.16) * 35) * .4
def kick(*_): t = T(.28); return np.sin(2 * np.pi * np.cumsum(52 + 95 * np.exp(-t * 38)) / SR) * np.exp(-t * 13)
def crash(*_): x = hiss(1.8, 3500, 15000, 2.6); return x / abs(x).max() * .6
def tick(m=88, n=0): return partials(m, .08, [(1, 1, 60), (2.7, .4, 90)], .001)


def clap(*_):
    x = np.zeros(int(.2 * SR))
    for d, g in ((0, .6), (.011, .7), (.024, 1)):
        h = hiss(.2 - d, 900, 5500, 30); x[int(d * SR):int(d * SR) + len(h)] += h * g
    return x / abs(x).max() * .7


def sweep(seconds, top=9000):
    """Air rushing upward, for the moments before something lands."""
    n = int(seconds * SR); x, out = rng.normal(size=n), np.zeros(n); k = 12
    for i in range(k):
        out += band(x, 300 * (top / 300) ** (i / k), 500 * (top / 300) ** ((i + 1) / k)) * np.exp(-((np.arange(n) / n - (i + .5) / k) * k / 1.1) ** 2)
    return out / abs(out).max() * np.linspace(.1, 1, n) ** 1.5


# --- Mixing ---
class Mix:
    def __init__(self, seconds): self.d, self.w = np.zeros((int((seconds + 3) * SR), 2)), np.zeros((int((seconds + 3) * SR), 2))
    def put(self, t, x, g=1., pan=0., wet=.12):
        i = max(0, round(t * SR)); y = x[:, None] * g * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.41
        y = y[:len(self.d) - i]; self.d[i:i + len(y)] += y; self.w[i:i + len(y)] += y * wet
    def room(self):
        """A small bright room, so the notes don't sound like a test tone."""
        n = int(.9 * SR); ir = rng.normal(size=(n, 2)) * np.exp(-np.arange(n) / SR * 7.5)[:, None]
        ir[:, 0], ir[:, 1] = band(ir[:, 0], 250, 6000), band(ir[:, 1], 250, 6000); ir /= np.sqrt((ir ** 2).sum(0))
        N = 2 ** int(np.ceil(np.log2(len(self.w) + n)))
        return self.d + np.fft.irfft(np.fft.rfft(self.w, N, axis=0) * np.fft.rfft(ir, N, axis=0), N, axis=0)[:len(self.d)]


def save(name, x, level, fade=.01):
    """level is the loudness of the busiest parts, so a quiet tail doesn't change it."""
    e = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(4410) / 4410, 'same')[::2205]); x = x * level / np.percentile(e, 85)
    x = np.where(abs(x) > .7, np.sign(x) * (.7 + .19 * np.tanh((abs(x) - .7) / .19)), x)
    if fade: n = int(fade * SR); x[-n:] *= np.linspace(1, 0, n)[:, None]
    with wave.open(f'{OUT}/{name}.wav', 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())


# --- The tunes. One number per half beat, 0 is a rest. Chords are (bass, notes). ---
C, Am, F, G = (48, (60, 64, 67)), (45, (60, 64, 69)), (41, (60, 65, 69)), (43, (59, 62, 67))
TUNES = {
    'skip': dict(bpm=120, swing=0, key=0, lead=marimba, chop=uke, kit='claps',
        chords=[C, Am, F, G], turn=[F, G, C, Am],
        tune=[72, 0, 76, 0, 79, 81, 0, 79,  76, 0, 72, 0, 69, 0, 0, 0,  69, 0, 72, 0, 77, 76, 0, 72,  74, 0, 71, 0, 67, 0, 0, 0],
        other=[81, 0, 0, 77, 0, 0, 81, 0,  79, 0, 0, 74, 0, 0, 79, 0,  76, 0, 79, 0, 84, 0, 79, 0,  81, 0, 76, 0, 74, 0, 71, 0],
        hook=[72, 76, 79, 84]),
    'stroll': dict(bpm=112, swing=.13, key=5, lead=whistle, chop=uke, kit='brush',
        chords=[C, Am, F, G], turn=[Am, F, C, G],
        tune=[67, 0, 72, 0, 76, 0, 74, 0,  72, 0, 0, 69, 0, 0, 64, 0,  65, 0, 69, 0, 72, 0, 74, 0,  71, 0, 0, 0, 67, 0, 0, 0],
        other=[76, 0, 0, 0, 72, 0, 76, 0,  77, 0, 0, 0, 72, 0, 0, 0,  76, 0, 74, 0, 72, 0, 67, 0,  74, 0, 0, 0, 71, 0, 0, 0],
        hook=[67, 72, 76, 79]),
    'sparkle': dict(bpm=128, swing=0, key=7, lead=bell, chop=mute, kit='pop',
        chords=[C, G, Am, F], turn=[F, C, F, G],
        tune=[67, 0, 0, 76, 0, 0, 74, 0,  71, 0, 0, 74, 0, 0, 67, 0,  69, 0, 0, 72, 0, 0, 76, 0,  77, 0, 76, 0, 72, 0, 0, 0],
        other=[69, 72, 77, 0, 76, 0, 72, 0,  67, 72, 76, 0, 74, 0, 72, 0,  69, 72, 77, 0, 79, 0, 77, 0,  74, 0, 76, 0, 79, 0, 0, 0],
        hook=[67, 76, 74, 79]),
}


def drums(m, u, bar, beat, kit, fill, light=False):
    """One bar, starting at time `bar`. Beats are `beat` seconds long and u places the half beats."""
    at = lambda h: bar + u(h)
    for h in (0, 4) if kit != 'pop' else (0, 2, 4, 6): m.put(at(h), kick(), .62, 0, .02)
    for h in () if light else (2, 6): m.put(at(h), clap() if kit != 'brush' else snare() * .45, .34, .1, .2)
    for h in range(8): m.put(at(h), shaker() if kit != 'pop' else hat(), .16 if h % 2 else .09, .35, .05)
    if fill:
        for i, h in enumerate((6, 6.5, 7, 7.5)): m.put(at(h), snare(), .16 + .06 * i, -.1, .15)


def home(name, s):
    beat, k = 60 / s['bpm'], s['key']; bars = 32; m = Mix(bars * 4 * beat)
    u = lambda h: (h + (s['swing'] * 2 if h % 2 == 1 else 0)) * beat / 2
    # A minute long. The beat never stops, so the end runs into the start without a seam. `lift` adds the friend,
    # and `soft` is the breather in the middle.
    parts = [('tune', 'chords', ''), ('tune', 'chords', 'lift'), ('other', 'turn', ''), ('tune', 'chords', 'lift'),
             ('other', 'turn', 'soft'), ('hook', 'chords', 'soft'), ('other', 'turn', 'lift'), ('tune', 'chords', 'lift')]
    s = {**s, 'hook': (s['hook'] + [0] * 4) * 4}
    for p, (notes, chords, how) in enumerate(parts):
        for b in range(4):
            bar = (p * 4 + b) * 4 * beat; root, ch = s[chords][b]
            drums(m, u, bar, beat, s['kit'], b == 3 and p % 2 == 1, how == 'soft')
            low = [(0, root), (3, root + 12), (4, root + 7), (6, root + 12)] if s['kit'] != 'pop' else [(h, root + (12 if h % 2 else 0)) for h in range(8)]
            for h, n in low: m.put(bar + u(h), bass(n + k - (12 if root + k > 52 else 0), beat * .45), .4, 0, .03)
            for h in (2, 6) if s['kit'] == 'claps' else (1, 3, 5, 7) if s['kit'] == 'brush' else (1, 2, 4, 5, 7):
                for i, n in enumerate(ch): m.put(bar + u(h) + i * .008, s['chop'](n + k), .16, -.35, .15)
            line = s[notes][b * 8:b * 8 + 8]
            for h, n in enumerate(line):
                if not n: continue
                long = next((j for j in range(1, 8 - h) if line[h + j]), 8 - h) * beat / 2 * .92
                m.put(bar + u(h), s['lead'](n + k, long), .5, .08, .22)
                if how == 'lift':    # the second time round, a friend joins in
                    m.put(bar + u(h), marimba(n + k - 12) if s['lead'] is not marimba else bell(n + k), .2, -.3, .3)
                if p in (3, 7): m.put(bar + u(h), bell(n + k + (0 if s['lead'] is bell else 12)), .09, .5, .4)
    x = m.room(); n = round(bars * 4 * beat * SR); y = x[:n].copy(); tail = x[n:n * 2]; y[:len(tail)] += tail  # the tail wraps round
    save(f'{name}-home', y, .17, 0)


def think(name, s):
    """Calm music for writing and long timers: the tune's chords and a few of its notes, with no claps. It loops."""
    bpm, bars = 112, 16; beat, k = 60 / bpm, s['key']; m = Mix(bars * 4 * beat)
    at = lambda b, h: (b * 4 + h / 2) * beat
    for b in range(bars):
        root, ch = s['chords' if b % 8 < 4 else 'turn'][b % 4]; part = b // 4
        for h, n in ((0, root), (3, root + 12), (6, root + 7)): m.put(at(b, h), bass(n + k - (12 if root + k > 52 else 0), beat * .5), .34, 0, .03)
        m.put(at(b, 0), kick(), .4, 0, .02)
        for h in range(8): m.put(at(b, h), tick(91 if h % 2 else 86), .1, .4 if h % 2 else -.4, .15)
        for h, i in ((0, 0), (1, 1), (2, 2), (4, 1), (5, 2), (7, 0)): m.put(at(b, h), mute(ch[i] + k + 12), .26, -.3 + .3 * i, .2)
        # One short phrase every other bar, and the second half answers it higher.
        if b % 2 == 0:
            for h, n in zip((0, 3, 6), ch): m.put(at(b, h), marimba(n + k + (12 if part in (1, 3) else 0)), .34, .1, .3)
        elif part >= 2:
            m.put(at(b, 2), bell(ch[1] + k + 12), .2, .3, .4); m.put(at(b, 5), bell(ch[2] + k + 12), .16, .4, .4)
    x = m.room(); n = round(bars * 4 * beat * SR); y = x[:n].copy(); tail = x[n:n * 2]; y[:len(tail)] += tail
    save(f'{name}-think', y, .15, 0)


def question(name, s, seconds, bpm, up, bars=4):
    """A few bars that get busier, then stop dead on the boom. The front is cut to fit the timer."""
    beat, k = 60 / bpm, s['key'] + up; total = bars * 4 * beat; cut = total - seconds; m = Mix(total)
    k -= 12 if k > 7 else 0
    lead = s['lead'] if s['lead'] is not whistle else marimba
    chords = [Am, Am, F, G]; at = lambda b, h: (b * 4 + h / 2) * beat
    hook = s['hook']
    for b in range(bars):
        root, ch = chords[b % 4]; busy = .75 + .3 * b / (bars - 1)
        for h in range(8):
            t = at(b, h); left = (total - t)
            m.put(t, bass(root + k + (12 if h % 4 == 3 else 0), beat * .3), .36 * busy, 0, .03)
            m.put(t, tick(91 if h % 2 else 86), .2, .4 if h % 2 else -.4, .15)
            if h % 2 == 0: m.put(t, kick(), .5 * busy, 0, .02)
            if b >= 1 and h in (2, 6): m.put(t, clap(), .22 * busy, .1, .2)
            if b >= bars - 2 or up: m.put(t + beat / 4, hat(), .12, .3, .05)
        # The hook, asked as a question: low, then higher, then only its climb.
        if b < bars - 1:
            for i, n in enumerate(hook):
                fit = min((c + 12 * o for c in ch for o in (0, 1, 2)), key=lambda c: abs(c - n))
                m.put(at(b, (0, 2, 3, 5)[i]), lead(fit + k), .42 * busy, .08, .15)
                m.put(at(b, (0, 2, 3, 5)[i]), mute(fit + k - 12), .25, -.25, .1)
            for h, n in ((6, ch[2]), (7, ch[1])): m.put(at(b, h), mute(n + k + 12), .2 * busy, -.4, .15)
        else:
            for h, n in enumerate((67, 69, 71, 72, 74, 76, 77, 79)):
                m.put(at(b, h), lead(n + k), .34 + .02 * h, .08, .15); m.put(at(b, h), mute(n + k), .3, -.25, .1)
                m.put(at(b, h) + beat / 4, mute(n + k + 12), .16 + .02 * h, .3, .1)
    for i in range(16): m.put(total - (16 - i) * beat / 8, snare(), .04 + .014 * i, 0, .1)
    m.put(total - 4 * beat, sweep(4 * beat), .16, 0, .1)
    save(f'{name}-q{seconds}', m.room()[round(cut * SR):round(total * SR)], .19, .012)


def moments(name, s):
    k, hook, lead = s['key'] - (12 if s['key'] > 6 else 0), s['hook'], s['lead']
    # Reveal: a short climb that leads to the card landing at 0.54 s.
    m = Mix(.6)
    for i in range(6): m.put(i * .09, marimba(60 + k + (0, 4, 7, 12, 16, 19)[i]), .2 + .05 * i, -.4 + .16 * i, .15)
    m.put(0, sweep(.54), .3); save(f'{name}-reveal', m.room()[:int(.545 * SR)], .13, .02)
    # Right: the four notes, quickly, on a happy chord. Wrong: the first two, falling over.
    m = Mix(1.7); g = .085
    for i, n in enumerate(hook): m.put(i * g, lead(n + k + 12, .5 if i == 3 else g), .5, .1, .3); m.put(i * g, bell(n + k + 12), .14, .3, .35)
    for n in (48, 60, 64, 67): m.put(0, uke(n + k), .3, -.3, .25)
    m.put(0, kick(), .5); m.put(3 * g, clap(), .4, 0, .3)
    for i, n in enumerate((72, 76, 79)): m.put(3 * g + i * .01, uke(n + k), .3, -.2, .3)
    save(f'{name}-right', m.room()[:int(1.5 * SR)], .2, .5)
    m = Mix(1.2)
    m.put(0, marimba(63 + k), .5, 0, .2); m.put(.16, marimba(62 + k), .5, 0, .2)
    t = T(.5); f = hz(55 + k) * 2 ** (-t * 1.5); m.put(.32, np.sin(2 * np.pi * np.cumsum(f * (1 + .02 * np.sin(2 * np.pi * 9 * t))) / SR) * np.exp(-t * 5) * np.minimum(1, t / .01), .7, 0, .2)
    m.put(.32, partials(43 + k, .3, [(1, 1, 12), (2, .4, 20)]), .5); save(f'{name}-wrong', m.room()[:int(.95 * SR)], .13, .2)


def ending(name, s):
    """3rd at 1.3 s, 2nd at 3.5 s, a longer roll, half a second of nothing, then the winner at 7.0 s."""
    k = s['key'] - (12 if s['key'] > 6 else 0); m = Mix(14); lead = s['lead']
    def roll(a, b, low, high):
        n = int((b - a) * 22)
        for i in range(n): m.put(a + (b - a) * i / n, snare(), low + (high - low) * (i / n) ** 1.5, .15 * (-1) ** i, .12)
    def land(t, chord, g):
        m.put(t, kick(), .8 * g); m.put(t, clap(), .4 * g, 0, .3)
        for n in chord: m.put(t, uke(n + k), .4 * g, -.2, .3); m.put(t, horn(n + k, .22), .2 * g, .2, .25)
        m.put(t, bell(chord[-1] + 12 + k), .25 * g, .3, .35)
    roll(.0, 1.3, .06, .2); land(1.3, (53, 60, 65, 69), .8)
    roll(2.1, 3.5, .07, .25); land(3.5, (55, 62, 67, 71), .95)
    roll(4.3, 6.5, .06, .34); m.put(4.3, sweep(2.2, 11000), .3)
    # A thump under the roll that speeds up, like a heart.
    t, gap = 4.4, .42
    while t < 6.4: m.put(t, kick(), .45); t += gap; gap *= .84
    x = m.room(); a, b = int(6.5 * SR), int(6.56 * SR); x[a:b] *= np.linspace(1, 0, b - a)[:, None]; x[b:] = 0
    # The winner: the whole tune's first line as a fanfare, then the four notes to finish.
    w, W, beat = Mix(8), 7.0, .5; u = lambda h: (h + (s['swing'] * 2 if h % 2 == 1 else 0)) * beat / 2
    w.put(0, crash(), .5, 0, .2)
    for b in range(3):
        root, ch = s['chords'][b] if b < 2 else C; bar = b * 4 * beat
        if b < 2:
            drums(w, u, bar, beat, 'claps', b == 1)
            for h in (0, 3, 4, 6): w.put(bar + u(h), bass(root + k, .22), .45)
            for h in (0, 2, 3, 5, 6):
                for n in ch: w.put(bar + u(h), uke(n + k), .16, -.35, .2)
            line = s['tune'][b * 8:b * 8 + 8]
            for h, n in enumerate(line):
                if n:
                    w.put(bar + u(h), horn(n + k, .2), .36, .1, .25); w.put(bar + u(h), lead(n + k + (12 if lead is not whistle else 0), .22), .3, -.15, .3)
                    w.put(bar + u(h), horn(n + k - 12, .2), .2, -.2, .2)
        else:
            for i, n in enumerate(s['hook']):
                w.put(bar + i * .125, horn(n + k, .1 if i < 3 else .9), .4, .1, .25); w.put(bar + i * .125, bell(n + k + 12), .3, -.2, .35)
            t = bar + .375; w.put(t, crash(), .45, 0, .2); w.put(t, kick(), .8); w.put(t, bass(48 + k, .9), .5)
            for n in (60, 64, 67, 72): w.put(t, horn(n + k, .9), .17, -.2, .3); w.put(t, uke(n + k), .3, .2, .3)
            for i, n in enumerate((84, 88, 91, 96)): w.put(t + .12 + i * .07, bell(n + k), .16, -.5 + i * .3, .4)
    f = w.room(); i = int(W * SR); n = min(len(f), len(x) - i); f *= 1.0; x[i:i + n] += f[:n]
    save(f'{name}-ending', x[:int(13.2 * SR)], .21, .9)


if __name__ == '__main__':
    only = sys.argv[2:] or list(TUNES)
    for name in only:
        s = TUNES[name]; home(name, s); think(name, s)
        for q in ((15, 128, 0, 8), (10, 96, 0), (8, 120, 0), (7, 120, 2), (5, 180, 4)): question(name, s, *q)
        moments(name, s); ending(name, s); print(name, 'done')
