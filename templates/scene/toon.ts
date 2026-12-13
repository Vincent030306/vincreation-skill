// Flat 2D cartoon Ghost Army cast + WWII props + 2D cartoon effect sprites drawn on Canvas2D.
// Follows the cartoon-3d-short character craft: superellipse bean heads (h/w 0.94), thick-thin plum outline (#241726),
// soft painted crescents, single-stroke limbs with ink-dot hands, deadpan lidded/shock/grin/nervous faces, no blush.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84];
const SH_CLOTH: C3 = [0.64, 0.66, 0.74];
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
export type HatKind = "m1" | "beret_red" | "beret_black" | "headphones" | "stahlhelm" | "officer_cap" | "bonnet" | "hair" | "nightcap" | null;
export type PropKind =
  | null
  | "rifle"
  | "brush"
  | "scissors"
  | "mask"
  | "mic"
  | "binoculars"
  | "folded_tank"
  | "pin"
  | "baguette"
  | "tape_measure"
  | ["pump", number];

export type Outfit = {
  jacket: string;
  pants: string;
  boots: string;
  hat?: HatKind;
  belt?: string | null;
  buttons?: string;
  moustache?: string;
  skin?: string;
  hair?: string;
  dress?: string;
  scarf?: string;
  build?: Build;
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
const rnd = (seed: number, k: number) => {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2];
  const out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

// ---------------- WWII Outfits ----------------
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const giSoldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => ({
  jacket: "#6b774a",
  pants: "#576140",
  boots: "#4a3222",
  hat: "m1",
  belt: "#a89872",
  buttons: "#d4b86a",
  skin: SKINS[v % 4],
  moustache: v % 4 === 1 ? "#4a3426" : undefined,
  ...extra,
});

export const GI_PAINTER: Outfit = giSoldier(0, { hat: "beret_red", scarf: "#e85c4a" });
export const GI_DESIGNER: Outfit = giSoldier(1, { hat: "hair", hair: "#4a3020", scarf: "#f2ca46", jacket: "#5e6e48" });
export const GI_ACTOR: Outfit = giSoldier(2, { hat: "hair", hair: "#2b2530", scarf: "#6f4ea8", jacket: "#68764a" });
export const GI_SOUND: Outfit = giSoldier(3, { hat: "headphones", jacket: "#586646" });

export const GERMAN_SOLDIER = (v = 0): Outfit => ({
  jacket: "#58626e",
  pants: "#474f59",
  boots: "#22242a",
  hat: "stahlhelm",
  belt: "#26282e",
  buttons: "#c4c8cf",
  skin: SKINS[v % 4],
});

export const GERMAN_GENERAL: Outfit = {
  jacket: "#4f5864",
  pants: "#3e4650",
  boots: "#1d1f26",
  hat: "officer_cap",
  belt: "#24262c",
  buttons: "#e8c45a",
  moustache: "#3a322c",
  build: "stout",
  skin: SKIN,
};

export const frenchVillager = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#c25a5a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "beret_black", scarf: "#d44b4b" };
};

export const FRENCH_BAKER: Outfit = {
  jacket: "#f5f1e6",
  pants: "#3a3f4e",
  boots: "#4a3426",
  hat: "beret_black",
  scarf: "#d9433a",
  belt: "#c7bca5",
  moustache: "#4a3222",
  skin: SKIN,
};

export const GERMAN_PAJAMA = (v = 0): Outfit => ({
  jacket: v % 2 === 0 ? "#8cb4dc" : "#96c2b0",
  pants: v % 2 === 0 ? "#729ac2" : "#7ca896",
  boots: "#f0d4b0",
  hat: "nightcap",
  buttons: "#ffffff",
  skin: SKINS[v % 4],
});

// ---------------- Pen ----------------
export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => {
      const [x, y] = this.P(p[0], p[1]);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    if (close) g.closePath();
  }
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 40): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};
const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + (nx * wa) / 2, a[1] + (ny * wa) / 2], [b[0] + (nx * wb) / 2, b[1] + (ny * wb) / 2],
    [b[0] - (nx * wb) / 2, b[1] - (ny * wb) / 2], [a[0] - (nx * wa) / 2, a[1] - (ny * wa) / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours & faces ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };
export const blobPts = (cx: number, cy: number, B: Blob, n = 64): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

export type Expr = "neutral" | "stern" | "grin" | "laugh" | "nervous" | "shock" | "smug" | "smile" | "smile_closed" | "angry";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "grin" | "laugh" | "O" | "wave" | "teeth";
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  angry: { eye: ["lid", "lid"], brow: [6, -3], mouth: "teeth" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  smug: { eye: ["lid", "lid"], brow: [-2, 1], mouth: "smirk" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smile" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK => (lid >= 1 && k !== "happy" && k !== "squeeze" ? "dash" : lid > 0 ? halfLid(k) : k);
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
  }
};

