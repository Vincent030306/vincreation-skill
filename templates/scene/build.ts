// 3D Normandy village, hedgerow meadow, valley frontline, bias spotlight stage, archive vault,
// and custom animated WWII hero rigs (inflatable Sherman tanks, Panzer IV, air compressor,
// sloppy camo rig, 500W speaker sound trucks, radio tent + Morse mast, German recon plane, archive padlock).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  rng, ctex, rep, brick, facadeHD, roofHD, stoneHD, tankOliveHD, panzerGreyHD, treadsHD, camoNetHD, vaultWoodHD, redSealHD,
  awningHD, crateWoodHD, sandbagHD, planeWingHD, blueprintCanvasHD, evidenceBoardHD, propBlurHD, manilaFolderHD,
  calendarPageHD, cobwebHD,
} from "./paint";
import { twoTone } from "./shade";
import { NOINK } from "./ink";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const mats = new Map<string, THREE.Material>();
export const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) {
    m = twoTone(new THREE.MeshLambertMaterial(make()));
    mats.set(key, m);
  }
  return m;
};
export const phong = (key: string, make: () => THREE.MeshPhongMaterialParameters, liftK = 0.25) => {
  let m = mats.get(key) as THREE.MeshPhongMaterial | undefined;
  if (!m) {
    m = twoTone(new THREE.MeshPhongMaterial(make()), liftK);
    mats.set(key, m);
  }
  return m;
};

// ---------------- geometry helpers ----------------
const f32 = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
  const out = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
  return new THREE.Float32BufferAttribute(out, a.itemSize);
};

export const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, u1 = 1, v1 = 1, u0 = 0, v0 = 0) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c, a, c, d].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2, 3, 4, 5].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], 2));
  return g;
};

export const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  return g;
};

export const boxGeo = (min: THREE.Vector3, max: THREE.Vector3, tile = 0, bottom = false) => {
  const [x0, y0, z0] = [min.x, min.y, min.z];
  const [x1, y1, z1] = [max.x, max.y, max.z];
  const t = (a: number) => (tile ? a / tile : 1);
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const faces = [
    quad(V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1), t(w), t(h)),
    quad(V(x1, y0, z0), V(x0, y0, z0), V(x0, y1, z0), V(x1, y1, z0), t(w), t(h)),
    quad(V(x0, y0, z0), V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0), t(d), t(h)),
    quad(V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1), t(d), t(h)),
    quad(V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0), t(w), t(d)),
  ];
  if (bottom) faces.push(quad(V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1), t(w), t(d)));
  return mergeGeometries(faces, false);
};

export class Batch {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4) {
    const src = geo.index ? geo.toNonIndexed() : geo;
    const x = new THREE.BufferGeometry();
    x.setAttribute("position", f32(src.attributes.position));
    if (src.attributes.normal) x.setAttribute("normal", f32(src.attributes.normal));
    else x.computeVertexNormals();
    x.setAttribute("uv", src.attributes.uv ? f32(src.attributes.uv) : new THREE.Float32BufferAttribute(new Float32Array(src.attributes.position.count * 2), 2));
    if (m) x.applyMatrix4(m);
    const l = this.g.get(mat);
    if (l) l.push(x);
    else this.g.set(mat, [x]);
  }
  build(parent: THREE.Object3D, cast = true) {
    for (const [mat, list] of this.g) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      parent.add(mesh);
    }
    this.g.clear();
  }
}

// ---------------- sight-line culler ----------------
export type Ray = { o: THREE.Vector3; d: THREE.Vector3; len: number; core: boolean };
let sight: Ray[] = [];
const inTheWay = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, coreOnly = false) => {
  for (const { o, d, len, core } of sight) {
    if (coreOnly && !core) continue;
    let t0 = 0, t1 = len;
    for (const [oo, dd, a, b] of [[o.x, d.x, x0, x1], [o.y, d.y, y0, y1], [o.z, d.z, z0, z1]]) {
      if (Math.abs(dd) < 1e-9) {
        if (oo < a || oo > b) t0 = Infinity;
        continue;
      }
      const ta = (a - oo) / dd, tb = (b - oo) / dd;
      t0 = Math.max(t0, Math.min(ta, tb));
      t1 = Math.min(t1, Math.max(ta, tb));
    }
    if (t0 <= t1) return true;
  }
  return false;
};

// ---------------- cartoon vegetation ----------------
type VegKind = "round" | "fat" | "tall" | "cone" | "bush" | "hedge";
const LEAF = ["#5aa83c", "#4c9a37", "#69b545", "#55a243", "#3f8f3c"];
const leafTex = (i: number) =>
  ctex("leafHD_" + i, 256, 128, (g, r) => {
    const base = new THREE.Color(LEAF[i]);
    const top = base.clone().offsetHSL(0.012, 0.03, 0.08);
    const bot = base.clone().offsetHSL(-0.015, 0.0, -0.08);
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, "#" + top.getHexString());
    gr.addColorStop(0.42, "#" + base.getHexString());
    gr.addColorStop(1, "#" + bot.getHexString());
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 128);
    for (let k = 0; k < 40; k++) {
      const x = r() * 256, y = 10 + r() * 108, rad = 5 + r() * 9, light = y < 64 ? r() < 0.7 : r() < 0.25;
      for (const ox of [-256, 0, 256]) {
        g.strokeStyle = light ? "rgba(225,255,170,0.22)" : "rgba(20,70,30,0.2)";
        g.lineWidth = 2.5;
        g.lineCap = "round";
        g.beginPath();
        g.arc(x + ox, y + rad * 0.6, rad, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
      }
    }
  });
const leafMat = (i: number) => lam("leafHD_" + i, () => ({ map: leafTex(i) }));
const barkMat = () => lam("barkHD", () => ({ color: "#8f5d3b" }));
const vegGeo = new Map<string, THREE.BufferGeometry>();
const lobeGeo = (q: number) => {
  const k = "lobe" + q;
  let g = vegGeo.get(k);
  if (!g) {
    g = new THREE.SphereGeometry(1, [20, 14, 10][q], [14, 10, 7][q]);
    vegGeo.set(k, g);
  }
  return g;
};
const trunkGeo = () => {
  let g = vegGeo.get("trunk");
  if (!g) {
    g = new THREE.CylinderGeometry(0.6, 1, 1, 10, 1, true).translate(0, 0.5, 0);
    vegGeo.set("trunk", g);
  }
  return g;
};
const hedgeGeo = () => {
  let g = vegGeo.get("hedge");
  if (!g) {
    g = new THREE.BoxGeometry(1, 1, 1, 14, 8, 8);
    const p = g.attributes.position as THREE.BufferAttribute;
    const n = g.attributes.normal as THREE.BufferAttribute;
    const R = [0.12, 0.29, 0.385], v = new THREE.Vector3(), e = new THREE.Vector3(), q = [0, 0, 0];
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      for (let a = 0; a < 3; a++) {
        const c = v.getComponent(a), lim = a === 1 && c < 0 ? 0.5 : 0.5 - R[a];
        q[a] = THREE.MathUtils.clamp(c, -lim, lim);
        e.setComponent(a, (c - q[a]) / R[a]);
      }
      const L = e.length();
      if (L < 1e-6) continue;
      e.divideScalar(L);
      p.setXYZ(i, q[0] + e.x * R[0], q[1] + e.y * R[1], q[2] + e.z * R[2]);
      const nn = new THREE.Vector3(e.x / R[0], e.y / R[1], e.z / R[2]).normalize();
      n.setXYZ(i, nn.x, nn.y, nn.z);
    }
    g.translate(0, 0.5, 0);
    vegGeo.set("hedge", g);
  }
  return g;
};
const yawQ = (a: number) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a);
const vegRad = (k: VegKind, h: number) => (k === "hedge" ? 1.8 : k === "bush" ? 0.85 * h : k === "tall" ? 0.25 * h : k === "cone" ? 0.28 * h : 0.42 * h);

export const addVeg = (b: Batch, k: VegKind, x: number, y: number, z: number, h: number, seed: number, yaw = 0, q = 0, checkSight = true) => {
  const rad = vegRad(k, h);
  if (checkSight && inTheWay(x - rad, x + rad, y, y + h, z - rad, z + rad, true)) return;
  const r = rng(Math.abs(Math.floor(seed)) % 200000 + 7);
  const U = (a: number, c: number) => a + (c - a) * r();
  const leaf = leafMat(k === "cone" ? 4 : k === "hedge" ? 1 : Math.floor(r() * 4));
  const lobe = lobeGeo(q);
  const put = (px: number, py: number, pz: number, rr: number, sy = 0.9) =>
    b.add(lobe, leaf, new THREE.Matrix4().compose(V(x + px, y + py, z + pz), yawQ(r() * 6.28), V(rr, rr * sy, rr)));
  const trunk = (th: number, tr: number) =>
    b.add(trunkGeo(), barkMat(), new THREE.Matrix4().compose(V(x, y - 0.15, z), yawQ(yaw), V(tr, th + 0.15, tr)));
  const ring = (n: number, dist: number, r0: number, r1: number, cy: number, dy: number) => {
    const a0 = r() * 6.28;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i * 6.28) / n + U(-0.35, 0.35), dd = dist * U(0.85, 1.12);
      put(Math.cos(a) * dd, cy + U(-dy, dy), Math.sin(a) * dd, U(r0, r1));
    }
  };
  if (k === "round" || k === "fat") {
    const f = k === "fat";
    trunk((f ? 0.4 : 0.48) * h, 0.055 * h);
    const cy = (f ? 0.58 : 0.64) * h;
    put(0, cy, 0, (f ? 0.29 : 0.26) * h);
    ring(f ? 5 : 4, (f ? 0.22 : 0.18) * h, (f ? 0.19 : 0.17) * h, (f ? 0.23 : 0.21) * h, cy - 0.05 * h, 0.04 * h);
    put(U(-0.05, 0.05) * h, cy + (f ? 0.15 : 0.17) * h, U(-0.05, 0.05) * h, (f ? 0.19 : 0.17) * h);
  } else if (k === "tall") {
    trunk(0.32 * h, 0.045 * h);
    put(0, 0.47 * h, 0, 0.17 * h, 1.3);
    put(0, 0.66 * h, 0, 0.15 * h, 1.3);
    put(0, 0.83 * h, 0, 0.11 * h, 1.25);
  } else if (k === "cone") {
    trunk(0.2 * h, 0.05 * h);
    put(0, 0.3 * h, 0, 0.26 * h, 0.62);
    put(0, 0.5 * h, 0, 0.2 * h, 0.66);
    put(0, 0.68 * h, 0, 0.14 * h, 0.75);
    put(0, 0.84 * h, 0, 0.08 * h, 1.0);
  } else if (k === "bush") {
    put(0, 0.46 * h, 0, 0.5 * h);
    ring(3, 0.42 * h, 0.32 * h, 0.38 * h, 0.32 * h, 0.04 * h);
  } else {
    b.add(hedgeGeo(), leaf, new THREE.Matrix4().compose(V(x, y - 0.06, z), yawQ(yaw), V(3.6, h + 0.06, Math.max(1.0, h * 0.78))));
  }
};

