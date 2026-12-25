# Kota malam: rumah berpapan, genteng, jendela berbingkai, jalan basah, pohon, lampu, langit, dan pemrosesan akhir.
from rob import *
def box(name, c, s, m, bev=.03, par=None, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c); o = bpy.context.object; o.name = name; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if rot: o.rotation_euler = rot
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = min(bev, min(s) * .3); b.segments = 2; o.data.shade_smooth(); b.harden_normals = True
    o.data.materials.append(m); o.parent = par; return o
def noisy(name, c1, c2, scale, rough=(.6, .9), bump=.15, detail=6, wet=0.):
    m = bpy.data.materials.get(name)
    if m: return m
    m = mat(name); nt = m.node_tree; p = nt.nodes['Principled BSDF']; tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*lin(c1), 1); r.color_ramp.elements[1].color = (*lin(c2), 1); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .68; nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], p.inputs['Base Color'])
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; nt.links.new(n.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], p.inputs['Normal'])
    n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = .22 if wet else scale * .3; nt.links.new(tc.outputs['Object'], n2.inputs['Vector']); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .42; mr.inputs['From Max'].default_value = .6; mr.inputs['To Min'].default_value = rough[0]; mr.inputs['To Max'].default_value = rough[1]; nt.links.new(n2.outputs[0], mr.inputs[0]); nt.links.new(mr.outputs[0], p.inputs['Roughness']); return m
def siding(h):
    n = 'papan' + h; m = bpy.data.materials.get(n)
    if m: return m
    m = mat(n, lin(h), .62); nt = m.node_tree; p = nt.nodes['Principled BSDF']; tc = nt.nodes.new('ShaderNodeTexCoord'); w = nt.nodes.new('ShaderNodeTexWave'); w.wave_profile = 'SAW'; w.bands_direction = 'Z'; w.inputs['Scale'].default_value = .85; nt.links.new(tc.outputs['Object'], w.inputs[0]); b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = .08; nt.links.new(w.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], p.inputs['Normal'])
    mx = nt.nodes.new('ShaderNodeValToRGB'); c = lin(h); mx.color_ramp.elements[0].color = (*[v * .45 for v in c], 1); mx.color_ramp.elements[0].position = 0; mx.color_ramp.elements[1].position = .12; mx.color_ramp.elements[1].color = (*c, 1); nt.links.new(w.outputs[0], mx.inputs[0]); nt.links.new(mx.outputs[0], p.inputs['Base Color']); return m