const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": {
      const s: P2[] = [];
      for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]);
      p.stroke(s, 3 * u);
      break;
    }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
  }
};

const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, skin: string, moustache?: string, stout = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - 18 * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache)
    for (const s of [-1, 1])
      taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 20 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3.5 * u, 6 * u, "#9fd4ff", 2 * u);
};

// ---------------- WWII Hats ----------------
const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(3 * (rnd(seed, 20) - 0.5));
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);

  if (o.hat === "m1") {
    // Classic rounded US WWII M1 steel helmet
    const yb = crown + 0.34 * HH;
    const dome = R([
      ...ellPts(cx, yb, 57 * u, 42 * u, 180, 360, 0, 28),
      [cx + 60 * u, yb + 5 * u],
      [cx - 60 * u, yb + 5 * u],
    ]);
    p.shadedFill(dome, "#5b6941", "#3b452a", light, 58 * u, 0.4);
    p.poly(dome, null, ow);
    // Little netting stripe / white stripe accent
    p.stroke(R([[cx - 48 * u, yb - 4 * u], [cx + 48 * u, yb - 4 * u]]), 2.2 * u, "#445030");
  } else if (o.hat === "stahlhelm") {
    // Flared German WWII Stahlhelm helmet
    const yb = crown + 0.36 * HH;
    const pts = R([
      [cx - 62 * u, yb + 12 * u],
      [cx - 52 * u, yb - 4 * u],
      ...ellPts(cx, yb - 2 * u, 52 * u, 39 * u, 185, 355, 0, 24),
      [cx + 52 * u, yb - 4 * u],
      [cx + 62 * u, yb + 12 * u],
      [cx + 44 * u, yb + 8 * u],
      [cx - 44 * u, yb + 8 * u],
    ]);
    p.shadedFill(pts, "#4c545e", "#2d323a", light, 58 * u, 0.4);
    p.poly(pts, null, ow);
  } else if (o.hat === "officer_cap") {
    // Peaked WWII General cap with gold cord
    const yb = crown + 0.28 * HH;
    const crownPts = R([[cx - 46 * u, yb], [cx - 56 * u, yb - 24 * u], [cx, yb - 32 * u], [cx + 56 * u, yb - 24 * u], [cx + 46 * u, yb]]);
    p.shadedFill(crownPts, "#4f5864", "#2e343d", light, 55 * u, 0.4);
    p.poly(crownPts, null, ow);
    p.poly(R([[cx - 48 * u, yb - 4 * u], [cx + 48 * u, yb - 4 * u], [cx + 48 * u, yb + 4 * u], [cx - 48 * u, yb + 4 * u]]), "#22242a", 2.4 * u);
    p.stroke(R([[cx - 42 * u, yb - 4 * u], [cx + 42 * u, yb - 4 * u]]), 3.2 * u, "#e8c45a");
    const [px, py] = R([[cx, yb + 5 * u]])[0];
    p.ell(px, py, 44 * u, 8 * u, "#16181c", 2.5 * u, 0, 180, (a * 180) / Math.PI);
  } else if (o.hat === "beret_red" || o.hat === "beret_black") {
    const col = o.hat === "beret_red" ? "#c83838" : "#2b2933";
    const yb = crown + 0.25 * HH;
    const bpts = R(ellPts(cx - 10 * u, yb - 12 * u, 58 * u, 24 * u, 0, 360, -10, 28));
    p.shadedFill(bpts, col, mul(col, SH_FELT), light, 55 * u, 0.35);
    p.poly(bpts, null, ow);
    // little beret stem
    p.stroke(R([[cx - 12 * u, yb - 35 * u], [cx - 16 * u, yb - 45 * u]]), 4.5 * u, INK);
  } else if (o.hat === "headphones") {
    const cut = crown + 0.38 * HH;
    // Headband over top of head + big studio earcups
    p.arc(cx, hc - 4 * u, 56 * u, 52 * u, 180, 360, 7 * u, "#2e313a");
    for (const s of [-1, 1]) {
      p.ell(cx + s * 54 * u, hc + 2 * u, 13 * u, 22 * u, "#3c414d", ow * 0.85);
      p.ell(cx + s * 56 * u, hc + 2 * u, 7 * u, 13 * u, "#d9a942", 2 * u);
    }
    // subtle hair tuft
    p.stroke([[cx - 10 * u, cut - 26 * u], [cx + 4 * u, cut - 14 * u]], 3 * u, INK);
  } else if (o.hat === "hair") {
    const cut = crown + 0.40 * HH;
    const keep = (_x: number, y: number) => y < cut;
    const n = hp.length;
    const startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)]
      .filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * 1.04] as P2);
    if (arc.length >= 3) {
      const col = o.hair ?? "#4a3020";
      p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
      p.poly(arc, null, ow);
    }
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx, crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.52 * W, 0.22 * HH, 195, 345, 9 * u, "#e9cf8f");
    p.arc(bx, by, 0.52 * W + 4 * u, 0.22 * HH + 4 * u, 195, 345, 2 * u, INK);
  } else if (o.hat === "nightcap") {
    // Classic sleeping nightcap with drooping pom-pom!
    const yb = crown + 0.24 * HH;
    const capPts = R([
      [cx - 48 * u, yb + 4 * u],
      [cx - 26 * u, yb - 42 * u],
      [cx + 38 * u, yb - 54 * u],
      [cx + 66 * u, yb - 12 * u],
      [cx + 46 * u, yb + 4 * u],
    ]);
    p.shadedFill(capPts, "#6a93c7", "#486a96", light, 55 * u, 0.35);
    p.poly(capPts, null, ow);
    p.band(R([[cx - 50 * u, yb + 4 * u], [cx + 48 * u, yb + 4 * u]]), "#f8f4ea", 13 * u, 2.5 * u, "round");
    const [px, py] = R([[cx + 68 * u, yb - 10 * u]])[0];
    p.ell(px, py, 14 * u, 14 * u, "#f8f4ea", 3.5 * u);
  }
  void facing;
};