// ---------------- gabled Normandy houses ----------------
type Style = { wall: string; shutter: string; roof: string; timber?: boolean; brick?: boolean };
const STYLES: Style[] = [
  { wall: "#ecdab2", shutter: "#3f6fb5", roof: "#d27a62" },
  { wall: "#d8a95f", shutter: "#2f6a43", roof: "#b8644f" },
  { wall: "#c47a5c", shutter: "#2f5f6a", roof: "#8f97a8" },
  { wall: "#efdcb8", shutter: "#2f5f6a", roof: "#c9775a", timber: true },
  { wall: "#ddbd78", shutter: "#5a3b2a", roof: "#d27a62" },
  { wall: "#cc9a6c", shutter: "#3f6fb5", roof: "#8e7aa0" },
  { wall: "#e2c49a", shutter: "#8c3b4a", roof: "#c9775a" },
  { wall: "#e3d2b8", shutter: "#2f6a43", roof: "#8f97a8", brick: true },
];
const roofMat = (col: string) => lam("roof_" + col, () => ({ map: roofHD(col, col === "#8f97a8"), side: THREE.DoubleSide }));
const UB = new THREE.BoxGeometry(1, 1, 1);
const trimM = () => lam("trimStone", () => ({ color: "#efe3c8" }));
const capM = () => lam("chimCap", () => ({ color: "#9a8778" }));
const plinthM = () => lam("plinthHD", () => ({ map: stoneHD("plinthStone") }));

const ub = (b: Batch, mat: THREE.Material, m: THREE.Matrix4, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  b.add(UB, mat, m.clone().multiply(new THREE.Matrix4().compose(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), new THREE.Quaternion(), V(x1 - x0, y1 - y0, z1 - z0))));

export const house = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, y = 0, checkSight = true) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5;
  const hx = (across ? d : w) / 2 + 0.6, hz = (across ? w : d) / 2 + 0.6;
  if (checkSight && inTheWay(x - hx, x + hx, y, y + h + d * 0.42 + 1.2, z - hz, z + hz)) return;
  const st = STYLES[si % STYLES.length];
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const front = lam(`hf${si}_${w}_${h}`, () => ({ map: facadeHD(`hf${si}_${w}_${h}`, w, h, { ...st, door: true }) }));
  const side = lam(`hs${si}_${h}`, () => ({ map: facadeHD(`hs${si}_${h}`, 8, h, st) }));
  const wall = lam("wall_" + st.wall, () => ({ color: st.brick ? "#c8643f" : st.wall }));
  const hw = w / 2, hd = d / 2, rh = d * 0.42, o = 0.35;
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), front, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), side, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), side, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), side, m);
  b.add(tri(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), wall, m);
  b.add(tri(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), wall, m);
  const ru = (w + 2 * o) / 4, rv = Math.hypot(hd + o, rh) / 4, rm = roofMat(st.roof);
  b.add(quad(V(-hw - o, h - 0.25, hd + o), V(hw + o, h - 0.25, hd + o), V(hw + o, h + rh, 0), V(-hw - o, h + rh, 0), ru, rv), rm, m);
  b.add(quad(V(hw + o, h - 0.25, -hd - o), V(-hw - o, h - 0.25, -hd - o), V(-hw - o, h + rh, 0), V(hw + o, h + rh, 0), ru, rv), rm, m);
  const cx = hw * 0.45 * (si % 2 ? 1 : -1);
  b.add(boxGeo(V(cx - 0.4, h + rh * 0.3, -hd * 0.35 - 0.4), V(cx + 0.4, h + rh + 1.1, -hd * 0.35 + 0.4), 2), lam("chim", () => ({ map: rep(brick(), 1, 1) })), m);
  // 3D relief: plinth, cornice, chimney cap & pot
  const tm = trimM();
  b.add(boxGeo(V(-hw - 0.07, -0.05, -hd - 0.07), V(hw + 0.07, 0.45, hd + 0.07), 2), plinthM(), m);
  ub(b, tm, m, -hw - 0.12, hw + 0.12, h - 0.52, h - 0.25, hd, hd + 0.17);
  ub(b, tm, m, -hw - 0.12, hw + 0.12, h - 0.52, h - 0.25, -hd - 0.17, -hd);
  const cz = -hd * 0.35, top = h + rh + 1.1;
  ub(b, capM(), m, cx - 0.52, cx + 0.52, top, top + 0.16, cz - 0.52, cz + 0.52);
  b.add(new THREE.CylinderGeometry(0.13, 0.16, 0.42, 10).translate(0, 0.21, 0), lam("chimPot", () => ({ color: "#b8684a" })), m.clone().multiply(new THREE.Matrix4().makeTranslation(cx, top + 0.16, cz)));
};

// ---------------- HERO 3D WWII RIGS ----------------
const castRec = (g: THREE.Object3D) => {
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && o.layers.mask !== 1 << NOINK) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  return g;
};

// ---------------- SCULPTED ORGANIC GEOMETRY HELPERS (ZERO BOXY LEGO LOOK!) ----------------
const bevelBox = (w: number, h: number, d: number, r = 0.12) => {
  const rr = Math.min(r, w * 0.35, h * 0.35, d * 0.35);
  const hw = w / 2 - rr, hh = h / 2 - rr;
  const s = new THREE.Shape();
  s.moveTo(-hw, -hh - rr);
  s.lineTo(hw, -hh - rr);
  s.absarc(hw, -hh, rr, -Math.PI / 2, 0, false);
  s.lineTo(hw + rr, hh);
  s.absarc(hw, hh, rr, 0, Math.PI / 2, false);
  s.lineTo(-hw, hh + rr);
  s.absarc(-hw, hh, rr, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw - rr, -hh);
  s.absarc(-hw, -hh, rr, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.02, d - 2 * rr), bevelEnabled: true, bevelThickness: rr, bevelSize: rr, bevelSegments: 3, curveSegments: 6 });
  g.center();
  return g;
};

/** Continuous pill-shaped rubber/steel tank track profile (smooth semicircular ends!) */
const roundedTrackGeo = (len: number, h: number, w: number) => {
  const rad = h * 0.48;
  const hl = Math.max(0.2, len / 2 - rad);
  const s = new THREE.Shape();
  s.absarc(-hl, 0, rad, Math.PI / 2, Math.PI * 1.5, false);
  s.lineTo(hl, -rad);
  s.absarc(hl, 0, rad, -Math.PI / 2, Math.PI / 2, false);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2, curveSegments: 10 });
  g.center();
  g.rotateY(Math.PI / 2);
  return g;
};

/** Sculpted cast-armor Sherman M4 side profile (iconic curved nose & beveled glacis!) */
const shermanHullGeo = () => {
  const s = new THREE.Shape();
  s.moveTo(-2.35, -0.42);
  s.lineTo(2.05, -0.42);
  s.quadraticCurveTo(2.58, -0.32, 2.52, 0.08);
  s.lineTo(1.78, 0.56);
  s.lineTo(-2.15, 0.56);
  s.quadraticCurveTo(-2.45, 0.45, -2.35, -0.42);
  const g = new THREE.ExtrudeGeometry(s, { depth: 2.38, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.12, bevelSegments: 3, curveSegments: 8 });
  g.center();
  g.rotateY(-Math.PI / 2);
  return g;
};

/** Smooth sculpted dome turret (LatheGeometry bell profile like a real WWII cast M4 Sherman turret!) */
const shermanTurretGeo = () => {
  const pts = [
    new THREE.Vector2(1.06, 0.0),
    new THREE.Vector2(1.12, 0.18),
    new THREE.Vector2(1.04, 0.55),
    new THREE.Vector2(0.88, 0.84),
    new THREE.Vector2(0.55, 0.98),
    new THREE.Vector2(0.0, 1.03),
  ];
  return new THREE.LatheGeometry(pts, 24);
};

/** Exponentially flared vintage megaphone bell horn (LatheGeometry!) */
const flaredHornGeo = () => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const rad = 0.11 + 0.52 * (u * u * u * 0.72 + u * 0.28);
    pts.push(new THREE.Vector2(rad, u * 1.05));
  }
  const g = new THREE.LatheGeometry(pts, 20);
  g.rotateX(Math.PI / 2);
  return g;
};

/** Sculpted Inflatable Sherman M4 Tank (curved cast-armor hull, pill tracks, domed Lathe turret, folded tarp morph!) */
export type TankRig = {
  root: THREE.Group;
  body: THREE.Group;
  turret: THREE.Group;
  barrelPivot: THREE.Group;
  folded: THREE.Group;
  setInflate: (u: number, wobble?: number) => void;
  setDeflate: (u: number, wobble?: number) => void;
};