def rumah(name, x, y, yaw, wall, roof, nyala=1., w=7.6, d=6.4, h=5.2):
    """Muka rumah menghadap -y sebelum diputar. Mengembalikan material jendela supaya bisa dinyalakan."""
    e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e); Wm, Tr, Rf = siding(wall), M('#f3efe6', .55), M(roof, .7); wins = []
    box('plint', (0, 0, .3), (w + .3, d + .3, .6), noisy('batu', '#6d6a72', '#95919a', 5), .05, e); box('dinding', (0, 0, .6 + h / 2), (w, d, h), Wm, .02, e); H = .6 + h; rh = 2.9
    for sx in (-1, 1):                                        # atap pelana dengan deret genteng
        L = math.hypot(w / 2 + .7, rh); a = math.atan2(rh, w / 2 + .7); n = 9
        for i in range(n): k = (i + .5) / n; box('genteng', (sx * (w / 2 + .7) * (1 - k), 0, H - .25 + rh * k + .12), (L / n * 1.28, d + 1.3, .15), Rf, .05, e, (0, sx * (a - .07), 0))
        for z in range(1, 6): box('sudut', (sx * (w / 2), -d / 2, .6 + z * h / 5 - h / 10), (.32, .32, h / 5 - .05), Tr, .03, e)
    box('bubung', (0, 0, H + rh + .02), (.5, d + 1.4, .26), M(roof, .6), .08, e)
    for yy in (-d / 2, d / 2): obj('segitiga', [(-w / 2, yy, H), (w / 2, yy, H), (0, yy, H + rh - .3)], [(0, 1, 2)], Wm).parent = e
    for sx in (-1, 1): box('lis', (sx * (w / 4 + .33), -d / 2 - .62, H + rh / 2 - .22), (math.hypot(w / 2 + .7, rh), .14, .36), Tr, .03, e, (0, sx * math.atan2(rh, w / 2 + .7), 0))
    def win(cx, cz, ww=1.35, hh=1.6, side=0):
        m = mat(f'{name}_jendela{len(wins)}', lin('#1b2c4d'), .12, coat=1.); p = m.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value = (*lin('#ffb347'), 1); p.inputs['Emission Strength'].default_value = 2.6 * nyala; wins.append(m); y0 = -d / 2 - .02
        g = bpy.data.objects.new('w', None); bpy.context.scene.collection.objects.link(g); g.parent = e
        if side: g.location = (side * w / 2, cx, 0); g.rotation_euler.z = side * math.pi / 2; cx = 0; y0 = -.02
        box('kaca', (cx, y0, cz), (ww, .06, hh), m, 0, g); [box('kus', (cx + sx * (ww / 2 + .08), y0 - .06, cz), (.17, .2, hh + .34), Tr, .03, g) for sx in (-1, 1)]; [box('kus', (cx, y0 - .06, cz + sz * (hh / 2 + .08)), (ww + .5, .24 + (.14 if sz < 0 else 0), .17), Tr, .03, g) for sz in (-1, 1)]
        box('palang', (cx, y0 - .05, cz), (.09, .1, hh), Tr, .01, g); box('palang', (cx, y0 - .05, cz + .1), (ww, .1, .09), Tr, .01, g)
        if not side: [box('daun', (cx + sx * (ww / 2 + .44), y0 - .05, cz), (.5, .1, hh + .2), M(roof, .6), .03, g) for sx in (-1, 1)]
    win(-2.2, 2.35); win(2.2, 2.35); win(-2.2, 4.7, 1.35, 1.3); win(2.2, 4.7, 1.35, 1.3); win(0, 4.7, 1.1, 1.3); win(0, 2.6, side=1); win(0, 2.6, side=-1)
    box('pintu', (0, -d / 2 - .06, 1.85), (1.35, .14, 2.5), M('#8c3b2b', .45), .03, e); [box('panel', (sx * .3, -d / 2 - .15, z), (.42, .06, .8), M('#74301f', .5), .03, e) for sx in (-1, 1) for z in (1.35, 2.45)]; [box('kus', (sx * .79, -d / 2 - .08, 1.9), (.2, .22, 2.75), Tr, .03, e) for sx in (-1, 1)]; box('kus', (0, -d / 2 - .08, 3.2), (1.8, .26, .24), Tr, .03, e)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.08, location=(.5, -d / 2 - .2, 1.8)); k = bpy.context.object; k.parent = e; k.data.materials.append(M('#d9a441', .25, metal=1.))
    box('teras', (0, -d / 2 - .95, .42), (3.6, 1.9, .22), M('#a9764c', .6), .03, e); box('tangga', (0, -d / 2 - 2.1, .2), (2.2, .5, .22), M('#a9764c', .6), .03, e); [box('tiang', (sx * 1.6, -d / 2 - 1.75, 1.95), (.2, .2, 2.9), Tr, .03, e) for sx in (-1, 1)]; box('kanopi', (0, -d / 2 - .95, 3.5), (4.0, 2.2, .18), Rf, .05, e, (.12, 0, 0))
    box('cerobong', (w * .27, .6, H + rh * .8), (.8, .8, 2.3), noisy('bata', '#7a3326', '#a14a35', 7), .04, e); box('cerobong2', (w * .27, .6, H + rh * .8 + 1.2), (1.0, 1.0, .22), M('#5e5a60', .8), .04, e)
    r = random.Random(name)
    for bx in (-3.1, -1.9, 1.9, 3.1): semak(bx, -d / 2 - .75, .55 + r.random() * .2, e, r)
    if nyala: q = bpy.data.objects.new('lt', bpy.data.lights.new('lt', 'POINT')); q.data.energy = 90 * nyala; q.data.color = (1, .62, .28); q.data.shadow_soft_size = .6; q.location = (0, -d / 2 - 1.9, 2.8); q.parent = e; bpy.context.scene.collection.objects.link(q); q.name = name + '_lampu'
    e.location = (x, y, .12); e.rotation_euler.z = math.radians(yaw); return wins
def semak(x, y, s, par, r, col=('#1f5a2c', '#3f8f3a')):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=s, location=(x, y, s * .75)); o = bpy.context.object; sd = r.random() * 99
    for v in o.data.vertices: v.co *= 1 + .22 * noise.noise(v.co * 2.6 / s * .6 + Vector((sd, 0, 0)))
    o.data.shade_smooth(); o.data.materials.append(noisy('daun' + col[0], *col, 6, (.6, .8), .5)); o.parent = par; return o
