# Melukis baju dan muka bergaya Roblox. Jalan di Python biasa (Pillow), dipanggil sebelum Blender.
# Atlas baju 2048: baris = badan / lengan / kaki, kolom = depan / belakang / kiri / kanan. Atlas muka 4x4.
import math, random, sys, json, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops
S = 1024  # satu sel dilukis besar lalu dikecilkan ke 512
def hx(c): c = c.lstrip('#'); return tuple(int(c[i:i+2], 16) for i in (0, 2, 4))
def sh(c, k): return tuple(max(0, min(255, int(v * k))) for v in c)

def fabric(base, seed, folds=5, amt=0.10):
    """Kain: gradasi, lipatan lembut, pinggir gelap. Ini yang membuat balok terbaca sebagai baju."""
    r = random.Random(seed); im = Image.new('RGB', (S, S), base)
    m = Image.new('L', (S, S), 128); d = ImageDraw.Draw(m)
    for _ in range(folds):
        x, y, a, L = r.uniform(0, S), r.uniform(0, S), r.uniform(-0.5, 0.5) + (math.pi / 2 if r.random() < .4 else 0), r.uniform(200, 520)
        p = [(x + math.cos(a) * L * k / 8, y + math.sin(a) * L * k / 8 + 30 * math.sin(k * .8 + seed)) for k in range(9)]
        d.line(p, fill=r.choice([70, 185]), width=int(r.uniform(16, 44)))
    m = m.filter(ImageFilter.GaussianBlur(20)); g = Image.linear_gradient('L').resize((S, S))
    k = Image.eval(m, lambda v: int(128 + (v - 128) * amt * 7)); im = ImageChops.multiply(im, Image.merge('RGB', [Image.eval(k, lambda v: min(255, 127 + v))] * 3))
    im = ImageChops.multiply(im, Image.merge('RGB', [Image.eval(g, lambda v: 255 - int(v * .17))] * 3))
    e = Image.new('L', (S, S), 200); ImageDraw.Draw(e).rectangle([36, 36, S - 36, S - 36], fill=255); e = e.filter(ImageFilter.GaussianBlur(26))
    return ImageChops.multiply(im, Image.merge('RGB', [e] * 3))
def star(d, cx, cy, r, fill, inner=.48):
    d.polygon([(cx + (r if i % 2 == 0 else r * inner) * math.sin(i * math.pi / 5), cy - (r if i % 2 == 0 else r * inner) * math.cos(i * math.pi / 5)) for i in range(10)], fill=fill)
def heart(d, cx, cy, r, fill):
    d.polygon([(cx + r * 0.0625 * 16 * math.sin(a) ** 3, cy - r * 0.0625 * (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a))) for a in [i * math.tau / 60 for i in range(60)]], fill=fill)

