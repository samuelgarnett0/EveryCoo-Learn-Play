import sys; sys.path.insert(0, '.')
from toy import *
reset(1600, 720, 96)
world('#cfe3ee', '#f3ece0', .9)
backdrop('#9fc6df', '#f3ead6', loc=(0, 30, -2), size=(140, 50))
ground_hills()
# path
bpy.ops.mesh.primitive_plane_add(size=1, location=(0.6, -1.4, .005)); p = bpy.context.object; p.scale = (1.3, 4, 1); p.rotation_euler = (0, 0, -.25); finish(p, ('#e8d7b4', 'clay'))
coo((-4.3, -.4, 0), 1.25, .35)
block((-1.3, .1, 0), SKYBLUE, 'A', .62, .1); block((-.6, .15, 0), PEACH, 'B', .62, -.12); block((-.98, .14, .62), SAGE, 'C', .62, .3)
toycar((1.55, .05, 0), RED, .75, -.25); ball((2.45, -.3, 0), .7)
trunk((4.3, .3, 0), .95, -.35)
for (x, y, sc) in ((-6.5, 3.5, 1.2), (6.8, 3, 1.3), (7.8, 5, 1.0), (-2, 9, 1.1), (4, 10, 1.0)): tree((x, y, 0), sc)
for x, y in ((-3, -2.6), (-2.2, -3), (2.8, -2.6), (5.4, -2.2), (-5.8, -2.5), (6.2, -2.8)): flower((x, y, 0), '#fffaf2' if x > 0 else DUSTY, 1.3)
cloud((-6, 22, 9), 2.2); cloud((4, 24, 11), 1.6); cloud((12, 22, 8), 1.4)
bpy.ops.object.light_add(type='SUN'); sun = bpy.context.object; sun.data.energy = 2.2; sun.data.angle = .25; sun.rotation_euler = (math.radians(50), 0, math.radians(35)); sun.data.color = hexc('#fff1d8')[:3]
lights(energy=.6)
camera((0, -11.5, 3.2), (0, 2, 1.25), 38)
render('/tmp/claude-0/s/511487926511/scratchpad/b3d/home.png')
