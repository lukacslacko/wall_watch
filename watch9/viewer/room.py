"""Bakes the light of a real room for the simulation, as seen from the clock. Needs Blender:

blender -b -P viewer/room.py -- outdir [samples]
Three panoramas (window sky, low sun through the window, evening lamps) that the page mixes.
"""
import bpy, math, random, sys
from mathutils import Vector
args = sys.argv[sys.argv.index("--") + 1:]
out, spp = args[0], int(args[1]) if len(args) > 1 else 256
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
random.seed(4)


def mat(name, col, rough=0.7, metal=0, emit=0, tex=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*col, 1); b.inputs["Emission Strength"].default_value = emit
    if tex == "wood":
        n, l = m.node_tree.nodes, m.node_tree.links
        t, w, r, mp = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeTexNoise"), n.new("ShaderNodeValToRGB"), n.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (0.7, 9, 9); w.inputs["Scale"].default_value = 3; w.inputs["Detail"].default_value = 6
        r.color_ramp.elements[0].color = (*[c * 0.55 for c in col], 1); r.color_ramp.elements[1].color = (*[min(1, c * 1.35) for c in col], 1)
        r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0.35, 0.65
        l.new(t.outputs["Object"], mp.inputs["Vector"]); l.new(mp.outputs[0], w.inputs["Vector"]); l.new(w.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs["Base Color"])
    return m


def box(x0, y0, z0, x1, y1, z1, m, bev=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    o = bpy.context.object; o.scale = (x1 - x0, y1 - y0, z1 - z0); o.data.materials.append(m)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev:
        d = o.modifiers.new("b", "BEVEL"); d.width = bev; d.segments = 4
    return o


def ball(p, r, m, s=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p, segments=48, ring_count=24); o = bpy.context.object; o.scale = s
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o


def cyl(p, r, h, m, r2=None):
    bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r if r2 is None else r2, depth=h, location=p, vertices=48); o = bpy.context.object
    o.data.materials.append(m); bpy.ops.object.shade_smooth_by_angle(); return o


# The clock hangs on the wall y = 0 at x = 0, dial centre 1.55 m up. The room lies towards -y.
wall, trim = mat("wall", (0.72, 0.68, 0.61), 0.9), mat("trim", (0.82, 0.8, 0.76), 0.5)
X0, X1, Y1, H = -3.1, 2.9, -4.8, 2.75
floor = mat("floor", (0.42, 0.25, 0.13), 0.35, tex="wood")
for i in range(40):
    box(X0, Y1 + i * 0.12, -0.02, X1, Y1 + i * 0.12 + 0.117, 0, floor)
box(X0, 0, 0, X1, 0.1, H, wall); box(X1, Y1, 0, X1 + 0.1, 0, H, wall); box(X0, Y1 - 0.1, 0, X1, Y1, H, mat("back", (0.16, 0.26, 0.28), 0.85)); box(X0, Y1, H, X1, 0, H + 0.1, mat("ceil", (0.86, 0.84, 0.8), 0.95))
# window wall on the left: two tall windows with muntins
WIN = [(-0.55, -1.75), (-2.35, -3.55)]
z0, z1 = 0.55, 2.4
edges = [0] + [v for w in WIN for v in w] + [Y1]
for a, b in zip(edges[::2], edges[1::2]):
    box(X0 - 0.25, b, 0, X0, a, H, wall)
for a, b in WIN:
    box(X0 - 0.25, b, 0, X0, a, z0, wall); box(X0 - 0.25, b, z1, X0, a, H, wall); box(X0 - 0.02, b - 0.05, z0 - 0.05, X0 + 0.14, a + 0.05, z0, trim)
    for t in (0, 1 / 2, 1):
        y = a + (b - a) * t; box(X0 - 0.2, y - 0.025, z0, X0 - 0.15, y + 0.025, z1, trim)
    for t in (0, 1 / 3, 2 / 3, 1):
        z = z0 + (z1 - z0) * t; box(X0 - 0.2, b, z - 0.02, X0 - 0.15, a, z + 0.02, trim)
    lin = mat(f"curtain{a}", (0.8, 0.76, 0.68), 0.95)
    for s, y in ((1, a + 0.12), (-1, b - 0.12)):
        for k in range(5):
            cyl((X0 + 0.09 + 0.02 * (k % 2), y + s * (k - 2) * 0.05, 1.33), 0.035, 2.5, lin)
# furniture
teal, oak, dark = mat("sofa", (0.05, 0.16, 0.17), 0.9), mat("oak", (0.5, 0.3, 0.15), 0.4, tex="wood"), mat("dark", (0.04, 0.035, 0.03), 0.4)
box(-0.9, -4.6, 0.12, 1.3, -3.7, 0.45, teal, 0.06); box(-0.9, -4.65, 0.3, 1.3, -4.4, 0.95, teal, 0.08); box(-1.1, -4.6, 0.12, -0.88, -3.7, 0.66, teal, 0.06); box(1.28, -4.6, 0.12, 1.5, -3.7, 0.66, teal, 0.06)
for x, c in ((-0.55, (0.72, 0.4, 0.1)), (0.9, (0.62, 0.55, 0.42))):
    o = box(x - 0.22, -4.4, 0.46, x + 0.22, -4.24, 0.88, mat(f"cush{x}", c, 0.95), 0.08); o.rotation_euler[0] = -0.25