// ---------------- Body Front ----------------
const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

export type FrontOpts = {
  phase?: number;
  expr?: Expr;
  mode?: "march" | "stroll" | "stand" | "lift" | "sit" | "peek" | "run" | "jump_shock" | "poke" | "type_fast" | "point" | "drama" | "shiver";
  look?: number;
  blink?: boolean | number;
  prop?: PropKind;
  tilt?: number;
  headTilt?: number;
  wave?: number;
  hatPop?: number;
  squash?: [number, number];
  light?: number;
  facing?: -1 | 0 | 1;
  seed?: number;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const {
    phase = 0, expr = "neutral", mode = "stand", look = 0, blink = false, prop = null,
    tilt = 0, headTilt = 0, wave, hatPop = 0, squash, light = DEF_LIGHT, facing = 0, seed = 1,
  } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;

  // Real cartoon squash-and-stretch transform anchored cleanly at feet!
  const g = p.g;
  g.save();
  if (squash) {
    g.translate(300, sole);
    g.scale(squash[0], squash[1]);
    g.translate(-300, -sole);
  }

  const bob =
    mode === "run" ? -0.045 * tall * Math.abs(Math.sin(two * phase))
      : mode === "march" || mode === "lift" ? 0.025 * tall * Math.cos(2 * two * phase)
      : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase)
      : mode === "shiver" ? 0.01 * tall * Math.sin(two * phase * 4)
      : 0;
  const torsoBot = mode === "sit" ? sole - 0.28 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;

  // ---- legs ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 34 * u, hipY + 0.25 * HH], f: P2 = [300 + side * 38 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 3 * u], footW, footCol);
    }
  } else if (mode === "jump_shock") {
    // Splayed airborne cartoon shock legs!
    for (const side of [-1, 1]) {
      const hx = 300 + side * 15 * u, kx = 300 + side * 46 * u, fx = 300 + side * 38 * u;
      const ky = hipY + 0.45 * (sole - hipY), fy = sole - 26 * u;
      p.stroke(curve([hx, hipY], [kx, ky], [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 4 * u, fy], [fx + side * 14 * u, fy - 6 * u], footW, footCol);
    }
  } else if (mode === "run") {
    // Wild comic sprint legs kicking high!
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const s = Math.sin(two * (phase + ph));
      const up = Math.max(0, s) * 95;
      const stride = s * 42 * u * (facing || 1);
      const hx = 300 + side * 14 * u, fx = 300 + stride + side * 10 * u, fy = sole - 6 * u - up;
      const k: P2 = [(hx + fx) / 2 + (facing || 1) * 20 * u, (hipY + fy) / 2 - up * 0.12];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - 4 * u, fy], [fx + (facing || 1) * 14 * u, fy - 4 * u], footW, footCol);
    }
  } else if (mode === "shiver") {
    // Knocking trembling knees!
    const shiv = Math.sin(two * phase * 6) * 8 * u;
    for (const side of [-1, 1]) {
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u;
      const k: P2 = [300 + side * 8 * u + shiv, (hipY + fy) / 2];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  } else {
    const L = mode === "march" || mode === "lift" ? 65 : mode === "stroll" ? 36 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }

  // ---- upper body ----
  const sway =
    mode === "run" ? 13 * (facing || 1) + 4 * Math.sin(two * phase)
      : mode === "poke" ? 18 * (facing || -1)
      : mode === "march" || mode === "lift" ? 2.0 * Math.sin(two * phase)
      : mode === "shiver" ? 4.5 * Math.sin(two * phase * 8)
      : mode === "stroll" ? 1.0 * Math.sin(two * phase)
      : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const T: Blob = {
    a: ((Bd.tw / 2) * W) / 1.06,
    b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
    nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7,
  };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" || mode === "run" ? Math.sin(two * phase) : 0;

  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];
  if (mode === "lift") {
    const bounceArm = 10 * u * Math.abs(Math.sin(two * phase));
    for (const side of [-1, 1]) {
      const S = sh(side);
      arms.push({ pts: [S, [tcx + side * (1.2 * T.a + 12 * u), chin - 0.35 * HH - bounceArm], [tcx + side * (0.95 * T.a + 8 * u), crown - 0.48 * HH - bounceArm]], front: true });
    }
  } else if (mode === "jump_shock") {
    // Both arms flung high skyward in total cartoon panic!
    for (const side of [-1, 1]) {
      const S = sh(side);
      arms.push({ pts: [S, [tcx + side * (1.45 * T.a + 18 * u), chin - 0.25 * HH], [tcx + side * (1.65 * T.a + 26 * u), crown - 0.45 * HH]], front: true });
    }
  } else if (mode === "type_fast") {
    // Frantic rapid-fire Morse telegraph tapping arms!
    const tapL = Math.sin(two * phase * 8) * 18 * u;
    const tapR = Math.cos(two * phase * 8) * 22 * u;
    const SL = sh(-1), SR = sh(1);
    arms.push({ pts: [SL, [tcx - 1.2 * T.a - 6 * u, SL[1] + 0.35 * HH], [tcx - 0.55 * T.a, SL[1] + 0.62 * HH + tapL]], front: true });
    arms.push({ pts: [SR, [tcx + 1.25 * T.a + 14 * u, SR[1] + 0.28 * HH], [tcx + 1.45 * T.a + 28 * u, SR[1] + 0.58 * HH + tapR]], front: true });
  } else if (mode === "poke") {
    // Leaning in slyly holding out a sharp sewing pin toward facing side!
    const dir = facing || -1;
    const SB = sh(-dir), SF = sh(dir);
    arms.push({ pts: [SB, [tcx - dir * (1.25 * T.a + 8 * u), SB[1] + 0.4 * HH], [tcx - dir * (1.15 * T.a + 16 * u), SB[1] + 0.7 * HH]], front: false });
    arms.push({ pts: [SF, [tcx + dir * (1.45 * T.a + 20 * u), SF[1] + 0.08 * HH], [tcx + dir * (1.95 * T.a + 44 * u), SF[1] - 0.04 * HH]], front: true });
  } else if (mode === "point") {
    // Dramatic angry pointing forward!
    const dir = facing || 1;
    const SB = sh(-dir), SF = sh(dir);
    arms.push({ pts: [SB, [tcx - dir * (1.15 * T.a + 6 * u), SB[1] + 0.42 * HH], [tcx - dir * (0.9 * T.a), SB[1] + 0.72 * HH]], front: false });
    arms.push({ pts: [SF, [tcx + dir * (1.4 * T.a + 18 * u), SF[1] - 0.05 * HH], [tcx + dir * (1.95 * T.a + 40 * u), SF[1] - 0.22 * HH]], front: true });
  } else if (mode === "drama") {
    // Over-the-top Shakespeare theatre actor pose!
    const SL = sh(-1), SR = sh(1);
    arms.push({ pts: [SL, [tcx - 1.15 * T.a - 12 * u, SL[1] + 0.28 * HH], [tcx - 0.2 * T.a, SL[1] + 0.34 * HH]], front: true });
    arms.push({ pts: [SR, [tcx + 1.3 * T.a + 18 * u, SR[1] - 0.22 * HH], [tcx + 1.45 * T.a + 28 * u, crown - 0.22 * HH]], front: true });
  } else if (prop === "binoculars") {
    for (const side of [-1, 1]) {
      const S = sh(side);
      arms.push({ pts: [S, [tcx + side * (1.2 * T.a + 10 * u), chin + 0.05 * HH], [300 + side * 16 * u, hc + 4 * u]], front: true });
    }
  } else {
    // Left arm
    if (prop === "brush") {
      const S = sh(-1);
      arms.push({ pts: [S, [tcx - 1.15 * T.a - 8 * u, S[1] + 0.35 * HH], [tcx - 1.05 * T.a - 18 * u, S[1] + 0.2 * HH]], front: true });
    } else if (prop === "tape_measure") {
      const S = sh(-1);
      arms.push({ pts: [S, [tcx - 1.25 * T.a - 14 * u, S[1] + 0.22 * HH], [tcx - 1.35 * T.a - 28 * u, S[1] + 0.06 * HH]], front: true });
    } else {
      arms.push({ pts: hang(-1, -sw), front: false });
    }
    // Right arm
    if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "brush" || prop === "scissors" || prop === "mask" || prop === "mic" || prop === "rifle" || prop === "baguette" || prop === "tape_measure") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.15 * T.a + 12 * u, S[1] + 0.1 * HH], [tcx + 1.25 * T.a + 24 * u, S[1] - 0.25 * HH]], front: true });
    } else if (Array.isArray(prop) && prop[0] === "pump") {
      const S = sh(1), k = prop[1];
      arms.push({ pts: [S, [tcx + 1.18 * T.a + 10 * u, S[1] + 0.22 * HH], [tcx + 1.22 * T.a + 20 * u, S[1] + (0.05 + 0.35 * k) * HH]], front: true });
    } else if (prop === "folded_tank") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.15 * T.a + 10 * u, S[1] + 0.42 * HH], [tcx + 0.85 * T.a + 4 * u, S[1] + 0.55 * HH]], front: true });
    } else {
      arms.push({ pts: hang(1, sw), front: false });
    }
  }

  const drawArm = (a: Arm) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); };
  for (const a of arms) if (!a.front) drawArm(a);

  // Torso / dress
  if (o.dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * (sole - 0.35 * HH - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress, mul(o.dress, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.belt) p.band([[tcx - 1.2 * T.a, torsoBot - 0.28 * HH], [tcx + 1.2 * T.a, torsoBot - 0.28 * HH]], o.belt, 0.1 * HH, 1.5 * u);
      for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        p.dot(tcx + 2 * u * facing, y, 3 * u, INK);
        p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    p.inkRing(tp, ow, thick);
  }
  if (o.scarf) {
    p.band([[tcx - 0.5 * T.a, chin + 0.06 * HH], [tcx + 0.5 * T.a, chin + 0.06 * HH]], o.scarf, 11 * u, 2 * u, "round");
    p.band([[tcx + 0.2 * T.a, chin + 0.08 * HH], [tcx + 0.35 * T.a, chin + 0.5 * HH]], o.scarf, 9 * u, 2 * u, "round");
  }

  // Front arms + WWII comedy props!
  for (let idx = 0; idx < arms.length; idx++) {
    const a = arms[idx];
    if (!a.front) continue;
    const [hx, hy] = a.pts[2];
    if (prop === "folded_tank") {
      // Folded rubber green tank parcel tucked under arm
      p.poly(rrect(hx - 24 * u, hy - 18 * u, hx + 28 * u, hy + 20 * u, 10 * u), "#627347", 3.5 * u);
      p.stroke([[hx - 22 * u, hy], [hx + 26 * u, hy]], 3 * u, INK);
    }
    drawArm(a);
    if (prop === "brush" && idx === 0) {
      // Artist wooden palette with rainbow paint dots!
      p.ell(hx - 14 * u, hy + 4 * u, 28 * u, 20 * u, "#c8945c", 3.5 * u, 0, 360, -15);
      p.dot(hx - 24 * u, hy - 2 * u, 5 * u, "#d93b3b");
      p.dot(hx - 14 * u, hy - 6 * u, 5 * u, "#f0c83c");
      p.dot(hx - 4 * u, hy - 2 * u, 5 * u, "#3c7fd9");
      p.dot(hx - 18 * u, hy + 10 * u, 5 * u, "#627347");
    } else if (prop === "brush" && idx === 1) {
      // Giant paintbrush!
      p.band([[hx - 4 * u, hy + 18 * u], [hx + 16 * u, hy - 44 * u]], "#a86b3a", 7 * u, 2 * u, "round");
      p.poly([[hx + 6 * u, hy - 42 * u], [hx + 26 * u, hy - 42 * u], [hx + 28 * u, hy - 66 * u], [hx + 4 * u, hy - 66 * u]], "#e8d29c", 3 * u);
      p.poly([[hx + 5 * u, hy - 56 * u], [hx + 27 * u, hy - 56 * u], [hx + 28 * u, hy - 68 * u], [hx + 4 * u, hy - 68 * u]], "#627347", 2.5 * u);
    } else if (prop === "scissors") {
      // Big tailor scissors!
      p.band([[hx, hy], [hx + 26 * u, hy - 44 * u]], "#c8d0d8", 5 * u, 2 * u, "round");
      p.band([[hx, hy], [hx - 12 * u, hy - 46 * u]], "#c8d0d8", 5 * u, 2 * u, "round");
      p.ell(hx - 8 * u, hy + 12 * u, 8 * u, 10 * u, null, 3.5 * u);
      p.ell(hx + 10 * u, hy + 12 * u, 8 * u, 10 * u, null, 3.5 * u);
    } else if (prop === "mask" && idx === 1) {
      // Comedy theater mask on stick!
      p.band([[hx, hy + 14 * u], [hx + 8 * u, hy - 22 * u]], "#7a4a2a", 4 * u, 1.5 * u, "round");
      p.ell(hx + 10 * u, hy - 44 * u, 24 * u, 28 * u, "#f7f1e0", 3.5 * u);
      p.arc(hx + 2 * u, hy - 50 * u, 5 * u, 4 * u, 200, 340, 3 * u);
      p.arc(hx + 18 * u, hy - 50 * u, 5 * u, 4 * u, 200, 340, 3 * u);
      p.arc(hx + 10 * u, hy - 36 * u, 11 * u, 7 * u, 10, 170, 3.5 * u);
    } else if (prop === "mic") {
      // Vintage chrome radio mic!
      p.band([[hx, hy + 14 * u], [hx + 4 * u, hy - 30 * u]], "#3c414a", 5 * u, 1.8 * u, "round");
      p.ell(hx + 5 * u, hy - 44 * u, 14 * u, 18 * u, "#cfd6de", 3.5 * u);
      for (const dy of [-6, 0, 6]) p.stroke([[hx - 6 * u, hy - (44 + dy) * u], [hx + 16 * u, hy - (44 + dy) * u]], 2.2 * u, INK);
    } else if (prop === "pin") {
      // Giant gleaming cartoon sewing pin with red ball head!
      const dir = facing || -1;
      p.band([[hx - dir * 10 * u, hy], [hx + dir * 56 * u, hy - 6 * u]], "#dfe6ef", 4.5 * u, 1.8 * u, "round");
      p.ell(hx - dir * 14 * u, hy + 1 * u, 11 * u, 11 * u, "#e03a34", 3 * u);
    } else if (prop === "baguette") {
      // Golden crusty French baguette!
      p.band([[hx - 8 * u, hy + 28 * u], [hx + 18 * u, hy - 54 * u]], "#d99848", 16 * u, 3 * u, "round");
      for (const s of [-22, -6, 10]) p.stroke([[hx - 1 * u + s * 0.25, hy + s * u], [hx + 12 * u + s * 0.25, hy + (s - 10) * u]], 2.6 * u, "#8f551e");
    } else if (prop === "tape_measure" && idx === 1) {
      // Bright yellow tailor's measuring tape draped across hands!
      p.band([[hx - 78 * u, hy + 24 * u], [hx - 30 * u, hy + 46 * u], [hx + 18 * u, hy - 6 * u]], "#f5cf38", 9 * u, 2.2 * u, "round");
      p.band([[hx, hy], [hx + 22 * u, hy - 42 * u]], "#c8d0d8", 5 * u, 2 * u, "round");
    } else if (prop === "rifle") {
      p.band([[hx - 10 * u, hy + 40 * u], [hx + 18 * u, hy - 58 * u]], "#7a4b2a", 6 * u, 1.8 * u, "round");
      p.band([[hx + 6 * u, hy - 18 * u], [hx + 22 * u, hy - 70 * u]], "#6b727a", 3.2 * u, 1.4 * u, "round");
    } else if (Array.isArray(prop) && prop[0] === "pump") {
      // Red T-handle bicycle tire pump!
      const pyBot = sole - 6 * u;
      p.band([[hx, pyBot], [hx, pyBot - 76 * u]], "#c83c36", 11 * u, 2.5 * u, "butt");
      p.band([[hx, pyBot - 76 * u], [hx, hy]], "#c6cdd6", 4.5 * u, 1.5 * u, "butt");
      p.band([[hx - 20 * u, hy], [hx + 20 * u, hy]], "#3c3e45", 7 * u, 2 * u, "round");
      p.band([[hx - 18 * u, pyBot], [hx + 18 * u, pyBot]], "#3c3e45", 6 * u, 2 * u, "round");
    }
  }

  // ---- Head ----
  const Ah = A + headTilt;
  const [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  // Floating hat-pop slapstick! When hatPop > 0, helmet/beret literally pops off into mid-air!
  if (hatPop > 0.02) {
    g.save();
    g.translate(300, hc - hatPop * 78 * u);
    g.rotate(rad(hatPop * 16 * (facing || 1)));
    g.translate(-300, -hc);
    hatOn(p, o, hp, H, 300, hc, light, seed, facing);
    g.restore();
  } else {
    hatOn(p, o, hp, H, 300, hc, light, seed, facing);
  }
  faceFront(p, 300, hc, W, expr, facing, look, lid, skin, o.moustache, o.build === "stout");

  // Binoculars drawn directly over eyes when using them!
  if (prop === "binoculars") {
    p.ell(300 - 15 * u, hc + 2 * u, 13 * u, 13 * u, "#2e323a", 3.5 * u);
    p.ell(300 + 15 * u, hc + 2 * u, 13 * u, 13 * u, "#2e323a", 3.5 * u);
    p.ell(300 - 15 * u, hc + 2 * u, 8 * u, 8 * u, "#7cc4f5", 2 * u);
    p.ell(300 + 15 * u, hc + 2 * u, 8 * u, 8 * u, "#7cc4f5", 2 * u);
    p.band([[300 - 6 * u, hc + 2 * u], [300 + 6 * u, hc + 2 * u]], "#d6ad48", 5 * u, 1.5 * u);
  }
  p.rot = null;
  g.restore();
};

// ---------------- 2D Cartoon FX Sprites ----------------
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** Bright comic lightbulb ("Aha!" / "100% yakin!") on 320x380 canvas */
export const fxLightbulb = (p: Pen, t: number) => {
  const cx = 160, cy = 165, pulse = 1 + 0.08 * Math.sin(t * 20);
  // radiating yellow rays
  for (let i = 0; i < 8; i++) {
    const a = rad(i * 45 - 90), r1 = 95 * pulse, r2 = 135 * pulse;
    p.stroke([[cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)], [cx + r2 * Math.cos(a), cy + r2 * Math.sin(a)]], 12, "#ffe24a");
  }
  p.ell(cx, cy, 72, 76, "#fff066", 10);
  p.poly(rrect(cx - 32, cy + 62, cx + 32, cy + 108, 10), "#9da6b3", 9);
  p.stroke([[cx - 24, cy + 80], [cx + 24, cy + 80]], 7, INK);
  p.stroke([[cx - 20, cy + 96], [cx + 20, cy + 96]], 7, INK);
  p.stroke([[cx - 16, cy + 48], [cx - 10, cy - 8], [cx + 10, cy - 8], [cx + 16, cy + 48]], 7, "#d97a1e");
};

