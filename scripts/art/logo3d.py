"""Renders the opening 4 in Blender: a pink 4 with a bomb collar and a rope fuse, swaying.

    python logo3d.py OUT_DIR [first last [scale]]      (needs `pip install bpy`)

Writes one see-through PNG per frame and tips.json, with where the burning end is and which way the
rope points there. logo_frames.py adds the flame and packs the animation.
"""
import bpy, json, math, os, sys
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

OUT = sys.argv[1]
SCALE = int(sys.argv[4]) if len(sys.argv) > 4 else 100
HALF = 36                       # the sway is symmetric, so half the loop is enough
FIRST, LAST = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (0, HALF)
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'
S.cycles.device = 'CPU'
S.cycles.samples = 24
S.cycles.use_denoising = True
S.cycles.max_bounces = 6
S.render.film_transparent = True
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 720, 860, SCALE
S.render.image_settings.file_format = 'PNG'
S.render.image_settings.color_mode = 'RGBA'
S.view_settings.view_transform = 'Standard'
S.render.use_persistent_data = True


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]


def mat(name, color, rough=.3, metal=0., coat=0., low=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = .08
    if low:                     # a deeper color toward the feet
        co, sep, ramp = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB')
        l.new(co.outputs['Generated'], sep.inputs[0]); l.new(sep.outputs['Y'], ramp.inputs[0]); l.new(ramp.outputs[0], b.inputs['Base Color'])
        ramp.color_ramp.elements[0].color = lin(low); ramp.color_ramp.elements[1].color = lin(color)
        ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = .1, .9
    return m


root = bpy.data.objects.new('root', None); S.collection.objects.link(root)


def add(ob, m):
    S.collection.objects.link(ob); ob.data.materials.append(m); ob.parent = root
    return ob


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

# The bomb collar the fuse comes out of, set into the top of the stem.
top = Vector((2.95 - MID.x, 5.45 - MID.y, .12))
gun, brass = mat('gun', '#274A57', .32, .55), mat('brass', '#F2A93B', .28, .75)


def ring(z0, z1, r, m, bev=.05):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=z1 - z0, vertices=64)
    ob = bpy.context.object; ob.data.materials.append(m); ob.parent = root
    ob.rotation_euler = (math.pi / 2, 0, 0); ob.location = top + Vector((0, (z0 + z1) / 2, 0))
    b = ob.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 4
    for p in ob.data.polygons: p.use_smooth = True


ring(-.1, .18, .62, brass)
ring(.1, .46, .48, gun)

# The rope: three strands twisted round one path.
P = [top + Vector(v) for v in ((0, .25, 0), (.02, 1.15, 0), (.55, 1.55, .05), (1.42, 1.62, .1))]


def at(t):
    a, b, c, d = P; q = 1 - t
    return a * q ** 3 + b * 3 * q * q * t + c * 3 * q * t * t + d * t ** 3


rope = mat('rope', '#D9A45B', .85, low='#B97B38'); char = mat('char', '#2A1712', .95)
N = 220
for k in range(3):
    for name, lo, hi, m in (('rope', 0, .955, rope), ('char', .95, 1, char)):
        cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .125; cu.bevel_resolution = 3
        ts = [lo + (hi - lo) * i / (N if name == 'rope' else 16) for i in range((N if name == 'rope' else 16) + 1)]
        sp = cu.splines.new('POLY'); sp.points.add(len(ts) - 1); cu.use_fill_caps = True
        for p, t in zip(sp.points, ts):
            tan = (at(min(1, t + .004)) - at(max(0, t - .004))).normalized()
            side = tan.cross(Vector((0, 0, 1))).normalized(); up = side.cross(tan)
            w = t * 22 + k * 2 * math.pi / 3
            c = at(t) + (side * math.cos(w) + up * math.sin(w)) * .118
            p.co = (*c, 1)
        add(bpy.data.objects.new(name, cu), m)

ember = mat('ember', '#FFB63A'); e = ember.node_tree.nodes['Principled BSDF']
e.inputs['Emission Color'].default_value = lin('#FF7A2A'); e.inputs['Emission Strength'].default_value = 6
bpy.ops.mesh.primitive_uv_sphere_add(radius=.17, location=P[3]); bpy.context.object.data.materials.append(ember); bpy.context.object.parent = root


def light(kind, loc, power, size, color, target=(0, 0, 0), shine=True):
    d = bpy.data.lights.new('l', kind); d.energy = power; d.color = lin(color)[:3]
    if kind == 'AREA': d.size = size
    else: d.shadow_soft_size = size
    ob = bpy.data.objects.new('l', d); S.collection.objects.link(ob); ob.location = loc; ob.visible_glossy = shine
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return ob


light('AREA', (-4, 7, 9), 1500, 4, '#FFF4E2')
light('AREA', (7, 0, 5), 240, 5, '#B9F3FF', shine=False)
light('AREA', (-4, -5, 8), 480, 6, '#FFC4DF', shine=False)
light('AREA', (3, 6, -6), 500, 3, '#6FF0E2')
flame = light('POINT', P[3] + Vector((.45, .12, .5)), 55, .25, '#FFA24A'); flame.parent = root
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = lin('#2C6F78'); w.node_tree.nodes['Background'].inputs[1].default_value = .9

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(cam); S.camera = cam
cam.data.lens = 85; cam.location = (.32, 1.6, 21.6)
cam.rotation_euler = (-math.atan((1.6 - .62) / 21.6), 0, 0)

tips = {}
for f in range(FIRST, LAST + 1):
    s = math.sin(math.pi * f / HALF - math.pi / 2)        # -1 to 1 over half the loop
    root.rotation_euler = (math.radians(-3), math.radians(4 + 19 * s), math.radians(-2.2 * s))
    bpy.context.view_layer.update()
    a, b = (world_to_camera_view(S, cam, root.matrix_world @ at(t)) for t in (.93, 1))
    tips[f] = [b.x, 1 - b.y, b.x - a.x, -(b.y - a.y) * 860 / 720]
    S.render.filepath = f'{OUT}/{f:03d}.png'
    bpy.ops.render.render(write_still=True)
json.dump(tips, open(f'{OUT}/tips-{FIRST:03d}.json', 'w'))