def outfit(o, path):
    skin, top, slv, bot, shoe = [hx(o[k]) for k in ('skin', 'top', 'sleeve', 'bottom', 'shoe')]; acc = hx(o.get('accent', '#ffffff')); kind = o.get('kind', 'tee')
    A = Image.new('RGB', (2048, 2048), skin); sd = sum(map(ord, o['name']))
    for c in range(4):                                       # ---- badan
        im = fabric(top, sd + c, 6); d = ImageDraw.Draw(im); dk, lt = sh(top, .68), sh(top, 1.22); front = c == 0; back = c == 1
        if kind == 'stripe':
            for i in range(5): d.rectangle([0, 90 + i * 190, S, 180 + i * 190], fill=acc)
            im = ImageChops.multiply(im, fabric((255, 255, 255), sd + c, 6)); d = ImageDraw.Draw(im)
        if kind == 'hoodie':
            if front:
                d.polygon([(250, 0), (774, 0), (640, 170), (512, 215), (384, 170)], fill=sh(top, .5)); d.polygon([(350, 0), (674, 0), (590, 110), (512, 140), (434, 110)], fill=hx(o.get('under', '#f4f4f4')))
                d.line([(250, 0), (384, 170), (512, 215), (640, 170), (774, 0)], fill=lt, width=16)
                for x in (425, 599): d.line([(x, 165), (x - 6, 330), (x + 3, 420)], fill=(245, 245, 245), width=15); d.rounded_rectangle([x - 12, 410, x + 16, 450], 6, fill=(205, 205, 210))
                d.polygon([(270, 700), (754, 700), (850, 905), (174, 905)], fill=sh(top, .88)); d.line([(270, 700), (754, 700)], fill=dk, width=9); d.line([(270, 700), (174, 905)], fill=dk, width=13); d.line([(754, 700), (850, 905)], fill=dk, width=13)
            if back: d.pieslice([190, -330, 834, 330], 0, 180, fill=sh(top, .84), outline=dk, width=12); d.arc([290, -240, 734, 240], 0, 180, fill=dk, width=9)
            d.rectangle([0, 925, S, S], fill=sh(top, .82)); [d.line([(x, 930), (x, S)], fill=dk, width=5) for x in range(10, S, 34)]
        elif kind == 'shirt':
            if front:
                d.polygon([(300, 0), (724, 0), (512, 250)], fill=sh(skin, .86)); d.polygon([(250, 0), (330, 0), (520, 260), (400, 320)], fill=lt, outline=dk); d.polygon([(774, 0), (694, 0), (504, 260), (624, 320)], fill=lt, outline=dk)
                if o.get('tie'): t = hx(o['tie']); d.polygon([(470, 215), (554, 215), (580, 300), (444, 300)], fill=sh(t, .8)); d.polygon([(452, 300), (572, 300), (610, 800), (512, 890), (414, 800)], fill=t)
                else: d.line([(512, 260), (512, S)], fill=dk, width=8); [d.ellipse([530, y, 560, y + 30], fill=(240, 240, 235), outline=dk, width=4) for y in range(340, 960, 150)]
        elif kind == 'cardigan':
            if front:
                d.polygon([(330, 0), (694, 0), (560, S), (464, S)], fill=hx(o.get('under', '#fff3e0'))); [d.line(l, fill=dk, width=20) for l in ([(330, 0), (464, S)], [(694, 0), (560, S)])]
                [d.ellipse([570, y, 612, y + 42], fill=acc, outline=dk, width=5) for y in (430, 600, 770)]
            for y in range(0, S, 26): d.line([(0, y), (S, y)], fill=sh(top, .93), width=3)
        elif front: d.pieslice([330, -170, 694, 170], 0, 180, fill=sh(skin, .9)); d.arc([318, -182, 706, 182], 0, 180, fill=dk, width=20)
        if front and o.get('emblem') == 'star': star(d, 512, 560, 150, sh(acc, .72)); star(d, 512, 548, 146, acc)
        if front and o.get('emblem') == 'heart': heart(d, 512, 560, 160, acc)
        if kind not in ('hoodie',): d.line([(0, 985), (S, 985)], fill=dk, width=7)
        A.paste(im.resize((512, 512), Image.LANCZOS), (c * 512, 0))
    for c in range(4):                                       # ---- lengan (y=0 bahu, bawah tangan)
        long = o.get('long', kind in ('hoodie', 'shirt', 'cardigan')); cut = 800 if long else 430
        im = fabric(skin, 3, 0); f = fabric(slv, sd + 10 + c, 5); im.paste(f.crop((0, 0, S, cut)), (0, 0)); d = ImageDraw.Draw(im); dk = sh(slv, .66)
        if kind == 'stripe': [d.rectangle([0, y, S, y + 90], fill=acc) for y in range(90, cut - 60, 190)]
        if long: d.rectangle([0, cut - 80, S, cut], fill=sh(slv, .82)); d.line([(0, cut - 80), (S, cut - 80)], fill=dk, width=8)
        else: d.line([(0, cut - 34), (S, cut - 34)], fill=dk, width=6)
        d.rectangle([0, cut, S, cut + 26], fill=sh(skin, .72))
        A.paste(im.resize((512, 512), Image.LANCZOS), (c * 512, 512))
    for c in range(4):                                       # ---- kaki dan sepatu
        im = fabric(bot, sd + 20 + c, 5, .13); d = ImageDraw.Draw(im); dk = sh(bot, .62)
        if o.get('jeans', True): d.line([(60, 0), (60, 800)], fill=sh(bot, 1.35), width=6); d.rectangle([0, 735, S, 800], fill=sh(bot, 1.18)); d.line([(0, 735), (S, 735)], fill=dk, width=6)
        d.rectangle([0, 800, S, S], fill=shoe); d.rectangle([0, 800, S, 822], fill=sh(shoe, .55)); d.rectangle([0, 955, S, S], fill=(238, 238, 236)); d.line([(0, 955), (S, 955)], fill=sh(shoe, .6), width=8)
        if c == 0: d.pieslice([140, 850, 884, 1200], 180, 360, fill=(238, 238, 236)); [d.line([(330, y), (694, y)], fill=(250, 250, 250), width=16) for y in (846, 884)]
        A.paste(im.resize((512, 512), Image.LANCZOS), (c * 512, 1024))
    A.paste(skin, (0, 1536, 2048, 2048)); A.save(path)

