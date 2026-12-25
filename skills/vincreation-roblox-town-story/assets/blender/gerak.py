# Animasi dan kamera. Pose kunci + pegas: badan memimpin, kepala dan tangan menyusul, lewat batas, lalu tenang.
from rob import *
def lerp(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b)) if isinstance(a, tuple) else a + (b - a) * k
EASE = {'lin': lambda k: k, 'io': lambda k: k * k * (3 - 2 * k), 'out': lambda k: 1 - (1 - k) ** 3, 'in': lambda k: k ** 3, 'expo': lambda k: 1 - 2 ** (-10 * k) if k < 1 else 1., 'cut': lambda k: 1., 'back': lambda k: 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2}
def keys(t, ks):
    """ks = [(waktu, nilai, easing menuju nilai ini)]"""
    if t <= ks[0][0]: return ks[0][1]
    for a, b in zip(ks, ks[1:]):
        if t < b[0]: return lerp(a[1], b[1], EASE[b[2] if len(b) > 2 else 'io']((t - a[0]) / (b[0] - a[0])))
    return ks[-1][1]
DEF = {'aL': (0, 5, 0, 10), 'aR': (0, 5, 0, 10), 'fL': (0, 0, 0, 0), 'fR': (0, 0, 0, 0), 'sq': 1, 's': 1}
def mixp(a, b, k): return {c: (lerp(a.get(c, DEF.get(c, 0)), b.get(c, DEF.get(c, 0)), k) if c != 'face' else (b if k > 0 else a).get('face', a.get('face', 'neutral'))) for c in {*a, *b}}
def poses(t, ks, base=None):
    """Pose kunci: [(waktu, pose, easing)]. Kanal yang tidak disebut mewarisi pose sebelumnya."""
    acc, L = dict(base or {}), []
    for k in ks: acc = {**acc, **k[1]}; L.append((k[0], acc, k[2] if len(k) > 2 else 'io'))
    if t <= L[0][0]: return dict(L[0][1])
    for a, b in zip(L, L[1:]):
        if t < b[0]: p = mixp(a[1], b[1], EASE[b[2]]((t - a[0]) / (b[0] - a[0]))); p['face'] = a[1].get('face', 'neutral') if (t - a[0]) < .35 * (b[0] - a[0]) else b[1].get('face', 'neutral'); return p
    return dict(L[-1][1])
def add(p, q):
    r = dict(p)
    for c, v in q.items(): r[c] = v if c == 'face' else tuple(x + y for x, y in zip(r.get(c, DEF.get(c)), v)) if isinstance(v, tuple) else r.get(c, 0) + v
    return r
def nz(t, sd, sp=1.): return noise.noise(Vector((t * sp, sd * 7.31, sd * 1.7)))
def hidup(t, sd=0, a=1.):
    """Napas, pindah tumpuan, dan gerak kecil. Telapak tetap terkunci karena kaki memakai IK."""
    b = math.sin(t * 2.6 + sd); return {'hipx': .07 * a * nz(t, sd, .7), 'hipz': -.035 - .02 * b * a, 'sp': 1.6 * b * a, 'sy': 3 * a * nz(t, sd + 1, .6), 'np': 2.5 * a * nz(t, sd + 2, .8) - b, 'ny': 6 * a * nz(t, sd + 3, .5), 'nr': 3 * a * nz(t, sd + 4, .6), 'aL': (3 * a * b, 1.5 * b, 0, 4 * a * nz(t, sd + 5, .8)), 'aR': (3 * a * b, 1.5 * b, 0, 4 * a * nz(t, sd + 6, .8))}
def lari(t, fr=2.6, amp=1., panik=0., lean=11, sd=0):
    """Siklus lari penuh: kontak, turun, lewat, melayang. Kecepatan maju tanpa meluncur = langkah(fr, amp)."""
    ph = t * fr % 1; w = math.tau * ph; p = {'pitch': lean, 'hipz': -.20 * amp + .15 * amp * math.cos(2 * w - .9), 'hy': 11 * amp * math.sin(w + .4), 'sy': -20 * amp * math.sin(w + .25), 'sp': 6 + 4 * math.cos(2 * w), 'hr': 4 * math.sin(w), 'sr': -5 * math.sin(w), 'np': -lean * .7 - 4 * math.cos(2 * w - .7), 'ny': 8 * amp * math.sin(w), 'nr': 4 * math.sin(w + .6)}
    for d, o in (('L', 0.), ('R', .5)):
        q = (ph + o) % 1; st = .42
        if q < st: k = q / st; y, z = .82 - 1.64 * k, .0
        else: k = (q - st) / (1 - st); e = k * k * (3 - 2 * k); y = -.82 + 1.64 * e - .25 * math.sin(k * math.pi) * (1 - k); z = 1.02 * math.sin(math.pi * min(1, k * 1.05)) ** .8 * (1 - .35 * k)
        p['f' + d] = (-.12, y * amp, z * amp, 0); s = math.sin(w + (0 if d == 'R' else math.pi) + .35); a = (12 + 62 * s * amp, 8, 0, 78 + 24 * s)
        g = t * 21 + o * 5 + sd; b = (158 + 20 * math.sin(g), 16 + 16 * math.sin(g * .83 + 1), 0, 26 + 24 * math.sin(g + 1.2)); p['a' + d] = lerp(a, b, panik)
    return p