export function createShermanTank(star = true): TankRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const olive = lam("tankOlive", () => ({ map: tankOliveHD(false) }));
  const oliveStar = lam("tankOliveStar", () => ({ map: tankOliveHD(star) }));
  const oliveDark = lam("tankOliveDark", () => ({ color: "#4d5c37" }));
  const treadM = lam("treads", () => ({ map: treadsHD() }));
  const wheelM = lam("wheelOlive", () => ({ color: "#607046" }));
  const metalDark = phong("gunMetal", () => ({ color: "#3d4248", specular: "#99a0ad", shininess: 50 }));
  const brassM = phong("brass", () => ({ color: "#e5bc4f", specular: "#fff4c6", shininess: 80 }));
  const tarpRollM = lam("bedroll", () => ({ color: "#9c875e" }));

  // Neat folded rubber tarp bundle shown cleanly when u ≈ 0
  const folded = new THREE.Group();
  const matBase = new THREE.Mesh(bevelBox(2.8, 0.26, 3.6, 0.1), oliveStar);
  matBase.position.set(0, 0.14, 0);
  folded.add(matBase);
  const foldRoll = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 2.1, 6, 12).rotateZ(Math.PI / 2), olive);
  foldRoll.position.set(0, 0.34, -1.15);
  folded.add(foldRoll);
  const foldLump = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 10), olive);
  foldLump.scale.set(1.22, 0.36, 1.35);
  foldLump.position.set(0.15, 0.3, 0.42);
  folded.add(foldLump);
  const foldValve = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.28, 12).rotateZ(Math.PI / 2), brassM);
  foldValve.position.set(-1.42, 0.22, 0.1);
  folded.add(foldValve);
  folded.visible = false;
  root.add(folded);

  // Sculpted curved cast-armor hull! (clean olive base + crisp single Allied stars on turret & sides — no UV tiling!)
  const hull = new THREE.Mesh(shermanHullGeo(), olive);
  hull.position.set(0, 1.15, 0.08);
  body.add(hull);
  if (star) {
    const starTex = ctex("alliedStarDecal", 256, 256, (g) => {
      g.clearRect(0, 0, 256, 256);
      g.fillStyle = "rgba(248, 246, 236, 0.94)";
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const rad = i % 2 === 0 ? 102 : 42;
        const px = 128 + Math.cos(a) * rad, py = 128 + Math.sin(a) * rad;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fill();
    });
    const starMat = new THREE.MeshBasicMaterial({ map: starTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    for (const sx of [-1, 1]) {
      const sd = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), starMat);
      sd.position.set(sx * 1.34, 1.36, 0.35);
      sd.rotation.y = sx * Math.PI / 2;
      sd.layers.set(NOINK);
      body.add(sd);
    }
    const frontStar = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), starMat);
    frontStar.position.set(0, 1.34, 2.26);
    frontStar.rotation.x = -0.56;
    frontStar.layers.set(NOINK);
    body.add(frontStar);
  }

  // Side armored stowage boxes + rolled canvas bedroll strapped on back + chrome headlights
  for (const sx of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), oliveDark);
    hl.position.set(sx * 0.94, 1.54, 2.02);
    body.add(hl);
    const stow = new THREE.Mesh(bevelBox(0.32, 0.36, 1.2, 0.06), oliveDark);
    stow.position.set(sx * 1.4, 1.24, -1.08);
    body.add(stow);
  }
  const bedroll = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.45, 6, 12).rotateZ(Math.PI / 2), tarpRollM);
  bedroll.position.set(0, 1.78, -1.95);
  body.add(bedroll);

  // Smooth pill-shaped continuous tracks + 6 twin-spoke bogie wheels + rounded curved fenders!
  const trackGeo = roundedTrackGeo(5.15, 0.96, 0.56);
  for (const sx of [-1, 1]) {
    const pod = new THREE.Mesh(trackGeo, treadM);
    pod.position.set(sx * 1.32, 0.5, 0.05);
    body.add(pod);
    for (let i = 0; i < 6; i++) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.68, 14).rotateZ(Math.PI / 2), wheelM);
      wh.position.set(sx * 1.33, 0.36, -1.78 + i * 0.72);
      body.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.74, 10).rotateZ(Math.PI / 2), oliveDark);
      hub.position.set(sx * 1.33, 0.36, -1.78 + i * 0.72);
      body.add(hub);
    }
    const fender = new THREE.Mesh(bevelBox(0.68, 0.16, 5.25, 0.06), olive);
    fender.position.set(sx * 1.34, 1.02, 0.05);
    body.add(fender);
  }

  // Sculpted dome cast-armor Sherman turret!
  const turret = new THREE.Group();
  turret.position.set(0, 1.66, 0.22);
  body.add(turret);

  const turDome = new THREE.Mesh(shermanTurretGeo(), oliveStar);
  turret.add(turDome);

  // Rounded commander cupola + hinged hatch + rear radio bustle + flexible radio whip
  const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.3, 14), oliveDark);
  cupola.position.set(-0.28, 1.06, -0.18);
  turret.add(cupola);
  const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 14), olive);
  hatch.position.set(-0.28, 1.24, -0.18);
  turret.add(hatch);
  const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 1.75, 6), metalDark);
  whip.position.set(0.55, 1.62, -0.58);
  whip.rotation.z = -0.12;
  turret.add(whip);

  const bustle = new THREE.Mesh(bevelBox(1.18, 0.62, 0.82, 0.16), olive);
  bustle.position.set(0, 0.48, -0.95);
  turret.add(bustle);

  // Rounded mantlet + tapered cannon barrel with recoil collar & flared muzzle!
  const barrelPivot = new THREE.Group();
  barrelPivot.position.set(0, 0.5, 0.98);
  turret.add(barrelPivot);

  const mantlet = new THREE.Mesh(bevelBox(0.84, 0.52, 0.46, 0.12), oliveDark);
  barrelPivot.add(mantlet);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.48, 14).rotateX(Math.PI / 2), oliveDark);
  collar.position.set(0, 0, 0.42);
  barrelPivot.add(collar);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.125, 2.7, 14).rotateX(Math.PI / 2), metalDark);
  barrel.position.set(0, 0, 1.48);
  barrelPivot.add(barrel);

  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.32, 14).rotateX(Math.PI / 2), metalDark);
  muzzle.position.set(0, 0, 2.82);
  barrelPivot.add(muzzle);

  // Big visible comic brass inflation valve nozzle on rear right!
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.32, 12).rotateX(Math.PI / 2), brassM);
  valve.position.set(0.88, 1.2, -2.38);
  body.add(valve);
  const valveRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 16), brassM);
  valveRim.position.set(0.88, 1.2, -2.54);
  body.add(valveRim);

  castRec(root);

  const setInflate = (u: number, wobble = 0) => {
    const c = Math.max(0, Math.min(1.18, u));
    if (c < 0.14) {
      folded.visible = true;
      body.visible = false;
      const p = c / 0.14;
      folded.scale.set(1 + 0.08 * p, 1 + 0.65 * p + wobble * 0.15, 1 + 0.08 * p);
    } else {
      folded.visible = false;
      body.visible = true;
      const k = (c - 0.14) / 0.86;
      const sy = 0.24 + 0.76 * k + wobble * 0.07;
      const sx = 1.14 - 0.14 * Math.min(1, k) - wobble * 0.05;
      const sz = 1.07 - 0.07 * Math.min(1, k) + wobble * 0.04;
      body.scale.set(sx, sy, sz);
      barrelPivot.rotation.x = (1 - Math.min(1, k)) * 0.65 + wobble * 0.08;
      body.rotation.z = wobble * 0.06;
    }
  };

  const setDeflate = (u: number, wobble = 0) => {
    folded.visible = false;
    body.visible = true;
    const c = Math.max(0, Math.min(1, u));
    const sy = Math.max(0.32, 1 - 0.56 * c) + wobble * 0.12;
    const sx = 1 + 0.19 * c - wobble * 0.09;
    const sz = 1 - 0.08 * c + wobble * 0.06;
    body.scale.set(sx, sy, sz);
    barrelPivot.rotation.x = c * 0.78 + wobble * 0.18;
    body.rotation.z = c * 0.15 + wobble * 0.14;
  };

  return { root, body, turret, barrelPivot, folded, setInflate, setDeflate };
}

/** Sculpted Beveled German Panzer IV steel tank (beveled glacis, pill tracks, spoked wheels, twin exhausts, Schürzen!) */
export function createPanzerTank(): THREE.Group {
  const g = new THREE.Group();
  const steel = lam("panzerSteel", () => ({ map: panzerGreyHD(false) }));
  const steelMark = lam("panzerMark", () => ({ map: panzerGreyHD(true) }));
  const dark = lam("panzerDark", () => ({ color: "#3c424c" }));
  const treadM = lam("treads", () => ({ map: treadsHD() }));
  const gunM = phong("panzerGun", () => ({ color: "#323740", specular: "#99a0ad", shininess: 55 }));

  const hull = new THREE.Mesh(bevelBox(2.68, 0.96, 5.25, 0.1), steel);
  hull.position.set(0, 1.0, 0);
  g.add(hull);
  // Sloped armored front nose & rear engine louver deck
  const nose = new THREE.Mesh(bevelBox(2.58, 0.62, 0.9, 0.08), dark);
  nose.position.set(0, 0.85, 2.52);
  nose.rotation.x = 0.45;
  g.add(nose);
  // Twin rear diesel exhaust mufflers
  const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.5, 12).rotateZ(Math.PI / 2), dark);
  muffler.position.set(0, 1.05, -2.74);
  g.add(muffler);

  const pzTrack = roundedTrackGeo(5.35, 0.9, 0.54);
  for (const sx of [-1, 1]) {
    const track = new THREE.Mesh(pzTrack, treadM);
    track.position.set(sx * 1.34, 0.46, 0);
    g.add(track);
    for (let i = 0; i < 6; i++) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.64, 12).rotateZ(Math.PI / 2), dark);
      wh.position.set(sx * 1.34, 0.34, -1.85 + i * 0.74);
      g.add(wh);
    }
    // Beveled side armor skirts (Schürzen) with Balkenkreuz
    const skirt = new THREE.Mesh(bevelBox(0.12, 0.76, 4.55, 0.03), steelMark);
    skirt.position.set(sx * 1.7, 1.02, 0);
    g.add(skirt);
  }

  // Sculpted beveled angular Panzer IV turret + Rommelkiste rear storage bin
  const tur = new THREE.Mesh(bevelBox(1.92, 0.82, 2.2, 0.11), steelMark);
  tur.position.set(0, 1.86, 0.15);
  g.add(tur);
  const bin = new THREE.Mesh(bevelBox(1.42, 0.56, 0.64, 0.08), dark);
  bin.position.set(0, 1.88, -1.16);
  g.add(bin);

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.34, 14), dark);
  cup.position.set(0, 2.38, -0.35);
  g.add(cup);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.115, 3.3, 12).rotateX(Math.PI / 2), gunM);
  barrel.position.set(0, 1.88, 2.8);
  g.add(barrel);

  const brake = new THREE.Mesh(bevelBox(0.36, 0.26, 0.44, 0.06), dark);
  brake.position.set(0, 1.88, 4.45);
  g.add(brake);

  return castRec(g);
}