/** Expanding 500W sonic arcs on 500x500 canvas; t in 0..1 */
export const fxSoundWave = (p: Pen, t: number) => {
  const cx = 60, cy = 250;
  for (let k = 0; k < 3; k++) {
    const u = (t + k * 0.33) % 1;
    const r = 60 + u * 360;
    const col = k % 2 === 0 ? "#ffe45e" : "#ff9b3d";
    p.arc(cx, cy, r, r * 0.9, -48, 48, Math.max(8, 26 * (1 - u * 0.6)), INK);
    p.arc(cx, cy, r, r * 0.9, -48, 48, Math.max(4, 16 * (1 - u * 0.6)), col);
  }
};

/** Glowing yellow Morse code dot or dash on 260x140 canvas */
export const fxMorse = (p: Pen, dash: boolean) => {
  if (dash) {
    p.poly(rrect(25, 38, 235, 102, 28), "#ffe45e", 10);
  } else {
    p.ell(130, 70, 44, 44, "#ffe45e", 10);
  }
};

/** Air-whoosh / balloon deflate puff on 320x260 canvas */
export const fxBalloonPuff = (p: Pen, t: number) => {
  const x = 40 + 180 * t;
  const r = 46 * (1 - 0.55 * t) + 12;
  p.ell(x, 130 - 30 * t, r, r * 0.8, "#f3f7ff", 8);
  p.ell(x - 32, 146 - 15 * t, r * 0.72, r * 0.62, "#dceaff", 7);
  p.stroke([[20, 132], [x - 45, 130 - 20 * t]], 7, "#a8cff5");
};

