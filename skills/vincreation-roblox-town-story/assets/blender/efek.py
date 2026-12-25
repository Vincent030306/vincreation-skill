# Efek: satu mesh dibangun ulang tiap frame dari rumus umur, jadi hasil render selalu sama.
from rob import *
import numpy as np
def _sprite():
    """Empat gumpalan asap bertekstur awan, sudah diberi terang dari atas."""
    p = os.path.join(HERE, 'tex', 'asap.png')
    if not os.path.exists(p):
        N = 512; A = np.zeros((N * 2, N * 2, 4), np.float32); yy, xx = np.mgrid[0:N, 0:N] / N * 2 - 1
        def bising(rg, sel):   # value noise halus, sel x sel kotak
            g = rg.random((sel + 1, sel + 1)); u = np.linspace(0, sel, N, endpoint=False); a = u.astype(int); f = u - a; f = f * f * f * (f * (f * 6 - 15) + 10)
            G = g[:, a] * (1 - f) + g[:, a + 1] * f; return G[a] * (1 - f)[:, None] + G[a + 1] * f[:, None]
        def fbm(rg, mulai=3, okt=6): return sum(bising(rg, mulai * 2 ** o) * .5 ** o for o in range(okt)) / sum(.5 ** o for o in range(okt))
        for q in range(4):
            rg = np.random.default_rng(q + 3); wx, wy = fbm(rg, 3, 3) - .5, fbm(rg, 3, 3) - .5; r = np.hypot(xx + wx * .55, yy + wy * .55)
            n = fbm(rg, 3, 4); gumpal = np.abs(fbm(rg, 4, 2) * 2 - 1); H = np.clip(1.0 - r * 1.25 + (n - .5) * .9 + (gumpal - .2) * .7, 0, None)
            tepi = np.clip((1 - np.hypot(xx, yy)) / .3, 0, 1); tepi = tepi * tepi * (3 - 2 * tepi)   # wajib nol sebelum pinggir, kalau tidak kotaknya terlihat
            al = np.clip(H * 1.25, 0, 1); al = al * al * (3 - 2 * al) * tepi
            gy, gx = np.gradient(H); L = np.clip(.62 - gy * 17 + gx * 8, .3, 1.) * (.75 + .25 * np.clip(yy * .6 + .6, 0, 1))
            y, x = q // 2 * N, q % 2 * N; A[y:y + N, x:x + N, :3] = L[..., None]; A[y:y + N, x:x + N, 3] = al
        im = bpy.data.images.new('asap', N * 2, N * 2, alpha=True); im.pixels.foreach_set(A.ravel()); im.filepath_raw = p; im.file_format = 'PNG'; im.save()
    return bpy.data.images.load(p, check_existing=True)
def _lunak(nt):
    """1 di udara, turun halus ke 0 di permukaan tanah, supaya kartu efek tidak terpotong lurus."""
    def N(t, **k): n = nt.nodes.new(t); [setattr(n, a, b) for a, b in k.items()]; return n
    g = N('ShaderNodeNewGeometry'); z = N('ShaderNodeSeparateXYZ'); a = N('ShaderNodeAttribute', attribute_name='lunak'); m = N('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); nt.links.new(g.outputs['Position'], z.inputs[0]); nt.links.new(z.outputs[2], m.inputs['Value']); nt.links.new(a.outputs['Fac'], m.inputs['From Max']); return m.outputs[0]
def _glow():
    m = bpy.data.materials.new('fx_cahaya'); m.use_nodes = True; m.surface_render_method = 'BLENDED'; nt = m.node_tree; nt.nodes.clear(); at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'col'; uv = nt.nodes.new('ShaderNodeUVMap'); uv.uv_map = 'uv'; sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(uv.outputs[0], sp.inputs[0])
    def math_(op, a, b=None): n = nt.nodes.new('ShaderNodeMath'); n.operation = op; [nt.links.new(v, n.inputs[i]) if hasattr(v, 'links') else setattr(n.inputs[i], 'default_value', v) for i, v in enumerate((a, b)) if v is not None]; return n.outputs[0]
    u = math_('SUBTRACT', math_('MULTIPLY', sp.outputs[0], 2.), 1.); v = math_('SUBTRACT', math_('MULTIPLY', sp.outputs[1], 2.), 1.); d = math_('SQRT', math_('ADD', math_('MULTIPLY', u, u), math_('MULTIPLY', v, v))); k = math_('SUBTRACT', 1., d); k = math_('MAXIMUM', k, 0.); k = math_('POWER', k, 1.7); k = math_('MULTIPLY', k, at.outputs['Alpha']); k = math_('MULTIPLY', k, _lunak(nt))
    em = nt.nodes.new('ShaderNodeEmission'); nt.links.new(at.outputs['Color'], em.inputs[0]); nt.links.new(k, em.inputs[1]); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); ad = nt.nodes.new('ShaderNodeAddShader'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], ad.inputs[0]); nt.links.new(tr.outputs[0], ad.inputs[1]); nt.links.new(ad.outputs[0], o.inputs[0]); return m