/** Cute chunky wheeled air compressor with hose connecting into the balloon tank */
export function createCompressor(): { root: THREE.Group; wheel: THREE.Mesh } {
  const g = new THREE.Group();
  const red = lam("compRed", () => ({ color: "#c94c3a" }));
  const yel = lam("compYel", () => ({ color: "#e5b54c" }));
  const iron = phong("compIron", () => ({ color: "#3d424a", specular: "#888888", shininess: 40 }));

  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.25, 16).rotateZ(Math.PI / 2), red);
  tank.position.set(0, 0.56, 0);
  g.add(tank);

  const motor = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 0.52), yel);
  motor.position.set(-0.22, 1.05, 0);
  g.add(motor);

  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 16), iron);
  wheel.position.set(-0.22, 1.08, 0.3);
  g.add(wheel);

  for (const sx of [-0.45, 0.45])
    for (const sz of [-0.36, 0.36]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 12).rotateX(Math.PI / 2), iron);
      w.position.set(sx, 0.22, sz);
      g.add(w);
    }

  // Curved rubber hose reaching +x toward tank valve
  const curve = new THREE.CatmullRomCurve3([V(0.62, 0.56, 0), V(1.3, 0.22, 0.2), V(2.1, 0.15, -0.15), V(2.8, 0.72, 0)]);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.06, 8, false), lam("hoseBlack", () => ({ color: "#2d3038" })));
  g.add(hose);

  return { root: castRec(g), wheel };
}

/** Intentionally sloppy crooked camo netting rig leaving half the tank exposed */
export function createCamoRig(): THREE.Group {
  const g = new THREE.Group();
  const poleM = lam("camoPole", () => ({ color: "#8c613b" }));
  const poles: [number, number, number, number][] = [
    [-2.2, 1.9, 0.22, -0.12],
    [1.8, -0.6, -0.28, 0.15],
    [-1.9, -2.1, -0.18, 0.25],
    [2.3, -1.8, 0.32, -0.18],
  ];
  for (const [px, pz, rx, rz] of poles) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 3.1, 8).translate(0, 1.55, 0), poleM);
    p.position.set(px, 0, pz);
    p.rotation.set(rx, 0, rz);
    g.add(p);
  }
  // Wavy lop-sided burlap camo sheet draped crookedly over only the back-left corner
  const netGeo = new THREE.PlaneGeometry(4.4, 3.8, 16, 16);
  netGeo.rotateX(-Math.PI / 2);
  const pos = netGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const droop = -0.35 * Math.cos(x * 0.9) * Math.cos(z * 0.9) - (x > 0.7 ? (x - 0.7) * 0.65 : 0);
    pos.setY(i, 2.7 + droop + 0.12 * Math.sin(x * 2.2 + z * 1.7));
  }
  netGeo.computeVertexNormals();
  const netMat = twoTone(new THREE.MeshLambertMaterial({ map: camoNetHD(), alphaTest: 0.45, side: THREE.DoubleSide }));
  const net = new THREE.Mesh(netGeo, netMat);
  net.position.set(-0.55, 0, -0.45);
  net.rotation.y = 0.24;
  g.add(net);
  return castRec(g);
}

/** WWII Army 2.5-ton 500W Sound Truck with triple megaphone speakers, amp rack, headlight beam cones, & 3D sound rings! */
export type TruckRig = {
  root: THREE.Group;
  horns: THREE.Group;
  headlights: THREE.Mesh[];
  beams: THREE.Mesh[];
  rings: THREE.Mesh[];
  reels: THREE.Mesh[];
};

export function createSoundTruck(): TruckRig {
  const root = new THREE.Group();
  const olive = lam("truckOlive", () => ({ color: "#5c6d45" }));
  const oliveDark = lam("truckDark", () => ({ color: "#455334" }));
  const cabGlass = lam("cabGlass", () => ({ color: "#6882b8" }));
  const tireM = lam("tireRubber", () => ({ color: "#2b2e35" }));
  const speakerM = phong("speakerGrey", () => ({ color: "#b6bcc6", specular: "#ffffff", shininess: 65 }));
  const throatM = lam("speakerThroat", () => ({ color: "#2c303a" }));
  const reelM = phong("tapeReel", () => ({ color: "#e8c456", specular: "#fff4c0", shininess: 70 }));
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 3.4, 1.8), toneMapped: false });

  // Sculpted beveled chassis, steel bumper, rounded 1940s hood & cab!
  const chassis = new THREE.Mesh(bevelBox(2.14, 0.48, 5.95, 0.08), oliveDark);
  chassis.position.set(0, 0.72, 0);
  root.add(chassis);

  const bumper = new THREE.Mesh(bevelBox(2.42, 0.26, 0.26, 0.06), throatM);
  bumper.position.set(0, 0.78, 3.06);
  root.add(bumper);

  const hood = new THREE.Mesh(bevelBox(1.68, 0.96, 1.72, 0.2), olive);
  hood.position.set(0, 1.38, 2.04);
  root.add(hood);

  // Curved vintage 1940s front mudguard fenders
  for (const sx of [-1, 1]) {
    const fnd = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.16, 8, 16, Math.PI).rotateY(Math.PI / 2), oliveDark);
    fnd.position.set(sx * 1.04, 0.72, 2.02);
    root.add(fnd);
  }

  for (let gx = -0.58; gx <= 0.59; gx += 0.23) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.66, 0.08), throatM);
    slat.position.set(gx, 1.34, 2.91);
    root.add(slat);
  }

  const cab = new THREE.Mesh(bevelBox(2.08, 1.5, 1.48, 0.18), olive);
  cab.position.set(0, 1.74, 0.55);
  root.add(cab);

  const windshield = new THREE.Mesh(bevelBox(1.78, 0.56, 0.1, 0.04), cabGlass);
  windshield.position.set(0, 2.04, 1.28);
  root.add(windshield);

  // Beveled flatbed + glowing 500W vacuum-tube reel-to-reel audio tape console!
  const bed = new THREE.Mesh(bevelBox(2.28, 0.78, 3.08, 0.09), olive);
  bed.position.set(0, 1.34, -1.55);
  root.add(bed);

  const amp = new THREE.Mesh(bevelBox(1.5, 0.95, 0.8, 0.08), throatM);
  amp.position.set(0, 1.9, -0.52);
  root.add(amp);
  const vuGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.22), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 3.6, 1.4), toneMapped: false }));
  vuGlow.position.set(0, 1.78, -0.11);
  vuGlow.layers.set(NOINK);
  root.add(vuGlow);

  // Two spinning reel-to-reel tape spools on top of the 500W audio deck!
  const reels: THREE.Mesh[] = [];
  for (const rx of [-0.42, 0.42]) {
    const rl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.09, 14).rotateX(Math.PI / 2), reelM);
    rl.position.set(rx, 2.22, -0.1);
    root.add(rl);
    reels.push(rl);
  }

  // 6 chunky tires with beveled hubcaps
  for (const sx of [-1.06, 1.06])
    for (const tz of [-2.2, -1.1, 2.0]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.36, 18).rotateZ(Math.PI / 2), tireM);
      wh.position.set(sx, 0.49, tz);
      root.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 12).rotateZ(Math.PI / 2), oliveDark);
      hub.position.set(sx, 0.49, tz);
      root.add(hub);
    }

  const headlights: THREE.Mesh[] = [];
  const beams: THREE.Mesh[] = [];
  const beamMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.5, 1.35, 0.85),
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  for (const sx of [-0.66, 0.66]) {
    const housing = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), oliveDark);
    housing.scale.set(1, 1, 1.2);
    housing.position.set(sx, 1.26, 2.9);
    root.add(housing);
    const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.16, 14), bulbMat);
    bulb.position.set(sx, 1.26, 3.12);
    bulb.layers.set(NOINK);
    root.add(bulb);
    headlights.push(bulb);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.3, 5.0, 16, 1, true), beamMat);
    cone.rotation.x = -Math.PI / 2 + 0.12;
    cone.position.set(sx, 0.92, 5.45);
    cone.layers.set(NOINK);
    root.add(cone);
    beams.push(cone);
  }

  // Giant triple exponentially-flared 500W megaphone loudspeaker turret!
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.65, 12), oliveDark);
  mast.position.set(0, 2.38, -1.65);
  root.add(mast);

  const horns = new THREE.Group();
  horns.position.set(0, 3.25, -1.65);
  root.add(horns);

  const hornGeo = flaredHornGeo();
  const hornAngles: [number, number, number][] = [
    [0, 0.18, 0],
    [-0.64, -0.15, -0.36],
    [0.64, -0.15, 0.36],
  ];
  for (const [ox, oy, yaw] of hornAngles) {
    const hg = new THREE.Group();
    hg.position.set(ox, oy, 0);
    hg.rotation.y = yaw;
    const bell = new THREE.Mesh(hornGeo, speakerM);
    hg.add(bell);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(0.55, 18), throatM);
    inner.position.set(0, 0, 1.02);
    hg.add(inner);
    const driver = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), oliveDark);
    driver.position.set(0, 0, -0.12);
    hg.add(driver);
    horns.add(hg);
  }

  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.35, 1.08, 0.32),
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      toneMapped: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.032, 8, 32), rMat);
    ring.position.set(0, 3.4, -0.2);
    ring.rotation.x = -0.24;
    ring.layers.set(NOINK);
    root.add(ring);
    rings.push(ring);
  }

  castRec(root);
  return { root, horns, headlights, beams, rings, reels };
}

