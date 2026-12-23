"""A posable 3D Coo (soft vinyl-toy look) and the renderer for the app's poses.
Run: python coo3d.py OUTDIR [pose ...]   -> OUTDIR/<pose>.png + OUTDIR/anchors.json"""
import bpy, math, sys, json, os
from mathutils import Vector, Euler, Matrix
from bpy_extras.object_utils import world_to_camera_view
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import toy
from toy import hexc, mat, finish, curve_tube
D = bpy.data
W, H, GROUND_PX, FOOT_PX, PPU = 860, 670, 628, 354, 262     # frame size, where his feet stand, pixels per unit

CREAM = '#f1e6d3'; BLUE = '#8fa6c0'; BLUE_D = '#7b92ad'; ORANGE = '#efa15a'; ORANGE_D = '#d98845'
RED = '#d6664f'; RED_D = '#bb5440'; INK = '#2b1e1a'; PINK = '#efa99b'; WHITE = '#fbf8f2'

def M(c, k='clay'): return mat(c, k)
def empty(name, loc, parent=None):
    e = D.objects.new(name, None); bpy.context.collection.objects.link(e); e.location = loc
    if parent: e.parent = parent
    return e
def own(o, parent):
    """Parent o to parent, keeping where it is in the world."""
    mw = o.matrix_world.copy(); o.parent = parent; o.matrix_world = mw; return o
def sph(loc, r, m, scale=(1, 1, 1), rot=(0, 0, 0), parent=None):
    o = toy.sphere(loc, r, m, scale, rot, seg=40); bpy.context.view_layer.update()
    return own(o, parent) if parent else o
def flat(pts, y, depth, m, bend=None, bevel=.04, parent=None):
    import bmesh
    me = D.meshes.new('f'); bm = bmesh.new()
    f = bm.faces.new([bm.verts.new((x, y, z)) for x, z in pts])
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)]: v.co.y += depth
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bend:
        for v in bm.verts: v.co.y += bend(v.co.x, v.co.z)
    bm.to_mesh(me); bm.free()
    o = D.objects.new('flat', me); bpy.context.collection.objects.link(o)
    md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 4; md.limit_method = 'NONE'
    md = o.modifiers.new('s', 'SUBSURF'); md.levels = 2; md.render_levels = 2
    o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return own(o, parent) if parent else o
def tube(pts, r, m, parent=None):
    o = curve_tube([Vector(p) for p in pts], r, m); bpy.context.view_layer.update()
    return own(o, parent) if parent else o

