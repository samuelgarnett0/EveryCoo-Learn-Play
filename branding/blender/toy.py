"""Toy-world kit: soft clay and plastic materials, rounded shapes, lights, and Coo."""
import bpy, math, bmesh
from mathutils import Vector, Euler
D = bpy.data
FONT = '/tmp/claude-0/s/511487926511/scratchpad/b3d/nunito800.ttf'

def hexc(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (a,)

def reset(w=1600, h=720, samples=64):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_denoising = True
    s.cycles.max_bounces = 6
    s.render.resolution_x, s.render.resolution_y = w, h
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'Medium Contrast'
    s.render.film_transparent = False
    s.view_settings.exposure = -0.55
    return s

_mats = {}
def mat(color, kind='clay', name=None):
    key = (color, kind)
    if key in _mats: return _mats[key]
    m = D.materials.new(name or f'{kind}-{color}'); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexc(color)
    if kind == 'clay':
        b.inputs['Roughness'].default_value = 0.62
        b.inputs['Subsurface Weight'].default_value = 0.08
        b.inputs['Subsurface Radius'].default_value = (0.3, 0.2, 0.15)
        b.inputs['Subsurface Scale'].default_value = 0.05
        b.inputs['Sheen Weight'].default_value = 0.15
    elif kind == 'plastic':
        b.inputs['Roughness'].default_value = 0.32
        b.inputs['Coat Weight'].default_value = 0.35; b.inputs['Coat Roughness'].default_value = 0.15
    elif kind == 'gloss':
        b.inputs['Roughness'].default_value = 0.12
        b.inputs['Coat Weight'].default_value = 0.8; b.inputs['Coat Roughness'].default_value = 0.05
    elif kind == 'metal':
        b.inputs['Roughness'].default_value = 0.25; b.inputs['Metallic'].default_value = 1.0
    elif kind == 'glass':
        b.inputs['Roughness'].default_value = 0.05; b.inputs['Transmission Weight'].default_value = 1.0
    elif kind == 'emit':
        b.inputs['Emission Color'].default_value = hexc(color); b.inputs['Emission Strength'].default_value = 3
    _mats[key] = m
    return m

def finish(o, m, smooth=True):
    if m: o.data.materials.append(m if not isinstance(m, tuple) else mat(*m))
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o

def sphere(loc, r, m, scale=(1, 1, 1), rot=(0, 0, 0), seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=seg // 2, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = scale
    return finish(o, m)

def rbox(loc, size, m, bevel=0.15, rot=(0, 0, 0), seg=6):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    md = o.modifiers.new('b', 'BEVEL'); md.width = min(bevel, min(size) / 2 - 1e-3); md.segments = seg; md.limit_method = 'NONE'
    finish(o, m, smooth=False)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    return o

def cyl(loc, r, depth, m, rot=(0, 0, 0), bevel=0.05, seg=48, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=seg)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=depth, location=loc, rotation=rot, vertices=seg)
    o = bpy.context.object
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 5; md.limit_method = 'ANGLE'
    finish(o, m, smooth=False)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    return o

def torus(loc, R, r, m, rot=(0, 0, 0), scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=64, minor_segments=24)
    o = bpy.context.object; o.scale = scale
    return finish(o, m)

def text(body, loc, size, m, extrude=0.08, rot=(math.pi / 2, 0, 0), align='CENTER', bevel=0.025):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    o = bpy.context.object; o.data.body = body
    o.data.font = D.fonts.load(FONT, check_existing=True)
    o.data.size = size; o.data.extrude = extrude; o.data.bevel_depth = bevel; o.data.bevel_resolution = 4
    o.data.align_x = align; o.data.align_y = 'CENTER'
    o.data.materials.append(m if not isinstance(m, tuple) else mat(*m))
    return o

def curve_tube(points, r, m, closed=False, flat=None):
    cu = D.curves.new('c', 'CURVE'); cu.dimensions = '3D'
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(points) - 1)
    for p, q in zip(sp.bezier_points, points):
        p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    sp.use_cyclic_u = closed
    cu.bevel_depth = r; cu.bevel_resolution = 6
    if flat: cu.extrude = 0; cu.bevel_mode = 'ROUND'
    o = D.objects.new('tube', cu); bpy.context.collection.objects.link(o)
    o.data.materials.append(m if not isinstance(m, tuple) else mat(*m))
    return o

