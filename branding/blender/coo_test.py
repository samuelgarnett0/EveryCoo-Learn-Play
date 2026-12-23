import sys; sys.path.insert(0, '.')
from toy import *
reset(900, 900, 64); world('#cfe3ee', '#f6eee2', .6)
backdrop('#cfe3ee', '#f3ece0')
bpy.ops.mesh.primitive_plane_add(size=40); finish(bpy.context.object, ('#e9dfcf', 'clay'))
coo((0, 0, 0), 1.0, 0.15)
lights(); camera((0, -6.5, 2.2), (0, 0, 1.05), 55)
render('/tmp/claude-0/s/511487926511/scratchpad/b3d/coo.png')
