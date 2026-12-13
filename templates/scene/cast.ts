// Stages all 2D cartoon characters and 2D comic FX sprites for each of the 16 Ghost Army shots.
// Uses CanvasPool caching, cardShade() lit billboards on NOINK, tight ground contact blobs, and timed blinks.
import * as THREE from "three";
import {
  Pen, bodyFront, giSoldier, GI_PAINTER, GI_DESIGNER, GI_ACTOR, GI_SOUND,
  GERMAN_SOLDIER, GERMAN_GENERAL, GERMAN_PAJAMA, frenchVillager, FRENCH_BAKER,
  fxBurst, fxLightbulb, fxSoundWave, fxMorse, fxBalloonPuff, fxShockLines, fxQuestion, fxWhisper, fxShadow, fxContact,
  fxSweat, fxBaguetteFly, fxPuzzleBrain, fxBassRattle, fxDustPuff,
  Outfit, Expr, FrontOpts,
} from "./toon";
import {
  FPS, SHOTS, HOOK_POKE, HOOK_FLOAT, INFLATE_START, INFLATE_END, AHA_AT, GOSSIP_AHA, VAULT_SLAM, VAULT_OPEN, clamp01,
} from "./story";
import { LightName } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };

const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { cv, tex, w, h };
};

export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) {
      const l = want.get(r.key);
      if (l) l.push(r);
      else want.set(r.key, [r]);
    }
    for (const [key, e] of this.live)
      if (!want.has(key)) {
        this.live.delete(key);
        this.free.push(e);
      }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0];
        const i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, e.w, e.h);
        g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => {
      const rt = r.getRenderTarget();
      CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920;
    };
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ";
    this.mesh.renderOrder = 1;
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}

export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.45, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false;
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t;
      this.mesh.material = this.blob;
      this.mesh.renderOrder = 0.5;
    } else {
      this.mat.map = t;
      this.soft.map = t;
      this.mesh.renderOrder = 2;
    }
  }
}

export type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number] };
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type Stage = { places: Place[]; fx: FxPlace[] };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 60) => Math.round(v * n) / n;
const GIS = [0, 1, 2, 3].map((v) => giSoldier(v));
const GERMS = [0, 1, 2, 3].map((v) => GERMAN_SOLDIER(v));
const PAJAMAS = [0, 1].map((v) => GERMAN_PAJAMA(v));
const VILL = [0, 1, 2, 3, 4, 5].map((v) => frenchVillager(v));

const tier = (d: number): [number, number, number] =>
  d < 4.5 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : d < 22 ? [360, 600, 0.6] : [210, 350, 0.35];

const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 500; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(18 + 52 * hh(i * 31 + n, 13));
  }
  return 0;
};

const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");

const CONTACT: Record<LightName, [number, number, number]> = {
  day: [0.22, 0.22, 0.34],
  golden: [0.24, 0.2, 0.33],
  night: [0.16, 0.18, 0.32],
};
const TAIL: [number, number, number] = [0.45, 0.46, 0.62];

const tmp = new THREE.Vector3();

function addActor(
  out: Stage,
  cam: CamInfo,
  lightName: LightName,
  id: number,
  okey: string,
  o: Outfit,
  x: number,
  y: number,
  z: number,
  fo: FrontOpts,
  scale = 1,
  withBlob = true
) {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.1, z)) / scale;
  const [w, h, k] = tier(d);
  const sx = cam.sun.dot(cam.right);
  const sy = -cam.sun.y;
  const light = Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
  const seed = ((id * 5 + 3) % 7) + 1;
  const opts: FrontOpts = { ...fo, light, seed };
  const key = `F|${okey}|${JSON.stringify(opts, (_k, v) => (typeof v === "number" ? q(v) : v))}`;
  out.places.push({ key, x, y, z, scale, size: [w, h, k], draw: (p) => bodyFront(p, o, opts) });

  if (withBlob && y < 0.4) {
    const hl = Math.hypot(cam.sun.x, cam.sun.z) || 1;
    const ox = -cam.sun.x / hl, oz = -cam.sun.z / hl;
    const rot = Math.atan2(-ox, -oz);
    if (lightName === "day") {
      const el = Math.asin(Math.min(0.99, Math.max(0.15, cam.sun.y)));
      const len = Math.min(2.2, Math.max(0.5, 1.5 / Math.tan(el))) * scale;
      const bh = len + 0.55 * scale;
      const c = 0.3 * bh;
      const tc = hexOf(TAIL, 1);
      out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: 0.018, z: z + oz * c, w: 0.72 * scale, h: bh, flat: true, rot });
    }
    const cc = hexOf(CONTACT[lightName], 1);
    out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * scale, y: 0.024, z: z + oz * 0.03 * scale, w: 0.52 * scale, h: 0.4 * scale, flat: true, rot });
  }
}