def pohon(x, y, s=1., sd=0, col=('#1d5230', '#3b8a3c')):
    r = random.Random(sd); e = bpy.data.objects.new('pohon', None); bpy.context.scene.collection.objects.link(e)
    bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=.42, radius2=.2, depth=3.4, location=(0, 0, 1.7)); t = bpy.context.object; t.data.shade_smooth(); t.data.materials.append(noisy('kulit', '#3d2718', '#6b4428', 6, bump=.6)); t.parent = e
    for i, (dx, dy, z, q) in enumerate([(0, 0, 4.7, 1.65), (.95, .2, 4.0, 1.15), (-.95, -.1, 4.15, 1.2), (.15, -.9, 4.0, 1.1), (-.1, .9, 4.2, 1.1), (.3, .1, 5.7, 1.1)]): o = semak(dx, dy, q, e, r, col); o.location.z = z
    e.location = (x, y, .1); e.scale = (s, s, s); e.rotation_euler.z = r.random() * 6
def lampu(x, y, on=True):
    I = M('#20242e', .4, metal=.7); sg = -1 if x > 0 else 1
    for z, a, b, h in ((.2, .3, .26, .4), (2.6, .1, .08, 4.8), (5.0, .16, .16, .15)): bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=a, radius2=b, depth=h, location=(x, y, z + .12)); o = bpy.context.object; o.data.shade_auto_smooth() if hasattr(o.data, 'shade_auto_smooth') else None; o.data.materials.append(I)
    box('lengan', (x + sg * .5, y, 5.15), (1.1, .1, .1), I, .02); box('tudung', (x + sg * 1.05, y, 5.12), (.62, .62, .16), I, .05); box('kacalampu', (x + sg * 1.05, y, 4.86), (.4, .4, .38), M('#ffcf87', .3, emit=14., emitc=lin('#ffb55a')) if on else M('#39404f', .2), .06)
    if on: q = bpy.data.objects.new('lp', bpy.data.lights.new('lp', 'POINT')); q.data.energy = 420; q.data.color = (1, .66, .34); q.data.shadow_soft_size = .25; q.location = (x + sg * 1.05, y, 4.5); bpy.context.scene.collection.objects.link(q)
def pagar(x, y0, y1):
    m = M('#efeae0', .6); n = int((y1 - y0) / .42); bm = bmesh.new()
    for i in range(n):
        y = y0 + i * .42; q = [(x - .04, y - .12, .1), (x + .04, y - .12, .1), (x + .04, y + .12, .1), (x - .04, y + .12, .1)]; v = [bm.verts.new(c) for c in q] + [bm.verts.new((c[0], c[1], 1.05)) for c in q] + [bm.verts.new((x - .04, y, 1.22)), bm.verts.new((x + .04, y, 1.22))]
        [bm.faces.new([v[j] for j in f]) for f in ((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 9, 8), (6, 7, 8, 9), (5, 6, 9), (7, 4, 8))]
    from_bm('pagar', bm, m); [box('palangpagar', (x + .06, (y0 + y1) / 2, z), (.06, y1 - y0, .13), m, .01) for z in (.42, .85)]
