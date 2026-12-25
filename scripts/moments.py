"""Draws the small sounds that go with the Sparkle tune, then sets how loud every sound in the app is.

    python3 scripts/moments.py        writes to assets/sounds and assets/music; needs numpy and ffmpeg

Loudness lives in the files, not in the code: iPhone browsers ignore a volume set by a page.
To make one sound louder or quieter, change its number in LOUD and run this again.
"""
import os, re, subprocess, wave
import numpy as np
from tunes import SR, Mix, TUNES, band, bell, clap, horn, kick, marimba, mute, partials, snare, sweep, uke, T

ASSETS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
HOOK, K = TUNES['sparkle']['hook'], TUNES['sparkle']['key'] - 12

# Momentary loudness (LUFS) at the loudest point. Big moments on top, music under them, touches at the bottom.
LOUD = {
    'sounds/boom': -13, 'sounds/ending': -13,
    'sounds/right': -16, 'sounds/crash': -16, 'sounds/leader': -16, 'sounds/round1': -16, 'sounds/round2': -16, 'sounds/round3': -16, 'sounds/unlock': -16,
    'sounds/wrong': -18, 'sounds/some': -18, 'sounds/reveal': -18, 'sounds/streak': -18, 'sounds/award1': -18, 'sounds/award2': -18, 'sounds/award3': -18, 'sounds/ready': -18,
    'sounds/points': -20, 'sounds/lock': -20, 'sounds/count1': -22, 'sounds/count2': -23, 'sounds/count3': -24,
    'sounds/pop': -22, 'sounds/climb': -22, 'sounds/left': -24, 'sounds/nope': -21,
    'sounds/answered': -25, 'sounds/on': -25, 'sounds/off': -26, 'sounds/land': -26, 'sounds/move': -26, 'sounds/tap': -30, 'sounds/fuse': -34,
    'music/q8': -21, 'music/q7': -21, 'music/q5': -21, 'music/home': -22,
}


def read(path):
    with wave.open(path) as w:
        return np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, w.getnchannels()) / 32768


def write(path, x):
    with wave.open(path, 'wb') as w:
        w.setnchannels(x.shape[1]); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(np.round(np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())


def loudness(path):
    log = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'apad=pad_dur=1,ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return max(float(v) for v in re.findall(r' M:\s*(-?[\d.]+)', log))


def save(name, m, seconds, fade=.1):
    x = m.room()[:int(seconds * SR)].mean(1)
    n = int(fade * SR); x[-n:] *= np.linspace(1, 0, n) ** 2
    write(f'{ASSETS}/sounds/{name}.wav', (x / np.abs(x).max() * .7)[:, None])


def draw():
    # A round starts: one hit for round one, two for two, three for three, and the four notes on the last.
    for r in (1, 2, 3):
        m, gap = Mix(2), .17
        m.put(0, sweep(.15), .25)
        for i in range(r):
            t = .15 + i * gap
            m.put(t, kick(), .8); m.put(t, clap(), .3, 0, .2)
            for n in (48, 60, 64, 67): m.put(t, uke(n + K + 2 * i), .3, -.2, .2); m.put(t, horn(n + K + 2 * i, .1), .1, .2, .2)
        t = .15 + (r - 1) * gap
        for i, n in enumerate(HOOK): m.put(t + i * .085, bell(n + K + 12 + 2 * (r - 1)), .4, -.3 + .2 * i, .3)
        save(f'round{r}', m, t + 1.0, .5)
    # An answer locked in: a click and one sure note. All of them: the same, and the chord closes.
    m = Mix(1); m.put(0, snare(), .25, 0, .05); m.put(.0, marimba(67 + K), .5); m.put(.06, marimba(74 + K), .6, 0, .2); save('lock', m, .38)
    m = Mix(2); m.put(0, snare(), .25, 0, .05)
    for i, n in enumerate((60, 67, 72, 76)): m.put(i * .07, marimba(n + K), .5, 0, .2)
    for n in (79, 84): m.put(.28, bell(n + K), .35, 0, .3)
    m.put(.28, clap(), .2, 0, .2); save('ready', m, 1.0, .4)
    # Someone else answered: a small high bubble, out of the way of the tune.
    m = Mix(.5); m.put(0, mute(84 + K), .6); m.put(.045, mute(91 + K), .5); save('answered', m, .2, .06)
    # Some of the room was right: two friendly notes, neither a win nor a loss.
    m = Mix(1.5)
    for t, ns in ((0, (72, 76)), (.14, (74, 79))):
        for n in ns: m.put(t, marimba(n + K), .5, 0, .2); m.put(t, uke(n + K - 12), .25, -.2, .2)
    save('some', m, .8, .3)
    # A streak: the row catches fire and two notes jump up.
    rush = sweep(.32, 6000); m = Mix(1.5); m.put(0, rush, .6)
    burn = band(np.random.default_rng(7).normal(size=int(.6 * SR)), 200, 3500) * np.exp(-T(.6) * 6); m.put(.3, burn / np.abs(burn).max(), .5)
    for i, n in enumerate((79, 84)): m.put(.3 + i * .08, bell(n + K + 7), .4, 0, .3)
    save('streak', m, .95, .3)
    # The recap's three awards climb, so the last one lands highest.
    for i, (a, b) in enumerate(((67, 72), (71, 74), (74, 79)), 1):
        m = Mix(1.5); m.put(0, marimba(a + K + 12), .4, -.1, .2); m.put(.08, bell(b + K + 12), .5, .1, .3); m.put(.08, clap(), .22, 0, .2); m.put(.08, uke(b + K), .3, 0, .2)
        save(f'award{i}', m, .8, .4)
    # Something new is yours.
    m = Mix(2.5)
    for i, n in enumerate((60, 64, 67, 72, 76, 79)): m.put(i * .055, marimba(n + K + 12), .4, -.4 + .16 * i, .25)
    for i, n in enumerate((84, 88, 91)): m.put(.33 + i * .05, bell(n + K), .35, -.3 + .3 * i, .4)
    m.put(.33, clap(), .3, 0, .3); save('unlock', m, 1.5, .7)
    # Switched on, switched off, someone left, and no.
    for name, a, b in (('on', 72, 79), ('off', 74, 67), ('left', 67, 60)):
        m = Mix(.6); m.put(0, marimba(a + K), .5); m.put(.065, marimba(b + K), .6); save(name, m, .32, .1)
    m = Mix(.8)
    for t in (0, .13): m.put(t, partials(50 + K, .2, [(1, 1, 16), (2, .6, 22), (3, .3, 30)]), .8); m.put(t, mute(56 + K), .3)
    save('nope', m, .36, .1)


def level():
    here = {f'{d}/{f[:-4]}' for d in ('sounds', 'music') for f in os.listdir(f'{ASSETS}/{d}') if f.endswith('.wav')}
    assert here == set(LOUD), here ^ set(LOUD)
    for name, want in LOUD.items():
        path = f'{ASSETS}/{name}.wav'; x = read(path); gain = 10 ** ((want - loudness(path)) / 20)
        # Never past -1 dB: a sound that would clip stays a little quieter.
        gain = min(gain, .89 / np.abs(x).max())
        if abs(20 * np.log10(gain)) > .15: write(path, x * gain)
        print(f'{name:18} {loudness(path):6.1f} of {want}  peak {20 * np.log10(np.abs(read(path)).max()):5.1f}')


if __name__ == '__main__':
    draw(); level()