/** Open-front WWII night radio tent with SOLID wooden desk panel (zero leg clip!), glowing oscilloscope, enamel lantern, & lattice antenna! */
export function createRadioTent(): { root: THREE.Group; beacon: THREE.Mesh; waveRings: THREE.Mesh[] } {
  const g = new THREE.Group();
  const canvasM = lam("tentCanvas", () => ({ color: "#68734d", side: THREE.DoubleSide }));
  const woodM = lam("tentWood", () => ({ color: "#8a5a36" }));
  const woodDark = lam("tentWoodDark", () => ({ color: "#5c3b22" }));
  const crateM = lam("crateMat", () => ({ map: crateWoodHD() }));
  const radioM = phong("radioMetal", () => ({ color: "#384240", specular: "#8ea09a", shininess: 40 }));
  const brassM = phong("morseBrass", () => ({ color: "#d6ad48", specular: "#fff0b0", shininess: 70 }));

  // Open A-frame tent walls + wooden ridge pole & front posts
  const b = new Batch();
  b.add(quad(V(-2.5, 0, -2.1), V(-2.5, 0, 2.1), V(-2.5, 2.15, 2.1), V(-2.5, 2.15, -2.1)), canvasM);
  b.add(quad(V(2.5, 0, 2.1), V(2.5, 0, -2.1), V(2.5, 2.15, -2.1), V(2.5, 2.15, 2.1)), canvasM);
  b.add(quad(V(-2.5, 0, -2.1), V(2.5, 0, -2.1), V(2.5, 2.15, -2.1), V(-2.5, 2.15, -2.1)), canvasM);
  b.add(tri(V(-2.5, 2.15, -2.1), V(2.5, 2.15, -2.1), V(0, 3.45, -2.1)), canvasM);
  b.add(quad(V(-2.7, 2.05, 2.25), V(-2.7, 2.05, -2.25), V(0, 3.5, -2.25), V(0, 3.5, 2.25)), canvasM);
  b.add(quad(V(2.7, 2.05, -2.25), V(2.7, 2.05, 2.25), V(0, 3.5, 2.25), V(0, 3.5, -2.25)), canvasM);

  // SOLID enclosed field radio desk with front modesty panel (so seated operator's lower legs are tucked cleanly behind!)
  b.add(boxGeo(V(-1.45, 0.88, -1.15), V(1.45, 1.0, 0.22)), woodM);
  b.add(boxGeo(V(-1.38, 0.0, -0.02), V(1.38, 0.88, 0.14)), woodDark);
  b.add(boxGeo(V(-1.38, 0.0, -1.08), V(-1.22, 0.88, 0.14)), woodM);
  b.add(boxGeo(V(1.22, 0.0, -1.08), V(1.38, 0.88, 0.14)), woodM);

  // Supply crates stacked beside the radio desk inside tent
  b.add(boxGeo(V(-2.3, 0, -1.8), V(-1.55, 0.72, -1.05)), crateM);
  b.add(boxGeo(V(1.55, 0, -1.75), V(2.28, 0.68, -1.05)), crateM);
  b.add(boxGeo(V(1.62, 0.68, -1.68), V(2.18, 1.2, -1.15)), crateM);

  // Chunky WWII radio transceiver + dials on left + brass Morse telegraph key + clipboard on right
  b.add(boxGeo(V(-1.32, 1.0, -0.95), V(-0.32, 1.68, -0.22)), radioM);
  b.add(boxGeo(V(0.48, 1.0, -0.68), V(0.92, 1.12, -0.22)), brassM);
  b.add(boxGeo(V(0.62, 1.12, -0.58), V(0.78, 1.2, -0.28)), radioM);
  b.build(g);

  // Glowing green radio oscilloscope & warm amber tuner dial
  const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 3.0, 1.2), toneMapped: false }));
  dial.position.set(-0.82, 1.38, -0.2);
  dial.layers.set(NOINK);
  g.add(dial);
  const meter = new THREE.Mesh(new THREE.CircleGeometry(0.08, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.0, 0.5), toneMapped: false }));
  meter.position.set(-0.48, 1.18, -0.2);
  meter.layers.set(NOINK);
  g.add(meter);

  // Hanging enamel lampshade + HDR warm bulb + soft light pool cone
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.65, 6), radioM);
  cord.position.set(0, 3.12, -0.2);
  g.add(cord);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.22, 14), radioM);
  shade.position.set(0, 2.86, -0.2);
  g.add(shade);
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(4.6, 3.3, 1.3), toneMapped: false }));
  lantern.position.set(0, 2.72, -0.2);
  lantern.layers.set(NOINK);
  g.add(lantern);

  // Tall lattice antenna mast + guy wires + glowing pulsing radio wave rings!
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 9.2, 8).translate(0, 4.6, 0), radioM);
  mast.position.set(3.2, 0, -1.6);
  g.add(mast);
  for (const cy of [6.4, 7.6, 8.4]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.1 - (cy - 6.4) * 0.35, 0.08, 0.08), radioM);
    bar.position.set(3.2, cy, -1.6);
    g.add(bar);
  }
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(5.2, 0.7, 0.5), toneMapped: false }));
  beacon.position.set(3.2, 9.3, -1.6);
  beacon.layers.set(NOINK);
  g.add(beacon);

  const waveRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const wr = new THREE.Mesh(
      new THREE.TorusGeometry(0.8, 0.05, 8, 28).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 3.2, 2.6), transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false })
    );
    wr.position.set(3.2, 9.1, -1.6);
    wr.layers.set(NOINK);
    g.add(wr);
    waveRings.push(wr);
  }

  return { root: castRec(g), beacon, waveRings };
}

/** Sculpted German WWII high-wing recon scout plane with rounded tapered fuselage, beveled wings & Balkenkreuz! */
export function createReconPlane(): { root: THREE.Group; prop: THREE.Group } {
  const g = new THREE.Group();
  const bodyM = lam("planeBody", () => ({ color: "#5e6864" }));
  const wingM = lam("planeWingCross", () => ({ map: planeWingHD() }));
  const bellyM = lam("planeBelly", () => ({ color: "#9eb8c8" }));
  const glassM = lam("planeGlass", () => ({ color: "#88c4ee" }));
  const darkM = lam("planeDark", () => ({ color: "#2d3138" }));
  const yelM = lam("planeYel", () => ({ color: "#e5b83c" }));

  // Smooth tapered rounded fuselage (beveled + conical tail boom + radial engine nose!)
  const fuse = new THREE.Mesh(bevelBox(1.12, 1.0, 4.4, 0.22), bodyM);
  fuse.position.set(0, -0.25, 0.35);
  g.add(fuse);
  const tailBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.56, 2.2, 14).rotateX(Math.PI / 2), bodyM);
  tailBoom.position.set(0, -0.18, -2.15);
  g.add(tailBoom);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.58, 0.62, 16).rotateX(Math.PI / 2), yelM);
  band.position.set(0, -0.22, 2.65);
  g.add(band);
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.54, 0.95, 16).rotateX(Math.PI / 2), darkM);
  nose.position.set(0, -0.2, 3.38);
  g.add(nose);
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.45, 14).rotateX(Math.PI / 2), yelM);
  spinner.position.set(0, -0.15, 4.0);
  g.add(spinner);

  const windScreen = new THREE.Mesh(bevelBox(0.96, 0.48, 0.08, 0.03), glassM);
  windScreen.position.set(0, 0.46, 2.15);
  windScreen.rotation.x = -0.35;
  g.add(windScreen);

  // Beveled smooth airfoil parasol wing with German Balkenkreuz markings!
  const wing = new THREE.Mesh(bevelBox(11.6, 0.24, 1.82, 0.08), wingM);
  wing.position.set(0, 1.56, 0.85);
  g.add(wing);
  const wingUnder = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.05, 1.58), bellyM);
  wingUnder.position.set(0, 1.42, 0.85);
  g.add(wingUnder);
  for (const sx of [-1, 1]) {
    const wst = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.75, 8), darkM);
    wst.position.set(sx * 1.55, 0.65, 1.92);
    wst.rotation.z = -sx * 0.48;
    g.add(wst);
  }
  const tailH = new THREE.Mesh(bevelBox(3.5, 0.14, 0.92, 0.05), bodyM);
  tailH.position.set(0, 0.24, -2.75);
  g.add(tailH);
  const tailV = new THREE.Mesh(bevelBox(0.16, 1.45, 1.18, 0.05), bodyM);
  tailV.position.set(0, 0.9, -2.75);
  g.add(tailV);
  const rud = new THREE.Mesh(bevelBox(0.18, 1.3, 0.48, 0.05), yelM);
  rud.position.set(0, 0.9, -3.38);
  g.add(rud);
  for (const sx of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 8), darkM);
    strut.position.set(sx * 0.85, -0.95, 1.5);
    strut.rotation.z = sx * 0.35;
    g.add(strut);
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 14).rotateZ(Math.PI / 2), darkM);
    wh.position.set(sx * 1.15, -1.55, 1.5);
    g.add(wh);
  }
  const prop = new THREE.Group();
  prop.position.set(0, -0.15, 3.92);
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.06), darkM);
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, 0.06), darkM);
  const blur = new THREE.Mesh(new THREE.CircleGeometry(1.16, 24), new THREE.MeshBasicMaterial({ map: propBlurHD(), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  blur.layers.set(NOINK);
  prop.add(b1, b2, blur);
  g.add(prop);

  return { root: castRec(g), prop };
}

/** Zone F Cutaway: Night German Barracks 24 km away with violently bouncing cots, jumping mug & rattling helmet! */
export type BarracksRig = {
  root: THREE.Group;
  cots: THREE.Group[];
  mug: THREE.Mesh;
  helmet: THREE.Mesh;
  lamp: THREE.Group;
};

export function createGermanBarracks(): BarracksRig {
  const root = new THREE.Group();
  const canvasM = lam("gerTentCanvas", () => ({ color: "#4e565e", side: THREE.DoubleSide }));
  const woodM = lam("tentWood", () => ({ color: "#8a5a36" }));
  const blanketM = lam("cotBlanket", () => ({ color: "#5c6876" }));
  const pillowM = lam("cotPillow", () => ({ color: "#f4ede0" }));
  const crateM = lam("crateMat", () => ({ map: crateWoodHD() }));
  const steelM = phong("gerSteel", () => ({ color: "#4d5662", specular: "#b4becb", shininess: 60 }));
  const mugM = lam("tinMug", () => ({ color: "#d64e3e" }));

  const b = new Batch();
  b.add(quad(V(-3.4, 0, -2.5), V(-3.4, 0, 2.5), V(-3.4, 2.5, 2.5), V(-3.4, 2.5, -2.5)), canvasM);
  b.add(quad(V(3.4, 0, 2.5), V(3.4, 0, -2.5), V(3.4, 2.5, -2.5), V(3.4, 2.5, 2.5)), canvasM);
  b.add(quad(V(-3.4, 0, -2.5), V(3.4, 0, -2.5), V(3.4, 2.5, -2.5), V(-3.4, 2.5, -2.5)), canvasM);
  b.add(tri(V(-3.4, 2.5, -2.5), V(3.4, 2.5, -2.5), V(0, 4.1, -2.5)), canvasM);
  b.add(quad(V(-3.6, 2.4, 2.7), V(-3.6, 2.4, -2.7), V(0, 4.15, -2.7), V(0, 4.15, 2.7)), canvasM);
  b.add(quad(V(3.6, 2.4, -2.7), V(3.6, 2.4, 2.7), V(0, 4.15, 2.7), V(0, 4.15, -2.7)), canvasM);
  // Center wooden supply crate nightstand
  b.add(boxGeo(V(-0.48, 0, -1.1), V(0.48, 0.85, -0.25)), crateM);
  b.build(root);

  // Two bouncy military folding camp cots (left & right)!
  const cots: THREE.Group[] = [];
  for (const cx of [-1.75, 1.75]) {
    const cot = new THREE.Group();
    cot.position.set(cx, 0, -0.6);
    const frame = new THREE.Mesh(bevelBox(1.5, 0.14, 2.2, 0.04), woodM);
    frame.position.set(0, 0.56, 0);
    cot.add(frame);
    const mat = new THREE.Mesh(bevelBox(1.38, 0.24, 2.05, 0.08), blanketM);
    mat.position.set(0, 0.72, 0);
    cot.add(mat);
    const pil = new THREE.Mesh(bevelBox(0.95, 0.22, 0.52, 0.08), pillowM);
    pil.position.set(0, 0.88, -0.68);
    cot.add(pil);
    for (const lx of [-0.62, 0.62])
      for (const lz of [-0.9, 0.9]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.56, 6), woodM);
        leg.position.set(lx, 0.28, lz);
        cot.add(leg);
      }
    root.add(cot);
    cots.push(cot);
  }

  // Jumping red tin mug & rattling German Stahlhelm helmet on center crate!
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.28, 12), mugM);
  mug.position.set(-0.18, 0.99, -0.58);
  root.add(mug);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), steelM);
  helmet.position.set(0.2, 0.86, -0.65);
  root.add(helmet);

  // Swinging overhead camp lantern
  const lamp = new THREE.Group();
  lamp.position.set(0, 3.8, -0.3);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.95, 6), steelM);
  cord.position.set(0, -0.48, 0);
  lamp.add(cord);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.2, 12), steelM);
  shade.position.set(0, -0.95, 0);
  lamp.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(4.4, 3.1, 1.2), toneMapped: false }));
  bulb.position.set(0, -1.08, 0);
  bulb.layers.set(NOINK);
  lamp.add(bulb);
  root.add(lamp);

  castRec(root);
  return { root, cots, mug, helmet, lamp };
}

