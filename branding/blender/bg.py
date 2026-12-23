import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toy import *
night = len(sys.argv) > 2 and sys.argv[2] == 'night'
reset(1600, 900, 64)
if night:
    world('#2a3550', '#3a4766', .25); backdrop('#1d2740', '#4a5874', loc=(0, 40, -2), size=(200, 70))
else:
    world('#cfe3ee', '#f3ece0', .9); backdrop('#86b9de', '#f3ead8', loc=(0, 40, -2), size=(200, 70))
G = GRASS if not night else '#6f8a78'
bpy.ops.mesh.primitive_plane_add(size=120, location=(0, 20, 0)); finish(bpy.context.object, (G, 'clay'))
hills = ((-16, 26, 12, 5, 3.4, '#b6d0a4'), (2, 30, 16, 5, 4.2, '#bcd3ad'), (18, 25, 12, 5, 3.2, '#b6d0a4'),
         (-8, 16, 9, 4, 1.6, '#a8c896'), (10, 15, 10, 4, 1.9, '#a5c692'), (24, 12, 8, 4, 1.4, '#a8c896'))
for x, y, rx, ry, rz, col in hills:
    if night:
        r, g, b, _ = hexc(col); col = '#%02x%02x%02x' % tuple(int(255 * ((v * .45) ** (1 / 2.2))) for v in (r * .8, g * .85, b * 1.1))
    sphere((x, y, 0), 1, (col, 'clay'), scale=(rx, ry, rz))
# big tree with a swing, left
with Rec() as r:
    cyl((0, 0, 1.6), .38, 3.2, ('#a9784f', 'clay'), bevel=.1, r2=.26)
    cyl((-.6, 0, 3.0), .14, 1.6, ('#a9784f', 'clay'), rot=(0, -.8, 0), bevel=.04)
    cyl((.9, 0, 3.0), .14, 2.0, ('#a9784f', 'clay'), rot=(0, 1.0, 0), bevel=.04)
    for (x, y, z, rr) in ((0, 0, 4.4, 1.9), (-1.6, .2, 3.9, 1.3), (1.7, .1, 3.9, 1.4), (.6, -.8, 3.7, 1.2), (-.8, -.7, 4.8, 1.1), (1.0, .4, 5.0, 1.2), (2.6, .2, 3.4, .9)):
        sphere((x, y, z), rr, ('#8db57a' if not night else '#4e6a58', 'clay'))
    sphere((-.4, -1.0, 4.4), .7, ('#a4c98f' if not night else '#5c7a66', 'clay'))
    for x in (1.7, 2.7):
        cyl((x, -.2, 2.0), .025, 2.6, ('#d8c4a0', 'clay'), bevel=0)
    rbox((2.2, -.2, .7), (1.3, .45, .12), ('#b98250', 'clay'), bevel=.04)
group(r.objs, (-9.2, 7, 0), (0, 0, .15), 1.0)
# rainbow, right, half sunk into the hills
if not night:
    for i, c in enumerate(('#e7a3a3', '#f2c48e', '#f3e08f', '#b7d7a0', '#9fc3e3', '#b8a7d8')):
        torus((12.5, 22, -1), 7.2 - i * .55, .3, (c, 'clay'), rot=(math.pi / 2, 0, 0))
else:
    sphere((11, 30, 12), 1.3, ('#f6edd6', 'emit'))
    for (x, z, rr) in ((-14, 15, .07), (-6, 17, .05), (2, 19, .06), (6, 14, .05), (16, 18, .07), (-10, 11, .04), (20, 13, .05), (-18, 19, .05), (0, 13, .04)):
        sphere((x, 34, z), rr * 3, ('#fff6dc', 'emit'))
# clouds
for (x, z, s_) in ((-12, 13, 2.6), (4, 15, 2.0), (15, 12.5, 2.2)):
    cloud((x, 34, z), s_)
# flowers along the front
import random; random.seed(4)
for i in range(40):
    x = random.uniform(-13, 13); y = random.uniform(-1.5, 3)
    if -6 < x < 6 and y < 1.5: continue
    flower((x, y, 0), random.choice(['#fffaf2', DUSTY, BUTTER, LILAC, '#9fc3e3']) if not night else random.choice(['#c9c4d6', '#a796b8']), 1.6)
bpy.ops.object.light_add(type='SUN'); sun = bpy.context.object
sun.data.energy = 2.4 if not night else .35; sun.data.angle = .3; sun.rotation_euler = (math.radians(52), 0, math.radians(-30))
sun.data.color = hexc('#fff1d8' if not night else '#b9c8ff')[:3]
lights(energy=.5 if not night else .12)
camera((0, -13, 2.6), (0, 6, 2.2), 30)
render(sys.argv[1])