export function stageCast(id: number, t: number, f: number, cam: CamInfo): Stage {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  const L = s.light;
  const LEAD = 2 / FPS;

  // ---- SHOT 1: Hook (Village Square -> German Panzer Cutaway f72..154 -> Pin Poke Slapstick & Float!) ----
  if (id === 1) {
    if (f >= 72 && f < 154) {
      // FAST CUTAWAY to Zone C: fierce German commander pointing boldly beside rumbling steel Panzers!
      const bob = Math.sin(t * 7) * 0.04;
      addActor(out, cam, L, 10, "ggen", GERMAN_GENERAL, -92.5, 0, -83.8, {
        mode: "point",
        expr: "stern",
        tilt: q(Math.sin(t * 6) * 4, 16),
        squash: [q(1 - bob, 20), q(1 + bob, 20)],
        blink: lidAt(t, 10),
        facing: 1,
      }, 1.04);
      addActor(out, cam, L, 11, "g0", GERMS[0], -90.8, 0, -85.6, { mode: "march", phase: q((t * 1.6) % 1, 24), expr: "stern", prop: "rifle", blink: lidAt(t, 11), facing: 1 });
      addActor(out, cam, L, 12, "g1", GERMS[1], -94.2, 0, -82.6, { mode: "march", phase: q((t * 1.6 + 0.5) % 1, 24), expr: "stern", prop: "rifle", blink: lidAt(t, 12), facing: 1 });
    } else {
      const poked = t >= HOOK_POKE - LEAD;
      const pokeDt = t - HOOK_POKE;
      // German scouts LEAP INTO THE AIR with flying helmets when the tank gets poked!
      const shockLeap = poked ? Math.sin(Math.min(1, Math.max(0, pokeDt / 0.55)) * Math.PI) * 0.72 : 0;
      const hatP = poked ? q(Math.min(1, Math.max(0, Math.sin(Math.min(1, pokeDt / 0.75) * Math.PI) * 1.15)), 20) : 0;
      const gMode = poked && pokeDt < 0.7 ? "jump_shock" : "stand";
      const gSquash: [number, number] | undefined = poked && pokeDt < 0.55 ? [0.86, 1.18] : undefined;

      addActor(out, cam, L, 1, "g0", GERMS[0], -4.2, shockLeap, 1.5, {
        mode: gMode, expr: poked ? "shock" : "stern", prop: poked ? null : "binoculars",
        hatPop: hatP, squash: gSquash, blink: lidAt(t, 1), facing: 1,
      });
      addActor(out, cam, L, 2, "g1", GERMS[1], -2.9, shockLeap * 0.85, 2.2, {
        mode: gMode, expr: poked ? "shock" : "nervous",
        hatPop: q(hatP * 0.85, 20), squash: gSquash, blink: lidAt(t, 2), facing: 1,
      });

      // Cheeky painter: runs up -> leans forward POKING the tank with a sharp sewing pin -> belly laughs!
      const approach = f >= 154 && t < HOOK_POKE;
      const appU = clamp01((t - 5.13) / (HOOK_POKE - 5.13));
      const px = approach ? 3.5 - appU * 1.15 : poked ? 2.45 : 2.85;
      const isPoking = t >= HOOK_POKE - 0.12 && t < HOOK_POKE + 0.45;
      const laughBounce = poked && !isPoking ? Math.abs(Math.sin(t * 11)) * 0.09 : 0;

      addActor(out, cam, L, 3, "gp", GI_PAINTER, px, 0, 2.15, {
        mode: approach ? "run" : isPoking ? "poke" : "stand",
        phase: q((t * 2.2) % 1, 24),
        expr: poked ? "laugh" : "smug",
        prop: approach || isPoking ? "pin" : "brush",
        wave: poked && !isPoking ? q(Math.sin(t * 12), 20) : undefined,
        squash: laughBounce ? [q(1 + laughBounce, 20), q(1 - laughBounce, 20)] : undefined,
        blink: lidAt(t, 3),
        facing: -1,
      });

      if (approach) {
        const du = (t * 3) % 1;
        out.fx.push({ key: `dust${q(du, 16)}`, cw: 240, ch: 180, draw: (p) => fxDustPuff(p, q(du, 16)), x: px + 0.55, y: 0.25, z: 2.2, w: 0.9, h: 0.65 });
      }
      if (t >= HOOK_POKE && t < HOOK_POKE + 0.55) {
        const u = clamp01((t - HOOK_POKE) / 0.55);
        out.fx.push({ key: `burst${q(u, 24)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 24)), x: 1.4, y: 1.55, z: 1.25, w: 2.1, h: 2.1 });
      }
      if (t >= HOOK_POKE + 0.08 && t < HOOK_FLOAT + 1.1) {
        for (let k = 0; k < 2; k++) {
          const u = ((t - HOOK_POKE + k * 0.4) % 0.8) / 0.8;
          out.fx.push({ key: `puff${q(u, 24)}`, cw: 320, ch: 260, draw: (p) => fxBalloonPuff(p, q(u, 24)), x: 1.35 + u * 0.85, y: 1.3 + k * 0.45, z: 0.9, w: 1.25, h: 1.02 });
        }
      }
      if (poked) {
        const u = (t * 2.0) % 1;
        out.fx.push({ key: `shk${q(u, 20)}`, cw: 300, ch: 200, draw: (p) => fxShockLines(p, q(u, 20)), x: -4.2, y: 2.55 + shockLeap, z: 1.5, w: 0.95, h: 0.62 });
        out.fx.push({ key: `shk${q((u + 0.4) % 1, 20)}`, cw: 300, ch: 200, draw: (p) => fxShockLines(p, q((u + 0.4) % 1, 20)), x: -2.9, y: 2.55 + shockLeap * 0.85, z: 2.2, w: 0.85, h: 0.55 });
      }
    }
  }

  // ---- SHOT 2: 1944 Ghost Army Camp Establishing ([24, 0, -86]) ----
  if (id === 2) {
    const roster: [string, Outfit, FrontOpts["prop"]][] = [
      ["gp", GI_PAINTER, "brush"],
      ["gd", GI_DESIGNER, "tape_measure"],
      ["ga", GI_ACTOR, "mask"],
      ["gs", GI_SOUND, "mic"],
    ];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        const idx = row * 7 + col;
        const x = 16.5 + col * 2.4 + (hh(idx, 1) - 0.5) * 0.35;
        const z = -76 - row * 3.1 + (hh(idx, 2) - 0.5) * 0.35;
        const isSpec = row === 0 && col >= 2 && col <= 5;
        const [okey, outfit, prop] = isSpec ? roster[col - 2] : [`gi${idx % 4}`, GIS[idx % 4], null];
        const expr: Expr = idx % 3 === 0 ? "grin" : idx % 3 === 1 ? "smug" : "smile";
        const hop = t > 15.8 && row === 0 ? Math.abs(Math.sin(t * 7 + idx)) * 0.16 : 0;
        addActor(out, cam, L, 20 + idx, okey, outfit, x, hop, z, {
          mode: t < 13.5 ? "march" : "stand",
          phase: q((t * 1.4 + idx * 0.13) % 1, 20),
          expr,
          prop,
          wave: t > 15.8 && row === 0 ? q(Math.sin(t * 10 + idx), 20) : undefined,
          blink: lidAt(t, 20 + idx),
        });
      }
    }
  }

  // ---- SHOT 3: Not elite/sniper (RED X STAMP SQUISH!) -> 4 Slapstick Specialists ACTING! ----
  if (id === 3) {
    const stamped = t >= 18.65;
    const stDt = Math.max(0, t - 18.65);
    const squish = stamped ? Math.exp(-stDt * 5.5) * 0.22 : 0;
    const hatKnock = stamped ? q(Math.min(0.8, Math.sin(Math.min(1, stDt / 0.45) * Math.PI) * 0.9), 20) : 0;
    addActor(out, cam, L, 30, "gi0", GIS[0], 15.2, 0, -70, {
      expr: stamped ? "shock" : "stern",
      prop: "rifle",
      hatPop: hatKnock,
      squash: squish > 0.01 ? [q(1 + squish, 20), q(1 - squish, 20)] : undefined,
      headTilt: q(stamped ? Math.sin(t * 22) * 10 : 0, 16),
      blink: lidAt(t, 30),
    });
    const pHop = Math.abs(Math.sin(t * 8)) * 0.14;
    addActor(out, cam, L, 31, "gp", GI_PAINTER, 19.8, pHop, -70, {
      expr: "laugh", prop: "brush",
      squash: [q(1 - pHop * 0.5, 20), q(1 + pHop * 0.6, 20)],
      tilt: q(Math.sin(t * 7) * 6, 16), blink: lidAt(t, 31),
    });
    addActor(out, cam, L, 32, "gd", GI_DESIGNER, 23.0, 0, -70, {
      expr: "smug", prop: "tape_measure",
      squash: [q(1 + 0.05 * Math.sin(t * 9), 20), q(1 - 0.05 * Math.sin(t * 9), 20)],
      tilt: q(Math.sin(t * 5.5 + 1) * 7, 16), blink: lidAt(t, 32),
    });
    addActor(out, cam, L, 33, "ga", GI_ACTOR, 26.2, 0, -70, {
      mode: "drama", expr: "laugh", prop: "mask",
      tilt: q(Math.sin(t * 6 + 2) * 8, 16), blink: lidAt(t, 33),
    });
    const sBop = Math.abs(Math.sin(t * 11)) * 0.09;
    addActor(out, cam, L, 34, "gs", GI_SOUND, 29.4, 0, -70, {
      expr: "grin", prop: "mic",
      squash: [q(1 + sBop, 20), q(1 - sBop, 20)],
      headTilt: q(Math.sin(t * 11) * 9, 16), blink: lidAt(t, 34),
    });
  }

  // ---- SHOT 4: Compressor inflating rubber tank at [8, 0, -86] (energetic body squash pumping!) ----
  if (id === 4) {
    const pumpK = q(0.5 + 0.5 * Math.sin(t * 15), 20);
    const pSq = (pumpK - 0.5) * 0.14;
    addActor(out, cam, L, 40, "gp", GI_PAINTER, 4.4, 0, -84.6, {
      expr: "grin", prop: ["pump", pumpK],
      squash: [q(1 + pSq, 20), q(1 - pSq, 20)],
      tilt: q((pumpK - 0.5) * 10, 16), blink: lidAt(t, 40), facing: 1,
    });
    const cheerHop = t > INFLATE_END - 0.4 ? Math.abs(Math.sin(t * 10)) * 0.28 : 0;
    addActor(out, cam, L, 41, "gi1", GIS[1], 11.4, cheerHop, -84.8, {
      expr: "laugh", wave: q(Math.sin(t * 11), 20),
      hatPop: cheerHop > 0.15 ? q(cheerHop * 1.2, 20) : 0,
      blink: lidAt(t, 41), facing: -1,
    });
    if (t >= INFLATE_START && t < INFLATE_END + 0.6) {
      const u = ((t - INFLATE_START) * 1.5) % 1;
      out.fx.push({ key: `puff${q(u, 20)}`, cw: 320, ch: 260, draw: (p) => fxBalloonPuff(p, q(u, 20)), x: 6.4, y: 1.05, z: -85.8, w: 1.2, h: 0.96 });
    }
  }

  // ---- SHOT 5: 4 GIs bouncing 30-ton rubber tank + SLAPSTICK FRENCH BAKER BAGUETTE DROP! ----
  if (id === 5) {
    const walkX = -7.0 + ((f - 963) / 187) * 10.5;
    const ph = q((t * 1.5) % 1, 30);
    const offsets: [number, number][] = [[-1.35, -0.95], [1.25, -0.95], [-1.35, 0.95], [1.25, 0.95]];
    offsets.forEach(([ox, oz], i) => {
      addActor(out, cam, L, 50 + i, `gi${i}`, GIS[i], walkX + ox, 0, oz, {
        mode: "lift",
        phase: ph,
        expr: i % 2 === 0 ? "grin" : "laugh",
        blink: lidAt(t, 50 + i),
        facing: 1,
      });
    });
    const bakerShock = f >= 1072;
    const bDt = Math.max(0, (f - 1072) / FPS);
    const bLeap = bakerShock ? Math.sin(Math.min(1, bDt / 0.5) * Math.PI) * 0.65 : 0;
    const bHat = bakerShock ? q(Math.sin(Math.min(1, bDt / 0.65) * Math.PI) * 1.15, 20) : 0;
    addActor(out, cam, L, 59, "baker", FRENCH_BAKER, -0.6, bLeap, -4.4, {
      mode: bakerShock && bDt < 0.6 ? "jump_shock" : "stand",
      expr: "shock",
      prop: bakerShock ? null : "baguette",
      hatPop: bHat,
      squash: bakerShock && bDt < 0.45 ? [0.86, 1.18] : undefined,
      blink: lidAt(t, 59),
      facing: 1,
    });
    if (bakerShock && bDt < 1.8) {
      const bf = clamp01(bDt / 1.4);
      out.fx.push({
        key: `bag${q(bf, 24)}`, cw: 280, ch: 280, draw: (p) => fxBaguetteFly(p, q(bf, 24)),
        x: -0.35 + bf * 1.15, y: 1.55 + Math.sin(bf * Math.PI) * 1.15, z: -4.0, w: 1.05, h: 1.05,
      });
    }

    const vSpots: [number, number, number][] = [
      [-8.8, -4.2, 1], [-4.8, -4.4, 1], [1.4, -4.3, -1], [4.8, -4.5, -1], [8.4, -3.6, -1],
    ];
    vSpots.forEach(([vx, vz, fac], i) => {
      const near = Math.abs(vx - walkX) < 4.5;
      const vHop = near ? Math.abs(Math.sin(t * 9 + i)) * 0.22 : 0;
      addActor(out, cam, L, 60 + i, `v${i}`, VILL[i], vx, vHop, vz, {
        mode: near && vHop > 0.1 ? "jump_shock" : "stand",
        expr: "shock",
        hatPop: near ? q(vHop * 2.8, 16) : 0,
        look: Math.sign(walkX - vx),
        blink: lidAt(t, 60 + i),
        facing: fac as -1 | 1,
      });
      if (near) {
        const u = ((t * 2.2 + i * 0.3) % 1);
        out.fx.push({ key: `shk${q(u, 20)}`, cw: 300, ch: 200, draw: (p) => fxShockLines(p, q(u, 20)), x: vx, y: 2.4 + vHop, z: vz, w: 0.88, h: 0.58 });
      }
    });
  }

  // ---- SHOT 6: Sloppy Camo Netting at [40, 0, -86] (pointing & belly-laughing mischievously!) ----
  if (id === 6) {
    const l1 = Math.abs(Math.sin(t * 9)) * 0.08;
    addActor(out, cam, L, 70, "gp", GI_PAINTER, 42.1, 0, -82.7, {
      mode: "point", expr: "laugh", squash: [q(1 + l1, 20), q(1 - l1, 20)], blink: lidAt(t, 70), facing: -1,
    });
    addActor(out, cam, L, 71, "gd", GI_DESIGNER, 37.6, l1 * 1.4, -82.8, {
      expr: "laugh", prop: "scissors", tilt: q(Math.sin(t * 8) * 7, 16), blink: lidAt(t, 71), facing: 1,
    });
    addActor(out, cam, L, 72, "gi2", GIS[2], 38.8, 0, -89.2, { expr: "grin", wave: q(Math.sin(t * 9), 20), blink: lidAt(t, 72) });
  }

  // ---- SHOT 7: German Recon Plane Overhead + "Aha!" Lightbulb & Cap Pop! ----
  if (id === 7) {
    const px = 22 + ((f - 1296) / 164) * 32;
    const aha = t >= AHA_AT - LEAD;
    const ahaDt = Math.max(0, t - AHA_AT);
    const capPop = aha ? q(Math.sin(Math.min(1, ahaDt / 0.4) * Math.PI) * 0.65, 20) : 0;
    addActor(out, cam, L, 80, "gpilot", GERMAN_GENERAL, px + 0.6, 15.9, -87.9, {
      mode: "sit",
      expr: aha ? "grin" : "stern",
      prop: aha ? null : "binoculars",
      hatPop: capPop,
      blink: lidAt(t, 80),
    }, 0.96, false);
    if (aha && t < 48.2) {
      const u = q(clamp01((t - AHA_AT) / 0.35), 24);
      out.fx.push({ key: `bulb${q(t * 2, 16)}`, cw: 320, ch: 380, draw: (p) => fxLightbulb(p, q(t, 20)), x: px + 0.6, y: 18.45, z: -87.6, w: 1.4 * (0.4 + 0.6 * u), h: 1.6 * (0.4 + 0.6 * u) });
    }
  }

  // ---- SHOT 8: Deadpan rubber tank valve hiss ("cuma angin!") ----
  if (id === 8) {
    for (let k = 0; k < 2; k++) {
      const u = ((t * 1.6 + k * 0.5) % 1);
      out.fx.push({ key: `puff${q(u, 24)}`, cw: 320, ch: 260, draw: (p) => fxBalloonPuff(p, q(u, 24)), x: 40.9 + u * 0.8, y: 1.25, z: -88.5 - u * 0.55, w: 1.25, h: 1.0 });
    }
  }

  // ---- SHOT 9: Night 500W Speaker Trucks (f1520..1632) -> 24 KM GERMAN BARRACKS BED-BOUNCE CUTAWAY (f1632..1742)!! ----
  if (id === 9) {
    if (f < 1632) {
      const jam = Math.abs(Math.sin(t * 12)) * 0.09;
      addActor(out, cam, L, 90, "gs", GI_SOUND, 26.8, jam * 1.2, -103.5, {
        expr: "laugh", prop: "mic", squash: [q(1 + jam, 20), q(1 - jam, 20)], blink: lidAt(t, 90), facing: -1,
      });
      addActor(out, cam, L, 91, "gi3", GIS[3], 21.0, jam, -103.8, {
        expr: "laugh", wave: q(Math.sin(t * 11), 20), blink: lidAt(t, 91), facing: 1,
      });
      const u = q((t * 1.7) % 1, 30);
      out.fx.push({ key: `wave${u}`, cw: 500, ch: 500, draw: (p) => fxSoundWave(p, u), x: 24.4, y: 3.65, z: -104.2, w: 3.0, h: 3.0 });
      out.fx.push({ key: `wave${q((u + 0.5) % 1, 30)}`, cw: 500, ch: 500, draw: (p) => fxSoundWave(p, q((u + 0.5) % 1, 30)), x: 17.8, y: 3.65, z: -106.2, w: 2.8, h: 2.8 });
    } else {
      const b1 = Math.abs(Math.sin(t * 14));
      const b2 = Math.abs(Math.sin(t * 14 + 1.1));
      addActor(out, cam, L, 95, "pj0", PAJAMAS[0], 128.55, 0.85 + b1 * 0.58, -90.5, {
        mode: "jump_shock", expr: "shock",
        hatPop: q(0.32 + b1 * 0.55, 16),
        squash: [q(0.9 + (1 - b1) * 0.16, 16), q(1.12 - (1 - b1) * 0.16, 16)],
        tilt: q(Math.sin(t * 18) * 10, 16),
        blink: lidAt(t, 95), facing: 1,
      }, 0.92, false);
      addActor(out, cam, L, 96, "pj1", PAJAMAS[1], 131.45, 0.85 + b2 * 0.58, -90.5, {
        mode: "jump_shock", expr: "shock",
        hatPop: q(0.32 + b2 * 0.55, 16),
        squash: [q(0.9 + (1 - b2) * 0.16, 16), q(1.12 - (1 - b2) * 0.16, 16)],
        tilt: q(-Math.sin(t * 18) * 10, 16),
        blink: lidAt(t, 96), facing: -1,
      }, 0.92, false);
      const ru = q((t * 2.2) % 1, 20);
      out.fx.push({ key: `bass${ru}`, cw: 340, ch: 240, draw: (p) => fxBassRattle(p, ru), x: 130.0, y: 2.75, z: -89.8, w: 1.7, h: 1.2 });
    }
  }

  // ---- SHOT 10: Night Fake Morse Radio Tent (FRANTIC FLAILING TYPE-FAST ARMS!) ----
  if (id === 10) {
    addActor(out, cam, L, 100, "gs", GI_SOUND, 44.32, 0.25, -109.22, {
      mode: "type_fast",
      phase: q((t * 1.4) % 1, 24),
      expr: "grin",
      headTilt: q(Math.sin(t * 18) * 9, 16),
      blink: lidAt(t, 100),
    }, 1.02, false);
    const pattern = [false, true, false, false, true, false];
    pattern.forEach((isDash, i) => {
      const age = ((t * 0.82 + i / pattern.length) % 1);
      const pop = Math.min(1, age * 6) * (age > 0.85 ? (1 - age) / 0.15 : 1);
      if (pop > 0.05) {
        out.fx.push({
          key: `morse_${isDash ? "d" : "p"}`, cw: 260, ch: 140, draw: (p) => fxMorse(p, isDash),
          x: 47.2 + Math.sin(age * 6 + i) * 0.8 + age * 1.4, y: 6.5 + age * 4.6, z: -109.2,
          w: (isDash ? 1.15 : 0.68) * pop, h: 0.58 * pop,
        });
      }
    });
  }

  // ---- SHOT 11 & 12: Frontline 400m Ridge -> German General Pointing Wrong Way / Shivering Sweating GIs! ----
  if (id === 11 || id === 12) {
    addActor(out, cam, L, 110, "ggen", GERMAN_GENERAL, -92.5, 0, -84.2, {
      mode: id === 12 ? "point" : "stand",
      expr: id === 12 ? "grin" : "stern",
      prop: id === 11 ? "binoculars" : null,
      tilt: id === 12 ? q(Math.sin(t * 7) * 5, 16) : 0,
      blink: lidAt(t, 110),
      facing: 1,
    });
    const pumpK = q(0.5 + 0.5 * Math.sin(t * 16), 20);
    const nervous = id === 12 && f >= 2064;
    addActor(out, cam, L, 111, "gp", GI_PAINTER, -67.0, 0, -77.3, {
      mode: nervous ? "shiver" : "stand",
      phase: q((t * 1.6) % 1, 24),
      expr: nervous ? "nervous" : "smug",
      prop: "brush",
      hatPop: nervous ? q(0.15 + 0.12 * Math.abs(Math.sin(t * 18)), 16) : 0,
      blink: lidAt(t, 111),
      facing: 1,
    });
    addActor(out, cam, L, 112, "gi2", GIS[2], -65.55, 0, -77.3, {
      mode: nervous ? "shiver" : "stand",
      phase: q((t * 1.6 + 0.3) % 1, 24),
      expr: nervous ? "nervous" : "grin",
      prop: ["pump", nervous ? pumpK : 0.3],
      hatPop: nervous ? q(0.12 + 0.1 * Math.abs(Math.cos(t * 18)), 16) : 0,
      blink: lidAt(t, 112),
      facing: -1,
    });
    if (nervous) {
      const su = q((t * 2.2) % 1, 20);
      out.fx.push({ key: `swt${su}`, cw: 260, ch: 220, draw: (p) => fxSweat(p, su), x: -67.0, y: 2.15, z: -77.1, w: 1.05, h: 0.9 });
      out.fx.push({ key: `swt${q((su + 0.5) % 1, 20)}`, cw: 260, ch: 220, draw: (p) => fxSweat(p, q((su + 0.5) % 1, 20)), x: -65.55, y: 2.15, z: -77.1, w: 1.05, h: 0.9 });
    }
  }

  // ---- SHOT 13: Night Confirmation Bias (Puzzle Brain Click!) -> Gossip Alley Bush-Peeking Binoculars Slapstick! ----
  if (id === 13) {
    const smug = t >= 76.2;
    const sq = smug ? Math.abs(Math.sin(t * 7)) * 0.07 : 0;
    addActor(out, cam, L, 130, "ggen", GERMAN_GENERAL, 128.3, 0.35, 0.6, {
      mode: smug ? "point" : "stand",
      expr: smug ? "laugh" : "nervous",
      squash: sq ? [q(1 + sq, 20), q(1 - sq, 20)] : undefined,
      blink: lidAt(t, 130),
      facing: 1,
    }, 1.02);
    if (!smug) {
      out.fx.push({ key: "qmark", cw: 240, ch: 300, draw: fxQuestion, x: 128.3, y: 2.95 + 0.08 * Math.sin(t * 6), z: 0.6, w: 0.7, h: 0.88 });
    } else if (f < 2486) {
      const pu = q(clamp01((t - 76.2) / 1.1), 24);
      out.fx.push({ key: `puz${pu}`, cw: 340, ch: 240, draw: (p) => fxPuzzleBrain(p, pu), x: 128.3, y: 3.1, z: 0.6, w: 1.35, h: 0.95 });
    }
    const aha2 = t >= GOSSIP_AHA - LEAD;
    const gDt = Math.max(0, t - GOSSIP_AHA);
    const gLeap = aha2 ? Math.sin(Math.min(1, gDt / 0.45) * Math.PI) * 0.55 : 0;
    addActor(out, cam, L, 131, "v0", VILL[0], 134.35, 0, -11.5, { expr: "smug", tilt: q(6 + Math.sin(t * 7) * 3, 16), facing: 1, blink: lidAt(t, 131) });
    addActor(out, cam, L, 132, "v1", VILL[1], 135.3, 0, -11.4, { expr: "laugh", tilt: q(-6 - Math.sin(t * 7) * 3, 16), facing: -1, blink: lidAt(t, 132) });
    out.fx.push({ key: `whisp${q(t * 2, 16)}`, cw: 320, ch: 200, draw: (p) => fxWhisper(p, q(t, 20)), x: 134.82, y: 2.45, z: -11.4, w: 1.05, h: 0.65 });
    addActor(out, cam, L, 133, "v2", VILL[2], 132.95, gLeap, -10.75, {
      mode: aha2 && gDt < 0.55 ? "jump_shock" : "stand",
      expr: aha2 ? "shock" : "smug",
      prop: aha2 ? null : "binoculars",
      hatPop: aha2 ? q(Math.sin(Math.min(1, gDt / 0.55) * Math.PI) * 0.95, 20) : 0,
      tilt: aha2 ? 0 : 14,
      facing: 1,
      blink: lidAt(t, 133),
    });
    if (aha2) {
      const u = clamp01((t - GOSSIP_AHA) / 0.35);
      out.fx.push({ key: `bulb${q(t * 2, 16)}`, cw: 320, ch: 380, draw: (p) => fxLightbulb(p, q(t, 20)), x: 132.95, y: 2.75 + gLeap, z: -10.65, w: 1.05 * (0.4 + 0.6 * u), h: 1.25 * (0.4 + 0.6 * u) });
    }
  }

  // ---- SHOT 14: Golden Triumph — 25,000 Allied Lives Saved (Cheering, jumping & hat-tossing parade!) ----
  if (id === 14) {
    const ph = q((t * 1.6) % 1, 30);
    for (let i = 0; i < 16; i++) {
      const row = i >> 2, col = i & 3;
      const x = -79.2 + col * 1.55 + (hh(i, 3) - 0.5) * 0.2;
      const z = -64 - row * 1.9 + ((t - 86.5) * 1.65);
      const jump = row === 0 ? Math.abs(Math.sin(t * 8 + i * 1.1)) * 0.28 : 0;
      addActor(out, cam, L, 140 + i, `gi${i % 4}`, GIS[i % 4], x, jump, z, {
        mode: "march",
        phase: ph,
        expr: i % 2 === 0 ? "grin" : "laugh",
        hatPop: row === 0 && jump > 0.14 ? q(jump * 1.8, 16) : 0,
        wave: row <= 1 ? q(Math.sin(t * 10 + i), 20) : undefined,
        blink: lidAt(t, 140 + i),
      });
    }
    for (let i = 0; i < 4; i++) {
      const vh = Math.abs(Math.sin(t * 9 + i)) * 0.24;
      addActor(out, cam, L, 160 + i, `v${i}`, VILL[i], -82.4, vh, -64.5 - i * 2.5, {
        expr: "laugh", wave: q(Math.sin(t * 11 + i), 20), hatPop: q(vh * 1.5, 16), blink: lidAt(t, 160 + i), facing: 1,
      });
      addActor(out, cam, L, 165 + i, `v${(i + 2) % 6}`, VILL[(i + 2) % 6], -71.0, vh, -65.5 - i * 2.5, {
        expr: "laugh", wave: q(Math.sin(t * 11 + i + 1), 20), hatPop: q(vh * 1.5, 16), blink: lidAt(t, 165 + i), facing: -1,
      });
    }
  }

  // ---- SHOT 15: Archive Vault Courtyard ([-130, 0, 55]) ----
  if (id === 15) {
    if (t >= VAULT_SLAM && t < VAULT_SLAM + 0.45) {
      const u = clamp01((t - VAULT_SLAM) / 0.45);
      out.fx.push({ key: `burst${q(u, 24)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 24)), x: -130, y: 2.2, z: 56.8, w: 2.1, h: 2.1 });
    }
    if (t >= VAULT_OPEN && t < VAULT_OPEN + 0.65) {
      const u = clamp01((t - VAULT_OPEN) / 0.65);
      out.fx.push({ key: `burst${q(u, 24)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 24), "#ffe46b"), x: -130, y: 2.3, z: 56.8, w: 2.8, h: 2.8 });
    }
  }

  // ---- SHOT 16: Clueless Family (sneaky folded-tank air hiss!) -> Finale 3 Floating Balloon Tanks + Jumping Crew! ----
  if (id === 16) {
    if (f < 3036) {
      const smSq = Math.abs(Math.sin(t * 5)) * 0.05;
      addActor(out, cam, L, 170, "gp", GI_PAINTER, 13.2, 0, 0.5, {
        expr: "smug", prop: "folded_tank",
        squash: [q(1 + smSq, 20), q(1 - smSq, 20)],
        tilt: q(Math.sin(t * 4) * 5, 16), facing: 1, blink: lidAt(t, 170),
      });
      const pu = q((t * 1.4) % 1, 20);
      out.fx.push({ key: `puff${pu}`, cw: 320, ch: 260, draw: (p) => fxBalloonPuff(p, pu), x: 13.85 + pu * 0.4, y: 1.0, z: 0.65, w: 0.72, h: 0.58 });
      addActor(out, cam, L, 171, "v1", VILL[1], 14.55, 0, 0.4, { expr: "smile", headTilt: q(Math.sin(t * 4) * 8, 16), facing: -1, blink: lidAt(t, 171) });
      addActor(out, cam, L, 172, "v4", VILL[4], 15.45, 0, 0.9, { expr: "neutral", headTilt: q(-Math.sin(t * 4) * 8, 16), facing: -1, blink: lidAt(t, 172) });
      out.fx.push({ key: "qmark", cw: 240, ch: 300, draw: fxQuestion, x: 15.0, y: 2.55 + 0.08 * Math.sin(t * 6), z: 0.6, w: 0.62, h: 0.78 });
    } else {
      const castList: [string, Outfit, number][] = [
        ["gp", GI_PAINTER, 20.5], ["gd", GI_DESIGNER, 22.8], ["ga", GI_ACTOR, 25.2], ["gs", GI_SOUND, 27.5],
      ];
      castList.forEach(([okey, outfit, gx], i) => {
        const jh = Math.abs(Math.sin(t * 9 + i * 1.3)) * 0.42;
        addActor(out, cam, L, 180 + i, okey, outfit, gx, jh, -84.0, {
          expr: "laugh",
          wave: q(Math.sin(t * 12 + i), 20),
          hatPop: jh > 0.2 ? q(jh * 1.4, 16) : 0,
          blink: lidAt(t, 180 + i),
        });
      });
    }
  }

  return out;
}
