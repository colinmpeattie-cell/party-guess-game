"""The flame on a burning fuse. It leaves the rope along the rope's own direction, then curls up."""
import math
import numpy as np

BANDS = ((0, '#E8294F'), (.2, '#FF6A2B'), (.42, '#FFB52E'), (.68, '#FFF3C4'))


def rgb(h): return [int(h[i:i + 2], 16) for i in (1, 3, 5)]


def heat(x, y, length, angle, p, lift=.42):
    """How hot each point is (0 and below is outside). x, y are measured from the tip of the rope, y down.
    `angle` is where the rope points, `p` runs from 0 to 1 over one loop."""
    c, s = math.cos(angle), math.sin(angle)
    best = np.full(np.shape(x), -1.)
    w = 2 * math.pi
    # one big tongue and two that lick out beside it
    for size, turn, fat, k, ph in ((1, 0, .34, 1, 0), (.72, -.42, .3, 2, .35), (.6, .3, .3, 1, .7)):
        ln = length * size * (1 + .1 * math.sin(w * (2 * p + ph)) + .06 * math.sin(w * (3 * p + ph * 2)))
        ct, st = c * math.cos(turn) - s * math.sin(turn), s * math.cos(turn) + c * math.sin(turn)
        a0 = (x * ct + y * st) / ln; b0 = (-x * st + y * ct) / ln
        a = a0 + .1                                                  # it starts a little way down the rope
        t = np.clip(a, 0, 1)
        up = lift * t ** 2                                           # hot air rises: bend toward the top of the screen
        mid = -up * ct + .07 * t * np.sin(w * (1.3 * t - k * p + ph))
        half = fat * (np.sqrt(np.clip(t * 3.2, 0, 1)) * (1 - t) ** .85) * (1 + .12 * np.sin(w * (2 * t - (k + 1) * p + ph)))
        q = 1 - np.abs(b0 - mid) / np.maximum(half, 1e-4)
        q = np.where((a > 0) & (a < 1), q * (1 - .45 * t), -1)
        best = np.maximum(best, q if size == 1 else np.where(q > 0, q * .6, q))
    return best


def paint(q, soft):
    """Heat to color in flat bands. `soft` is how wide the edge between two bands is (0 = hard pixels)."""
    out = np.zeros((*q.shape, 4))
    for lim, col in BANDS:
        m = np.clip((q - lim) / soft + .5, 0, 1) if soft else (q > lim).astype(float)
        if lim == 0: out[..., :3] = rgb(col); out[..., 3] = m * 255
        else: out[..., :3] += (np.array(rgb(col)) - out[..., :3]) * m[..., None]
    return out.astype(np.uint8)


def embers(p, length, angle, n=7):
    """Sparks thrown off the tip: (x, y, size 0-1) at time p of the loop."""
    for i in range(n):
        g = np.random.default_rng(i + 3)
        age = (p + i / n) % 1
        a = angle + g.uniform(-.7, .5); far = length * g.uniform(.8, 1.5)
        d = far * (.35 + .65 * age)
        yield d * math.cos(a), d * math.sin(a) - length * .5 * age ** 2, (1 - age) * g.uniform(.6, 1)
