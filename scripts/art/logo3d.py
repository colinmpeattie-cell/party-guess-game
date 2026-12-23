"""Renders the opening 4 in Blender: a pink 4 on a teal one, swaying.

    python logo3d.py OUT_DIR [first last [scale]]      (needs `pip install bpy`)

Writes one see-through PNG per frame. logo_frames.py outlines them and packs the animation.
"""
import bpy, math, os, sys
from mathutils import Vector
from stage3d import S, add, mat, root

OUT = sys.argv[1]
SCALE = int(sys.argv[4]) if len(sys.argv) > 4 else 100
HALF = 36                       # the sway is symmetric, so half the loop is enough
FIRST, LAST = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (0, HALF)
os.makedirs(OUT, exist_ok=True)

S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 900, 1060, SCALE

OUTER = [(1.98, 5.45), (3.72, 5.45), (3.72, 2.42), (4.42, 2.42), (4.42, 1.22), (3.72, 1.22), (3.72, 0), (2.3, 0), (2.3, 1.22), (0, 1.22), (0, 2.5)]
HOLE = [(2.36, 4.35), (2.36, 2.42), (1.12, 2.42)]
MID = Vector((2.21, 2.72, 0))


def slab(name, front, back, bevel, grow, m):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    for pts in (OUTER, HOLE):
        sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
        for p, (x, y) in zip(sp.points, pts): p.co = (x - MID.x, y - MID.y, 0, 1)
    cu.extrude = (front - back) / 2 - bevel
    cu.bevel_depth = bevel; cu.bevel_resolution = 6; cu.offset = grow - bevel
    ob = add(bpy.data.objects.new(name, cu), m); ob.location.z = (front + back) / 2
    return ob


slab('pink', .62, -.35, .2, .0, mat('pink', '#FF5A9E', .34, coat=.35, low='#FF1F78'))
slab('teal', -.30, -.80, .10, .17, mat('teal', '#35E0D2', .4, coat=.3, low='#25C4BC'))

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(cam); S.camera = cam
cam.data.lens = 112; cam.location = (0, 1, 21.6)
cam.rotation_euler = (-math.atan(1 / 21.6), 0, 0)

for f in range(FIRST, LAST + 1):
    s = math.sin(math.pi * f / HALF - math.pi / 2)        # -1 to 1 over half the loop
    root.rotation_euler = (math.radians(-3), math.radians(4 + 19 * s), math.radians(-2.2 * s))
    S.render.filepath = f'{OUT}/{f:03d}.png'
    bpy.ops.render.render(write_still=True)
