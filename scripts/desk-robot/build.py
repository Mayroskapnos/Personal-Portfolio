"""Rebuild the seated desk model with Blender 5.2 in background mode.

blender --background --factory-startup --python-exit-code 1 --python scripts/desk-robot/build.py

The dimensions below are millimetres. Modeling uses right/up/front axes, then
converts to Blender's Z-up metres. The GLB origin is the centre of the seat.
"""
from collections import defaultdict
from math import cos, pi, sin
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "models" / "desk-robot" / "seated-ag.glb"
F = 2450
V = Vector
T = Matrix.Translation
TAU = pi * 2


def rotation(axis, radians):
    return Matrix.Rotation(radians, 4, axis)


def basis(x, y, z):
    return Matrix((x, y, z)).transposed().to_4x4()


def location(x, y, depth):
    """Unproject one assembly anchor in the approved 1672 by 941 composition."""
    scale = 1 - depth / F
    return V(((x - 836) * scale, (470.5 - y) * scale, depth))


ORIGIN = location(1080, 490, 100)


def at(x, y, depth):
    return location(x, y, depth) - ORIGIN


def frame(x, y, depth, pitch=0, yaw=0, roll=0):
    return (T(at(x, y, depth)) @ rotation("X", pitch) @ rotation("Y", yaw)
            @ rotation("Z", roll) @ Matrix.Scale(1 - depth / F, 4))


def linear(hex_color):
    rgb = bytes.fromhex(hex_color)
    return tuple(((v / 255 + .055) / 1.055) ** 2.4 if v > 10 else v / 3294.6 for v in rgb) + (1,)


def finish(name, color, metal, rough, emit=None, strength=1):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = linear(color)
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    if emit:
        bsdf.inputs["Emission Color"].default_value = linear(emit)
        bsdf.inputs["Emission Strength"].default_value = strength
    return mat


def spill_map(mat, width, height, distance):
    """Bake only the light spill onto the physical glass, independent of the UI."""
    size = 256
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / (size - 1) - .5
    d = distance(x * width, y * height)
    bloom = .65 * np.exp(-d * d / 22) + .18 * np.exp(-d * d / 130)
    # Float-buffer PNGs are packed as raw samples. Encode the linear spill
    # for glTF's sRGB emissive textures before packing, leaving alpha linear.
    rgb = bloom[..., None] * np.array([1., .135, .011], dtype=np.float32)
    srgb = np.where(rgb <= .0031308, 12.92 * rgb, 1.055 * rgb ** (1 / 2.4) - .055)
    pixels = np.dstack((srgb, np.ones_like(x)))
    image = bpy.data.images.new(mat.name + " spill", size, size, alpha=False, float_buffer=True)
    image.pixels.foreach_set(pixels.astype(np.float32).ravel())
    image.pack()
    tree = mat.node_tree
    tex = tree.nodes.new("ShaderNodeTexImage")
    tex.image = image
    shader = tree.nodes.get("Principled BSDF")
    tree.links.new(tex.outputs["Color"], shader.inputs["Emission Color"])
    shader.inputs["Emission Strength"].default_value = 2.4


def eye_distance(x, y):
    dx, dy = np.abs(x) - 23, y + 7
    return np.where(dy >= 0, np.hypot(dx, dy) - 10.5, np.hypot(np.abs(dx) - 10.5, dy))


bpy.ops.wm.read_factory_settings(use_empty=True)
ceramic = finish("Pearl enamel", "d2d3e2", .29, .31)
pearl = finish("Satin porcelain", "e7dfdc", .19, .37)
alloy = finish("Titanium", "615e72", .61, .32)
carbon = finish("Joint graphite", "201c29", .48, .36)
rubber = finish("Soft rubber", "11101a", .06, .55)
seam = finish("Recess", "0e0b15", .28, .46)
brass = finish("Brushed copper", "b66527", .71, .31)
visor = finish("Smoked visor", "080710", .82, .54)
speaker = finish("Ear glass", "20162a", .68, .47)
amber = finish("Amber light guide", "ad4413", .16, .3, "ff6308", 2.8)
hot = finish("Warm LED core", "ffbc57", .05, .28, "ffcb7c", 6.0)
lid = finish("Laptop anodised aluminium", "635261", .35, .39)
badge = finish("Pearl inlay", "ece5ed", .21, .36, "e3bbc9", .35)
spill_map(visor, 120, 94, eye_distance)
spill_map(speaker, 58, 58, lambda x, y: np.hypot(x, y) - 21.2)

