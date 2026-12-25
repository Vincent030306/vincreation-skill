# Karakter Roblox R6 asli di Blender: mesh dibaca langsung dari Roblox Studio yang terpasang di komputer ini.
import bpy, bmesh, struct, os, glob, math, random, json
from mathutils import Vector, Matrix, Euler, Quaternion, noise
HERE = os.path.dirname(os.path.abspath(__file__)); FPS = 30
FACES = ['neutral', 'happy', 'grin', 'laugh', 'smug', 'worried', 'shock', 'angry', 'sad', 'bored', 'blink', 'awe', 'talkA', 'talkB', 'scream', 'determined']

def studio():
    c = [p for p in glob.glob(os.path.expandvars(r'%LOCALAPPDATA%\Roblox\Versions\*\content\avatar\meshes\torso.mesh'))]
    if not c: raise SystemExit('Roblox Studio tidak ditemukan. Pasang Roblox Studio dulu.')
    return os.path.dirname(os.path.dirname(max(c, key=os.path.getmtime)))
def read_mesh(rel):
    """Mesh Roblox v2. Studio: y ke atas, muka -z. Blender: z ke atas, muka -y."""
    b = open(os.path.join(studio(), rel), 'rb').read(); assert b.startswith(b'version 2'), rel
    o = b.index(b'\n') + 1; hs, vs, fs, nv, nf = struct.unpack_from('<HBBII', b, o); o += hs
    V = [struct.unpack_from('<8f', b, o + i * vs) for i in range(nv)]; o += nv * vs
    return [Vector((-v[0], v[2], v[1])) for v in V], [struct.unpack_from('<3I', b, o + i * fs) for i in range(nf)]

# ---------- material ----------
def mat(name, color=(1, 1, 1), rough=.5, metal=0., emit=0., emitc=None, coat=0., alpha=1.):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; c = tuple(color[:3]) + (1,)
    p.inputs['Base Color'].default_value = c; p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal; p.inputs['Coat Weight'].default_value = coat; p.inputs['Alpha'].default_value = alpha
    if emit: p.inputs['Emission Color'].default_value = tuple((emitc or color)[:3]) + (1,); p.inputs['Emission Strength'].default_value = emit
    return m
def lin(h):
    h = h.lstrip('#'); f = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i+2], 16) / 255) for i in (0, 2, 4))