FACES = ['neutral', 'happy', 'grin', 'laugh', 'smug', 'worried', 'shock', 'angry', 'sad', 'bored', 'blink', 'awe', 'talkA', 'talkB', 'scream', 'determined']
def face(name, o):
    """Gaya decal Roblox klasik: mata oval hitam dengan kilau, mulut garis tebal. Tidak ada mata putih kartun."""
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); K = (22, 18, 20, 255); W = (255, 255, 255, 255); brow = hx(o.get('brow', '#2a1c16')) + (255,)
    L, R, Y = 330, 694, 430
    def eyes(w=50, h=92, dx=0, dy=0, hl=True, lid=0):
        for x in (L, R):
            d.ellipse([x - w + dx, Y - h + dy, x + w + dx, Y + h + dy], fill=K)
            if hl: d.ellipse([x - w * .1 + dx, Y - h * .72 + dy, x + w * .62 + dx, Y - h * .08 + dy], fill=W); d.ellipse([x - w * .5 + dx, Y + h * .3 + dy, x - w * .12 + dx, Y + h * .6 + dy], fill=(255, 255, 255, 190))
            if lid: d.rectangle([x - w - 8 + dx, Y - h - 8 + dy, x + w + 8 + dx, Y - h + 2 * h * lid + dy], fill=(0, 0, 0, 0)); d.line([(x - w - 12 + dx, Y - h + 2 * h * lid + dy), (x + w + 12 + dx, Y - h + 2 * h * lid + dy)], fill=K, width=20)
    def wide(p=36, dx=0):                                    # mata membelalak: satu-satunya yang memakai putih
        for x in (L, R): d.ellipse([x - 84, Y - 104, x + 84, Y + 104], fill=W, outline=K, width=17); d.ellipse([x - p + dx, Y - p, x + p + dx, Y + p], fill=K); d.ellipse([x + dx, Y - p * .7, x + p * .6 + dx, Y - p * .1], fill=W)
    def brows(inner=0, outer=0, y=275, w=30):
        d.line([(L - 86, y + outer), (L + 76, y + inner)], fill=brow, width=w, joint='curve'); d.line([(R + 86, y + outer), (R - 76, y + inner)], fill=brow, width=w)
        for x, yy in ((L - 86, y + outer), (L + 76, y + inner), (R + 86, y + outer), (R - 76, y + inner)): d.ellipse([x - w / 2, yy - w / 2, x + w / 2, yy + w / 2], fill=brow)
    def curve(x0, x1, y, dep, w=24):
        p = [(x0 + (x1 - x0) * i / 24, y + dep * math.sin(math.pi * i / 24)) for i in range(25)]; d.line(p, fill=K, width=w, joint='curve'); [d.ellipse([x - w / 2, yy - w / 2, x + w / 2, yy + w / 2], fill=K) for x, yy in (p[0], p[-1])]
    def mouth(x0, x1, y, h, teeth=True, tongue=True, up=False):
        m = Image.new('L', (S, S), 0); md = ImageDraw.Draw(m); md.pieslice([x0, y - h, x1, y + h], 0 if not up else 180, 180 if not up else 360, fill=255)
        i = Image.new('RGBA', (S, S), (92, 20, 30, 255)); q = ImageDraw.Draw(i); mx = (x0 + x1) / 2; top = y if not up else y - h
        if tongue: q.ellipse([mx - (x1 - x0) * .3, top + h * .55, mx + (x1 - x0) * .3, top + h * 1.5], fill=(238, 96, 108, 255))
        if teeth: q.rectangle([x0, top - 5, x1, top + h * .27], fill=W)
        im.paste(i, (0, 0), m); d.arc([x0, y - h, x1, y + h], 0 if not up else 180, 180 if not up else 360, fill=K, width=18); d.line([(x0, y), (x1, y)], fill=K, width=18)
    n = name
    if n == 'neutral': eyes(); brows(); curve(440, 584, 690, 14)
    elif n == 'happy': eyes(); brows(-4, 6, 262); curve(372, 652, 640, 90)
    elif n == 'grin': eyes(); brows(-6, 8, 255); mouth(352, 672, 620, 130, True, True)
    elif n == 'laugh': [d.arc([x - 80, Y - 60, x + 80, Y + 90], 185, 355, fill=K, width=30) for x in (L, R)]; brows(-4, 14, 245); mouth(330, 694, 600, 185)
    elif n == 'smug': eyes(lid=.36, dx=14); brows(22, -18, 285); p = [(440, 690), (560, 706), (655, 650)]; d.line(p, fill=K, width=24, joint='curve')
    elif n == 'worried': eyes(46, 84); brows(-42, 26, 285); curve(410, 614, 725, -46)
    elif n == 'shock': wide(); brows(-22, 10, 235); d.ellipse([452, 630, 572, 800], fill=(92, 20, 30), outline=K, width=18)
    elif n == 'angry': eyes(48, 76, dy=14); brows(62, -30, 285, 40); curve(400, 624, 735, -52, 28)
    elif n == 'sad': eyes(48, 82, dy=10); brows(-52, 34, 290); curve(394, 630, 755, -78); d.ellipse([L - 70, Y + 100, L - 22, Y + 170], fill=(120, 196, 255, 235))
    elif n == 'bored': eyes(lid=.46); brows(8, 0, 300); d.line([(430, 700), (594, 700)], fill=K, width=24)
    elif n == 'blink': [d.line([(x - 66, Y + 16), (x + 66, Y + 16)], fill=K, width=24) for x in (L, R)]; brows(0, 6, 285); curve(440, 584, 690, 14)
    elif n == 'awe': eyes(66, 112); [d.ellipse([x + 6, Y + 26, x + 44, Y + 70], fill=(255, 214, 90, 255)) for x in (L, R)]; brows(-18, 8, 225); mouth(424, 600, 650, 100, False, True)
    elif n == 'talkA': eyes(); brows(); mouth(420, 604, 650, 84)
    elif n == 'talkB': eyes(); brows(-6, 4, 268); d.ellipse([462, 636, 562, 740], fill=(92, 20, 30), outline=K, width=17)
    elif n == 'scream': wide(24); brows(-40, 20, 222); mouth(372, 652, 640, 220)
    elif n == 'determined': eyes(48, 84, dy=8); brows(40, -20, 278, 36); d.line([(424, 705), (600, 694)], fill=K, width=26)
    if o.get('glasses'):
        for x in (L, R): d.rounded_rectangle([x - 128, Y - 124, x + 128, Y + 124], 74, fill=(210, 235, 255, 40), outline=(50, 36, 60, 255), width=22)
        d.line([(L + 128, Y - 14), (R - 128, Y - 14)], fill=(50, 36, 60, 255), width=20)
    if o.get('mustache'): d.polygon([(512, 590), (600, 566), (700, 610), (745, 672), (620, 662), (512, 630), (404, 662), (279, 672), (324, 610), (424, 566)], fill=brow)
    if o.get('blush'): b = Image.new('RGBA', (S, S), (255, 110, 120, 0)); q = ImageDraw.Draw(b); [q.ellipse([x - 70, 545, x + 70, 620], fill=(255, 110, 120, 110)) for x in (225, 799)]; im = Image.alpha_composite(b.filter(ImageFilter.GaussianBlur(14)), im)
    return im.resize((512, 512), Image.LANCZOS)
def faces(o, path):
    A = Image.new('RGBA', (2048, 2048), (0, 0, 0, 0)); [A.paste(face(n, o), ((i % 4) * 512, (i // 4) * 512)) for i, n in enumerate(FACES)]; A.save(path)
if __name__ == '__main__':
    cast = json.load(open(sys.argv[1], encoding='utf-8')); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    for o in cast: outfit(o, f"{out}/{o['name']}_baju.png"); faces(o, f"{out}/{o['name']}_muka.png")
    print('OK', len(cast), 'tokoh')
