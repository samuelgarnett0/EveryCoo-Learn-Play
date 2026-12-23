"""Coo, cel-shaded: flat colour + one hard shade step, dark brown outlines (Freestyle), front-on orthographic."""
import bpy, math, sys
from mathutils import Vector
sys.path.insert(0, '.')
import toy
from toy import hexc, Rec, group, curve_tube
D = bpy.data
LIGHT = Vector((-0.45, -0.55, 0.7)).normalized()
_m = {}
def toon(base, shade=None, name=None):
    """Flat colour; the side turned away from the light gets one darker step."""
    if (base, shade) in _m: return _m[(base, shade)]
    if shade is None:
        r, g, b, _ = hexc(base); shade_c = (r * .78, g * .76, b * .8, 1)
    else: shade_c = hexc(shade)
    m = D.materials.new(name or base); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission')
    geo = nt.nodes.new('ShaderNodeNewGeometry'); dot = nt.nodes.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
    dot.inputs[1].default_value = LIGHT
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
    ramp.color_ramp.elements[0].position = 0; ramp.color_ramp.elements[0].color = shade_c
    ramp.color_ramp.elements[1].position = 0.08; ramp.color_ramp.elements[1].color = hexc(base)
    nt.links.new(geo.outputs['Normal'], dot.inputs[0]); nt.links.new(dot.outputs['Value'], ramp.inputs[0])
    nt.links.new(ramp.outputs['Color'], em.inputs['Color']); nt.links.new(em.outputs[0], out.inputs[0])
    _m[(base, shade)] = m; return m

def put(o, m):
    o.data.materials.clear(); o.data.materials.append(m)
    for p in getattr(o.data, 'polygons', []): p.use_smooth = True
    return o

def sph(loc, r, m, scale=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=64, ring_count=32, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = scale; return put(o, m)

CREAM, CREAM_S = '#f3ead9', '#ddcbb0'
BLUE, BLUE_S = '#93a9c2', '#7488a3'
ORANGE, ORANGE_S = '#f1a25c', '#d98443'
RED, RED_S = '#d9694f', '#b9533d'
INK = '#3a2620'; PINK = '#f0aa9c'

def flat_shape(pts2d, y, depth, m, bevel=.05, subsurf=2, bend=None):
    """A flat shape facing the camera (x, z points), given some thickness and soft edges."""
    import bmesh
    me = D.meshes.new('f'); bm = bmesh.new()
    vs = [bm.verts.new((x, y, z)) for x, z in pts2d]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)]: v.co.y += depth
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bend:
        for v in bm.verts: v.co.y += bend(v.co.x, v.co.z)
    bm.to_mesh(me); bm.free()
    o = D.objects.new('flat', me); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 4; md.limit_method = 'NONE'
    if subsurf:
        md = o.modifiers.new('s', 'SUBSURF'); md.levels = subsurf; md.render_levels = subsurf
    return put(o, m)

