"""3D toy icons for the app's buttons. python icons.py OUTDIR [name ...] -> OUTDIR/<name>.png (transparent, 512)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toy import *
import toy
from mathutils import Vector

P = lambda c: (c, 'plastic'); C = lambda c: (c, 'clay'); G = lambda c: (c, 'gloss')
INKC = '#2b1e1a'

def face(x, z, y, r, happy=True, col=INKC):
    for sx in (-1, 1): sphere((x + sx * r * .35, y - r * .02, z + r * .15), r * .1, G(col), scale=(1, .5, 1.2))
    pts = [Vector((x - r * .35, y - .01, z - r * .2)), Vector((x, y - .02, z - r * (.45 if happy else .2))), Vector((x + r * .35, y - .01, z - r * .2))] if happy else \
          [Vector((x - r * .3, y - .01, z - r * .42)), Vector((x, y - .02, z - r * .25)), Vector((x + r * .3, y - .01, z - r * .42))]
    curve_tube(pts, r * .05, G(col))

def card(loc, rot, col, w=1.0, h=1.35):
    return rbox(loc, (w, .08, h), C(col), bevel=.12, rot=rot)

def mk_cards():
    card((-.55, .1, .75), (0, .3, 0), SKYBLUE); card((0, 0, .8), (0, 0, 0), '#fffaf2'); card((.55, -.1, .75), (0, -.3, 0), BUTTER)
    sphere((0, -.07, .85), .22, C(RED), scale=(1, .4, 1))
def mk_magnifier(extra=None):
    torus((0, 0, 1.0), .5, .09, P(WOOD), rot=(math.pi / 2, 0, 0))
    cyl((0, 0, 1.0), .46, .04, ('#dff0f6', 'glass'), rot=(math.pi / 2, 0, 0), bevel=0)
    cyl((.55, 0, .45), .09, .7, P('#a8764a'), rot=(0, .78, 0), bevel=.03)
    if extra == 'paw':
        sphere((-.02, -.05, .92), .14, C('#7b6455'), scale=(1, .4, .85))
        for x, z in ((-.17, 1.1), (-.05, 1.16), (.08, 1.15), (.18, 1.07)): sphere((x, -.05, z), .055, C('#7b6455'), scale=(1, .4, 1))
def mk_abacus():
    for x in (-.8, .8): rbox((x, 0, .7), (.12, .25, 1.4), C(WOOD), bevel=.05)
    for z in (.05, 1.35): rbox((0, 0, z), (1.75, .28, .12), C(WOOD), bevel=.05)
    for i, (z, col, n) in enumerate(((1.05, RED, 3), (.7, SKYBLUE, 2), (.35, SAGE, 4))):
        cyl((0, 0, z), .03, 1.6, C('#b98455'), rot=(0, math.pi / 2, 0), bevel=0)
        for k in range(n): sphere((-.6 + k * .22, 0, z), .12, P(col), scale=(.8, 1, 1))
def mk_cow():
    rbox((0, 0, .75), (1.0, .8, 1.0), C('#fffaf2'), bevel=.38)
    sphere((-.25, -.36, 1.0), .2, C('#7b6455'), scale=(1, .35, 1.2))
    sphere((0, -.38, .45), .36, C(PINK), scale=(1.15, .6, .7))
    for sx in (-1, 1):
        sphere((sx * .13, -.6, .45), .05, C('#c98476'), scale=(1, .4, 1.2))
        sphere((sx * .22, -.42, .95), .07, G(INKC), scale=(1, .5, 1.2))
        sphere((sx * .62, 0, 1.05), .16, C('#e9dccb'), scale=(1.6, .5, .8), rot=(0, sx * -.3, 0))
        cyl((sx * .3, 0, 1.3), .07, .25, C('#f3e3c4'), r2=.03, rot=(0, sx * .4, 0), bevel=0)
def mk_faces():
    sphere((-.38, 0, .9), .48, C(BUTTER)); face(-.38, .9, -.48, .48, True)
    sphere((.42, -.15, .55), .42, C(SKYBLUE)); face(.42, .55, -.57, .42, False)
def mk_crayons():
    for x, col, t in ((-.45, RED, .25), (-.05, BUTTER, .05), (.35, SKYBLUE, -.15)):
        cyl((x, 0, .7), .13, 1.2, C(col), rot=(0, t, 0), bevel=.03); cyl((x - math.sin(t) * .7, 0, 1.4), .13, .3, C(col), r2=.02, rot=(0, t, 0), bevel=0)
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=.42, depth=.25, location=(.8, 0, .32), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object
    o.modifiers.new('b', 'BEVEL').width = .06; finish(o, P(SAGE))
def mk_letters():
    rbox((0, 0, .5), (1, 1, 1), P(DUSTY), bevel=.14); text('a', (0, -.52, .52), .85, P('#fffaf2'), extrude=.05)
    sphere((.62, -.1, 1.15), .3, G(RED)); cyl((.62, -.1, 1.5), .03, .2, C('#8a5c3c'), bevel=0); sphere((.72, -.1, 1.55), .1, C(SAGE), scale=(1.6, .5, .7))
def mk_colouring():
    rbox((0, 0, .05), (1.6, 1.2, .06), C('#fffaf2'), bevel=.03, rot=(0, 0, .1))
    curve_tube([Vector(p) for p in ((-.5, -.2, .11), (-.2, .25, .11), (.1, -.25, .11), (.4, .2, .11))], .05, C(RED))
    cyl((.35, -.1, .5), .13, 1.0, C(SKYBLUE), rot=(0, -.9, .3), bevel=.03)
def mk_car(): toy.toycar((0, 0, 0), RED, 1.0, -.35)
def mk_trace():
    pts = []
    for i in range(10):
        a = math.pi / 2 + i * math.pi / 5; rr = .75 if i % 2 == 0 else .32
        pts.append((math.cos(a) * rr, math.sin(a) * rr))
    for i in range(10):
        (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % 10]
        for t in (0, .5): sphere((x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, .05), .05, C('#c9b8a6'))
    rbox((0, 0, 0), (1.9, 1.9, .05), C('#fffaf2'), bevel=.02)
    cyl((.4, -.1, .55), .09, 1.1, C(BUTTER), rot=(0, -.8, .4), bevel=.02)
def mk_gadgets():
    for x in (-.6, .6): cyl((x, 0, .3), .3, .14, P('#3f3a3a'), rot=(math.pi / 2, 0, 0), bevel=.04); cyl((x, -.08, .3), .12, .02, P('#e8e2d8'), rot=(math.pi / 2, 0, 0), bevel=0)
    rbox((0, 0, .65), (1.7, .3, .12), C(WOOD), bevel=.04); sphere((.1, 0, .95), .23, P(RED))
def mk_findcoo():
    mk_magnifier(); toy.coo((-.15, .2, .55), .45, .2)
def mk_spot():
    for sx in (-1, 1): sphere((sx * .45, 0, .8), .42, G('#fffaf2'), scale=(1, .6, 1.15)); sphere((sx * .45 - .12, -.25, .75), .2, G(INKC), scale=(1, .5, 1.1)); sphere((sx * .45 - .06, -.36, .86), .06, ('#ffffff', 'emit'))
def mk_silly():
    bpy.ops.mesh.primitive_cone_add(radius1=.55, depth=1.3, location=(0, 0, .7)); o = bpy.context.object; o.modifiers.new('b', 'BEVEL').width = .05; finish(o, C(LILAC))
    for z in (.35, .75): torus((0, 0, z), .55 - z * .42, .06, C(BUTTER))
    sphere((0, 0, 1.4), .17, C(DUSTY))
    for x, z, c in ((-.8, 1.1, RED), (.8, .9, SKYBLUE), (-.7, .3, SAGE), (.75, 1.4, BUTTER)): rbox((x, 0, z), (.12, .04, .2), C(c), bevel=.02, rot=(0, x, 0))
def mk_help():
    cyl((-.1, 0, .6), .07, 1.2, P('#6c5a8c'), rot=(0, .5, 0), bevel=.02)
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=.4, depth=.15, location=(.2, 0, 1.2), rotation=(math.pi / 2, 0, 0)); st = bpy.context.object
    import bmesh; bm = bmesh.new(); bm.from_mesh(st.data)
    for v in bm.verts:
        a = math.atan2(v.co.y, v.co.x); i = round((a % (2 * math.pi)) / (math.pi / 5)); rr = .42 if i % 2 == 0 else .18
        l = math.hypot(v.co.x, v.co.y); v.co.x *= rr / max(l, 1e-6); v.co.y *= rr / max(l, 1e-6)
    bm.to_mesh(st.data); bm.free(); st.modifiers.new('b', 'BEVEL').width = .05; finish(st, P(BUTTER))
    sphere((.75, .2, .55), .28, ('#fff3c4', 'emit')); cyl((.75, .2, .22), .13, .18, P('#b8b2aa'), bevel=.03)
def mk_robot():
    rbox((0, 0, .55), (.9, .7, .8), P('#9fb6c9'), bevel=.18); rbox((0, 0, 1.25), (.75, .62, .55), P('#b5c8d8'), bevel=.2)
    for sx in (-1, 1): sphere((sx * .17, -.3, 1.28), .09, ('#fff3c4', 'emit')); rbox((sx * .58, 0, .6), (.2, .3, .5), P('#8aa1b4'), bevel=.08)
    cyl((0, 0, 1.65), .03, .3, P('#8aa1b4'), bevel=0); sphere((0, 0, 1.82), .08, P(RED))
    for i, c in enumerate((SAGE, BUTTER, RED)): sphere((-.2 + i * .2, -.36, .6), .07, P(c), scale=(1, .5, 1))
def mk_sledge():
    sphere((0, .2, -.4), 1, C('#f4f6f8'), scale=(1.6, 1.2, .6))
    for y in (-.25, .25): curve_tube([Vector(p) for p in ((-.8, y, .25), (.6, y, .25), (.85, y, .45), (.75, y, .6))], .045, P(RED))
    for x in (-.5, -.15, .2, .5): rbox((x, 0, .38), (.25, .75, .06), C(WOOD), bevel=.03)
def mk_book():
    for sx in (-1, 1): rbox((sx * .5, 0, .1), (1.0, 1.3, .08), C('#fffaf2'), bevel=.04, rot=(0, sx * -.15, 0))
    rbox((0, 0, .03), (2.1, 1.4, .06), C(SKYBLUE), bevel=.03)
    sphere((-.1, 0, 1.0), .35, ('#f6edd6', 'emit')); sphere((.05, -.05, 1.1), .3, C('#fffaf2'))
    for x, z in ((.5, .8), (.75, 1.25), (-.6, 1.3)): sphere((x, 0, z), .08, ('#fff1b8', 'emit'))
def mk_plus():
    rbox((0, 0, .8), (1.4, .4, .42), P(SAGE), bevel=.18); rbox((0, 0, .8), (.42, .4, 1.4), P(SAGE), bevel=.18)
def mk_stickers():
    rbox((0, 0, .1), (1.6, 1.2, .16), C(PEACH), bevel=.05)
    for x, y, c in ((-.4, -.2, BUTTER), (.3, .2, SKYBLUE), (.35, -.3, DUSTY), (-.3, .3, SAGE)): sphere((x, y, .22), .22, G(c), scale=(1, 1, .45))
def mk_music():
    for x, z in ((-.4, .3), (.4, .5)):
        sphere((x, 0, z), .22, P(LILAC), scale=(1.2, .7, .9), rot=(0, -.4, 0)); cyl((x + .2, 0, z + .6), .04, 1.2, P(LILAC), bevel=0)
    rbox((0, 0, 1.15), (.85, .12, .14), P(LILAC), bevel=.05, rot=(0, -.2, 0))
def mk_order():
    sphere((-.75, 0, .3), .3, P(RED)); rbox((0, 0, .3), (.55, .55, .55), P(BUTTER), bevel=.1)
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=.36, depth=.3, location=(.75, 0, .3), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.modifiers.new('b', 'BEVEL').width = .05; finish(o, P(SKYBLUE))
def mk_seesaw():
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=.3, depth=.4, location=(0, 0, .2), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.modifiers.new('b', 'BEVEL').width = .04; finish(o, C(WOOD))
    rbox((0, 0, .42), (2.0, .3, .08), C('#b98250'), bevel=.03, rot=(0, .18, 0))
    sphere((-.75, 0, .85), .4, P('#9fb6c9')); sphere((.8, 0, .4), .15, P(DUSTY))
def mk_pairs():
    card((-.4, 0, .75), (0, .15, 0), '#8fbbe0'); sphere((-.4, -.08, .78), .18, P(BUTTER), scale=(1, .3, 1))
    card((.45, -.1, .75), (0, -.12, 0), '#fffaf2')
    sphere((.38, -.18, .82), .14, P(RED), scale=(1, .4, 1)); sphere((.52, -.18, .82), .14, P(RED), scale=(1, .4, 1))
    bpy.ops.mesh.primitive_cone_add(radius1=.2, depth=.2, location=(.45, -.18, .62), rotation=(-math.pi / 2, 0, 0)); finish(bpy.context.object, P(RED))
def mk_photos():
    for i, (x, r, c) in enumerate(((-.3, .25, SAGE), (0, 0, SKYBLUE), (.3, -.2, BUTTER))):
        rbox((x, -i * .05, .7 + i * .05), (.9, .05, 1.05), C('#fffaf2'), bevel=.05, rot=(0, r, 0))
        rbox((x - math.sin(r) * .1, -i * .05 - .04, .8 + i * .05), (.72, .03, .7), C(c), bevel=.03, rot=(0, r, 0))
def coin(loc, r=.4, rot=(math.pi / 2, 0, 0)):
    cyl(loc, r, r * .25, ('#e8b64a', 'metal'), rot=rot, bevel=r * .08)
    cyl((loc[0], loc[1] - r * .13, loc[2]), r * .7, r * .04, ('#f2cd6a', 'metal'), rot=rot, bevel=0)
def mk_coin(): coin((0, 0, .5), .5)
def mk_bag():
    sphere((0, 0, .55), .55, C('#c9a978'), scale=(1, .9, 1)); cyl((0, 0, 1.12), .22, .2, C('#b89668'), r2=.15, bevel=.03)
    torus((0, 0, 1.0), .2, .05, C(RED)); coin((-.55, -.3, .2), .22, (math.pi / 2, 0, .3)); coin((.55, -.35, .15), .2, (1.2, 0, -.3))
def mk_lock():
    rbox((0, 0, .5), (.9, .45, .8), P(BUTTER), bevel=.18); torus((0, 0, 1.0), .3, .07, ('#b8b2aa', 'metal'), rot=(math.pi / 2, 0, 0), scale=(1, 1, 1.2))
    coin((0, -.28, .5), .25)
def mk_learn(): toy.block((-.45, 0, 0), SKYBLUE, 'A', .62, .1); toy.block((.25, .05, 0), PEACH, 'B', .62, -.12); toy.block((-.12, .04, .62), SAGE, 'C', .62, .3)
def mk_play(): toy.toycar((-.15, 0, 0), RED, .75, -.25); toy.ball((.85, -.3, 0), .7)
def mk_dress(): toy.trunk((0, 0, 0), .95, -.35)
def mk_cabinet(open_=False):
    rbox((0, 0, .95), (1.3, .6, 1.9), C(WOOD), bevel=.1)
    rbox((0, -.25, 1.0), (1.05, .2, 1.6), C('#e9f2f3'), bevel=.04)
    for z in (.55, 1.15): rbox((0, -.2, z), (1.05, .3, .05), C('#b98455'), bevel=.01)
    cyl((0, -.25, 1.35), .17, .1, ('#e8b64a', 'metal'), bevel=.02); cyl((0, -.25, 1.25), .04, .18, ('#e8b64a', 'metal'), bevel=0)
    sphere((-.25, -.25, .7), .12, P(SKYBLUE)); sphere((.25, -.25, .68), .1, P(RED))
    if open_:
        for sx in (-1, 1): rbox((sx * .95, -.55, 1.0), (.05, .55, 1.6), ('#dff0f6', 'glass'), bevel=.02)
    else:
        rbox((0, -.36, 1.0), (1.05, .04, 1.6), ('#dff0f6', 'glass'), bevel=.02)

ICONS = {'games/look': mk_cards, 'games/find': lambda: mk_magnifier('paw'), 'games/count': mk_abacus, 'games/sounds': mk_cow,
         'games/feel': mk_faces, 'games/colours': mk_crayons, 'games/letters': mk_letters, 'games/colouring': mk_colouring,
         'games/race': mk_car, 'games/trace': mk_trace, 'games/gadgets': mk_gadgets, 'games/findcoo': mk_findcoo, 'games/spot': mk_spot,
         'games/silly': mk_silly, 'games/help': mk_help, 'games/robot': mk_robot, 'games/sledge': mk_sledge, 'games/stories': mk_book,
         'games/more': mk_plus, 'games/stickers': mk_stickers, 'games/rhymes': mk_music, 'games/order': mk_order, 'games/opposites': mk_seesaw,
         'games/pairs': mk_pairs, 'games/photos': mk_photos, 'games/coin-bag': mk_bag, 'games/coin-lock': mk_lock,
         'ui/cat-learn': mk_learn, 'ui/cat-play': mk_play, 'ui/cat-dress': mk_dress, 'ui/coin': mk_coin,
         'ui/cabinet': mk_cabinet, 'ui/cabinet-open': lambda: mk_cabinet(True)}

def render_icon(name, out):
    toy._mats.clear(); sc = reset(512, 512, 40); sc.render.film_transparent = True; sc.view_settings.exposure = -.3
    w = D.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = hexc('#eef3f2'); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .7
    ICONS[name]()
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in sc.objects if o.type in ('MESH', 'CURVE', 'FONT') for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))); hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    ctr = (lo + hi) / 2
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, lo.z)); bpy.context.object.is_shadow_catcher = True
    lights(energy=.7)
    d = Vector((.35, -1, .75)).normalized()
    cam = camera(tuple(ctr + d * 20), tuple(ctr), 50); cam.data.type = 'ORTHO'
    # fit: project the box corners onto the camera plane
    bpy.context.view_layer.update()
    inv = cam.matrix_world.inverted(); cp = [inv @ p for p in pts]
    ext = max(max(p.x for p in cp) - min(p.x for p in cp), max(p.y for p in cp) - min(p.y for p in cp))
    cx = (max(p.x for p in cp) + min(p.x for p in cp)) / 2; cy = (max(p.y for p in cp) + min(p.y for p in cp)) / 2
    cam.location = cam.matrix_world @ Vector((cx, cy, 0)); cam.data.ortho_scale = ext * 1.12
    os.makedirs(os.path.dirname(os.path.join(out, name)), exist_ok=True)
    render(os.path.join(out, name + '.png'))

if __name__ == '__main__':
    out = sys.argv[1]
    for n in (sys.argv[2:] or ICONS):
        render_icon(n, out); print('done', n, flush=True)