def group(objs, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
    e = D.objects.new('grp', None); bpy.context.collection.objects.link(e)
    for o in objs: o.parent = e
    e.location = loc; e.rotation_euler = rot; e.scale = (scale,) * 3
    return e

class Rec:
    """Collects every object made inside a `with` block, to group them."""
    def __enter__(self): self.before = set(bpy.context.scene.objects); return self
    def __exit__(self, *a): self.objs = [o for o in bpy.context.scene.objects if o not in self.before and o.parent is None]

def lights(key=(4, -6, 8), warm='#fff1dc', fill='#dfe9ff', energy=1.0):
    bpy.ops.object.light_add(type='AREA', location=key)
    k = bpy.context.object; k.data.energy = 1300 * energy; k.data.size = 9; k.data.color = hexc(warm)[:3]
    k.rotation_euler = (Vector((0, 0, 0)) - Vector(key)).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.light_add(type='AREA', location=(-7, -5, 4))
    f = bpy.context.object; f.data.energy = 380 * energy; f.data.size = 10; f.data.color = hexc(fill)[:3]
    f.rotation_euler = (Vector((0, 0, 1)) - Vector((-7, -5, 4))).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.light_add(type='AREA', location=(0, 8, 6))
    r = bpy.context.object; r.data.energy = 600 * energy; r.data.size = 8
    r.rotation_euler = (Vector((0, 0, 1)) - Vector((0, 8, 6))).to_track_quat('-Z', 'Y').to_euler()

def world(top='#cfe3ee', bottom='#f6eee2', strength=0.8):
    w = D.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes['Background']; bg.inputs['Strength'].default_value = strength
    bg.inputs['Color'].default_value = hexc(bottom)

def backdrop(top, bottom, loc=(0, 14, 0), size=(60, 30)):
    """A big upright card behind everything with a soft vertical gradient (the sky)."""
    bpy.ops.mesh.primitive_plane_add(size=1, location=(loc[0], loc[1], loc[2] + size[1] / 2 - 4), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object; o.scale = (size[0], size[1], 1)
    m = D.materials.new('sky'); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission')
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Y'], ramp.inputs[0])
    ramp.color_ramp.elements[0].color = hexc(bottom); ramp.color_ramp.elements[1].color = hexc(top)
    ramp.color_ramp.elements[0].position = 0.1; ramp.color_ramp.elements[1].position = 0.75
    nt.links.new(ramp.outputs[0], em.inputs['Color']); em.inputs['Strength'].default_value = 1.75
    nt.links.new(em.outputs[0], out.inputs[0]); o.data.materials.append(m)
    o.visible_shadow = False
    return o

def camera(loc, look, lens=50):
    bpy.ops.object.camera_add(location=loc)
    c = bpy.context.object; c.data.lens = lens
    c.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = c
    return c

def render(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)

# ---------------- palette (muted, warm, night-friendly) ----------------
CREAM = '#f3eadb'; COO_BLUE = '#8ea5be'; ORANGE = '#eea25a'; SCARF = '#d76a55'; PINK = '#efb3a6'; INK = '#2a1d19'
SAGE = '#9fc08f'; GRASS = '#a9c98f'; GRASS2 = '#8fb57c'; SKY = '#bcd7e6'; BUTTER = '#f3d27a'; DUSTY = '#e3a3a8'
LILAC = '#b9a7d6'; PEACH = '#f2b48c'; WOOD = '#c9925e'; SKYBLUE = '#8fbbe0'; RED = '#de6f5b'; TEAL = '#7fbfb5'

def coo(loc=(0, 0, 0), s=1.0, rot_z=0.0, blink=False):
    """Coo as a soft vinyl toy: cream head and tummy, blue-grey wings and tail, orange beak and feet, red scarf."""
    with Rec() as r:
        c, b, o_, sc, ink = ('#eee0c9', 'clay'), (COO_BLUE, 'clay'), (ORANGE, 'plastic'), (SCARF, 'clay'), (INK, 'gloss')
        # feet and legs
        for sx in (-1, 1):
            cyl((sx * .2, 0, .14), .055, .22, o_, bevel=0)
            for a in (-.55, 0, .55):
                ang = a + sx * .35
                sphere((sx * .2 + math.sin(ang) * .12, -math.cos(ang) * .12 - .02, .03), .07, o_, scale=(.75, 1.9, .5), rot=(0, 0, -ang))
        # body, wings, tail
        sphere((0, 0, .62), .5, c, scale=(1, .92, 1.02))
        for sx in (-1, 1):
            sphere((sx * .5, .02, .64), .34, b, scale=(.42, .85, 1.12), rot=(0, sx * .3, sx * .15))
        sphere((.18, .45, .35), .18, b, scale=(.6, 1.4, .45), rot=(.6, 0, .5))
        # head
        hz = 1.33; R = .6
        sphere((0, 0, hz), R, c, scale=(1.06, .95, .97))
        for i, (x, z, rr, t) in enumerate(((-.05, .02, .09, -.4), (.06, .05, .11, .25), (.0, .08, .1, 0))):
            sphere((x, 0, hz + R * .93 + z), rr, c, scale=(.7, .7, 1.6), rot=(0, t, 0))
        def front(x, z, out=0.0):
            yy = (R * .95) * math.sqrt(max(0, 1 - (x / (R * 1.06)) ** 2 - ((z - hz) / (R * .97)) ** 2))
            return (x, -yy - out, z)
        for sx in (-1, 1):
            ex, ez = sx * .24, hz + .06
            if blink:
                curve_tube([Vector(front(ex - .1, ez, .01)), Vector(front(ex, ez - .04, .02)), Vector(front(ex + .1, ez, .01))], .018, ink)
            else:
                sphere(front(ex, ez, .01), .17, ('#fbfaf6', 'gloss'), scale=(.85, .45, 1))
                sphere(front(ex, ez - .01, .075), .115, ink, scale=(.9, .4, 1))
                sphere(front(ex + .04, ez + .05, .12), .032, ('#ffffff', 'emit'), scale=(1, .5, 1))
            sphere(front(sx * .4, hz - .16, -.03), .09, (PINK, 'clay'), scale=(1.2, .35, .85))
        # beak: top and bottom halves
        sphere(front(0, hz - .1, .0), .14, o_, scale=(1.3, .9, .55))
        sphere(front(0, hz - .17, -.02), .1, ('#e38d48', 'plastic'), scale=(1.1, .8, .45))
        # scarf: band round the neck, a flap in front, a knot and two tails at the side
        torus((0, 0, .97), .44, .11, sc, scale=(1.05, .95, .75))
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=.44, radius2=0, depth=.1, location=(0, -.45, .8), rotation=(math.pi / 2, math.pi, 0))
        fl = bpy.context.object; fl.scale = (1.15, .55, 1); fl.rotation_euler = (math.pi / 2 + .12, 0, math.pi)
        md = fl.modifiers.new('b', 'BEVEL'); md.width = .05; md.segments = 5; finish(fl, sc)
        sphere((.42, -.12, .98), .07, sc)
        sphere((.53, -.08, 1.04), .08, sc, scale=(1.6, .5, .7), rot=(0, -.5, .2))
        sphere((.52, -.09, .9), .08, sc, scale=(1.5, .5, .7), rot=(0, .5, -.2))
    return group(r.objs, loc, (0, 0, rot_z), s)


# ---------------- props ----------------
def tree(loc, s=1.0, col=GRASS2):
    with Rec() as r:
        cyl((0, 0, .45), .09, .9, (WOOD, 'clay'), bevel=.03)
        sphere((0, 0, 1.25), .6, (col, 'clay'), scale=(1, 1, .95))
        sphere((.25, -.2, 1.05), .4, (col, 'clay'))
        sphere((-.28, -.1, 1.1), .38, (col, 'clay'))
    return group(r.objs, loc, (0, 0, 0), s)

def cloud(loc, s=1.0):
    with Rec() as r:
        for x, z, rr in ((-.6, 0, .45), (0, .2, .65), (.6, 0, .5), (0, -.1, .5)):
            sphere((x, 0, z), rr, ('#ffffff', 'clay'), scale=(1, .7, .8))
    return group(r.objs, loc, (0, 0, 0), s)

def flower(loc, col='#fffaf2', s=1.0):
    with Rec() as r:
        cyl((0, 0, .12), .012, .24, ('#7aa064', 'clay'), bevel=0)
        for i in range(5):
            a = i * 2 * math.pi / 5
            sphere((math.cos(a) * .05, -0.01, .26 + math.sin(a) * .05), .04, (col, 'clay'), scale=(1, .5, 1))
        sphere((0, -.02, .26), .03, (BUTTER, 'clay'))
    return group(r.objs, loc, (0, 0, 0), s)

def block(loc, col, letter, s=0.6, rz=0.0):
    with Rec() as r:
        rbox((0, 0, .5), (1, 1, 1), (col, 'plastic'), bevel=.12)
        text(letter, (0, -.52, .5), .72, ('#fffaf2', 'plastic'), extrude=.04)
    return group(r.objs, (loc[0], loc[1], loc[2]), (0, 0, rz), s)

def toycar(loc, col=RED, s=1.0, rz=0.0):
    with Rec() as r:
        rbox((0, 0, .38), (1.7, .9, .42), (col, 'gloss'), bevel=.18)
        rbox((-.1, 0, .72), (.9, .78, .4), (col, 'gloss'), bevel=.16)
        rbox((-.1, 0, .74), (.92, .8, .28), ('#cfe6f2', 'glass'), bevel=.1)
        for x in (-.55, .55):
            for y in (-.45, .45):
                cyl((x, y, .2), .22, .16, ('#3f3a3a', 'plastic'), rot=(math.pi / 2, 0, 0), bevel=.05)
                cyl((x, y * 1.18, .2), .1, .04, ('#e8e2d8', 'plastic'), rot=(math.pi / 2, 0, 0), bevel=.01)
        sphere((.86, -.25, .42), .06, ('#ffe7a6', 'emit'))
        sphere((.86, .25, .42), .06, ('#ffe7a6', 'emit'))
    return group(r.objs, loc, (0, 0, rz), s)

def ball(loc, s=1.0):
    with Rec() as r:
        sphere((0, 0, .3), .3, (BUTTER, 'plastic'))
        torus((0, 0, .3), .29, .035, (SKYBLUE, 'plastic'), rot=(.3, .5, 0))
    return group(r.objs, loc, (0, 0, 0), s)

def trunk(loc, s=1.0, rz=0.0):
    with Rec() as r:
        rbox((0, 0, .38), (1.5, .9, .76), (WOOD, 'clay'), bevel=.08)
        rbox((0, 0, .5), (1.54, .94, .08), ('#a8764a', 'clay'), bevel=.03)
        rbox((0, -.47, .45), (.16, .04, .2), (BUTTER, 'metal'), bevel=.02)
        lid = rbox((0, .45, .78), (1.52, .1, .7), ('#b98250', 'clay'), bevel=.05, rot=(-.35, 0, 0))
        # crown poking out
        cyl((-.25, 0, .82), .26, .2, (BUTTER, 'metal'), bevel=.02)
        for i in range(5):
            a = i * 2 * math.pi / 5
            bpy.ops.mesh.primitive_cone_add(radius1=.07, depth=.2, location=(-.25 + math.cos(a) * .22, math.sin(a) * .22, 1.0)); finish(bpy.context.object, (BUTTER, 'metal'))
        # a lilac scarf draped over the edge
        curve_tube([Vector((.3, -.1, .8)), Vector((.5, -.4, .7)), Vector((.6, -.5, .4)), Vector((.55, -.52, .1))], .07, (LILAC, 'clay'))
    return group(r.objs, loc, (0, 0, rz), s)

def ground_hills():
    """A rolling meadow: a big ground plane and soft hill mounds that get hazier with distance."""
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 10, 0)); finish(bpy.context.object, (GRASS, 'clay'))
    for x, y, rx, ry, rz, col in ((-9, 14, 9, 4, 2.4, '#b4cfa2'), (3, 16, 11, 4, 2.8, '#b9d1a9'), (14, 13, 9, 4, 2.6, '#b4cfa2'),
                                  (-6, 8, 7, 3, 1.4, '#a5c794'), (9, 8, 8, 3, 1.6, '#a2c58f')):
        sphere((x, y, 0), 1, (col, 'clay'), scale=(rx, ry, rz))