def _asap():
    m = bpy.data.materials.new('fx_asap'); m.use_nodes = True; m.surface_render_method = 'BLENDED'; nt = m.node_tree; nt.nodes.clear(); at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'col'; uv = nt.nodes.new('ShaderNodeUVMap'); uv.uv_map = 'uv'; t = nt.nodes.new('ShaderNodeTexImage'); t.image = _sprite(); nt.links.new(uv.outputs[0], t.inputs[0]); mu = nt.nodes.new('ShaderNodeVectorMath'); mu.operation = 'MULTIPLY'; nt.links.new(t.outputs[0], mu.inputs[0]); nt.links.new(at.outputs['Color'], mu.inputs[1]); em = nt.nodes.new('ShaderNodeEmission'); nt.links.new(mu.outputs[0], em.inputs[0]); a = nt.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; nt.links.new(t.outputs[1], a.inputs[0]); nt.links.new(at.outputs['Alpha'], a.inputs[1]); a2 = nt.nodes.new('ShaderNodeMath'); a2.operation = 'MULTIPLY'; nt.links.new(a.outputs[0], a2.inputs[0]); nt.links.new(_lunak(nt), a2.inputs[1]); mx = nt.nodes.new('ShaderNodeMixShader'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(a2.outputs[0], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0]); return m
def suhu(k):
    """0 = baru lahir (putih panas), 1 = padam (merah tua)."""
    P = [(0, (1., .95, .78), 26), (.12, (1., .80, .36), 19), (.4, (1., .48, .10), 10), (.75, (.9, .18, .03), 4), (1, (.4, .03, .0), 0)]
    for a, b in zip(P, P[1:]):
        if k <= b[0]: q = (k - a[0]) / (b[0] - a[0]); return lerp3(a[1], b[1], q), a[2] + (b[2] - a[2]) * q
    return P[-1][1], 0