/** Comic shock spikes popping above startled French villagers on 300x200 canvas */
export const fxShockLines = (p: Pen, t: number) => {
  const j = 8 * Math.sin(t * 24);
  for (const [x, ang] of [[80, -35], [150, 0], [220, 35]] as const) {
    const a = rad(ang - 90);
    p.stroke([[x + 20 * Math.cos(a), 165 + 20 * Math.sin(a)], [x + (115 + j) * Math.cos(a), 165 + (115 + j) * Math.sin(a)]], 14, "#ffe45e");
    p.stroke([[x + 20 * Math.cos(a), 165 + 20 * Math.sin(a)], [x + (115 + j) * Math.cos(a), 165 + (115 + j) * Math.sin(a)]], 6, INK);
  }
};

/** Comic "?" icon on 240x300 canvas */
export const fxQuestion = (p: Pen) => {
  p.arc(120, 95, 52, 50, 190, 415, 28, INK);
  p.arc(120, 95, 52, 50, 190, 415, 16, "#ffe45e");
  p.stroke([[120, 145], [120, 198]], 28, INK);
  p.stroke([[120, 145], [120, 198]], 16, "#ffe45e");
  p.ell(120, 246, 17, 17, "#ffe45e", 8);
};

/** Whisper comic bubble with squiggly lines (no text) on 320x200 canvas */
export const fxWhisper = (p: Pen, t: number) => {
  p.poly(rrect(24, 24, 296, 152, 40), "#f7f3e8", 10);
  const ph = t * 10;
  for (const y of [68, 108]) {
    const pts: P2[] = [];
    for (let i = 0; i <= 14; i++) pts.push([58 + i * 14.5, y + 8 * Math.sin(i * 1.4 + ph)]);
    p.stroke(pts, 7, INK);
  }
};