/** Glowing animated dashed 400m arc line across the valley between balloon decoys & steel Panzers */
export function createGapArc(): { root: THREE.Group; dashes: THREE.Mesh[] } {
  const root = new THREE.Group();
  const dashes: THREE.Mesh[] = [];
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 1.35, 0.45), transparent: true, opacity: 0.92, toneMapped: false });
  const n = 13;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const x = -66 - u * 29;
    const z = -82.5 - u * 4.5;
    const y = 2.0 + Math.sin(u * Math.PI) * 5.2;
    const d = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 0.22), mat);
    d.position.set(x, y, z);
    d.rotation.z = -Math.cos(u * Math.PI) * 0.42;
    d.layers.set(NOINK);
    root.add(d);
    dashes.push(d);
  }
  return { root, dashes };
}

/** Confirmation-Bias giant brass magnifying glass */
export function createMagnifier(): THREE.Group {
  const g = new THREE.Group();
  const brass = phong("magBrass", () => ({ color: "#e5ba4f", specular: "#fff3c4", shininess: 80 }));
  const wood = lam("magWood", () => ({ color: "#734224" }));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.16, 14, 32), brass);
  g.add(rim);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(1.18, 28), new THREE.MeshBasicMaterial({ color: "#b6e4ff", transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
  glass.layers.set(NOINK);
  g.add(glass);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 2.1, 12), wood);
  handle.position.set(0, -2.35, 0);
  g.add(handle);
  return castRec(g);
}

/** Heavy Iron-Bound Archive Vault + Beveled Brass Padlock + Cobweb + Flying 1945->1996 Calendar Pages + 10 Bursting Dossiers! */
export type VaultRig = {
  root: THREE.Group;
  shackle: THREE.Mesh;
  padlock: THREE.Group;
  seal: THREE.Mesh;
  glow: THREE.Mesh;
  cobweb: THREE.Mesh;
  pages: THREE.Mesh[];
  folders: THREE.Mesh[];
};

export function createArchiveVault(): VaultRig {
  const root = new THREE.Group();
  const oak = lam("vaultWood", () => ({ map: vaultWoodHD() }));
  const iron = phong("vaultIron", () => ({ color: "#383d46", specular: "#8a92a0", shininess: 45 }));
  const brass = phong("vaultBrass", () => ({ color: "#e8be4a", specular: "#fff4c0", shininess: 85 }));
  const stoneM = lam("vaultStone", () => ({ map: stoneHD("vaultPlinth") }));
  const folderM = new THREE.MeshBasicMaterial({ map: manilaFolderHD(), side: THREE.DoubleSide });

  const dais = new THREE.Mesh(boxGeo(V(-3.4, 0, -2.0), V(3.4, 0.48, 2.0), 2), stoneM);
  root.add(dais);
  for (const sx of [-2.45, 2.45]) {
    const pil = new THREE.Mesh(boxGeo(V(sx - 0.45, 0.48, -1.3), V(sx + 0.45, 4.15, 1.25), 2), stoneM);
    root.add(pil);
  }
  const lintel = new THREE.Mesh(boxGeo(V(-3.1, 4.15, -1.45), V(3.1, 4.82, 1.45), 2), stoneM);
  root.add(lintel);

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.65, 2.2), oak);
  body.position.set(0, 2.3, 0);
  root.add(body);

  for (const sx of [-1.92, 1.92]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.7, 2.34), iron);
    bar.position.set(sx, 2.3, 0);
    root.add(bar);
  }
  for (const ang of [0.58, -0.58]) {
    const chain = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.16, 0.14), iron);
    chain.position.set(0, 2.25, 1.16);
    chain.rotation.z = ang;
    root.add(chain);
  }

  const seal = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), new THREE.MeshBasicMaterial({ map: redSealHD(), alphaTest: 0.4, side: THREE.DoubleSide }));
  seal.position.set(-1.05, 3.05, 1.18);
  seal.layers.set(NOINK);
  root.add(seal);

  // Dusty cobweb appearing in upper-right corner as 50 years pass!
  const cobweb = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), new THREE.MeshBasicMaterial({ map: cobwebHD(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  cobweb.position.set(1.22, 3.38, 1.22);
  cobweb.rotation.z = Math.PI / 2;
  cobweb.layers.set(NOINK);
  root.add(cobweb);

  // Sculpted beveled giant brass padlock!
  const padlock = new THREE.Group();
  padlock.position.set(0, 2.15, 1.32);
  root.add(padlock);

  const lockBody = new THREE.Mesh(bevelBox(1.12, 1.2, 0.46, 0.12), brass);
  lockBody.position.set(0, -0.15, 0);
  padlock.add(lockBody);

  const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.5, 12).rotateX(Math.PI / 2), iron);
  keyhole.position.set(0, -0.12, 0.02);
  padlock.add(keyhole);

  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.12, 12, 24, Math.PI), iron);
  shackle.position.set(0, 0.42, 0);
  padlock.add(shackle);

  const glow = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 3.4, 1.4), transparent: true, opacity: 0, toneMapped: false }));
  glow.position.set(0, 2.3, 1.13);
  glow.layers.set(NOINK);
  root.add(glow);

  // 5 vintage red-top flip-calendar pages fluttering across the vault (1945 -> 1960 -> 1975 -> 1990 -> 1996!)
  const years = ["1945", "1960", "1975", "1990", "1996"];
  const pages: THREE.Mesh[] = years.map((yr) => {
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.08), new THREE.MeshBasicMaterial({ map: calendarPageHD(yr), side: THREE.DoubleSide }));
    pm.position.set(0, 3.4, 1.5);
    pm.visible = false;
    pm.layers.set(NOINK);
    root.add(pm);
    return pm;
  });

  // 10 flying manila classified dossiers bursting outward in 1996!
  const folders: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.86), folderM);
    fl.position.set(0, 2.2, 1.25);
    fl.visible = false;
    fl.layers.set(NOINK);
    root.add(fl);
    folders.push(fl);
  }

  castRec(root);
  return { root, shackle, padlock, seal, glow, cobweb, pages, folders };
}

// ---------------- RICH NORMANDY & WWII PROP HELPERS ----------------
const addArmyTent = (b: Batch, x: number, z: number, yaw: number, sc = 1) => {
  if (inTheWay(x - 2.6 * sc, x + 2.6 * sc, 0, 3.5 * sc, z - 2.6 * sc, z + 2.6 * sc, true)) return;
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z).scale(V(sc, sc, sc));
  const cM = lam("armyTentCanvas", () => ({ color: "#68784c", side: THREE.DoubleSide }));
  const dM = lam("armyTentDark", () => ({ color: "#4e5c38", side: THREE.DoubleSide }));
  const pM = lam("tentWood", () => ({ color: "#8a5a36" }));
  b.add(quad(V(-2.0, 0, -2.3), V(-2.0, 0, 2.3), V(-2.0, 1.45, 2.3), V(-2.0, 1.45, -2.3)), cM, m);
  b.add(quad(V(2.0, 0, 2.3), V(2.0, 0, -2.3), V(2.0, 1.45, -2.3), V(2.0, 1.45, 2.3)), cM, m);
  b.add(quad(V(-2.0, 0, -2.3), V(2.0, 0, -2.3), V(2.0, 1.45, -2.3), V(-2.0, 1.45, -2.3)), dM, m);
  b.add(tri(V(-2.0, 1.45, -2.3), V(2.0, 1.45, -2.3), V(0, 2.95, -2.3)), dM, m);
  b.add(tri(V(-2.0, 1.45, 2.3), V(2.0, 1.45, 2.3), V(0, 2.95, 2.3)), cM, m);
  b.add(quad(V(-2.15, 1.38, 2.42), V(-2.15, 1.38, -2.42), V(0, 3.0, -2.42), V(0, 3.0, 2.42)), cM, m);
  b.add(quad(V(2.15, 1.38, -2.42), V(2.15, 1.38, 2.42), V(0, 3.0, 2.42), V(0, 3.0, -2.42)), cM, m);
  b.add(boxGeo(V(-0.07, 0, 2.3), V(0.07, 3.15, 2.44)), pM, m);
  b.add(boxGeo(V(-0.07, 0, -2.44), V(0.07, 3.15, -2.3)), pM, m);
};

const addSandbagWall = (b: Batch, x: number, z: number, yaw: number, bags = 5, rows = 3) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const sbM = lam("sandbagMat", () => ({ map: sandbagHD() }));
  const bagG = new THREE.BoxGeometry(0.86, 0.3, 0.44);
  for (let row = 0; row < rows; row++) {
    const cnt = bags - (row % 2);
    const x0 = -((cnt - 1) * 0.88) / 2;
    for (let i = 0; i < cnt; i++) {
      b.add(bagG, sbM, m.clone().multiply(new THREE.Matrix4().makeTranslation(x0 + i * 0.88, 0.15 + row * 0.28, (row % 2 ? 0.03 : -0.02))));
    }
  }
};