# Batch rigid surfaces by assembly and finish. The laptop remains an independent
# hierarchy and can be removed or repositioned without editing the character.
surfaces = defaultdict(lambda: ([], [], []))
assembly = "Robot"
head_frame = frame(1076, 337, 150, .235, -.53, .235)
# Bind frames are in the same model space as the original authored surfaces.
# The eye pivot follows the local axes of the visor, centred on the two arcs.
pivots = {
    "Robot": (None, Matrix.Identity(4)),
    "Laptop": (None, Matrix.Identity(4)),
    "TorsoPivot": ("Robot", T(at(1096, 476, 64))),
    "HeadPivot": ("TorsoPivot", T(at(1085, 370, 135))),
    "EyesPivot": ("HeadPivot", head_frame @ T((0, -4.5 - 1.75, 69.1))),
}


def emit(matrix, material, verts, faces, uv_size=None):
    points, polygons, uvs = surfaces[assembly, material]
    offset = len(points)
    for point in verts:
        x, y, z = matrix @ V(point)
        points.append((x * .001, -z * .001, y * .001))
        if uv_size:
            uvs.append((point[0] / uv_size[0] + .5, point[1] / uv_size[1] + .5))
    polygons.extend(tuple(offset + i for i in face) for face in faces)


def connect(count, layers, closed=False):
    faces = []
    for j in range(layers if closed else layers - 1):
        a = j * count
        b = (j + 1) % layers * count
        for i in range(count):
            k = (i + 1) % count
            faces.append((a + i, a + k, b + k, b + i))
    if not closed:
        faces.append(tuple(reversed(range(count))))
        faces.append(tuple(range((layers - 1) * count, layers * count)))
    return faces


def panel(matrix, mat, sections, steps=7, uv=None):
    """A shell with independently rounded outlines at each station along Z."""
    verts = []
    for z, w, h, r in sections:
        for index, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for i in range(steps + 1):
                angle = (index + i / steps) * pi / 2
                verts.append((sx * (w - r) + r * cos(angle), sy * (h - r) + r * sin(angle), z))
    emit(matrix, mat, verts, connect(4 * (steps + 1), len(sections)), uv)


def lathe(matrix, mat, profile, segments=28, uv=None):
    verts = [(r * cos(TAU * i / segments), r * sin(TAU * i / segments), z)
             for z, r in profile for i in range(segments)]
    emit(matrix, mat, verts, connect(segments, len(profile)), uv)


def ball(matrix, mat, radii, segments=20, rings=12):
    m = matrix @ Matrix.Diagonal((*radii, 1))
    lathe(m, mat, [(-cos(pi * i / rings), max(.015, sin(pi * i / rings))) for i in range(rings + 1)], segments)


def axial(a, b):
    z = (b - a).normalized()
    right = V((1, 0, 0)) if abs(z.x) < .96 else V((0, 1, 0))
    y = z.cross(right).normalized()
    return T(a) @ basis(y.cross(z), y, z)


def tube(matrix, mat, path, radius, sides=8, closed=False):
    path = [V(p) for p in path]
    verts = []
    normal = V((0, 0, 1))
    for i, p in enumerate(path):
        before = path[i - 1] if i or closed else p
        after = path[(i + 1) % len(path)] if i + 1 < len(path) or closed else p
        tangent = (after - before).normalized()
        if abs(normal.dot(tangent)) > .99:
            normal = V((1, 0, 0))
        x = normal.cross(tangent).normalized()
        normal = tangent.cross(x)
        verts.extend(p + radius * (cos(TAU * j / sides) * x + sin(TAU * j / sides) * normal)
                     for j in range(sides))
    emit(matrix, mat, verts, connect(sides, len(path), closed))


def ring(matrix, mat, depth, radius, width, count=48):
    tube(matrix, mat, [(radius * cos(TAU * i / count), radius * sin(TAU * i / count), depth)
                       for i in range(count)], width, closed=True)


def logo(matrix, mat):
    # Individually drawn strokes keep both AG marks crisp at the locked camera.
    tube(matrix, mat, [(-12, -6.5, 0), (-7.3, 6, 0), (-5.8, 6, 0), (-1, -6.5, 0)], 1.28)
    tube(matrix, mat, [(-10, -2, 0), (-3, -2, 0)], 1.18)
    arc = [(6.4 + 5.9 * cos(.74 + 5.58 * i / 30), 6.2 * sin(.74 + 5.58 * i / 30), 0)
           for i in range(31)]
    tube(matrix, mat, arc + [(6.3, 0, 0)], 1.23)