def M(h, rough=.5, **k): return mat(f'{h}_{rough}_{sorted(k.items())}', lin(h), rough, **k)
def obj(name, verts, faces, material=None, smooth=False, coll=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    o = bpy.data.objects.new(name, me); (coll or bpy.context.scene.collection).objects.link(o)
    if material: me.materials.append(material)
    if smooth: me.shade_smooth()
    return o
def from_bm(name, bm, material=None, smooth=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if material: me.materials.append(material)
    if smooth: me.shade_smooth()
    return o

# ---------- karakter ----------
BONES = {'hips': ((0, 0, 2.0), None), 'chest': ((0, 0, 2.85), 'hips'), 'head': ((0, 0, 3.98), 'chest'), 'hair': ((0, 0, 4.6), 'head'),
         'armL': ((1.32, 0, 3.6), 'chest'), 'foreL': ((1.5, 0, 2.95), 'armL'), 'armR': ((-1.32, 0, 3.6), 'chest'), 'foreR': ((-1.5, 0, 2.95), 'armR'),
         'legL': ((.5, 0, 2.0), 'hips'), 'shinL': ((.5, 0, 1.0), 'legL'), 'legR': ((-.5, 0, 2.0), 'hips'), 'shinR': ((-.5, 0, 1.0), 'legR')}
def sstep(a, b, x): k = max(0., min(1., (x - a) / (b - a))); return k * k * (3 - 2 * k)

class Char:
    def __init__(s, o, name=None):
        s.o = o; s.name = name or o['name']; ad = bpy.data.armatures.new(s.name); s.arm = bpy.data.objects.new(s.name, ad); bpy.context.scene.collection.objects.link(s.arm)
        bpy.context.view_layer.objects.active = s.arm; bpy.ops.object.mode_set(mode='EDIT')
        for n, (h, p) in BONES.items():
            b = ad.edit_bones.new(n); b.head = h; b.tail = Vector(h) + Vector((0, 0, .3))
            if p: b.parent = ad.edit_bones[p]
        bpy.ops.object.mode_set(mode='OBJECT'); s.rest = {b.name: b.matrix_local.to_3x3() for b in ad.bones}
        s.arm.hide_render = False; [setattr(b, 'rotation_mode', 'QUATERNION') for b in s.arm.pose.bones]
        s.tex = s._tex('_baju'); s._body(); s._head(); s._hair(); s.tr = {}; s.last = None
    def _tex(s, suf):
        p = os.path.join(HERE, 'tex', s.o['name'] + suf + '.png'); return bpy.data.images.load(p, check_existing=True)
    def _cloth(s):
        n = s.o['name'] + '_kain'; m = bpy.data.materials.get(n)
        if m: return m
        m = mat(n, rough=.62); nt = m.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = s.tex; p = nt.nodes['Principled BSDF']; nt.links.new(t.outputs[0], p.inputs['Base Color']); p.inputs['Sheen Weight'].default_value = .12; return m
    def _part(s, rel, centre, row, bones):
        V, F = read_mesh(rel); bm = bmesh.new(); vs = [bm.verts.new(v) for v in V]
        for f in F:
            try: bm.faces.new([vs[i] for i in f])
            except ValueError: pass
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.dissolve_limit(bm, angle_limit=.02, verts=bm.verts, edges=bm.edges)
        for k in range(1, 20):                                # potongan melintang supaya balok bisa menekuk mulus
            z = -1 + k * .1; bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); uv = bm.loops.layers.uv.new('uv'); hw = max(v.co.x for v in bm.verts)
        for f in bm.faces:
            n = f.normal; col = (0 if n.y < 0 else 1) if abs(n.y) >= abs(n.x) else (2 if n.x > 0 else 3); w = hw if col < 2 else .5
            for l in f.loops:
                c = l.vert.co; a = {0: c.x, 1: -c.x, 2: c.y, 3: -c.y}[col] / w * .5 + .5; e = .012
                l[uv].uv = ((col + min(1 - e, max(e, a))) / 4, 1 - (row + min(1 - e, max(e, .5 - c.z * .5))) / 4)
            f.smooth = True
        ob = from_bm(s.name + '_' + rel[-12:-5], bm, s._cloth()); me = ob.data; me.transform(Matrix.Translation(centre)); g = {b: ob.vertex_groups.new(name=b) for b in bones[0]}
        for v in me.vertices:
            for b, w in bones[1](v.co).items():
                if w > 0: g[b].add([v.index], w, 'REPLACE')
        s._bind(ob); bv = ob.modifiers.new('halus', 'BEVEL'); bv.width = .045; bv.segments = 3; bv.limit_method = 'ANGLE'; bv.angle_limit = math.radians(38); bv.harden_normals = True
        ob.modifiers.move(1, 0); return ob
    def _bind(s, ob): ob.parent = s.arm; m = ob.modifiers.new('arm', 'ARMATURE'); m.object = s.arm; m.use_deform_preserve_volume = True
    def _body(s):
        s._part('meshes/torso.mesh', (0, 0, 3), 0, (('hips', 'chest'), lambda c: {'chest': sstep(2.45, 3.25, c.z), 'hips': 1 - sstep(2.45, 3.25, c.z)}))
        for d, x, a, l in (('L', 1, 'leftarm', 'leftleg'), ('R', -1, 'rightarm', 'rightleg')):
            s._part(f'meshes/{a}.mesh', (1.5 * x, 0, 3), 1, ((f'arm{d}', f'fore{d}'), lambda c, d=d: {f'arm{d}': sstep(2.68, 3.22, c.z), f'fore{d}': 1 - sstep(2.68, 3.22, c.z)}))
            s._part(f'meshes/{l}.mesh', (.5 * x, 0, 1), 2, ((f'leg{d}', f'shin{d}'), lambda c, d=d: {f'leg{d}': sstep(.7, 1.3, c.z), f'shin{d}': 1 - sstep(.7, 1.3, c.z)}))
    def _rigid(s, ob, bone): g = ob.vertex_groups.new(name=bone); g.add(range(len(ob.data.vertices)), 1, 'REPLACE'); s._bind(ob)
    def _head(s):
        V, F = read_mesh('heads/head.mesh'); C = Vector((0, 0, 4.5)); skin = M(s.o['skin'], .48)
        h = obj(s.name + '_kepala', [v + C for v in V], F, skin, True); bm = bmesh.new(); bm.from_mesh(h.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(h.data)
        [bm.faces.remove(f) for f in bm.faces[:] if f.normal.y > -.25]; [bm.verts.remove(v) for v in bm.verts[:] if not v.link_faces]
        uv = bm.loops.layers.uv.new('uv')
        for f in bm.faces:
            for l in f.loops: c = l.vert.co; l[uv].uv = (c.x / 1.16 + .5, (c.z - 4.5) / 1.16 + .5)
        for v in bm.verts: v.co += v.normal * .006
        h.data.shade_smooth(); d = from_bm(s.name + '_muka', bm, None, True); m = bpy.data.materials.new(s.name + '_muka'); m.use_nodes = True; m.surface_render_method = 'BLENDED'; nt = m.node_tree; p = nt.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = .4
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = s._tex('_muka'); t.extension = 'CLIP'; mp = nt.nodes.new('ShaderNodeMapping'); uvn = nt.nodes.new('ShaderNodeUVMap'); uvn.uv_map = 'uv'; mp.inputs['Scale'].default_value = (.25, .25, 1)
        nt.links.new(uvn.outputs[0], mp.inputs[0]); nt.links.new(mp.outputs[0], t.inputs[0]); nt.links.new(t.outputs[0], p.inputs['Base Color']); nt.links.new(t.outputs[1], p.inputs['Alpha']); d.data.materials.append(m); d.visible_shadow = False
        s.loc = mp.inputs['Location']; s._rigid(h, 'head'); s._rigid(d, 'head')
    # ---------- rambut: gumpalan tebal seperti aksesori rambut Roblox ----------
    def _hair(s):
        k = s.o.get('hair', 'none'); r = random.Random(s.name); bm = bmesh.new()
        def lock(pts, w, th, tip=.08, n=9):
            P = [Vector(p) for p in pts]; rings = []; prev = Vector((0, 0, 1))
            for i in range(n + 1):
                t = i / n; a = (P[0] * (1 - t) ** 2 + P[1] * 2 * t * (1 - t) + P[2] * t * t); tg = ((P[1] - P[0]) * (1 - t) + (P[2] - P[1]) * t).normalized()
                out = (a - Vector((0, 0, 4.45))).normalized(); side = tg.cross(out); side = side.normalized() if side.length > 1e-3 else Vector((1, 0, 0)); up = side.cross(tg).normalized(); f = (math.sin(min(1, t * 2.2 + .32) * math.pi / 2)) * (1 - t ** 2.6) + tip
                rings.append([bm.verts.new(a + side * math.cos(q) * w * f + up * math.sin(q) * th * f) for q in [j * math.tau / 10 for j in range(10)]])
            for A, B in zip(rings, rings[1:]):
                for j in range(10): bm.faces.new((A[j], A[(j + 1) % 10], B[(j + 1) % 10], B[j]))
            bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
        def ball(c, sc, seg=20): bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=12, radius=1, matrix=Matrix.Translation(c) @ Matrix.Diagonal((*sc, 1)))
        def sph(az, el, rad=.66): return Vector((math.sin(az) * math.cos(el) * rad, -math.cos(az) * math.cos(el) * rad, 4.5 + math.sin(el) * rad))
        col = M(s.o.get('hairColor', '#333333'), .42, coat=.25)
        if k in ('messy', 'swoop', 'long', 'bun'):      # tempurung = bentuk kepala asli yang dibesarkan, ditarik masuk di bawah garis rambut
            HV, HF = read_mesh('heads/head.mesh'); tb = bmesh.new(); tv = [tb.verts.new(v) for v in HV]
            for f in HF:
                try: tb.faces.new([tv[i] for i in f])
                except ValueError: pass
            bmesh.ops.remove_doubles(tb, verts=tb.verts, dist=1e-4); bmesh.ops.subdivide_edges(tb, edges=tb.edges, cuts=2, use_grid_fill=True); tb.verts.ensure_lookup_table(); mp = {}
            for v in tb.verts:
                c = v.co.copy(); line = .30 if c.y < -.12 else -.42 if c.y > .1 else -.42 + (.1 - c.y) / .22 * .72; q = 1.13 if c.z > line else .93; mp[v] = bm.verts.new((c.x * q, c.y * q + .01, 4.5 + c.z * (1.14 if c.z > line else .93)))
            for f in tb.faces: bm.faces.new([mp[v] for v in f.verts])
            tb.free()
        if k == 'messy':
            for i in range(9): x = -.56 + i * .14; lock([(x * .75, -.34, 5.12), (x * 1.05, -.86, 5.06), (x * 1.12 + r.uniform(-.07, .07), -.71, 4.70 + .06 * (i % 3))], .15, .1)
            for i in range(26):
                az, el = r.uniform(-math.pi, math.pi), r.uniform(.35, 1.35); a = sph(az, el, .56); d = r.uniform(-.5, .5); lock([a, sph(az + d * .5, el + .1, .92), sph(az + d, el - .28, 1.0)], .16, .11)
            for i in range(18): az = math.pi + (i - 8.5) * .235; e = r.uniform(-.1, .35); lock([sph(az, e + .35, .58), sph(az, e, .84), sph(az + r.uniform(-.15, .15), e - .62, .80)], .15, .1)
        if k == 'swoop':
            for i in range(9): lock([(-.5 + i * .02, -.2 + i * .05, 5.0), (-.1 + i * .05, -.85 + i * .09, 5.36 - i * .01), (.74, -.66 + i * .16, 4.86 + .03 * (i % 2))], .17, .11)
            for i in range(20): az = math.pi + (i - 9.5) * .2; lock([sph(az, .8, .56), sph(az, .3, .80), sph(az + r.uniform(-.08, .08), -.42, .72)], .14, .09)
        if k == 'long':
            for i in range(8): x = -.5 + i * .143; lock([(x * .5, -.2, 5.14), (x, -.84, 5.12), (x * 1.18, -.72, 4.74)], .14, .09)
            for i in range(24): az = math.pi + (i - 11.5) * .19; L = 1.5 if abs(i - 11.5) < 9 else 1.15; a = sph(az, .7, .58); m = sph(az, .0, .86); lock([a, m, (m.x * .98, m.y * 1.0 + .02, 4.5 - L + r.uniform(-.1, .1))], .15, .1, .12)
        if k == 'bun':
            for i in range(20): az = i * math.tau / 20; lock([sph(az, -.02 if abs(math.sin(az)) > .6 or math.cos(az) < 0 else .5, .60), sph(az, .75, .80), (0, .08, 5.2)], .14, .08)
            ball((0, .12, 5.32), (.36, .36, .30)); [lock([(math.sin(a) * .3, .12 - math.cos(a) * .3, 5.2), (math.sin(a + .5) * .42, .12 - math.cos(a + .5) * .42, 5.36), (math.sin(a + 1) * .12, .12 - math.cos(a + 1) * .12, 5.62)], .11, .07) for a in [i * math.tau / 9 for i in range(9)]]
        if len(bm.verts):
            ob = from_bm(s.name + '_rambut', bm, col, True); md = ob.modifiers.new('lebur', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = .03; md.use_smooth_shade = True; sm = ob.modifiers.new('halus', 'SMOOTH'); sm.factor = .5; sm.iterations = 3
            dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); ob.modifiers.clear(); ob.data = me; s._rigid(ob, 'hair')
        else: bm.free()
        if k in ('cap', 'beanie'):
            bm = bmesh.new(); ball((0, .03, 4.74), (.70, .70, .60), 40); [bm.faces.remove(f) for f in bm.faces[:] if f.calc_center_median().z < 4.76]; ob = from_bm(s.name + '_topi', bm, M(s.o['hairColor'], .75), True); sd = ob.modifiers.new('tebal', 'SOLIDIFY'); sd.thickness = .05; sd.offset = 1; s._rigid(ob, 'hair')
            if k == 'beanie':
                bpy.ops.mesh.primitive_torus_add(major_radius=.68, minor_radius=.1, location=(0, .03, 4.80), major_segments=48); t = bpy.context.object; t.scale.z = 1.5; bpy.ops.object.transform_apply(); t.data.shade_smooth(); t.data.materials.append(M('#1f55a8', .8)); s._rigid(t, 'hair')
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=.17, location=(0, .03, 5.42)); t = bpy.context.object; t.data.shade_smooth(); t.data.materials.append(M('#f4f4f4', .9)); s._rigid(t, 'hair')
            else:
                bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.62, depth=.06, location=(0, -.55, 4.80)); t = bpy.context.object; t.scale = (.95, 1, 1); t.rotation_euler.x = math.radians(7); bpy.ops.object.transform_apply(); t.data.materials.append(M('#1a2f5e', .7)); bv = t.modifiers.new('b', 'BEVEL'); bv.width = .02; bv.segments = 2; s._rigid(t, 'hair')

    # ---------- menerapkan pose. Semua rotasi dalam sumbu badan, jadi mudah dibaca ----------
    def apply(s, p, f):
        """p: x y z(lompat) yaw pitch roll | hipz hipx hipy hp hr hy (pinggul) | sp sr sy (dada) | np nr ny (kepala) | hpz hrz (rambut)
        aL aR = (depan, samping, putar, siku) derajat | fL fR = (x, y_maju, z_naik, tekuk) posisi telapak relatif posisi diam | sq gepeng | face"""
        g = p.get; R = math.radians; a = s.arm; pb = a.pose.bones; keys = []
        def rot(b, m3): r = s.rest[b]; pb[b].rotation_quaternion = (r.inverted() @ m3 @ r).to_quaternion()
        E = lambda x, y, z: Euler((R(x), R(y), R(z)), 'XYZ').to_matrix()
        a.location = (g('x', 0), g('y', 0), g('z', 0)); a.rotation_mode = 'XYZ'; a.rotation_euler = (R(g('pitch', 0)), R(g('roll', 0)), R(g('yaw', 0))); sq = g('sq', 1); a.scale = (sq ** -.5 * g('s', 1), sq ** -.5 * g('s', 1), sq * g('s', 1))
        H = E(g('hp', 0), g('hr', 0), g('hy', 0)); ht = Vector((g('hipx', 0), -g('hipy', 0), g('hipz', 0))); pb['hips'].location = s.rest['hips'].inverted() @ ht; rot('hips', H)
        rot('chest', E(g('sp', 0), g('sr', 0), g('sy', 0))); rot('head', E(g('np', 0), g('nr', 0), g('ny', 0))); rot('hair', E(g('hpz', 0), g('hrz', 0), 0))
        for d, sg in (('L', -1), ('R', 1)):
            fw, side, tw, el = p.get('a' + d, (0, 4, 0, 8)); rot('arm' + d, E(-fw, 0, 0) @ E(0, side * sg, 0) @ E(0, 0, tw * sg)); rot('fore' + d, E(-el, 0, 0))
            fx, fy, fz, _ = p.get('f' + d, (0, 0, 0, 0)); jx = .5 if d == 'L' else -.5; J = Vector((0, 0, 2)) + ht + H @ Vector((jx, 0, 0)); T = Vector((jx - fx * sg, -fy, fz)); v = T - J; L = min(v.length, 1.997); v.normalize()
            k = math.acos(max(-1, min(1, L / 2))); ax = Vector((1, 0, 0)); ax = (ax - v * ax.dot(v)).normalized(); zf = lambda w: Matrix((ax, (-w).cross(ax), -w)).transposed()
            th = Quaternion(ax, -k) @ v; sh = Quaternion(ax, k) @ v; Mt = zf(th); Ms = zf(sh); rot('leg' + d, H.inverted() @ Mt); rot('shin' + d, Mt.inverted() @ Ms)
        a.keyframe_insert('location', frame=f); a.keyframe_insert('rotation_euler', frame=f); a.keyframe_insert('scale', frame=f); pb['hips'].keyframe_insert('location', frame=f)
        for b in pb: b.keyframe_insert('rotation_quaternion', frame=f)
        fc = g('face', 'neutral')
        if fc != s.last: i = FACES.index(fc); s.loc.default_value = ((i % 4) * .25, 1 - (i // 4 + 1) * .25, 0); s.loc.keyframe_insert('default_value', frame=f); s.last = fc

def constant_faces():
    """Muka harus ganti seketika, bukan bergeser di antara dua gambar."""
    for m in bpy.data.materials:
        ad = m.node_tree and m.node_tree.animation_data
        if not (ad and ad.action): continue
        for ly in ad.action.layers:
            for st in ly.strips:
                for cb in st.channelbags:
                    for fc in cb.fcurves:
                        for k in fc.keyframe_points: k.interpolation = 'CONSTANT'
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = FPS; sc.render.resolution_x = 1080; sc.render.resolution_y = 1920; sc.render.engine = 'BLENDER_EEVEE'; sc.view_settings.view_transform = 'Khronos PBR Neutral'; return sc
CAST = {o['name']: o for o in json.load(open(os.path.join(HERE, 'cast.json'), encoding='utf-8'))}