def bangun(gelap=None, bulan=(-.75, -.55, .8), kabut=.0045, ujung=True):
    """gelap = indeks rumah yang mati lampunya. Rumah: 0..3 kanan (+x), 4..7 kiri. Mengembalikan daftar material jendela per rumah."""
    sc = bpy.context.scene; G = noisy('rumput', '#1f4d25', '#356f2f', 3.5, (.8, .95), .4)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=60, y_subdivisions=60, size=340, location=(0, 60, 0)); g = bpy.context.object; g.data.materials.append(G)
    for v in g.data.vertices:
        w = abs(v.co.x); far = max(0, (w - 26) / 40) + max(0, (v.co.y + 60 - 105) / 45); v.co.z = min(1, far) * (6 + 7 * noise.noise(Vector((v.co.x * .03, v.co.y * .03, 2)))) * min(2.4, 1 + far * .4)
    g.data.shade_smooth()
    box('jalan', (0, 40, .02), (9, 190, .08), noisy('aspal', '#15171d', '#2a2d36', 26, (.10, .5), .22, 8, wet=1.), 0)
    [box('marka', (0, -40 + i * 5.2, .075), (.24, 2.3, .012), M('#e9b93a', .5), 0) for i in range(30)]
    pav = noisy('trotoar', '#77747f', '#9a97a2', 9, (.25, .75), .12, wet=1.)
    for sx in (-1, 1):
        box('kansteen', (sx * 4.62, 40, .1), (.28, 190, .24), M('#a9a6b0', .55), .05); [box('ubin', (sx * 5.75, -30 + i * 2.02, .1), (1.94, 1.98, .18), pav, .03) for i in range(60)]
    A = [('#d9774f', '#4b2e55'), ('#6fa7c9', '#8e2f34'), ('#e3b75e', '#34506b'), ('#a889c9', '#3a2f58'), ('#7fb58b', '#7a2e3a'), ('#e08a93', '#3b3a5e'), ('#c9c2b0', '#355a4c'), ('#5f86c4', '#592a45')]; W = []
    for i in range(8): sx = 1 if i < 4 else -1; W.append(rumah(f'rumah{i}', sx * 12.4, 3 + (i % 4) * 12 + (0 if sx > 0 else 2.5), -90 * sx, *A[i], 0. if gelap is not None and i == gelap else 1.))
    if ujung: rumah('ujung1', -5.4, 62, 0, '#c78f5a', '#3d3350', 1., 8, 7, 7); rumah('ujung2', 5, 63, 0, '#7e93b8', '#6b2b35', 1., 8, 7, 6)
    for i in range(6): lampu(4.95 if i % 2 else -4.95, 0 + i * 9.)
    for i, (x, y, s) in enumerate([(8.2, 9.4, .95), (-8.4, 11.5, 1.05), (8.4, 21, 1.), (-8.2, 23.5, .9), (8.3, 33.5, 1.1), (-8.6, 35.6, 1.), (20, 14, 1.5), (-20, 18, 1.6), (21, 30, 1.7), (-21, 34, 1.5), (13, 52, 1.7), (-14, 54, 1.8), (0, 74, 2.), (9, 78, 2.1), (-10, 77, 2.2)]): pohon(x, y, s, i, ('#1d5230', '#3b8a3c') if i % 3 else ('#7a3a1f', '#c9702a'))
    for sx in (-1, 1): [pagar(sx * 7.05, y, y + 4.6) for y in (-3, 5.2, 17, 29.4)]
    for x, y, c in ((6.8, 1.0, '#3a6fd0'), (-6.8, 14, '#c43a3a')): box('tiangpos', (x, y, .65), (.13, .13, 1.1), M('#6b4a33', .7), .02); box('kotakpos', (x, y, 1.35), (.42, .75, .48), M(c, .4), .12)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=.2, depth=.75, location=(-5.2, 5, .55)); bpy.context.object.data.materials.append(M('#d2302c', .35)); bpy.ops.mesh.primitive_uv_sphere_add(radius=.21, location=(-5.2, 5, .94)); bpy.context.object.data.materials.append(M('#d2302c', .35)); bpy.context.object.data.shade_smooth()
    # langit
    w = bpy.data.worlds.new('langit'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'], sp.inputs[0]); r = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(sp.outputs[2], r.inputs[0]); cr = r.color_ramp; cr.elements[0].position = 0; cr.elements[0].color = (*lin('#7a5bc0'), 1); cr.elements[1].position = 1; cr.elements[1].color = (*lin('#070d33'), 1)
    for p, c in ((.10, '#4a4bb0'), (.28, '#1f2f86'), (.55, '#101b58')): cr.elements.new(p).color = (*lin(c), 1)
    st = nt.nodes.new('ShaderNodeTexVoronoi'); st.inputs['Scale'].default_value = 130; nt.links.new(tc.outputs['Generated'], st.inputs['Vector']); lt = nt.nodes.new('ShaderNodeMapRange'); lt.inputs['From Min'].default_value = .055; lt.inputs['From Max'].default_value = .02; lt.inputs['To Max'].default_value = 3.2; nt.links.new(st.outputs['Distance'], lt.inputs[0]); ad = nt.nodes.new('ShaderNodeVectorMath'); ad.operation = 'ADD'; nt.links.new(r.outputs[0], ad.inputs[0]); nt.links.new(lt.outputs[0], ad.inputs[1]); nt.links.new(ad.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .85
    if kabut:                                                 # kabut dalam kotak terbatas; kabut dunia akan menelan langit dan bulan
        o = box('kabut', (0, 50, 7), (150, 170, 16), bpy.data.materials.new('kabut'), 0); m = o.data.materials[0]; m.use_nodes = True; q = m.node_tree; q.nodes.clear(); v = q.nodes.new('ShaderNodeVolumeScatter'); v.inputs['Density'].default_value = kabut; v.inputs['Color'].default_value = (.62, .68, 1, 1); v.inputs['Anisotropy'].default_value = .3; u = q.nodes.new('ShaderNodeOutputMaterial'); q.links.new(v.outputs[0], u.inputs['Volume']); o.visible_shadow = False
    s = bpy.data.objects.new('bulan', bpy.data.lights.new('bulan', 'SUN')); s.data.energy = 3.4; s.data.color = (.55, .66, 1.); s.data.angle = .03; s.rotation_euler = (-Vector(bulan)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(s)
    cl = noisy('awan', '#5a64b8', '#8f96dc', .4, (.9, 1.), .1); r = random.Random(5)
    for i in range(9):
        a = math.radians(-62 + i * 15.5); D = 150; cx, cy, cz = math.sin(a) * D, 40 + math.cos(a) * D, 34 + r.random() * 34
        for j in range(5): o = semak(0, 0, 6 + r.random() * 5, None, r); o.data.materials.clear(); o.data.materials.append(cl); o.location = (cx + (j - 2) * 7.5, cy, cz + r.random() * 3); o.scale.z = .55
    bpy.ops.mesh.primitive_uv_sphere_add(radius=9, location=(-40, 185, 78), segments=48, ring_count=24); bpy.context.object.data.materials.append(M('#fff4d6', .5, emit=2.4)); bpy.context.object.data.shade_smooth()
    return W
def isi(cam, warna=(1, .86, .72), daya=60):
    """Lampu lembut yang menempel di kamera supaya wajah selalu terbaca di malam hari."""
    l = bpy.data.objects.new('isi', bpy.data.lights.new('isi', 'AREA')); l.data.energy = daya; l.data.color = warna; l.data.size = 3; l.parent = cam; l.location = (-1.6, 1.4, 0); l.rotation_euler = (math.radians(-8), math.radians(-12), 0); l.data.use_shadow = False; bpy.context.scene.collection.objects.link(l); return l
def rim(pos, tuju, warna, daya, ukuran=2.5):
    l = bpy.data.objects.new('tepi', bpy.data.lights.new('tepi', 'AREA')); l.data.energy = daya; l.data.color = warna; l.data.size = ukuran; l.location = pos; l.rotation_euler = (Vector(tuju) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(l); return l
def kualitas(sc, sampel=24, blur=.5, persen=100):
    e = sc.eevee; e.shadow_pool_size = '1024'; e.shadow_resolution_scale = .5; e.taa_render_samples = sampel;
    for o in sc.objects:
        if o.type == 'LIGHT' and (o.name.endswith('_lampu') or (o.name.startswith('lp') and o.location.y > 14)): o.data.use_shadow = False
    e.use_raytracing = True; e.ray_tracing_options.resolution_scale = '2'; e.use_shadows = True; e.shadow_ray_count = 1; e.shadow_step_count = 4; e.volumetric_tile_size = '8'; e.volumetric_samples = 48; e.volumetric_end = 120; e.motion_blur_steps = 1; sc.render.use_motion_blur = blur > 0; sc.render.motion_blur_shutter = blur or .5; sc.render.resolution_percentage = persen; sc.render.use_persistent_data = True; sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 95
    ng = bpy.data.node_groups.new('akhir', 'CompositorNodeTree'); sc.compositing_node_group = ng; ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); rl = ng.nodes.new('CompositorNodeRLayers'); gl = ng.nodes.new('CompositorNodeGlare'); out = ng.nodes.new('NodeGroupOutput'); I = gl.inputs; I['Type'].default_value = 'Bloom'; I['Quality'].default_value = 'High'; I['Threshold'].default_value = 1.1; I['Smoothness'].default_value = .3; I['Strength'].default_value = .55; I['Size'].default_value = .55; I['Maximum'].default_value = 14.
    ld = ng.nodes.new('CompositorNodeLensdist'); ld.inputs['Dispersion'].default_value = .008; ng.links.new(rl.outputs['Image'], I['Image']); ng.links.new(gl.outputs['Image'], ld.inputs[0]); ng.links.new(ld.outputs[0], out.inputs[0]); sc.render.use_compositing = True

def buka():
    """Kota dibangun sekali lalu disimpan, karena membangunnya butuh beberapa menit."""
    p = os.path.join(HERE, 'kota.blend')
    if not os.path.exists(p): reset(); bangun(); bpy.ops.wm.save_as_mainfile(filepath=p)
    bpy.ops.wm.open_mainfile(filepath=p); return bpy.context.scene
def jendela(i, f=None, nyala=0.):
    """Atur nyala jendela rumah ke-i, opsional dikunci pada frame tertentu."""
    for j, m in enumerate(sorted((m for m in bpy.data.materials if m.name.startswith(f'rumah{i}_jendela')), key=lambda m: m.name)):
        e = m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; e.default_value = nyala(j) if callable(nyala) else nyala
        if f is not None: e.keyframe_insert('default_value', frame=f)
    q = bpy.data.objects.get(f'rumah{i}_lampu')
    if q: q.data.energy = 35 * (nyala(9) if callable(nyala) else nyala); f is not None and q.data.keyframe_insert('energy', frame=f)