box(-0.35, -3.1, 0.36, 0.85, -2.5, 0.4, oak, 0.01)
for x, y in ((-0.28, -3.03), (0.78, -3.03), (-0.28, -2.57), (0.78, -2.57)):
    cyl((x, y, 0.18), 0.02, 0.36, dark)
box(-1.3, -3.9, 0, 1.8, -1.9, 0.012, mat("rug", (0.36, 0.2, 0.15), 1))
box(0.1, -2.95, 0.4, 0.34, -2.75, 0.43, mat("book", (0.5, 0.1, 0.07), 0.6)); cyl((0.55, -2.75, 0.47), 0.06, 0.14, mat("vase", (0.75, 0.74, 0.7), 0.25), 0.04)
# bookshelf on the right wall
for z in (0.1, 0.5, 0.9, 1.3, 1.7, 2.1):
    box(X1 - 0.32, -3.4, z, X1, -1.5, z + 0.025, oak)
for y in (-3.42, -2.45, -1.5):
    box(X1 - 0.32, y, 0, X1, y + 0.025, 2.15, oak)
cols = [(0.45, 0.07, 0.05), (0.07, 0.13, 0.27), (0.65, 0.53, 0.3), (0.08, 0.2, 0.13), (0.75, 0.7, 0.6), (0.5, 0.26, 0.06), (0.16, 0.05, 0.1), (0.25, 0.35, 0.38)]
bm = [mat(f"b{i}", c, 0.6) for i, c in enumerate(cols)]
for z in (0.125, 0.525, 0.925, 1.325, 1.725):
    y = -3.36
    while y < -1.56:
        w, h = random.uniform(0.018, 0.05), random.uniform(0.2, 0.33)
        if not -2.47 < y < -2.4 and random.random() < 0.93:
            box(X1 - 0.27, y, z, X1 - 0.05, y + w - 0.002, z + h, random.choice(bm))
        y += w
# plant and skirting
box(X0, -0.018, 0, X1, 0, 0.12, trim); cyl((2.45, -0.75, 0.2), 0.17, 0.4, mat("pot", (0.55, 0.52, 0.48), 0.5), 0.21)
leaf = mat("leaf", (0.05, 0.17, 0.05), 0.4)
for i in range(60):
    a, r = random.uniform(0, 6.3), random.uniform(0.05, 0.38); o = ball((2.45 + r * math.cos(a), -0.75 + r * math.sin(a), 0.6 + random.uniform(0, 0.9)), 0.12, leaf, (1, 0.45, 0.06)); o.rotation_euler = (random.uniform(-1, 1), random.uniform(-1, 1), a)
# lamps: a floor lamp by the sofa, a pendant over the table
shade = mat("shade", (0.9, 0.8, 0.62), 0.9)
cyl((2.05, -4.2, 0.75), 0.012, 1.5, dark); cyl((2.05, -4.2, 0.01), 0.15, 0.02, dark)
cyl((0.2, -2.7, 2.4), 0.004, 0.7, dark)

# emitters
sky = mat("sky", (0.72, 0.86, 1.0), 1, emit=1.0)
for a, b in WIN:
    skyplane = box(X0 - 0.42, b - 0.3, z0 - 0.3, X0 - 0.4, a + 0.3, z1 + 0.6, sky); skyplane.name = "sky"; skyplane.visible_shadow = False
bulb = mat("bulb", (1.0, 0.62, 0.3), 1, emit=1.0)
L1 = cyl((2.05, -4.2, 1.6), 0.21, 0.3, bulb, 0.15); L1.name = "lampA"; L2 = ball((0.2, -2.7, 1.95), 0.16, bulb); L2.name = "lampB"
bpy.ops.object.light_add(type="SUN"); sun = bpy.context.object; sun.data.angle = 0.01
sun.rotation_euler = Vector((0.86, -0.12, -0.42)).to_track_quat("-Z", "Y").to_euler()
# picture light above the clock's own wall is added by the page itself

cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
cam.location, cam.rotation_euler = (0, -0.16, 1.5), (math.pi / 2, 0, 0)
cam.data.type = "PANO"
try:
    cam.data.panorama_type = "EQUIRECTANGULAR"
except AttributeError:
    cam.data.cycles.panorama_type = "EQUIRECTANGULAR"
sc.render.engine = "CYCLES"
pr = bpy.context.preferences.addons["cycles"].preferences
try:
    pr.compute_device_type = "METAL"; pr.get_devices()
    for d in pr.devices: d.use = True
    sc.cycles.device = "GPU"
except Exception as e:
    print("CPU render", e)
sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.max_bounces, sc.cycles.diffuse_bounces = spp, True, 10, 8
sc.world = bpy.data.worlds.new("w"); sc.world.use_nodes = True; sc.world.node_tree.nodes["Background"].inputs[1].default_value = 0
sc.render.image_settings.file_format = "HDR"


def shot(name, size, sky_e, sun_e, lamp_e):
    sky.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = sky_e
    bulb.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = lamp_e
    sun.data.energy = sun_e
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = size, size // 2, 100
    sc.render.filepath = f"{out}/{name}.hdr"
    bpy.ops.render.render(write_still=True)


shot("sky", 1024, 10, 0, 0)
shot("sun", 512, 0, 12, 0)
shot("lamp", 512, 0, 0, 18)