def helmet():
    global assembly
    assembly = "HeadPivot"
    head = head_frame
    # Two radiused crown mouldings with a recessed circumferential trim channel.
    panel(head, ceramic, [(-62, 33, 25, 19), (-60, 49, 39, 27), (-55, 60, 48, 34),
                          (-47, 68, 56, 38), (-36, 74, 62, 40), (-24, 76, 64.7, 42),
                          (-15, 76.6, 65.5, 42), (-13, 76, 65, 42)], 11)
    panel(head, seam, [(-14, 75.8, 64.8, 41), (-9, 75.8, 64.8, 41)], 11)
    panel(head, amber, [(-12.2, 76.1, 65, 41), (-10.9, 76.1, 65, 41)], 11)
    panel(head, ceramic, [(-10, 76, 65, 42), (-8, 76.8, 65.6, 42), (5, 77, 65.9, 42),
                          (18, 76, 65, 40), (30, 74, 63, 37), (39, 71, 60, 32),
                          (48, 67, 55, 27), (54, 63.5, 51, 24), (58, 59, 47, 21),
                          (60, 53, 42, 19), (61, 43, 35, 18)], 12)
    glass = head @ T((0, -4.5, 0))
    panel(glass, carbon, [(47, 62.5, 47.5, 21), (55, 62.4, 47.2, 20.8),
                          (60, 61.5, 46, 20), (62, 60.5, 45, 19.5)], 10)
    panel(glass, brass, [(59, 61, 45.7, 20), (61, 61.1, 45.5, 20),
                         (63.8, 59.3, 43.8, 18.5), (64, 58, 43, 18)], 10)
    panel(glass, visor, [(62, 59.9, 44.6, 19), (64, 59, 44, 18.5), (65.5, 57, 42, 17.5),
                         (67, 52, 38, 17), (68, 43, 29, 15), (68.5, 29, 20, 12)], 12, (120, 94))
    for sign in (-1, 1):
        assembly = "EyesPivot"
        arc = [(23 * sign + 10.5 * cos(i * pi / 20), -7 + 10.5 * sin(i * pi / 20), 69.1)
               for i in range(21)]
        tube(glass, amber, arc, 2.52, 10)
        tube(glass, hot, [(x, y, z + 1.14) for x, y, z in arc], 1.94, 10)
        for end in (arc[0], arc[-1]):
            ball(glass @ T(end) @ T((0, 0, 1.14)), hot, (1.96, 1.96, 1.96), 10, 6)
        assembly = "HeadPivot"
        ear = head @ T((sign * 68, -11, 6)) @ rotation("Y", sign * 1.47)
        lathe(ear, carbon, [(-4, 26), (0, 31), (3, 32), (8, 32), (10, 30), (11, 29)], 44)
        lathe(ear, alloy, [(8, 29), (10, 30), (14, 30), (17, 29), (19, 27)], 44)
        lathe(ear, speaker, [(17, 27.5), (19, 27.5), (21, 26), (22, 23), (22.5, 17), (23, 12)],
              48, (58, 58))
        ring(ear, seam, 6.5, 31.7, .85)
        ring(ear, amber, 22.4, 21.2, 2.45)
        ring(ear, hot, 24, 21.2, 1.4)


def torso():
    global assembly
    assembly = "TorsoPivot"
    body = frame(1091, 443, 94, .08, -.43, .04)
    neck = axial(at(1091, 419, 96), at(1083, 388, 133))
    lathe(neck, carbon, [(0, 18), (3, 21), (11, 21), (13, 18), (51, 17)])
    ring(neck, brass, 16, 17, 1.3, 30)
    panel(body, carbon, [(-35, 29, 33, 17), (-26, 42, 37, 19), (17, 41, 36, 16)])
    panel(body, pearl, [(-17, 42.8, 36, 17), (-13, 43.5, 37, 19), (11, 43, 37, 18),
                        (22, 41, 36, 17), (30, 37, 33, 15), (34, 30, 30, 13),
                        (35.5, 20, 25, 10)])
    logo(body @ T((-3, 7, 36.2)), seam)
    assembly = "Robot"
    pelvis = frame(1096, 476, 64, 0, -.32)
    panel(pelvis, carbon, [(-29, 33, 10, 8), (-18, 44, 13, 11), (19, 44, 13, 11),
                           (29, 36, 11, 9)])
    for sign in (-1, 1):
        joint = pelvis @ T((sign * 42, -1, 0)) @ rotation("Y", sign * pi / 2)
        lathe(joint, alloy, [(-3, 12), (4, 12), (6, 10)])
        ring(joint, seam, 6, 8, 1.2, 24)