def lerp3(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))
class Efek:
    def __init__(s, sc, cam):
        s.sc, s.cam, s.fn = sc, cam, []; s.g = obj('fx_cahaya', [], [], _glow()); s.a = obj('fx_asap', [], [], _asap()); s.r = obj('fx_batu', [], [], noisy_rock())
        for o in (s.g, s.a): o.visible_shadow = False
        bpy.app.handlers.frame_change_post.clear(); bpy.app.handlers.frame_change_post.append(s.gambar)
    def add(s, fn): s.fn.append(fn)
    def gambar(s, sc, dg=None):
        s.G, s.A, s.B = [], [], []; f = sc.frame_current + sc.frame_subframe; mw = s.cam.matrix_world; s.P = mw.translation.copy(); s.X = mw.to_3x3().col[0].copy(); s.Y = mw.to_3x3().col[1].copy(); [fn(s, f) for fn in s.fn]; s.A.sort(key=lambda q: -q[5]); s._isi(s.g, s.G); s._isi(s.a, s.A); s._batu()
    def _isi(s, o, L):
        me = o.data; me.clear_geometry(); n = len(L)
        if not n: return
        me.from_pydata([tuple(v) for q in L for v in q[0]], [], [(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 3) for i in range(n)]); uv = me.uv_layers.new(name='uv'); uv.data.foreach_set('uv', [c for q in L for v in q[1] for c in v]); at = me.attributes.new('col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', [c for q in L for e in range(4) for c in (*q[2], q[3][e] if isinstance(q[3], tuple) else q[3])]); lu = me.attributes.new('lunak', 'FLOAT', 'POINT'); lu.data.foreach_set('value', [(q[4] if len(q) > 4 else .015) for q in L for e in range(4)]); me.update()
    def _batu(s):
        me = s.r.data; me.clear_geometry()
        if not s.B: return
        V, F = [], []
        for c, m3, vs, fs in s.B: b = len(V); V += [tuple(c + m3 @ v) for v in vs]; F += [tuple(b + i for i in f) for f in fs]
        me.from_pydata(V, [], F); me.update()
    UV = ((0, 0), (1, 0), (1, 1), (0, 1))
    def garis(s, a, b, w, col, k):
        """Goresan cahaya dari a ke b yang selalu menghadap kamera."""
        d = b - a
        if d.length < 1e-4: d = Vector((0, 0, 1e-3))
        n = d.cross(s.P - a); n = n.normalized() * w if n.length > 1e-6 else s.X * w; e = d.normalized() * w; s.G.append(((a - e - n, b + e - n, b + e + n, a - e + n), s.UV, col, k))
    def bola(s, c, r, col, k): s.G.append(((c - s.X * r - s.Y * r, c + s.X * r - s.Y * r, c + s.X * r + s.Y * r, c - s.X * r + s.Y * r), s.UV, col, k, r * .6 if r > .3 else .015))
    def kepul(s, c, r, rot, col, al, v):
        x = (s.X * math.cos(rot) + s.Y * math.sin(rot)) * r; y = (s.Y * math.cos(rot) - s.X * math.sin(rot)) * r; u0, v0 = (v % 2) * .5, (v // 2) * .5; s.A.append(((c - x - y, c + x - y, c + x + y, c - x + y), ((u0, v0), (u0 + .5, v0), (u0 + .5, v0 + .5), (u0, v0 + .5)), col, al, r * .7, (c - s.P).length))
    # ---------- resep ----------
    def percikan(s, at, f0, n=170, v=(5, 17), hidup=(.45, 1.5), arah=None, sebar=1., sd=1, w=.028, g=20, lantai=.1, warna=None, tarik=1.5, stream=0.):
        r = random.Random(sd); at = Vector(at); L = []
        for i in range(n):
            if arah: d = (Vector(arah).normalized() + Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))) * sebar * .45).normalized()
            else: a = r.uniform(0, math.tau); e = math.asin(r.uniform(.05, 1) ** .8); d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)))
            L.append((d * (v[0] + (v[1] - v[0]) * r.random() ** 1.8), r.uniform(*hidup), r.uniform(.6, 1.5), r.uniform(0, stream), r.random()))
        def pos(vel, t):
            k = (1 - math.exp(-tarik * t)) / tarik; p = at + vel * k + Vector((0, 0, -.5 * g * t * t * (1 / (1 + tarik * t * .5))));
            if p.z < lantai: p.z = lantai + abs(p.z - lantai) * .32 * math.exp(-1.5 * t)
            return p
        def fn(E, f):
            for vel, L_, ww, del_, q in L:
                t = (f - f0) / FPS - del_
                if t <= 0 or t > L_: continue
                a, b = pos(vel, max(0, t - .042)), pos(vel, t); c, k = suhu(t / L_); fl = .7 + .6 * noise.noise(Vector((f * .9, q * 90, 0))); E.garis(a, b, w * ww, warna or c, k * max(.25, fl) * 1.5)
        s.add(fn)
    def bara(s, box, n=60, warna=(1., .6, .2), sd=3, naik=.5, r=.03, k=5):
        q = random.Random(sd); L = [(Vector([q.uniform(*b) for b in box]), q.random() * 99, q.uniform(.5, 1.4)) for _ in range(n)]
        def fn(E, f):
            t = f / FPS
            for p, sd_, z in L: h = box[2][1] - box[2][0]; c = Vector((p.x + math.sin(t * .7 + sd_) * .5, p.y + math.cos(t * .6 + sd_) * .5, box[2][0] + (p.z - box[2][0] + t * naik * z) % h)); E.bola(c, r * z, warna, k * (.35 + .65 * max(0, math.sin(t * 2.2 * z + sd_))))
        s.add(fn)
    def debu(s, at, f0, n=26, r=(.5, 1.5), jarak=5., hidup=(.8, 1.9), sd=5, dekat=(1., .62, .28), jauh=(.27, .27, .46), al=.8, naik=1.1, cincin=True):
        q = random.Random(sd); at = Vector(at); L = [(q.uniform(0, math.tau), q.uniform(.35, 1), q.uniform(*r), q.uniform(*hidup), q.uniform(0, 6), q.uniform(-.7, .7), q.randrange(4), q.uniform(.2, 1)) for _ in range(n)]
        def fn(E, f):
            t = (f - f0) / FPS
            if t <= 0: return
            for a, d, rr, hd, ro, sp, v, u in L:
                k = t / hd
                if k >= 1: continue
                e = 1 - (1 - min(1, k * 1.25)) ** 4; dd = jarak * d * e; c = at + Vector((math.cos(a) * dd, math.sin(a) * dd, .3 + naik * u * (k ** .7) * (1 if cincin else 3))); g = math.exp(-t * 2.8); col = lerp3(jauh, dekat, g); E.kepul(c, 1.35 * rr * (.35 + .9 * e), ro + sp * t, tuple(x * (1 + 1.5 * g * g) for x in col), al * min(1, t * 14) * (1 - k) ** 1.3, v)
        s.add(fn)
    def gelombang(s, at, f0, R=9., dur=.55, warna=(1., .75, .35), k=9.):
        at = Vector(at)
        def fn(E, f):
            t = (f - f0) / FPS
            if not 0 < t < dur: return
            u = t / dur; r = R * (1 - (1 - u) ** 3); w = .75 * (1 - u) + .06; N = 72
            for i in range(N):
                a, b = i * math.tau / N, (i + 1) * math.tau / N; ca, cb = Vector((math.cos(a), math.sin(a), 0)), Vector((math.cos(b), math.sin(b), 0)); E.G.append(((at + ca * (r - w), at + cb * (r - w), at + cb * (r + w), at + ca * (r + w)), ((.5, 0), (.5, 0), (.5, 1), (.5, 1)), warna, k * (1 - u) ** 1.5))
        s.add(fn)
    def batu(s, at, f0, n=34, v=(4, 12), uk=(.08, .38), sd=9, g=24., lantai=.1):
        q = random.Random(sd); at = Vector(at); L = []
        for i in range(n):
            a, e = q.uniform(0, math.tau), q.uniform(.5, 1.35); z = uk[0] + (uk[1] - uk[0]) * q.random() ** 2.2; vs = [Vector((x, y, w)) * z * q.uniform(.6, 1.15) for x in (-.5, .5) for y in (-.5, .5) for w in (-.5, .5)]
            L.append((Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * q.uniform(*v), Vector((q.gauss(0, 1), q.gauss(0, 1), q.gauss(0, 1))).normalized(), q.uniform(6, 19), z, vs))
        F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        def fn(E, f):
            t = (f - f0) / FPS
            if t <= 0: return
            for vel, ax, w, z, vs in L:
                T = 2 * vel.z / g; tt = min(t, T); p = at + Vector((vel.x * tt, vel.y * tt, vel.z * tt - .5 * g * tt * tt)); rot = w * tt
                if t > T: u = t - T; b = .28 * vel.z; Tb = 2 * b / g; ub = min(u, Tb); p += Vector((vel.x * .35 * ub, vel.y * .35 * ub, b * ub - .5 * g * ub * ub)); rot += w * .5 * ub
                p.z = max(p.z, lantai + z * .3); E.B.append((p, Matrix.Rotation(rot, 3, ax), vs, F))
        s.add(fn)
    def ekor(s, jalur, f0, f1, w=.55, warna=(1., .62, .2), k=9., n=16, dt=.022, sisa=1.):
        """Ekor bintang: inti putih, selubung emas, dan serpihan yang tertinggal. jalur(t) -> posisi."""
        r = random.Random(4); S = [(r.uniform(0, 1), Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))) * .9, r.uniform(.25, .8)) for _ in range(90)]
        def fn(E, f):
            t = (f - f0) / FPS; T = (f1 - f0) / FPS
            if t < 0: return
            for i in range(n):
                a, b = t - i * dt, t - (i + 1.7) * dt
                if b < -.6 or a > T: continue
                q = 1 - i / n; j = 1 + .35 * noise.noise(Vector((f * .8, i * 1.3, 0))); A, B = Vector(jalur(a)), Vector(jalur(b)); E.garis(A, B, w * q ** .7 * j, warna, k * q ** 1.6); E.garis(A, B, w * .38 * q, (1., .95, .8), k * 1.7 * q ** 2.2)
            for u, d, hd in S:
                t0 = u * T; q = t - t0
                if 0 < q < hd: c = Vector(jalur(t0)) + d * q * 2.2 + Vector((0, 0, -2.5 * q * q)); cc, kk = suhu(.15 + .85 * q / hd); E.garis(c - d * .07, c, .03, cc, kk * 1.2)
        s.add(fn)
    def cahaya(s, pos, r, warna, k, f0=-1e9, f1=1e9):
        def fn(E, f):
            if f0 <= f <= f1: t = f / FPS; p = pos(f) if callable(pos) else Vector(pos); kk = k(f) if callable(k) else k; fl = 1 + .10 * noise.noise(Vector((t * 9, 3, 0))); p = Vector(p); E.bola(p + (p - E.P).normalized() * min(1.2, r * .3), r * fl, warna, kk)
        s.add(fn)
    def sinar(s, pos, R=6., n=14, warna=(1., .72, .3), k=1.2, f0=-1e9, sd=2):
        q = random.Random(sd); L = [(i * math.tau / n + q.uniform(-.12, .12), q.uniform(.55, 1), q.uniform(.12, .34), q.uniform(-.12, .12), q.random() * 9) for i in range(n)]
        def fn(E, f):
            t = (f - f0) / FPS if f0 > -1e8 else 9.
            if t < 0: return
            g = min(1, t / .25); c = Vector(pos(f) if callable(pos) else pos); tt = f / FPS
            for a, l, w, sp, h in L: A = a + sp * tt; d = E.X * math.cos(A) + E.Y * math.sin(A); nn = E.X * -math.sin(A) + E.Y * math.cos(A); e = c + d * R * l * g; kk = k * (.55 + .45 * math.sin(tt * 1.7 + h)); E.G.append(((c - nn * .05, e - nn * w * R * .3, e + nn * w * R * .3, c + nn * .05), ((.5, .35), (1, .0), (1, 1.), (.5, .65)), warna, kk))
        s.add(fn)