const addSupplyCluster = (b: Batch, x: number, z: number, yaw: number) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const crateM = lam("crateMat", () => ({ map: crateWoodHD() }));
  const drumRed = lam("drumRed", () => ({ color: "#b84438" }));
  const drumOlv = lam("drumOlv", () => ({ color: "#4e613c" }));
  b.add(boxGeo(V(-0.9, 0, -0.5), V(0.0, 0.78, 0.4)), crateM, m);
  b.add(boxGeo(V(0.08, 0, -0.45), V(0.82, 0.65, 0.35)), crateM, m);
  b.add(boxGeo(V(-0.62, 0.78, -0.35), V(0.05, 1.32, 0.25)), crateM, m);
  b.add(new THREE.CylinderGeometry(0.32, 0.32, 0.96, 12).translate(1.18, 0.48, -0.1), drumOlv, m);
  b.add(new THREE.CylinderGeometry(0.32, 0.32, 0.96, 12).translate(1.52, 0.48, 0.5), drumRed, m);
};

const addBarricade = (b: Batch, x: number, z: number, yaw: number) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const wM = lam("barWood", () => ({ color: "#7a5332" }));
  const beam = new THREE.BoxGeometry(0.18, 1.65, 0.18);
  b.add(beam, wM, m.clone().multiply(new THREE.Matrix4().makeRotationZ(0.62)).multiply(new THREE.Matrix4().makeTranslation(0, 0.65, 0)));
  b.add(beam, wM, m.clone().multiply(new THREE.Matrix4().makeRotationZ(-0.62)).multiply(new THREE.Matrix4().makeTranslation(0, 0.65, 0)));
  b.add(new THREE.BoxGeometry(0.16, 0.16, 2.2), wM, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.62, 0)));
};

const addDecoyJeep = (b: Batch, x: number, z: number, yaw: number) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const ol = lam("tankOlive", () => ({ map: tankOliveHD(false) }));
  const dk = lam("tankOliveDark", () => ({ color: "#4d5c37" }));
  const tr = lam("tireRubber", () => ({ color: "#2b2e35" }));
  const gl = lam("cabGlass", () => ({ color: "#6882b8" }));
  b.add(boxGeo(V(-0.82, 0.42, -1.55), V(0.82, 1.05, 1.55)), ol, m);
  b.add(boxGeo(V(-0.74, 1.05, 0.48), V(0.74, 1.52, 0.58)), gl, m);
  b.add(boxGeo(V(-0.68, 1.05, -1.25), V(0.68, 1.38, -0.35)), dk, m);
  const wg = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 12).rotateZ(Math.PI / 2);
  for (const sx of [-0.88, 0.88])
    for (const sz of [-1.02, 1.02])
      b.add(wg, tr, m.clone().multiply(new THREE.Matrix4().makeTranslation(sx, 0.36, sz)));
};

const addDecoyCannon = (b: Batch, x: number, z: number, yaw: number) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const ol = lam("tankOlive", () => ({ map: tankOliveHD(false) }));
  const dk = lam("tankOliveDark", () => ({ color: "#4d5c37" }));
  const tr = lam("tireRubber", () => ({ color: "#2b2e35" }));
  const wg = new THREE.CylinderGeometry(0.55, 0.55, 0.22, 14).rotateZ(Math.PI / 2);
  b.add(wg, tr, m.clone().multiply(new THREE.Matrix4().makeTranslation(-0.92, 0.55, 0)));
  b.add(wg, tr, m.clone().multiply(new THREE.Matrix4().makeTranslation(0.92, 0.55, 0)));
  b.add(boxGeo(V(-0.82, 0.42, -0.15), V(0.82, 1.48, 0.12)), ol, m);
  b.add(new THREE.CylinderGeometry(0.11, 0.16, 3.1, 10).rotateX(Math.PI / 2 - 0.18).translate(0, 1.08, 1.35), dk, m);
  b.add(boxGeo(V(-0.18, 0.2, -2.2), V(0.18, 0.45, 0.0)), ol, m);
};

const addArtistEasel = (b: Batch, x: number, z: number, yaw: number) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const wM = lam("tentWood", () => ({ color: "#8a5a36" }));
  const cvM = lam("blueprintCanvas", () => ({ map: blueprintCanvasHD() }));
  const leg = new THREE.CylinderGeometry(0.04, 0.05, 1.95, 6);
  b.add(leg, wM, m.clone().multiply(new THREE.Matrix4().makeTranslation(-0.42, 0.92, 0.15)).multiply(new THREE.Matrix4().makeRotationZ(-0.18)));
  b.add(leg, wM, m.clone().multiply(new THREE.Matrix4().makeTranslation(0.42, 0.92, 0.15)).multiply(new THREE.Matrix4().makeRotationZ(0.18)));
  b.add(leg, wM, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.92, -0.45)).multiply(new THREE.Matrix4().makeRotationX(0.32)));
  b.add(boxGeo(V(-0.68, 0.92, -0.04), V(0.68, 2.02, 0.08)), cvM, m.clone().multiply(new THREE.Matrix4().makeRotationX(-0.12)));
};

const addStreetLamp = (b: Batch, root: THREE.Object3D, x: number, z: number, lit = false) => {
  const iron = lam("lampIron", () => ({ color: "#2b303a" }));
  b.add(new THREE.CylinderGeometry(0.06, 0.12, 3.85, 8).translate(x, 1.92, z), iron);
  b.add(new THREE.BoxGeometry(0.42, 0.5, 0.42).translate(x, 4.05, z), iron);
  if (lit) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4.0, 2.9, 1.2), toneMapped: false }));
    bulb.position.set(x, 4.02, z);
    bulb.layers.set(NOINK);
    root.add(bulb);
  }
};

const addCafeAwning = (b: Batch, x: number, z: number, yaw: number, w: number, red = true) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const awM = lam(red ? "awnRed" : "awnBlue", () => ({ map: awningHD(red ? "#c9473a" : "#3868a8", "#f7efe0"), side: THREE.DoubleSide }));
  b.add(quad(V(-w / 2, 2.85, 0), V(w / 2, 2.85, 0), V(w / 2, 2.32, 1.45), V(-w / 2, 2.32, 1.45)), awM, m);
  // Cute round bistro table + wine barrel beneath awning
  const wM = lam("tentWood", () => ({ color: "#8a5a36" }));
  const iron = lam("lampIron", () => ({ color: "#2b303a" }));
  b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 12).translate(-0.7, 0.82, 0.95), wM, m);
  b.add(new THREE.CylinderGeometry(0.06, 0.1, 0.82, 8).translate(-0.7, 0.41, 0.95), iron, m);
  b.add(new THREE.CylinderGeometry(0.34, 0.32, 0.88, 12).translate(0.95, 0.44, 0.78), wM, m);
};

const addWatchtower = (b: Batch, x: number, z: number, yaw: number) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const wM = lam("tentWood", () => ({ color: "#8a5a36" }));
  const rfM = roofMat("#8f97a8");
  for (const sx of [-1.2, 1.2])
    for (const sz of [-1.2, 1.2])
      b.add(boxGeo(V(sx - 0.12, 0, sz - 0.12), V(sx + 0.12, 6.2, sz + 0.12)), wM, m);
  b.add(boxGeo(V(-1.6, 4.2, -1.6), V(1.6, 4.48, 1.6)), wM, m);
  b.add(boxGeo(V(-1.6, 4.48, 1.45), V(1.6, 5.25, 1.6)), wM, m);
  b.add(boxGeo(V(-1.6, 4.48, -1.6), V(1.6, 5.25, -1.45)), wM, m);
  b.add(boxGeo(V(-1.6, 4.48, -1.6), V(-1.45, 5.25, 1.6)), wM, m);
  b.add(boxGeo(V(1.45, 4.48, -1.6), V(1.6, 5.25, 1.6)), wM, m);
  b.add(new THREE.ConeGeometry(2.55, 1.45, 4).rotateY(Math.PI / 4).translate(0, 6.9, 0), rfM, m);
};