def leg(x, hip_x, depth):
    knee = at(x, 497, depth)
    hip = at(hip_x, 481, 71)
    thigh = axial(hip, knee)
    length = (knee - hip).length
    lathe(thigh, carbon, [(0, 13), (length, 14)])
    lathe(thigh, ceramic, [(7, 13), (10, 16), (length - 23, 16.5), (length - 19, 15)])
    ball(T(knee), carbon, (20, 15, 16))
    pin = T(knee) @ rotation("Y", pi / 2)
    lathe(pin, carbon, [(-21, 8), (-19, 11), (19.5, 11), (21.5, 8)])
    lathe(pin, alloy, [(21, 7), (22, 6), (22.5, 5)])
    ankle = at(x - 17, 541, depth + 20)
    shin = axial(knee, ankle)
    length = (ankle - knee).length
    lathe(shin, ceramic, [(-14, 6), (-12, 11), (-8, 15), (-4, 17), (2, 18),
                          (length - 7, 19.5), (length - 1, 19.6), (length, 18.5)], 32)
    ring(shin, alloy, 3.2, 17.8, .45, 28)
    ring(shin, pearl, length - 5, 19.35, .48, 28)
    lathe(shin, seam, [(length - .5, 18.5), (length + 3, 18.5), (length + 6, 16)])
    # A two-piece shoe, rolled outward with the foot hanging from the ankle.
    foot = frame(x - 21, 552, depth + 28, .34, -.46, -.28) @ rotation("X", -pi / 2)
    panel(foot, rubber, [(-11, 17, 23, 14), (-10, 21, 27, 16), (-7, 22, 28, 17),
                         (-5, 21.7, 27.5, 17)])
    panel(foot, alloy, [(-5.4, 21, 27, 16), (-3, 21.5, 27.4, 16), (2, 21, 25.5, 16),
                        (7, 19, 22, 15), (11, 16, 18, 14), (13, 13, 15, 12)])
    panel(foot, carbon, [(-5.5, 21.8, 27.4, 17), (-4, 21.8, 27.5, 17)], 6)


def laptop():
    global assembly
    assembly = "Laptop"
    hinge = at(1015, 481, 239)
    right = V((.84, .046, .54)).normalized()
    front = right.cross(V((0, 1, 0))).normalized()
    deck = T(hinge) @ basis(right, front.cross(right), front)
    # The lid angle, hinge, keyboard and palms share a single mechanical frame.
    up = at(978, 402, 289) - hinge
    up = (up - right * up.dot(right)).normalized()
    lid_frame = T(hinge) @ basis(right, up, right.cross(up)) @ T((0, 43.5, 0))
    panel(lid_frame, lid, [(-2, 48, 41.5, 4), (-1, 50, 43, 4.5), (1.2, 50, 43, 4.5),
                           (2.1, 49.5, 42.5, 4.5), (2.4, 48.5, 41.5, 4)], 5)
    panel(lid_frame, alloy, [(-.6, 50.2, 43.1, 4.5), (.25, 50.2, 43.1, 4.5)], 5)
    panel(lid_frame, seam, [(-2.2, 46, 39, 3), (-1.9, 46, 39, 3)], 3)
    logo(lid_frame @ T((0, 0, 2.8)) @ Matrix.Scale(.88, 4), badge)
    base = deck @ T((0, 0, -39)) @ rotation("X", -pi / 2)
    panel(base, lid, [(-3, 48, 37, 3), (-1.8, 50, 39, 3), (2, 50, 39, 3), (3, 49, 38, 3)], 4)
    panel(base, alloy, [(1.2, 50.2, 39.2, 3), (1.8, 50.2, 39.2, 3)], 4)
    hinge_bar = deck @ rotation("Y", pi / 2)
    lathe(hinge_bar, carbon, [(-46, 2.1), (46, 2.1)], 12)
    for row in range(5):
        for col in range(12):
            key = base @ T(((col - 5.5) * 7.3, 18 - row * 8, 3.1))
            panel(key, rubber, [(0, 3.25, 3.55, .7), (.8, 3.12, 3.4, .65)], 1)
    panel(base @ T((0, -26, 3.05)), alloy, [(0, 16, 7, 1), (.15, 16, 7, 1)], 2)
    assembly = "Robot"
    return deck