class Coo:
    """Parts hang off pivots: root (between his feet) > body > head; wings at the shoulders; legs."""
    def __init__(self, pose):
        p = {'wl': 0, 'wr': 0, 'wlf': 0, 'wrf': 0, 'tilt': 0, 'nod': 0, 'turn': 0, 'lean': 0, 'squash': 1, 'lift': 0,
             'eyes': 'open', 'look': (0, 0), 'beak': 0, 'legl': 0, 'legr': 0, 'brow': 0}
        p.update(pose); self.p = p
        self.root = empty('root', (0, 0, 0))
        self.body = empty('body', (0, 0, .2), self.root)
        self.head = empty('head', (0, 0, .78), self.body)     # the neck: world (0, 0, .98) at rest
        self.build()                                          # every part is made in place, at rest
        self.root.location.z = p['lift']; self.ll.location.z += p['legl']; self.lr.location.z += p['legr']
        self.body.rotation_euler = (p['lean'], 0, 0); self.body.scale = (1 / math.sqrt(p['squash']), 1 / math.sqrt(p['squash']), p['squash'])
        self.head.rotation_euler = (p['nod'], p['tilt'], p['turn'])
        self.wl.rotation_euler = Euler((-p['wlf'], p['wl'], 0), 'YXZ'); self.wr.rotation_euler = Euler((-p['wrf'], -p['wr'], 0), 'YXZ')
        bpy.context.view_layer.update()

    def build(self):
        p = self.p
        cr, bl, bld, orr, ord_, rd, rdd = M(CREAM), M(BLUE), M(BLUE_D), M(ORANGE, 'plastic'), M(ORANGE_D, 'plastic'), M(RED), M(RED_D)
        ink, wh, pk = M(INK, 'gloss'), M(WHITE, 'gloss'), M(PINK)
        # legs and feet (in the root, so the body can squash over them)
        for sx, lift, nm in ((-1, p['legl'], 'll'), (1, p['legr'], 'lr')):
            leg = empty(nm, (sx * .19, 0, .26), self.root); lift = 0
            o = toy.cyl((sx * .19, -.01, .14 + lift), .055, .3, orr, bevel=0); own(o, leg)
            for a in (-.8, 0, .8):
                ang = a + sx * .5
                sph((sx * .19 + math.sin(ang) * .12, -.04 - math.cos(ang) * .12, .04 + lift), .062, orr, scale=(.9, 2.2, .7), rot=(.1, 0, -ang), parent=leg)
            setattr(self, nm, leg)
        B = self.body
        # tail, body (pear), tummy highlight
        sph((.46, .26, .36), .2, bl, scale=(.5, 1.0, .42), rot=(.3, 0, 1.0), parent=B)
        bd = sph((0, 0, .6), .5, cr, scale=(1.0, .84, 1.08))
        md = bd.modifiers.new('t', 'SIMPLE_DEFORM'); md.deform_method = 'TAPER'; md.factor = -.42; md.deform_axis = 'Z'
        own(bd, B)
        # wings: pivot at the shoulder, hanging down, feather scallops at the tip
        for sx, nm in ((-1, 'wl'), (1, 'wr')):
            wp = empty(nm, (sx * .37, -.02, .7), B)
            sph((sx * .44, -.0, .62), .32, bl, scale=(.34, .7, 1.1), rot=(0, sx * .2, sx * .1), parent=wp)
            for i in range(3):
                sph((sx * (.5 - i * .015), -.1 - i * .03, .34 + i * .07), .072, bld, scale=(.55, .6, 1), parent=wp)
            setattr(self, nm, wp)
        # bandana: a band under the chin, a big V, a knot and two tails
        t = toy.torus((0, 0, .97), .4, .075, rd, scale=(1.08, .95, .75)); own(t, B)
        flat([(-.4, 1.0), (.4, 1.0), (0, .52)], -.5, .06, rd, bend=lambda x, z: (x * x) * 1.1 + (1.0 - z) * .1, parent=B)
        sph((.44, -.14, .98), .075, rd, parent=B)
        flat([(.46, 1.0), (.7, 1.12), (.66, .98)], -.1, .06, rd, bevel=.03, parent=B)
        flat([(.46, .96), (.66, .86), (.6, .78)], -.12, .06, rdd, bevel=.03, parent=B)
        # head
        Hd = self.head; hz, R = 1.36, .62                        # head centre (world, at rest)
        sph((0, 0, hz), R, cr, scale=(1.08, .95, .9), parent=Hd)
        sph((0, 0, hz - .16), R * .9, cr, scale=(1.12, .92, .7), parent=Hd)
        def front(x, z, out=0.0):
            yy = (R * .95) * math.sqrt(max(0, 1 - (x / (R * 1.08)) ** 2 - ((z - hz) / (R * .9)) ** 2))
            return (x, -yy - out, z)
        self.front = front; self.hz = hz; self.R = R
        for sx in (-1, 1):
            sph((sx * .64, -.06, hz - .12), .06, cr, scale=(.8, .7, 1.3), rot=(0, sx * .6, 0), parent=Hd)
        sph((-.04, -.05, hz + .6), .07, cr, scale=(.7, .55, 2.1), rot=(0, .32, 0), parent=Hd)
        sph((.1, -.05, hz + .55), .055, cr, scale=(.7, .55, 1.8), rot=(0, -.55, 0), parent=Hd)
        # eyes
        lx, lz = p['look']
        for sx in (-1, 1):
            ex, ez = sx * .26, hz - .02
            state = p['eyes']
            if state == 'wink' and sx == 1: state = 'happy'
            if state in ('open', 'wide', 'wink'):
                big = 1.12 if state == 'wide' else 1.0
                sph(front(ex, ez, -.03), .16 * big, wh, scale=(.85, .42, 1.08), parent=Hd)
                px, pz = ex + lx * .05 + sx * .012, ez - .02 + lz * .05
                sph(front(px, pz, .03), .1 * (.95 if state == 'wide' else 1), ink, scale=(.9, .35, 1.05), parent=Hd)
                sph(front(px + .035, pz + .05, .07), .028, M('#ffffff', 'emit'), scale=(1, .4, 1), parent=Hd)
            elif state == 'happy':      # ^ shapes
                tube([front(ex - .1, ez - .03, .03), front(ex, ez + .06, .04), front(ex + .1, ez - .03, .03)], .022, ink, parent=Hd)
            else:                       # closed / sleepy: a soft downward curve
                tube([front(ex - .1, ez + .01, .03), front(ex, ez - .05, .04), front(ex + .1, ez + .01, .03)], .02, ink, parent=Hd)
            bz = ez + .27 + p['brow'] * .04
            tube([front(ex - .07, bz - .01, .015), front(ex, bz + .03, .02), front(ex + .07, bz, .015)], .011, ink, parent=Hd)
            sph(front(sx * .43, hz - .17, -.02), .1, pk, scale=(1.3, .3, .85), parent=Hd)
        # beak: a rounded triangle on top; the lower beak drops when he talks or laughs
        bz = hz - .14; by = front(0, bz)[1] - .03
        flat([(-.17, bz + .05), (.17, bz + .05), (0, bz - .13)], by - .02, .09, orr, bend=lambda x, z: (x * x) * 1.2, bevel=.05, parent=Hd)
        drop = p['beak'] * .09
        if drop > .01:   # an open mouth behind the beak
            sph((0, by + .07, bz - .1 - drop / 2), .085, M('#8a3b33'), scale=(1.1, .45, .45 + p['beak'] * .55), parent=Hd)
        flat([(-.1, bz - .06 - drop), (.1, bz - .06 - drop), (0, bz - .17 - drop)], by - .005, .07, ord_, bend=lambda x, z: (x * x) * 1.2, parent=Hd)

    def anchors(self, cam):
        sc = bpy.context.scene
        def px(v):
            c = world_to_camera_view(sc, cam, v); return [round(c.x * W, 1), round((1 - c.y) * H, 1)]
        N = Vector((0, 0, .98)); hz, R = self.hz, self.R
        Hm = self.head.matrix_world
        H_ = lambda v: Hm @ (Vector(v) - N)
        Bm = self.body.matrix_world; B_ = lambda v: Bm @ (Vector(v) - Vector((0, 0, .2)))
        top = px(H_((0, 0, hz + R * .9))); eye_l = px(H_(self.front(-.26, hz - .02))); eye_r = px(H_(self.front(.26, hz - .02)))
        e = [round((eye_l[0] + eye_r[0]) / 2, 1), round((eye_l[1] + eye_r[1]) / 2, 1)]
        a = round(math.degrees(math.atan2(eye_r[1] - eye_l[1], eye_r[0] - eye_l[0])), 1)
        side_l = px(H_((-R * 1.08, 0, hz))); side_r = px(H_((R * 1.08, 0, hz)))
        s = round(math.hypot(side_r[0] - side_l[0], side_r[1] - side_l[1]), 1)
        n = px(B_((0, -.42, .9)))
        l = px(self.ll.matrix_world @ Vector((0, -.1, -.24))); r = px(self.lr.matrix_world @ Vector((0, -.1, -.24)))
        out = {'t': top, 'e': e, 'a': a, 's': s, 'n': n, 'l': l, 'r': r}
        if self.p.get('hide'): out['hide'] = True
        return out