// ---------------- BUILD COMPLETE NORMANDY WORLD (V2 RICH DIORAMA) ----------------
export const buildNormandyWorld = (root: THREE.Object3D, rays: Ray[] = []) => {
  const b = new Batch();
  const r = rng(1944);
  sight = rays;

  // ---- ZONE A: Rich French Village Square & Cobble Lane (x: -25..25, z: -25..25) ----
  const villageHouses: [number, number, number, number, number, number, number][] = [
    [-20, -14.5, 0, 9, 8, 7.6, 0],
    [-10, -14.5, 0, 8.5, 8, 8.8, 3],
    [0, -14.8, 0, 9, 8, 7.4, 1],
    [10.5, -14.5, 0, 8.5, 8, 9.2, 5],
    [20, -14.5, 0, 8.5, 8, 7.6, 6],
    [-20, 14.5, Math.PI, 9, 8, 8.4, 2],
    [-10, 14.5, Math.PI, 8, 8, 7.2, 4],
    [0, 14.8, Math.PI, 9, 8, 8.8, 7],
    [10, 14.5, Math.PI, 8.5, 8, 7.5, 0],
    [20, 14.5, Math.PI, 9, 8, 8.6, 3],
    [-28, 0, Math.PI / 2, 10, 8, 9.4, 1],
    [29, 0, -Math.PI / 2, 10, 8, 8.6, 5],
  ];
  for (const [x, z, yaw, w, d, h, si] of villageHouses) house(b, x, z, yaw, w, d, h, si, 0, true);

  // French café striped awnings, bistro tables, wine barrels, vintage streetlamps & stone well!
  addCafeAwning(b, -10, -10.4, 0, 4.4, true);
  addCafeAwning(b, 0, -10.7, 0, 4.6, false);
  addCafeAwning(b, 10.5, -10.4, 0, 4.2, true);
  addCafeAwning(b, -10, 10.4, Math.PI, 4.2, false);
  addCafeAwning(b, 10, 10.4, Math.PI, 4.4, true);
  for (const [lx, lz] of [[-14.5, -9.2], [-4.5, -9.2], [5.5, -9.2], [15.5, -9.2], [-16.5, 9.8], [16.5, 9.8]]) {
    addStreetLamp(b, root, lx, lz, false);
  }
  // Festive French tricolore pennant bunting lines strung high between opposite village houses!
  const buntCols = [lam("bRed", () => ({ color: "#d6453a", side: THREE.DoubleSide })), lam("bWht", () => ({ color: "#faf3e4", side: THREE.DoubleSide })), lam("bBlu", () => ({ color: "#3566b0", side: THREE.DoubleSide }))];
  for (const bx of [-11, 2, 14]) {
    for (let k = 0; k < 11; k++) {
      const u = (k + 0.5) / 11;
      const z = -10.2 + u * 20.4;
      const sag = Math.sin(u * Math.PI) * 1.35;
      const yTop = 6.9 - sag;
      b.add(tri(V(bx, yTop, z - 0.34), V(bx, yTop, z + 0.34), V(bx, yTop - 0.65, z)), buntCols[k % 3]);
    }
  }
  // Stone village plaza fountain/well in back corner + crate/barrel clusters
  const wallM = lam("villWall", () => ({ map: stoneHD("villStone") }));
  b.add(new THREE.CylinderGeometry(1.35, 1.48, 0.95, 14).translate(-14.5, 0.48, -6.8), wallM);
  b.add(boxGeo(V(-23, 0, -9.8), V(-16, 1.1, -9.2), 2), wallM);
  b.add(boxGeo(V(16, 0, -9.8), V(23, 1.1, -9.2), 2), wallM);
  addSupplyCluster(b, -17.5, -7.2, 0.35);
  addSupplyCluster(b, 19.5, -7.4, -0.4);
  addSandbagWall(b, -12.5, -8.0, 0.25, 4, 2);

  // Village trees & bushes around perimeter
  for (const [tx, tz, k, h] of [
    [-16, -9, "round", 6.5], [16, -9, "fat", 6.2], [-25, -10, "tall", 8.5], [25, 10, "round", 7.2],
    [-25, 11, "bush", 1.8], [24, -10, "bush", 1.6], [6, 10.2, "bush", 1.4], [-6, 10.2, "bush", 1.5],
  ] as [number, number, VegKind, number][]) {
    addVeg(b, k, tx, 0, tz, h, tx * 41 + tz * 17, r() * 6, 0, true);
  }

  // ---- ZONE B: Rich Normandy Ghost Army Camp (x: -10..65, z: -135..-42) ----
  // Army canvas pup tents, HQ tents, decoy Jeeps, decoy artillery cannons, easels, sandbags & supply dumps!
  addArmyTent(b, 6, -104, 0.15, 1.0);
  addArmyTent(b, 22, -116, -0.1, 1.15);
  addArmyTent(b, 38, -115, 0.2, 1.05);
  addArmyTent(b, 53, -96, -0.85, 1.0);
  addArmyTent(b, -4, -92, 0.7, 0.95);
  // Inflatable decoy Jeeps & artillery howitzers scattered across the camp!
  addDecoyJeep(b, 12.5, -79.5, 0.45);
  addDecoyJeep(b, 35.5, -78.5, -0.35);
  addDecoyJeep(b, 29.0, -98.5, 0.65);
  addDecoyCannon(b, 11.5, -96.5, 0.2);
  addDecoyCannon(b, 46.5, -88.5, -0.4);
  addDecoyCannon(b, 20.5, -104.5, 0.05);
  // Ghost Army creative props: artist blueprint easels, crates, barrels & sandbags!
  addArtistEasel(b, 18.2, -72.2, 0.35);
  addArtistEasel(b, 43.2, -83.8, -0.5);
  addSupplyCluster(b, 2.2, -88.5, 0.4);
  addSupplyCluster(b, 34.0, -88.0, -0.3);
  addSupplyCluster(b, 30.8, -108.5, 0.2);
  addSandbagWall(b, 13.5, -83.0, 0.1, 4, 2);
  addSandbagWall(b, 47.0, -83.5, -0.3, 4, 2);
  addBarricade(b, 2.5, -81.5, 0.5);
  addBarricade(b, 33.5, -104.5, -0.4);

  // Rolling Normandy bocage hedgerows ringing the camp meadow
  for (let x = -18; x <= 68; x += 4.2) {
    addVeg(b, "hedge", x, 0, -126, 2.2 + r() * 0.6, x * 13, 0, 1, true);
    if (x < 12 || x > 28) addVeg(b, "hedge", x, 0, -48, 1.9 + r() * 0.5, x * 19, 0, 1, true);
  }
  for (let z = -124; z <= -50; z += 4.4) {
    addVeg(b, "hedge", -18, 0, z, 2.1 + r() * 0.5, z * 23, Math.PI / 2, 1, true);
    addVeg(b, "hedge", 68, 0, z, 2.1 + r() * 0.5, z * 29, Math.PI / 2, 1, true);
  }
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const rad = 44 + r() * 24;
    const tx = 24 + Math.cos(a) * rad * 1.15;
    const tz = -86 + Math.sin(a) * rad * 0.95;
    const kinds: VegKind[] = ["round", "fat", "tall", "cone"];
    addVeg(b, kinds[i % 4], tx, 0, tz, 6.5 + r() * 4.5, i * 97 + 11, r() * 6, 1, true);
  }
  house(b, -6, -134, 0, 9, 8, 7.5, 3, 0, false);
  house(b, 48, -134, 0.15, 9.5, 8, 8.2, 0, 0, false);
  house(b, 76, -88, -Math.PI / 2, 9, 8, 7.8, 6, 0, false);

  // ---- ZONE C: Tactical Frontline 400m Valley Ridge (x: -115..-45, z: -125..-45) ----
  // (No colliding fence behind Shot 12b GIs! Replaced with tactical sandbags, watchtower, barricades & crates!)
  for (let z = -118; z <= -52; z += 5.0) {
    addVeg(b, "hedge", -114, 0, z, 2.2, z * 31, Math.PI / 2, 1, true);
    addVeg(b, "round", -122 - r() * 14, 0, z, 7.5 + r() * 3.5, z * 47, r() * 6, 1, false);
  }
  for (let x = -110; x <= -48; x += 8) {
    addVeg(b, "round", x, 0, -132 - r() * 12, 8 + r() * 4, x * 53, r() * 6, 2, false);
  }
  addWatchtower(b, -106, -102, 0.35);
  addSandbagWall(b, -89.5, -84.0, Math.PI / 2, 5, 2);
  addSandbagWall(b, -71.2, -83.5, Math.PI / 2, 4, 2);
  addSupplyCluster(b, -61.0, -78.8, -0.3);
  addBarricade(b, -81.0, -90.0, 0.25);
  addBarricade(b, -82.5, -83.5, -0.35);
  addBarricade(b, -79.5, -96.5, 0.15);
  addDecoyCannon(b, -69.5, -96.0, -Math.PI / 2 + 0.2);
  addArmyTent(b, -55.0, -95.0, -Math.PI / 2, 0.95);
  // Road-side wooden fence along SOUTH edge of triumph march road (z = -56, safely away from Shot 12b!)
  const fenceM = lam("fenceWood", () => ({ color: "#8c613a" }));
  for (let x = -96; x <= -60; x += 4.0) {
    b.add(boxGeo(V(x - 0.08, 0, -55.2), V(x + 0.08, 1.05, -55.0)), fenceM);
  }
  b.add(boxGeo(V(-96, 0.78, -55.16), V(-60, 0.9, -55.04)), fenceM);
  b.add(boxGeo(V(-96, 0.38, -55.16), V(-60, 0.5, -55.04)), fenceM);

  // ---- ZONE D: Confirmation-Bias Theatrical Stage & Cozy Night Gossip Alley (x: 130, z: 0) ----
  const stageM = lam("biasFloor", () => ({ color: "#283768" }));
  const brassRim = phong("stageBrass", () => ({ color: "#d4a846", specular: "#fff2c0", shininess: 60 }));
  b.add(new THREE.CylinderGeometry(7.2, 7.6, 0.35, 32).translate(130, 0.175, 0), stageM);
  b.add(new THREE.TorusGeometry(7.35, 0.09, 8, 40).rotateX(Math.PI / 2).translate(130, 0.36, 0), brassRim);
  // Giant intelligence corkboard with red-yarn links standing behind the spotlight stage!
  const boardM = lam("evBoard", () => ({ map: evidenceBoardHD() }));
  b.add(boxGeo(V(127.0, 0.35, -3.4), V(133.2, 3.65, -3.15)), boardM);
  b.add(boxGeo(V(127.3, 0, -3.45), V(127.55, 0.5, -3.1)), fenceM);
  b.add(boxGeo(V(132.65, 0, -3.45), V(132.9, 0.5, -3.1)), fenceM);
  // Warm overhead theatrical spotlight cone beam (NOINK additive)
  const coneMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.4, 1.25, 0.75),
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const spotBeam = new THREE.Mesh(new THREE.ConeGeometry(4.4, 9.2, 24, 1, true), coneMat);
  spotBeam.position.set(130.0, 4.95, 0.2);
  spotBeam.layers.set(NOINK);
  root.add(spotBeam);

  // Gossip alley brick corner + glowing night streetlamp + café barrel + eavesdropping hiding bush!
  house(b, 139.2, -16.8, Math.PI, 8, 7, 7.5, 7, 0, false);
  house(b, 129.0, -19.5, 0, 9, 7, 7.5, 3, 0, false);
  addStreetLamp(b, root, 132.2, -14.2, true);
  addCafeAwning(b, 135.2, -13.2, 0, 3.4, true);
  addVeg(b, "bush", 132.85, 0, -9.9, 1.05, 881, 0, 0, false);

  // ---- ZONE E: Archive Vault Courtyard (x: -130, z: 55) ----
  b.add(boxGeo(V(-142, 0, 44), V(-118, 5.5, 45.2), 2), wallM);
  b.add(boxGeo(V(-142, 0, 44), V(-140.8, 5.5, 66), 2), wallM);
  b.add(boxGeo(V(-119.2, 0, 44), V(-118, 5.5, 66), 2), wallM);
  addSupplyCluster(b, -135.2, 54.5, 0.25);
  addSupplyCluster(b, -124.8, 54.8, -0.35);
  addStreetLamp(b, root, -134.5, 58.5, false);
  addStreetLamp(b, root, -125.5, 58.5, false);
  addVeg(b, "tall", -138, 0, 48, 8.5, 701, 0, 0, false);
  addVeg(b, "tall", -122, 0, 48, 8.5, 702, 0, 0, false);

  // ---- Distant Storybook Hills ringing the entire horizon ----
  const hill = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("hillA", () => ({ color: "#78b257" })), lam("hillB", () => ({ color: "#6aa24e" })), lam("hillC", () => ({ color: "#8bbf63" }))];
  const hills: [number, number, number, number, number][] = [
    [-340, 260, 200, 52, 130], [160, 360, 240, 62, 140], [420, 120, 180, 48, 130],
    [-420, -140, 200, 48, 150], [-80, -380, 260, 58, 140], [320, -320, 210, 54, 130],
    [480, -90, 170, 42, 130], [-520, 80, 210, 46, 140],
  ];
  hills.forEach(([x, z, sx, sy, sz], i) => {
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, -1, z), new THREE.Quaternion(), V(sx, sy, sz)));
  });

  b.build(root);
};
