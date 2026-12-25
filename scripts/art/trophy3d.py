"""Renders the winner's trophy in Blender: a gold cup with a pink 4 on it, swaying.

    python trophy3d.py OUT_DIR [first last [scale]]      (needs `pip install bpy`)

Writes one see-through PNG per frame. logo_frames.py outlines them and packs the animation:
    python3 logo_frames.py OUT_DIR trophy 0 600
"""
import bpy, math, os, sys
from stage3d import S, add, mat, root

OUT = sys.argv[1]
SCALE = int(sys.argv[4]) if len(sys.argv) > 4 else 100
HALF = 36                       # the sway is symmetric, so half the loop is enough
FIRST, LAST = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (0, HALF)
os.makedirs(OUT, exist_ok=True)
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 760, 760, SCALE

gold = mat('gold', '#FFC23A', .3, .35, coat=.5, low='#FF9A1F')
deep = mat('deep', '#E08A1A', .5, .2)
pink = mat('pink', '#FF3F8C', .34, coat=.35)
teal = mat('teal', '#128C93', .38, coat=.3)


def lathe(name, pts, m, steps=96):
    """A shape turned on the upright axis from its outline of (radius, height) points."""
    v = [(r * math.cos(a), y, r * math.sin(a)) for r, y in pts for a in (2 * math.pi * i / steps for i in range(steps))]
    f = [(k * steps + i, (k + 1) * steps + i, (k + 1) * steps + (i + 1) % steps, k * steps + (i + 1) % steps) for k in range(len(pts) - 1) for i in range(steps)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update()
    for p in me.polygons: p.use_smooth = True
    ob = add(bpy.data.objects.new(name, me), m)
    b = ob.modifiers.new('n', 'WEIGHTED_NORMAL'); b.keep_sharp = True
    return ob


def smooth(pts, n=10):
    """Catmull-Rom through the points, so the cup has soft curves."""
    out = []
    P = [pts[0], *pts, pts[-1]]
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return out + [pts[-1]]


# Cup: up the outside, over a rounded lip, down the inside.
lathe('cup', smooth([(.02, -.62), (.5, -.56), (1.1, -.1), (1.46, .7), (1.62, 1.6), (1.7, 2.1)]) + smooth([(1.72, 2.14), (1.84, 2.22), (1.84, 2.36), (1.7, 2.42), (1.56, 2.34)], 6), gold)
lathe('inside', smooth([(1.56, 2.34), (1.46, 1.6), (1.2, .6), (.6, 0), (.02, -.1)]), deep)
lathe('stem', smooth([(.5, -.5), (.34, -.72), (.24, -1.0), (.3, -1.25), (.62, -1.45), (.95, -1.55)]), gold)
lathe('knob', smooth([(.02, -.7), (.36, -.72), (.46, -.84), (.36, -.96), (.02, -.98)]), gold)
lathe('foot', [(.02, -1.5), (.9, -1.5), (1.0, -1.55), (1.02, -1.62), (1.02, -1.72)], gold)
lathe('plinth', [(.02, -1.7), (1.18, -1.7), (1.26, -1.78), (1.34, -2.42), (1.3, -2.5), (.02, -2.5)], teal)

for side in (-1, 1):            # handles
    cu = bpy.data.curves.new('handle', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .15; cu.bevel_resolution = 8; cu.use_fill_caps = True
    pts = smooth([(1.6, 1.85), (2.15, 1.95), (2.5, 1.5), (2.3, .75), (1.75, .3), (1.22, .15)], 12)
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, (x, y) in zip(sp.points, pts): p.co = (x * side, y, 0, 1)
    add(bpy.data.objects.new('handle', cu), gold)

# The game's 4, standing on the front of the cup.
OUTER = [(1.98, 5.45), (3.72, 5.45), (3.72, 2.42), (4.42, 2.42), (4.42, 1.22), (3.72, 1.22), (3.72, 0), (2.3, 0), (2.3, 1.22), (0, 1.22), (0, 2.5)]
HOLE = [(2.36, 4.35), (2.36, 2.42), (1.12, 2.42)]
cu = bpy.data.curves.new('four', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
for pts in (OUTER, HOLE):
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
    for p, (x, y) in zip(sp.points, pts): p.co = (x - 2.21, y - 2.72, 0, 1)
cu.extrude = .45; cu.bevel_depth = .16; cu.bevel_resolution = 5; cu.offset = -.16
four = add(bpy.data.objects.new('four', cu), pink); four.scale = (.4,) * 3
four.location = (0, .98, 1.6); four.rotation_euler = (math.radians(9), 0, math.radians(-7))

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(cam); S.camera = cam
cam.data.lens = 118; cam.location = (0, 3.6, 19.5)
cam.rotation_euler = (-math.atan(3.6 / 19.5), 0, 0)

for f in range(FIRST, LAST + 1):
    s = math.sin(math.pi * f / HALF - math.pi / 2)        # -1 to 1 over half the loop
    root.rotation_euler = (0, math.radians(24 * s), math.radians(-2 * s))
    S.render.filepath = f'{OUT}/{f:03d}.png'
    bpy.ops.render.render(write_still=True)