export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** Flying comic sweat drops spraying off panicked GIs (260x220) */
export const fxSweat = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const u = (t + i * 0.25) % 1;
    const ang = rad(-145 + i * 32);
    const r = 28 + u * 85;
    const x = 130 + Math.cos(ang) * r, y = 140 + Math.sin(ang) * r + u * u * 35;
    p.ell(x, y, 11 * (1 - 0.35 * u), 17 * (1 - 0.35 * u), "#6bc4ff", 5, 0, 360, (ang * 180) / Math.PI + 90);
  }
};

/** Flying tumbling French baguette launched in the air when baker drops it (280x280) */
export const fxBaguetteFly = (p: Pen, t: number) => {
  const g = p.g;
  g.save();
  g.translate(140, 140);
  g.rotate(t * Math.PI * 3.5);
  p.band([[-85, 0], [85, 0]], "#dd9a42", 44, 9, "round");
  for (const sx of [-42, 0, 42]) p.stroke([[sx - 12, -16], [sx + 12, 16]], 7, "#8a521b");
  g.restore();
};

/** Glowing comic puzzle pieces clicking smugly above General's head ("Bias Konfirmasi!") (340x240) */
export const fxPuzzleBrain = (p: Pen, t: number) => {
  const gap = Math.max(0, 46 * (1 - Math.min(1, t * 1.4)));
  const y = 120 + 6 * Math.sin(t * 8);
  // Left golden puzzle piece
  p.poly(rrect(58 - gap, y - 48, 158 - gap, y + 48, 16), "#ffd64a", 9);
  p.ell(164 - gap, y, 22, 22, "#ffd64a", 8);
  // Right coral puzzle piece snapping into it!
  p.poly(rrect(176 + gap, y - 48, 276 + gap, y + 48, 16), "#ff804a", 9);
  if (gap < 4) {
    for (let i = 0; i < 6; i++) {
      const a = rad(i * 60 + t * 40);
      p.stroke([[170 + Math.cos(a) * 62, y + Math.sin(a) * 62], [170 + Math.cos(a) * 92, y + Math.sin(a) * 92]], 8, "#fff275");
    }
  }
};

