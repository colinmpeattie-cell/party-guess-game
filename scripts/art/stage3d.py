"""The Blender stage the app's 3D pieces are rendered on: see-through background, soft studio light.
Shared by logo3d.py and trophy3d.py, so everything is lit the same way."""
import bpy
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'
S.cycles.device = 'CPU'
S.cycles.samples = 24
S.cycles.use_denoising = True
S.cycles.max_bounces = 6
S.render.film_transparent = True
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
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = lin('#2C6F78'); w.node_tree.nodes['Background'].inputs[1].default_value = .9
