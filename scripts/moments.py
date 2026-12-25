"""Draws the small sounds that go with the Sparkle tune, then sets how loud every sound in the app is.

    python3 scripts/moments.py        writes to assets/sounds and assets/music; needs numpy and ffmpeg

A phone's own speaker plays almost nothing under about 400 Hz, so every sound needs something above that. The last
column printed is what is left on a phone: a touch should come out above the menu music there.
To make one sound louder or quieter, change its number in LOUD and run this again.
"""
import os, re, subprocess, wave
import numpy as np
from tunes import SR, Mix, TUNES, band, bell, clap, horn, hz, kick, marimba, mute, partials, snare, sweep, uke, T

ASSETS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
BOOM = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sources', 'boom.wav')
HOOK, K = TUNES['sparkle']['hook'], TUNES['sparkle']['key'] - 12

# Momentary loudness (LUFS) at the loudest point. Big moments on top, music under them, touches at the bottom.
LOUD = {
    'sounds/boom': -13, 'sounds/ending': -13,
    'sounds/right': -16, 'sounds/crash': -16, 'sounds/leader': -16, 'sounds/round1': -16, 'sounds/round2': -16, 'sounds/round3': -16, 'sounds/unlock': -16,
    'sounds/wrong': -18, 'sounds/some': -18, 'sounds/reveal': -18, 'sounds/streak': -18, 'sounds/award1': -18, 'sounds/award2': -18, 'sounds/award3': -18, 'sounds/ready': -18,
    'sounds/points': -20, 'sounds/lock': -20, 'sounds/count1': -22, 'sounds/count2': -23, 'sounds/count3': -24,
    'sounds/pop': -22, 'sounds/climb': -22, 'sounds/left': -23, 'sounds/nope': -21,
    'sounds/answered': -24, 'sounds/on': -22, 'sounds/off': -22, 'sounds/land': -26, 'sounds/move': -26, 'sounds/tap': -24, 'sounds/fuse': -34,
    # The other games.
    'sounds/exact': -16, 'sounds/perfect': -14, 'sounds/match': -16, 'sounds/secret': -16, 'sounds/sold': -17,
    'sounds/close': -18, 'sounds/even': -18, 'sounds/onesided': -18, 'sounds/done': -18, 'sounds/score1': -19, 'sounds/score2': -18, 'sounds/score3': -17, 'sounds/week': -16, 'sounds/timeup': -17, 'sounds/saved': -18, 'sounds/gone': -18, 'sounds/turn': -18,
    'sounds/pick': -21, 'sounds/split': -20, 'sounds/flip': -22, 'sounds/vote': -22, 'sounds/place': -21, 'sounds/record': -20, 'sounds/recorded': -20,
    **{f'sounds/step{i}': -23 for i in range(1, 11)},
    'music/think': -23, 'music/q15': -21, 'music/q10': -21, 'music/q8': -21, 'music/q7': -21, 'music/q5': -21, 'music/home': -22,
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


def on_phone(path):
    """The loudest twentieth of a second above 450 Hz; for music, the level nine tenths of it stays under."""
    x = np.pad(read(path).mean(1), (0, SR // 10)); F = np.fft.rfft(x); F[np.fft.rfftfreq(len(x), 1 / SR) < 450] = 0
    p = np.fft.irfft(F, len(x)) ** 2; n = SR // 20; p = p[:len(p) // n * n].reshape(-1, n).mean(1)
    return 10 * np.log10((np.percentile(p, 90) if '/music/' in path else p.max()) + 1e-12)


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
    m = Mix(1); m.put(0, snare(), .25, 0, .05); m.put(.0, marimba(79 + K), .5); m.put(.06, marimba(86 + K), .6, 0, .2); save('lock', m, .38)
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
    # A button: a knock on wood, high enough for a phone's speaker, over a soft thump.
    m = Mix(.3); m.put(0, partials(86, .09, [(1, 1, 55), (1.52, .5, 75), (2.7, .25, 110)], .001), .7); m.put(0, partials(62, .09, [(1, 1, 45)], .002), .5)
    save('tap', m, .1, .03)
    # Switched on, switched off, someone left, and no.
    for name, a, b in (('on', 84, 91), ('off', 91, 84), ('left', 79, 72)):
        m = Mix(.6); m.put(0, marimba(a + K), .5); m.put(.065, marimba(b + K), .6); save(name, m, .32, .1)
    m = Mix(.8)
    for t in (0, .13): m.put(t, partials(62 + K, .2, [(1, 1, 16), (2, .8, 20), (3, .6, 24), (5, .3, 34)]), .8); m.put(t, mute(68 + K), .4)
    save('nope', m, .36, .1)
    # Wrong: the tune's first two notes fall over, and slide down with enough edge to be heard on a phone.
    m = Mix(1.2)
    for t, n in ((0, 75), (.16, 74)): m.put(t, marimba(n + K), .5, 0, .2); m.put(t, uke(n + K), .3, 0, .2)
    t = T(.5); turn = 2 * np.pi * np.cumsum(hz(67 + K) * 2 ** (-t * 1.5) * (1 + .02 * np.sin(2 * np.pi * 9 * t))) / SR
    m.put(.32, sum(g * np.sin(k * turn) for k, g in ((1, 1), (2, .6), (3, .45), (4, .25))) * np.exp(-t * 5) * np.minimum(1, t / .01), .6, 0, .2)
    m.put(.32, partials(43 + K, .3, [(1, 1, 12), (2, .4, 20)]), .5); save('wrong', m, .95, .2)
    # The boom is a recording that is nearly all bass. A crack and falling bits on top carry it on a small speaker.
    x = read(BOOM).mean(1)
    n = len(x); t = T(n / SR)[:n]; top = band(np.random.default_rng(3).normal(size=n), 600, 5000); top /= np.abs(top).max()
    x = x * .75 + top * (.55 * np.exp(-t * 16) + .16 * np.exp(-t * 3.5)) * np.linspace(1, 0, n)
    write(f'{ASSETS}/sounds/boom.wav', (np.tanh(2.2 * x / np.abs(x).max()) * .85)[:, None])


def draw_games():
    """What the other games add. The names say what happened, so any game can use them."""
    # Ten steps up, for anything counted one by one: icons landing, right answers, bids.
    for i, n in enumerate((76, 79, 81, 84, 86, 88, 91, 93, 96, 98), 1):
        m = Mix(.5); m.put(0, mute(n + K), .6); m.put(0, marimba(n + K), .3, 0, .15); save(f'step{i}', m, .2, .08)
    # One of two pictures chosen: a knock and one round note.
    m = Mix(.8); m.put(0, snare(), .2, 0, .05); m.put(0, marimba(76 + K), .5); m.put(0, uke(76 + K), .3, 0, .15); save('pick', m, .3, .12)
    # A split locked in: one note goes left, the other right.
    m = Mix(.8); m.put(0, snare(), .22, 0, .05); m.put(0, marimba(79 + K), .55, -.5, .15); m.put(.07, marimba(72 + K + 12), .55, .5, .2); save('split', m, .38, .12)
    # Exactly right: the four notes, faster than a normal right answer, onto a bright chord.
    m = Mix(2.5)
    for i, n in enumerate(HOOK): m.put(i * .06, marimba(n + K + 12), .4, -.3 + .2 * i, .2)
    m.put(.26, clap(), .35, 0, .25); m.put(.26, kick(), .5)
    for i, n in enumerate((72, 76, 79, 84)): m.put(.26, bell(n + K + 12), .28, -.4 + .27 * i, .35); m.put(.26, uke(n + K), .25, 0, .2)
    save('exact', m, 1.3, .6)
    # One off: up two steps, then not quite there.
    m = Mix(1.5)
    for t, n in ((0, 72), (.12, 76), (.24, 74)): m.put(t, marimba(n + K + 12), .5, 0, .2); m.put(t, uke(n + K), .28, -.2, .2)
    save('close', m, .8, .3)
    # The room is split down the middle: two notes swing side to side, then sound together.
    m = Mix(2)
    for i, (n, p) in enumerate(((76, -.8), (79, .8), (76, -.8), (79, .8))): m.put(i * .11, marimba(n + K + 7), .45, p, .15)
    for n, p in ((76, -.6), (79, .6)): m.put(.47, bell(n + K + 7), .45, p, .3); m.put(.47, uke(n + K), .3, p, .2)
    save('even', m, 1.1, .4)
    # Everyone on one side: a crowd of quick knocks runs onto the same note.
    m = Mix(2)
    for i in range(7): m.put(.36 * (1 - (1 - i / 7) ** 1.6), marimba(79 + K + 5), .2 + .05 * i, 0, .1)
    m.put(.4, clap(), .35, 0, .25)
    for n in (60, 72, 84): m.put(.4, uke(n + K + 5), .35, 0, .25); m.put(.4, bell(n + K + 12), .2, 0, .3)
    save('onesided', m, 1.1, .4)
    # A card turns over: a flick of air and a small knock.
    m = Mix(.5); m.put(0, sweep(.09, 7000), .4, 0, .05); m.put(.08, partials(84, .08, [(1, 1, 55), (1.52, .5, 75), (2.7, .25, 110)], .001), .7); save('flip', m, .19, .05)
    # Ten out of ten: a run to the top, then the four notes with everything on.
    m = Mix(4)
    for i, n in enumerate((60, 64, 67, 72, 76, 79, 84)): m.put(i * .05, marimba(n + K + 12), .35, -.5 + .16 * i, .25)
    m.put(0, sweep(.4), .3)
    for i, n in enumerate(HOOK):
        t = .4 + i * .13; m.put(t, horn(n + K, .11 if i < 3 else .8), .4, .1, .25); m.put(t, bell(n + K + 12), .35, -.2, .35)
    t = .79; m.put(t, kick(), .7); m.put(t, clap(), .4, 0, .3)
    for i, n in enumerate((60, 64, 67, 72)): m.put(t, horn(n + K, .8), .15, -.2, .3); m.put(t, uke(n + K), .3, .2, .3); m.put(t + .1 + i * .07, bell(n + K + 24), .16, -.5 + .3 * i, .4)
    save('perfect', m, 2.4, .9)
    # A score lands, short of perfect: low and kind, then warmer, then nearly a cheer.
    for i, notes in enumerate(((72, 69), (72, 76), (72, 76, 79)), 1):
        m = Mix(2)
        for j, n in enumerate(notes): m.put(j * .13, marimba(n + K + 12), .45, -.2 + .2 * j, .2); m.put(j * .13, uke(n + K), .3, 0, .2)
        t = .13 * len(notes)
        for n in ((57, 64, 69), (60, 67, 76), (60, 67, 76, 84))[i - 1]: m.put(t, uke(n + K + 12), .28, -.2, .2); m.put(t, bell(n + K + 12), .1 + .05 * i, .2, .3)
        if i == 3: m.put(t, clap(), .3, 0, .25)
        save(f'score{i}', m, t + .75, .4)
    # Seven days in a row: seven quick notes, one for each day, and a chord.
    m = Mix(3)
    for i, n in enumerate((72, 74, 76, 79, 81, 84, 86)): m.put(i * .09, marimba(n + K + 12 - 5), .4, -.5 + .16 * i, .2)
    m.put(.68, clap(), .35, 0, .25); m.put(.68, kick(), .5)
    for i, n in enumerate((72, 76, 79, 84)): m.put(.68 + i * .05, bell(n + K + 12), .3, -.4 + .27 * i, .35); m.put(.68, uke(n + K), .25, 0, .2)
    save('week', m, 1.8, .7)
    # Time is up, without the bomb: three even calls, for a phone that may be against a forehead.
    m = Mix(1.5)
    for i in range(3): m.put(i * .16, bell(81 + K), .5, 0, .15); m.put(i * .16, mute(81 + K), .5, 0, .1); m.put(i * .16, clap(), .2, 0, .1)
    save('timeup', m, .85, .3)
    # Finished for today: the tune's notes come down and rest.
    m = Mix(2.5)
    for i, n in enumerate((79, 76, 74, 72)): m.put(i * .13, bell(n + K + 12), .4, .3 - .2 * i, .35); m.put(i * .13, uke(n + K), .25, 0, .2)
    for n in (60, 67, 76): m.put(.39, marimba(n + K + 12), .3, 0, .3)
    save('done', m, 1.5, .7)
    # A saved day keeps the streak: a drop, caught by a chord.
    m = Mix(2); m.put(0, marimba(76 + K), .5); m.put(.1, marimba(72 + K), .5); m.put(.26, clap(), .22, 0, .2)
    for i, n in enumerate((76, 79, 84)): m.put(.26 + i * .06, bell(n + K + 12), .35, -.3 + .3 * i, .3)
    save('saved', m, 1.1, .5)
    # Sold: two knocks of the hammer and a coin.
    m = Mix(2); wood = partials(74, .14, [(1, 1, 30), (1.52, .6, 45), (2.7, .4, 60), (4.2, .2, 80)], .001)
    for t, g in ((0, .6), (.17, .9)): m.put(t, wood, g, 0, .2); m.put(t, snare(), .3 * g, 0, .15); m.put(t, kick(), .4 * g)
    m.put(.36, bell(91 + K), .3, .2, .3); m.put(.43, bell(96 + K), .4, .2, .35); save('sold', m, 1.0, .4)
    # A vote: a stamp. A place in a ranking: a block set down in its slot.
    m = Mix(.5); m.put(0, snare(), .3, 0, .05); m.put(0, mute(79 + K), .6); m.put(.02, partials(84, .08, [(1, 1, 50), (1.52, .5, 70)], .001), .5); save('vote', m, .16, .05)
    m = Mix(.6); m.put(0, mute(74 + K), .4); m.put(.06, partials(79, .1, [(1, 1, 40), (1.52, .6, 60), (2.7, .3, 90)], .001), .8, 0, .1); m.put(.06, kick(), .3); save('place', m, .24, .08)
    # One has to go: a flick, and it falls away.
    m = Mix(1.2); m.put(0, sweep(.12, 8000), .4); t = T(.5)
    fall = 2 * np.pi * np.cumsum(hz(86 + K) * 2 ** (-t * 3)) / SR
    m.put(.1, sum(g * np.sin(k * fall) for k, g in ((1, 1), (2, .5), (3, .3))) * np.exp(-t * 5) * np.minimum(1, t / .01), .6, 0, .25)
    m.put(.52, partials(67, .12, [(1, 1, 30), (1.52, .6, 45), (2.7, .4, 70)], .001), .5, 0, .2); save('gone', m, .85, .25)
    # A hidden number or word is shown: a short roll and a hit.
    m = Mix(2.2); roll = .7; n = 14
    for i in range(n): m.put(roll * i / n, snare(), .1 + .02 * i, 0, .1); m.put(roll * i / n, mute(67 + K + i), .1 + .015 * i, 0, .1)
    m.put(roll, kick(), .7); m.put(roll, clap(), .35, 0, .25)
    for x in (60, 67, 72, 79): m.put(roll, uke(x + K), .35, 0, .2); m.put(roll, bell(x + K + 12), .22, 0, .3)
    save('secret', m, 1.6, .6)
    # Two people land on the same word: two lines from each side meet on one chord.
    m = Mix(2.5)
    for i, (a, b) in enumerate(((67, 88), (71, 86), (74, 81))): m.put(i * .1, marimba(a + K), .45, -.8 + .3 * i, .15); m.put(i * .1, marimba(b + K), .4, .8 - .3 * i, .15)
    m.put(.32, clap(), .35, 0, .25); m.put(.32, kick(), .5)
    for n in (72, 76, 79, 84): m.put(.32, bell(n + K), .3, 0, .35); m.put(.32, uke(n + K), .25, 0, .2)
    save('match', m, 1.3, .6)
    # Your turn: two calls of the same bright note, a fifth up on the second.
    m = Mix(1.5)
    for t, n in ((0, 76), (.15, 83)): m.put(t, bell(n + K), .45, 0, .25); m.put(t, uke(n + K), .4, 0, .2); m.put(t, clap(), .15, 0, .15)
    save('turn', m, .85, .35)
    # The microphone opens, and closes. Short and dry, so the recording doesn't catch it.
    for name, notes in (('record', (79, 86)), ('recorded', (86, 79))):
        m = Mix(.5)
        for i, n in enumerate(notes): m.put(i * .07, mute(n + K), .6, 0, .02)
        save(name, m, .22, .08)


def level():
    here = {f'{d}/{f[:-4]}' for d in ('sounds', 'music') for f in os.listdir(f'{ASSETS}/{d}') if f.endswith('.wav')}
    assert here == set(LOUD), here ^ set(LOUD)
    for name, want in LOUD.items():
        path = f'{ASSETS}/{name}.wav'; x = read(path); gain = 10 ** ((want - loudness(path)) / 20)
        # Never past -1 dB: a sound that would clip stays a little quieter.
        gain = min(gain, .89 / np.abs(x).max())
        if abs(20 * np.log10(gain)) > .15: write(path, x * gain)
        print(f'{name:18} {loudness(path):6.1f} of {want}  peak {20 * np.log10(np.abs(read(path)).max()):5.1f}  phone {on_phone(path):5.1f}')


if __name__ == '__main__':
    draw(); draw_games(); level()