/** Musical bass shock notes & rattled stars exploding over bouncing German soldiers 24 km away (340x240) */
export const fxBassRattle = (p: Pen, t: number) => {
  const j = 10 * Math.sin(t * 28);
  // Giant comic eighth-note & bass lightning zigzag!
  p.stroke([[70, 170 + j], [95, 95], [140, 130 - j], [170, 55]], 14, "#ffe24a");
  p.stroke([[70, 170 + j], [95, 95], [140, 130 - j], [170, 55]], 6, INK);
  p.ell(230, 160 - j * 0.6, 26, 20, "#ff8b3d", 8, 0, 360, -20);
  p.stroke([[250, 154 - j * 0.6], [250, 58 - j * 0.6], [295, 72 - j * 0.6]], 14, INK);
  p.stroke([[250, 154 - j * 0.6], [250, 58 - j * 0.6], [295, 72 - j * 0.6]], 7, "#ff8b3d");
};

/** Running / bouncing cream dust cloud puff (240x180) */
export const fxDustPuff = (p: Pen, t: number) => {
  const sc = 0.5 + 0.7 * t;
  const r = 36 * sc * (1 - 0.5 * t);
  p.ell(120 - 25 * t, 110 - 22 * t, r * 1.2, r * 0.9, "#f5ecd8", 6);
  p.ell(148 + 20 * t, 118 - 14 * t, r * 0.9, r * 0.75, "#e8dcc2", 5);
};