def coo_toon(loc=(0, 0, 0), s=1.0, look=(0, 0), blink=False):
    cr, bl, orr, rd = toon(CREAM, CREAM_S), toon(BLUE, BLUE_S), toon(ORANGE, ORANGE_S), toon(RED, RED_S)
    ink = toon(INK, INK); white = toon('#fffdf9', '#ece6dc'); pink = toon(PINK, PINK); shine = toon('#ffffff', '#ffffff')
    orr_d = toon(ORANGE_S, '#c4733a')
    with Rec() as r:
        # legs and three splayed toes on each foot
        for sx in (-1, 1):
            bpy.ops.mesh.primitive_cylinder_add(radius=.055, depth=.3, location=(sx * .19, -.02, .16)); put(bpy.context.object, orr)
            for a in (-.75, 0, .75):
                ang = a + sx * .55
                sph((sx * .19 + math.sin(ang) * .12, -.05 - math.cos(ang) * .12, .04), .06, orr, scale=(.9, 2.3, .7), rot=(.1, 0, -ang))
        # tail, out to his right
        sph((.5, .25, .36), .2, bl, scale=(.5, 1.0, .42), rot=(.3, 0, 1.0))
        # pear-shaped body: a rounder bottom
        sph((0, 0, .66), .46, cr, scale=(1.0, .86, 1.12))
        sph((0, 0, .44), .46, cr, scale=(1.06, .86, .78))
        # wings hug his sides, feather scallops at the bottom
        for sx in (-1, 1):
            sph((sx * .46, -.0, .6), .34, bl, scale=(.34, .7, 1.12), rot=(0, sx * .2, sx * .1))
            for i in range(3):
                sph((sx * (.5 - i * .015), -.1 - i * .03, .3 + i * .07), .075, bl, scale=(.55, .6, 1))
        # head: rounder at the cheeks, feather tufts at the sides
        hz, R = 1.36, .62
        sph((0, 0, hz), R, cr, scale=(1.08, .95, .9))
        sph((0, 0, hz - .16), R * .9, cr, scale=(1.12, .92, .7))
        def front(x, z, out=0.0):
            yy = (R * .95) * math.sqrt(max(0, 1 - (x / (R * 1.08)) ** 2 - ((z - hz) / (R * .9)) ** 2))
            return (x, -yy - out, z)
        for sx in (-1, 1):
            for dz in (-.05, -.17):
                sph((sx * .66, -.08, hz + dz), .07, cr, scale=(.9, .7, 1.2), rot=(0, sx * .5, 0))
        # tuft: two soft feathers
        sph((-.04, -.05, hz + .6), .07, cr, scale=(.7, .55, 2.1), rot=(0, .32, 0))
        sph((.1, -.05, hz + .55), .055, cr, scale=(.7, .55, 1.8), rot=(0, -.55, 0))
        # eyes: tall ovals, dark pupils looking where told, a highlight
        for sx in (-1, 1):
            ex, ez = sx * .26, hz - .02
            if blink:
                curve_tube([Vector(front(ex - .1, ez, .04)), Vector(front(ex, ez - .05, .05)), Vector(front(ex + .1, ez, .04))], .02, ink)
            else:
                sph(front(ex, ez, -.01), .16, white, scale=(.85, .3, 1.08))
                px, pz = ex + look[0] * .05 + sx * .012, ez - .02 + look[1] * .05
                sph(front(px, pz, .035), .1, ink, scale=(.9, .3, 1.05))
                sph(front(px - sx * .0 + .035, pz + .05, .07), .03, shine, scale=(1, .4, 1))
            curve_tube([Vector(front(ex - .07, ez + .26, .015)), Vector(front(ex, ez + .3, .02)), Vector(front(ex + .07, ez + .27, .015))], .008, ink)
            sph(front(sx * .43, hz - .17, -.01), .1, pink, scale=(1.3, .3, .85))
        # beak: a big rounded triangle, the smaller lower beak under it for a smile
        bz = hz - .14; by = front(0, bz)[1] - .03
        flat_shape([(-.17, bz + .05), (.17, bz + .05), (0, bz - .13)], by - .02, .09, orr, bevel=.05, bend=lambda x, z: (x * x) * 1.2)
        flat_shape([(-.1, bz - .06), (.1, bz - .06), (0, bz - .17)], by + .01, .07, orr_d, bevel=.04, bend=lambda x, z: (x * x) * 1.2)
        # bandana: band under the chin, a big V in front, a knot and two tails at his left
        bpy.ops.mesh.primitive_torus_add(major_radius=.4, minor_radius=.075, location=(0, 0, .97), major_segments=64, minor_segments=24)
        t = bpy.context.object; t.scale = (1.08, .95, .75); put(t, rd)
        flat_shape([(-.4, 1.0), (.4, 1.0), (0, .55)], -.42, .06, rd, bevel=.05, bend=lambda x, z: (x * x) * .9 + (1.0 - z) * .05)
        sph((.44, -.14, .98), .075, rd)
        flat_shape([(.46, 1.0), (.7, 1.12), (.66, .98)], -.1, .06, rd, bevel=.03)
        flat_shape([(.46, .96), (.66, .86), (.6, .78)], -.12, .06, toon(RED_S, '#a64634'), bevel=.03)
    return group(r.objs, loc, (0, 0, 0), s)

def setup(w, h, scale_ortho=3.2, center=(0, 0, 1.0)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 16; sc.cycles.use_denoising = False
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.render.film_transparent = True
    sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'; sc.render.line_thickness = 3.2
    vl = sc.view_layers[0]; vl.use_freestyle = True
    ls = vl.freestyle_settings.linesets[0] if vl.freestyle_settings.linesets else vl.freestyle_settings.linesets.new('l')
    ls.select_by_visibility = True; ls.select_by_edge_types = True
    ls.select_silhouette = True; ls.select_border = True; ls.select_crease = False; ls.select_external_contour = True; ls.select_contour = True
    if not ls.linestyle: ls.linestyle = D.linestyles.new('ink')
    st = ls.linestyle; st.color = hexc('#4a3128')[:3]; st.thickness = 3.2
    bpy.ops.object.camera_add(location=(center[0], -10, center[2] + 1.1))
    c = bpy.context.object; c.data.type = 'ORTHO'; c.data.ortho_scale = scale_ortho
    c.rotation_euler = (Vector(center) - c.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = c
    return sc

if __name__ == '__main__':
    sc = setup(900, 900, 2.6, (0, 0, 1.05))
    coo_toon((0, 0, 0), 1.0)
    sc.render.filepath = '/tmp/claude-0/s/511487926511/scratchpad/b3d/cootoon.png'
    bpy.ops.render.render(write_still=True)