def langkah(fr=2.6, amp=1.): return 1.64 * amp / (.42 / fr)

SPR = {'sp': (24, .55), 'sr': (24, .55), 'sy': (24, .55), 'np': (19, .46), 'nr': (17, .45), 'ny': (19, .5), 'aL': (19, .48), 'aR': (17, .48)}
def main(ch, fn, f0, f1, pegas=1.):
    """Jalankan fungsi pose, saring lewat pegas, hitung ayunan rambut, lalu simpan ke kunci."""
    st = {}; hv = hx = 0.; prev = None; H = 1 / FPS; N = 6; hr = hrv = 0.
    for f in range(f0 - 10, f1 + 3):
        t = (f - f0) / FPS; p = fn(t); full = {**DEF, **p}
        if pegas:
            for c, (w, z) in SPR.items():
                w *= pegas; tv = full.get(c, 0); tup = isinstance(tv, tuple); T = tv if tup else (tv,)
                if c not in st: st[c] = [list(T), [0.] * len(T)]
                X, V = st[c]
                for _ in range(N):
                    for i in range(len(T)): V[i] += (w * w * (T[i] - X[i]) - 2 * z * w * V[i]) * H / N; X[i] += V[i] * H / N
                p[c] = tuple(X) if tup else X[0]
            if 'aL' in p: p['aL'] = (*p['aL'][:3], max(0, p['aL'][3])); p['aR'] = (*p['aR'][:3], max(0, p['aR'][3]))
        cur = (p.get('np', 0) + p.get('sp', 0) + p.get('hp', 0) + p.get('pitch', 0), p.get('z', 0) + p.get('hipz', 0), p.get('nr', 0) + p.get('sr', 0) + p.get('ny', 0) * .6, p.get('y', 0), p.get('x', 0))
        if prev:
            drv = -(cur[0] - prev[0]) * 1.1 + (cur[1] - prev[1]) * 34; dr = -(cur[2] - prev[2]) * 1.0
            for _ in range(N): hv += (-15 * 15 * hx - 2 * .28 * 15 * hv) * H / N; hx += hv * H / N; hrv += (-225 * hr - 8.4 * hrv) * H / N; hr += hrv * H / N
            hv += drv * 6; hrv += dr * 6
        prev = cur; p['hpz'] = max(-14, min(14, hx)); p['hrz'] = max(-14, min(14, hr))
        if f >= f0 - 2: ch.apply(p, f)

class Kamera:
    """Kunci posisi, arah, lensa, dan kemiringan dilewatkan kurva mulus, lalu ditambah getar tangan dan guncangan yang meluruh."""
    def __init__(s, sc): d = bpy.data.cameras.new('kamera'); s.o = bpy.data.objects.new('kamera', d); sc.collection.objects.link(s.o); sc.camera = s.o; d.sensor_fit = 'VERTICAL'; d.clip_end = 600; d.clip_start = .05
    def main(s, ks, f0, f1, tangan=1., guncang=(), fokus=None, f=2.8, ikut=None, lag=9.):
        """ks = [(t, pos, tatap, fov, roll, easing)] | guncang = [(t, kuat)] | ikut = fungsi t -> geser posisi+tatap | fokus = fungsi t -> titik"""
        d = s.o.data; d.dof.use_dof = fokus is not None; d.dof.aperture_fstop = f; off = None
        for fr in range(f0 - 12, f1 + 3):
            t = (fr - f0) / FPS; K = [(k[0], (*k[1], *k[2], k[3], k[4]), k[5] if len(k) > 5 else 'io') for k in ks]; v = keys(t, K); P, L, fov, roll = Vector(v[:3]), Vector(v[3:6]), v[6], v[7]
            if ikut: q = Vector(ikut(t)); off = q.copy() if off is None else off + (q - off) * (1 - math.exp(-lag / FPS)); P += off; L += q * .65 + off * .35
            P += Vector((nz(t, 11, .9), nz(t, 12, .8), nz(t, 13, 1.1))) * .10 * tangan; L += Vector((nz(t, 14, 1.3), 0, nz(t, 15, 1.5))) * .13 * tangan; roll += nz(t, 16, .8) * 1.4 * tangan
            for t0, A in guncang:
                if t >= t0: e = A * math.exp(-5.2 * (t - t0)); u = (t - t0) * 30; P += Vector((nz(u, 21, .62), nz(u, 22, .55) * .5, nz(u, 23, .7))) * e * 1.1; L += Vector((nz(u, 24, .7), 0, nz(u, 25, .75))) * e * 1.7; roll += nz(u, 26, .6) * e * 9
            if fr < f0 - 2: continue
            q = (L - P).to_track_quat('-Z', 'Y') @ Quaternion((0, 0, 1), math.radians(roll)); s.o.rotation_mode = 'QUATERNION'
            if s.o.rotation_quaternion.dot(q) < 0: q.negate()
            s.o.location = P; s.o.rotation_quaternion = q; d.angle = math.radians(fov); s.o.keyframe_insert('location', frame=fr); s.o.keyframe_insert('rotation_quaternion', frame=fr); d.keyframe_insert('lens', frame=fr)
            if fokus: d.dof.focus_distance = max(.3, (Vector(fokus(t)) - P).length); d.dof.keyframe_insert('focus_distance', frame=fr)