POSES = {
    's1-idle': {}, 's2-idle': {'tilt': .12, 'look': (.4, 0)},
    's1-hello': {'wr': 1.9, 'beak': .6, 'eyes': 'happy'}, 's1-waving': {'wr': 2.15, 'tilt': -.08, 'beak': .4},
    's2-high': {'wr': 2.15, 'wl': .3, 'eyes': 'happy', 'beak': .5}, 's1-welcome': {'wl': 1.2, 'wr': 1.2, 'beak': .5},
    's1-point': {'wr': 1.45, 'look': (1, 0), 'turn': .15}, 's1-thinking': {'wr': .5, 'wrf': 1.1, 'look': (.6, 1), 'tilt': .12, 'brow': 1},
    's2-wonder': {'look': (-.6, 1), 'tilt': -.15, 'brow': 1}, 's2-idea': {'wr': 2.15, 'eyes': 'wide', 'beak': .7, 'brow': 1.2},
    's1-reading': {'nod': .2, 'look': (0, -1), 'wlf': .9, 'wrf': .9, 'wl': .3, 'wr': .3},
    's1-counting': {'wr': 2.0, 'look': (.6, .6)},
    's1-hooray': {'wl': 2.15, 'wr': 2.15, 'eyes': 'happy', 'beak': 1, 'lift': .08},
    's1-yay': {'wl': 2.15, 'wr': 2.15, 'eyes': 'happy', 'beak': .8, 'tilt': .1},
    's1-well-done': {'wr': 1.6, 'wrf': .6, 'eyes': 'happy', 'beak': .4},
    's1-clapping': {'wlf': 1.3, 'wrf': 1.3, 'wl': .55, 'wr': .55, 'eyes': 'happy', 'beak': .6},
    's3-giggle': {'eyes': 'happy', 'beak': 1, 'tilt': .15, 'wlf': .8, 'wl': .3, 'squash': .96},
    's3-hide-eyes': {'wlf': 2.7, 'wrf': 2.7, 'wl': .95, 'wr': .95, 'eyes': 'closed', 'hide': True},
    's3-peekaboo': {'wl': 1.5, 'wr': 1.5, 'eyes': 'wide', 'beak': 1, 'brow': 1.2},
    's3-wink': {'eyes': 'wink', 'beak': .3, 'tilt': -.1, 'wr': .6},
    's3-yawn': {'eyes': 'closed', 'beak': 1.4, 'wl': 1.0, 'wr': 1.0, 'nod': -.15},
    's3-cozy-wave': {'eyes': 'closed', 'wr': 1.3, 'tilt': .12},
    's1-step': {'legl': .1, 'lean': .05}, 's1-walk': {'legr': .1, 'lean': .05, 'wl': .25},
    's4-crouch': {'squash': .86, 'wl': .4, 'wr': .4}, 's4-apex': {'lift': .45, 'wl': 2.0, 'wr': 2.0, 'eyes': 'happy', 'beak': .8, 'squash': 1.05},
    's5-ta-da': {'wl': 1.6, 'wr': 1.6, 'eyes': 'happy', 'beak': .9, 'tilt': .08},
    's5-bow': {'lean': .45, 'nod': .3, 'eyes': 'closed', 'wl': .3, 'wr': .3},
    's3-scratch-head': {'wr': 2.15, 'wrf': .9, 'tilt': -.15, 'look': (-.6, .4), 'brow': 1},
    's3-listening': {'tilt': .22, 'wl': 1.9, 'wlf': .6, 'look': (-.6, 0)},
    's3-your-turn': {'wr': 1.3, 'wrf': 1.0, 'beak': .5, 'eyes': 'happy'},
    's3-proud': {'eyes': 'happy', 'nod': -.12, 'lean': -.05, 'wl': .35, 'wr': .35},
    's2-bounce': {'squash': .92, 'eyes': 'happy', 'beak': .5},
}