def noisy_rock():
    from kota import noisy
    return noisy('batufx', '#23252d', '#4a4a55', 8, (.6, .9), .3)
def bintang(name, wajah=True):
    """Bintang gembung bercahaya dengan muka sendiri. Origin di tengah."""
    pts = [(math.sin(i * math.pi / 5) * (1 if i % 2 == 0 else .56), math.cos(i * math.pi / 5) * (1 if i % 2 == 0 else .56)) for i in range(10)]; bm = bmesh.new(); a = [bm.verts.new((x, -.17, z)) for x, z in pts]; b = [bm.verts.new((x, .17, z)) for x, z in pts]; c, d = bm.verts.new((0, -.40, 0)), bm.verts.new((0, .40, 0))
    for i in range(10): j = (i + 1) % 10; bm.faces.new((a[i], a[j], c)); bm.faces.new((b[j], b[i], d)); bm.faces.new((a[j], a[i], b[i], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); m = mat('bintang', lin('#b8640a'), .34, coat=.35); nt = m.node_tree; p = nt.nodes['Principled BSDF']; lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*lin('#ffc93c'), 1); r.color_ramp.elements[1].color = (*lin('#ff7a14'), 1); nt.links.new(lw.outputs['Facing'], r.inputs[0]); nt.links.new(r.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = 1.25
    o = from_bm(name, bm, m, True); q = o.modifiers.new('r', 'REMESH'); q.mode = 'VOXEL'; q.voxel_size = .035; q.use_smooth_shade = True; q = o.modifiers.new('s', 'SMOOTH'); q.factor = .6; q.iterations = 9; dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me; o['mata'] = 1.
    if wajah:
        K, W = M('#1a1012', .12, coat=1.), M('#ffffff', .3, emit=3.); y = -.40
        def el(c, s, mm, par=None): bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=c, segments=28, ring_count=16); e = bpy.context.object; e.scale = s; e.data.shade_smooth(); e.data.materials.append(mm); e.parent = par or o; return e
        o_mata = []
        for sx in (-1, 1):
            e = bpy.data.objects.new('mata', None); bpy.context.scene.collection.objects.link(e); e.parent = o; e.location = (sx * .2, y + .07, .03); o_mata.append(e); el((0, 0, 0), (.095, .07, .15), K, e); el((.03, -.06, .06), (.034, .02, .045), W, e); el((-.03, -.06, -.06), (.018, .015, .022), W, e)
        el((-.36, y + .12, -.12), (.07, .03, .042), M('#ff6a4d', .5, emit=.6)); el((.36, y + .12, -.12), (.07, .03, .042), M('#ff6a4d', .5, emit=.6)); mu = el((0, y + .05, -.13), (.05, .04, .035), K); o_mata.append(mu); return o, o_mata
    return o, []