def arm(deck, side):
    near = side > 0
    shoulder = at(1130, 425, 111) if near else at(1055, 428, 81)
    elbow = at(1146, 458, 146) if near else at(1030, 454, 117)
    hand = deck @ T((side * 27, 12.5, -46))
    wrist = hand @ V((side * 10, 0, -7))
    ball(T(shoulder), carbon, (17, 18, 17))
    cap = T(shoulder) @ rotation("Y", side * 1.28)
    lathe(cap, alloy, [(7, 16), (10, 15.5), (14, 13), (17, 9), (18, 5)])
    upper = axial(shoulder, elbow)
    length = (elbow - shoulder).length
    lathe(upper, rubber, [(4, 10), (length, 11)])
    lathe(upper, ceramic, [(10, 11), (14, 12.5), (length - 13, 12), (length - 9, 11)])
    ball(T(elbow), carbon, (13, 13, 13))
    pin = T(elbow) @ rotation("Y", side * 1.25)
    lathe(pin, alloy, [(9, 8), (12, 7), (14, 5)], 20)
    lower = axial(elbow, wrist)
    length = (elbow - wrist).length
    lathe(lower, carbon, [(1, 11), (length, 10)])
    lathe(lower, ceramic, [(5, 11.5), (8, 14), (13, 15.2), (length - 9, 14.6),
                           (length - 4, 14), (length - 3, 12)])
    ring(lower, brass, length - 3, 12.8, .85, 24)
    ball(T(wrist), rubber, (10, 10, 10))
    ball(hand, alloy, (11, 6.5, 9))
    for finger in range(4):
        x = side * (finger - 1.5) * 5.15
        reach = (13, 16, 15, 11)[finger]
        start = V((x, 1, 4))
        mid = V((x - side, -.4, reach - 1))
        tip = V((x - side * 1.5, -6.5, reach + 3))
        for a, b in ((start, mid), (mid, tip)):
            length = (b - a).length
            lathe(hand @ axial(a, b), carbon, [(0, 1.9), (1, 2.45), (length - 1, 2.27),
                                               (length, 1.9)], 10)
        ball(hand @ T(mid), alloy, (2.16, 2.16, 2.16), 10, 6)
        ball(hand @ T(tip), rubber, (2.24, 2.15, 2.3), 10, 6)
    tube(hand, carbon, [(-side * 6, 0, -1), (-side * 11, -1, 2), (-side * 14, -5, 7)], 3, 10)
    ball(hand @ T((-side * 14, -5, 7)), rubber, (3, 3, 3), 10, 6)


def export():
    parents = {}
    bind = {}
    axes = basis((1, 0, 0), (0, 0, 1), (0, -1, 0))
    for label, (parent, model_frame) in pivots.items():
        bind[label] = axes @ model_frame @ axes.inverted()
        bind[label].translation *= .001
        parents[label] = bpy.data.objects.new(label, None)
        bpy.context.collection.objects.link(parents[label])
        if parent:
            parents[label].parent = parents[parent]
            parents[label].matrix_basis = bind[parent].inverted() @ bind[label]
    for (name, mat), (verts, faces, uvs) in surfaces.items():
        mesh = bpy.data.meshes.new(f"{name} {mat.name}")
        mesh.from_pydata(verts, [], faces)
        mesh.update()
        if uvs:
            assert len(uvs) == len(verts)
            layer = mesh.uv_layers.new(name="Light spill")
            for loop in mesh.loops:
                layer.data[loop.index].uv = uvs[loop.vertex_index]
        mesh.materials.append(mat)
        for poly in mesh.polygons:
            poly.use_smooth = True
        obj = bpy.data.objects.new(mesh.name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.parent = parents[name]
        # Rigid inverse bind: leave every vertex, normal and UV untouched.
        obj.matrix_basis = bind[name].inverted()
    OUT.parent.mkdir(exist_ok=True, parents=True)
    result = bpy.ops.export_scene.gltf(
        filepath=str(OUT), export_format="GLB", export_yup=True, export_animations=False,
        export_cameras=False, export_lights=False, export_extras=False, export_tangents=False,
    )
    assert "FINISHED" in result and OUT.stat().st_size > 0
    print(f"Seated AG exported to {OUT}, {OUT.stat().st_size:,} bytes")


helmet()
torso()
leg(1019, 1068, 155)
leg(1075, 1116, 170)
keyboard = laptop()
arm(keyboard, -1)
arm(keyboard, 1)
export()