def scene():
    toy._mats.clear(); sc = toy.reset(W, H, 48); sc.render.film_transparent = True
    sc.view_settings.exposure = -0.35
    w = D.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = hexc('#eef3f2'); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .6
    bpy.ops.mesh.primitive_plane_add(size=20); g = bpy.context.object; g.is_shadow_catcher = True
    toy.lights(energy=.75)
    cx = (W / 2 - FOOT_PX) / PPU; cz = (GROUND_PX - H / 2) / PPU
    bpy.ops.object.camera_add(location=(cx, -12, cz)); cam = bpy.context.object
    cam.rotation_euler = (math.pi / 2, 0, 0); cam.data.type = 'ORTHO'; cam.data.ortho_scale = W / PPU
    sc.camera = cam; return sc, cam

if __name__ == '__main__':
    args = sys.argv[1:]; shod = '--shod' in args; args = [a for a in args if a != '--shod']
    out = args[0]; names = args[1:] or list(POSES)
    os.makedirs(out, exist_ok=True)
    ap = os.path.join(out, 'anchors.json'); anchors = json.load(open(ap)) if os.path.exists(ap) else {}
    for name in names:
        sc, cam = scene()
        c = Coo(POSES[name])
        anchors[name] = c.anchors(cam)
        if shod:      # no legs: shoes are drawn under his body instead
            for leg in (c.ll, c.lr):
                for ch in leg.children: ch.hide_render = True
        sc.render.filepath = os.path.join(out, name + '.png'); bpy.ops.render.render(write_still=True)
        if not shod: json.dump(anchors, open(ap, 'w'), indent=0)
        print('done', name, flush=True)
