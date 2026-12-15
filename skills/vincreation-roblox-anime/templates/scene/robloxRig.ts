// Authentic Cinema Roblox R6 Character Rig, Matte Layered 3D Anime Hair & HDR Rune-Inlaid Outfit Engine (v3).
// Matches the exact canonical Roblox-Anime silhouette:
//  - ZERO exposed neck cylinder — blocky rounded-bevel Roblox Head sits flush atop a solid 1-piece R6 Torso!
//  - Canonical Roblox R6 2:2:1 Torso + 1:2:1 1-piece R6 Blocky Arms & Legs + Sculpted Blocky Hands (#38/#54)
//  - Zero-noise deep matte 3D layered anime hair (smooth normals, full forehead hairline coverage, strand texture on light hair)
//  - Crisp 512x512 Canvas2D Albedo + HDR Emissive R6 Torso/Arm textures (glowing magma armor cracks #12, gold/cyan runes #34, tunic placket #39)
//    paired with clean 3D accessories (knit wool scarf collar, spiked crown, sacred halo, shoulder pauldrons, multi-bone cape)
import * as THREE from "three";
import { createAnimeFaceMaps, ExpressionId, FaceOptions, AnimeFaceMaps } from "./animeFace";
import { PBRMapSet } from "./pbrTextures";

/** Crisp subtle-fillet Roblox R6 cuboid with continuous smooth vertex normals (zero sharp seams, zero marshmallow bloat). */
export function smoothRoundedBox(
  w: number,
  h: number,
  d: number,
  radius = 0.045,
  segs = 10
): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(w, h, d, segs, segs, segs);
  const pos = geo.attributes.position;
  const r = Math.min(radius, w * 0.35, h * 0.35, d * 0.35);
  const ix = Math.max(0.001, w / 2 - r);
  const iy = Math.max(0.001, h / 2 - r);
  const iz = Math.max(0.001, d / 2 - r);
  const v = new THREE.Vector3();
  const clamped = new THREE.Vector3();
  const delta = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    clamped.set(
      THREE.MathUtils.clamp(v.x, -ix, ix),
      THREE.MathUtils.clamp(v.y, -iy, iy),
      THREE.MathUtils.clamp(v.z, -iz, iz)
    );
    delta.subVectors(v, clamped);
    const len = delta.length();
    if (len > 1e-5) {
      delta.multiplyScalar(r / len);
      v.addVectors(clamped, delta);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function beveledCuboid(w: number, h: number, d: number, bevel = 0.04, segs = 8): THREE.BufferGeometry {
  return smoothRoundedBox(w, h, d, bevel, Math.max(6, segs));
}

/** Subtle vertical hair-strand texture for light/silver/colored hair (#02 & #20) — zero polygon facet noise! */
function makeHairStrandTex(baseHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const col = new THREE.Color(baseHex);
  const lum = col.r * 0.3 + col.g * 0.59 + col.b * 0.11;
  if (lum > 0.22) {
    for (let i = 0; i < 64; i++) {
      const x = (i / 64) * 256;
      ctx.strokeStyle = i % 2 === 0 ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.14)";
      ctx.lineWidth = 2 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 6, 85, x - 6, 170, x, 256);
      ctx.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Smooth-normal flattened anime hair ribbon along a 3D spline (ZERO low-poly flat triangle specular noise!). */
function animeHairRibbonGeo(pts: THREE.Vector3[], width = 0.18, thickness = 0.075, steps = 16): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(pts);
  const frames = curve.computeFrenetFrames(steps, false);
  const ring = 12; // Smooth continuous ribbon normals — zero flat facet artifacts!
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    // Full root width tapering smoothly to a crisp pointed anime tip
    const profile = Math.pow(1 - u, 0.72) * (0.95 + 0.18 * Math.sin(u * Math.PI * 0.5));
    const p = curve.getPointAt(u);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j <= ring; j++) {
      const v = j / ring;
      const a = v * Math.PI * 2;
      const cx = Math.cos(a) * width * 0.5 * profile;
      const cy = Math.sin(a) * thickness * 0.5 * profile;
      verts.push(p.x + N.x * cx + B.x * cy, p.y + N.y * cx + B.y * cy, p.z + N.z * cx + B.z * cy);
      uvs.push(v, u);
    }
  }
  const stride = ring + 1;
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < ring; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = (i + 1) * stride + j + 1;
      const d = c - 1;
      indices.push(a, b, c, a, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Dense, matte, zero-noise 3D layered Roblox-Anime hair covering 100% of forehead hairline (#02, #12, #20, #34, #55). */
function buildRobloxAnimeHair(
  hairColor: string,
  style: "hero_windswept" | "royal_long" | "twin_ribbon"
): { group: THREE.Group; swayLocks: THREE.Group[] } {
  const group = new THREE.Group();
  const swayLocks: THREE.Group[] = [];
  const strandMap = makeHairStrandTex(hairColor);
  const mat = new THREE.MeshStandardMaterial({
    color: "#FFFFFF",
    map: strandMap,
    roughness: 0.93, // Deep matte anime hair — eliminates plastic specular noise!
    metalness: 0.0,
  });

  // Full seamless hair cap wrapping top, upper forehead hairline, sides & back of Roblox head (0.78 x 0.74 x 0.72)
  const topCrown = new THREE.Mesh(smoothRoundedBox(0.86, 0.30, 0.80, 0.11, 10), mat);
  topCrown.position.set(0, 0.30, -0.02);
  group.add(topCrown);

  // Upper forehead fringe band so there is NEVER a bald gap between bangs!
  const fringeBase = new THREE.Mesh(smoothRoundedBox(0.84, 0.18, 0.22, 0.07, 8), mat);
  fringeBase.position.set(0, 0.26, 0.29);
  group.add(fringeBase);

  const backHair = new THREE.Mesh(smoothRoundedBox(0.85, 0.68, 0.34, 0.10, 8), mat);
  backHair.position.set(0, 0.06, -0.25);
  group.add(backHair);

  for (const s of [-1, 1]) {
    const temple = new THREE.Mesh(smoothRoundedBox(0.14, 0.56, 0.54, 0.05, 6), mat);
    temple.position.set(s * 0.39, 0.08, -0.04);
    group.add(temple);
  }

  const addRibbon = (pts: [number, number, number][], w: number, th: number, dynamic = false) => {
    const holder = new THREE.Group();
    const origin = new THREE.Vector3(...pts[0]);
    holder.position.copy(origin);
    const localPts = pts.map((p) => new THREE.Vector3(p[0] - origin.x, p[1] - origin.y, p[2] - origin.z));
    const m = new THREE.Mesh(animeHairRibbonGeo(localPts, w, th), mat);
    holder.add(m);
    group.add(holder);
    if (dynamic) swayLocks.push(holder);
    return holder;
  };

  if (style === "hero_windswept") {
    // Dense overlapping matte-black Kai / Sung Jin-Woo bangs (#34 & #55!)
    addRibbon([[-0.32, 0.32, 0.32], [-0.34, 0.19, 0.40], [-0.28, 0.06, 0.38]], 0.21, 0.08, true);
    addRibbon([[-0.16, 0.34, 0.34], [-0.18, 0.18, 0.41], [-0.12, 0.03, 0.39]], 0.23, 0.08, true);
    addRibbon([[0.01, 0.35, 0.35], [0.04, 0.18, 0.42], [0.07, 0.01, 0.39]], 0.23, 0.08, true);
    addRibbon([[0.17, 0.34, 0.34], [0.22, 0.19, 0.41], [0.23, 0.05, 0.38]], 0.21, 0.08, true);
    addRibbon([[0.32, 0.31, 0.31], [0.37, 0.19, 0.39], [0.35, 0.07, 0.37]], 0.19, 0.07, true);
    // Cheek-framing side locks
    addRibbon([[-0.39, 0.24, 0.20], [-0.44, -0.02, 0.22], [-0.39, -0.28, 0.18]], 0.16, 0.09, true);
    addRibbon([[0.39, 0.24, 0.20], [0.44, -0.02, 0.22], [0.39, -0.28, 0.18]], 0.16, 0.09, true);
    // Chunky anime silhouette tufts (modest, cohesive, never disconnected pyramids!)
    for (const [x, y, z, tx, ty, tz] of [
      [-0.26, 0.36, 0.06, -0.48, 0.56, -0.14],
      [-0.06, 0.40, 0.04, -0.12, 0.62, -0.18],
      [0.14, 0.39, 0.04, 0.26, 0.60, -0.18],
      [0.28, 0.35, 0.06, 0.50, 0.53, -0.14],
      [-0.22, 0.28, -0.28, -0.40, 0.42, -0.58],
      [0.22, 0.28, -0.28, 0.40, 0.42, -0.58],
    ] as const) {
      addRibbon([[x, y, z], [(x + tx) * 0.5, (y + ty) * 0.5 + 0.04, (z + tz) * 0.5], [tx, ty, tz]], 0.24, 0.10, true);
    }
  } else if (style === "royal_long") {
    // Sweeping parted Monarch hair (#02 Light Monarch / #12 Fire Monarch!)
    addRibbon([[-0.30, 0.34, 0.32], [-0.14, 0.23, 0.42], [0.06, 0.14, 0.39]], 0.32, 0.10, true);
    addRibbon([[0.12, 0.34, 0.32], [0.28, 0.22, 0.41], [0.36, 0.10, 0.38]], 0.28, 0.09, true);
    addRibbon([[-0.41, 0.25, 0.15], [-0.47, -0.18, 0.16], [-0.43, -0.72, 0.12]], 0.20, 0.12, true);
    addRibbon([[0.41, 0.25, 0.15], [0.47, -0.18, 0.16], [0.43, -0.72, 0.12]], 0.20, 0.12, true);
    for (const x of [-0.28, -0.09, 0.09, 0.28]) {
      addRibbon([[x, 0.18, -0.32], [x * 1.15, -0.38, -0.44], [x * 1.25, -1.05, -0.50]], 0.28, 0.12, true);
    }
  } else {
    // Clean Roblox-Anime bob + side ribbons (#19, #22, #39!)
    addRibbon([[-0.26, 0.32, 0.32], [-0.26, 0.20, 0.39], [-0.24, 0.10, 0.38]], 0.22, 0.08, true);
    addRibbon([[0.0, 0.33, 0.33], [0.0, 0.21, 0.40], [0.01, 0.12, 0.39]], 0.24, 0.08, true);
    addRibbon([[0.26, 0.32, 0.32], [0.26, 0.20, 0.39], [0.24, 0.10, 0.38]], 0.22, 0.08, true);
    addRibbon([[-0.40, 0.24, 0.18], [-0.44, -0.08, 0.20], [-0.40, -0.40, 0.18]], 0.18, 0.11, true);
    addRibbon([[0.40, 0.24, 0.18], [0.44, -0.08, 0.20], [0.40, -0.40, 0.18]], 0.18, 0.11, true);

    const tieMat = new THREE.MeshStandardMaterial({ color: "#F5B82E", roughness: 0.55 });
    for (const s of [-1, 1]) {
      const tie = new THREE.Mesh(smoothRoundedBox(0.14, 0.14, 0.14, 0.05, 6), tieMat);
      tie.position.set(s * 0.45, 0.12, -0.06);
      group.add(tie);
      addRibbon([[s * 0.46, 0.10, -0.08], [s * 0.62, -0.18, -0.14], [s * 0.56, -0.58, -0.18]], 0.20, 0.12, true);
    }
  }

  return { group, swayLocks };
}

/** Authentic Roblox-Anime Blocky Hand (#38 & #54: crisp rectangular palm + 4 stacked rectangular finger blocks + thumb) */
function buildRobloxBlockyHand(skinMat: THREE.Material, cuffColor: string): { hand: THREE.Group; socket: THREE.Group } {
  const hand = new THREE.Group();
  const cuffMat = new THREE.MeshStandardMaterial({ color: cuffColor, roughness: 0.78, metalness: 0.08 });

  // Clean cuff band flush at bottom of R6 arm
  const cuff = new THREE.Mesh(smoothRoundedBox(0.60, 0.14, 0.60, 0.025, 6), cuffMat);
  cuff.position.y = 0.09;
  hand.add(cuff);

  // Rectangular blocky palm (#38 / #54!)
  const palm = new THREE.Mesh(smoothRoundedBox(0.48, 0.22, 0.48, 0.03, 6), skinMat);
  palm.position.y = -0.06;
  palm.castShadow = true;
  hand.add(palm);

  // 4 crisp stacked rectangular Roblox finger blocks curled gently around grip
  for (let i = 0; i < 4; i++) {
    const finger = new THREE.Mesh(smoothRoundedBox(0.105, 0.17, 0.16, 0.018, 4), skinMat);
    finger.position.set(-0.165 + i * 0.11, -0.21, 0.10);
    finger.castShadow = true;
    hand.add(finger);
  }
  const thumb = new THREE.Mesh(smoothRoundedBox(0.12, 0.16, 0.16, 0.02, 4), skinMat);
  thumb.position.set(0.24, -0.12, 0.14);
  thumb.rotation.z = -0.25;
  hand.add(thumb);

  // Weapon socket centered cleanly INSIDE the palm grip channel (zero fingertip clipping!)
  const socket = new THREE.Group();
  socket.position.set(0, -0.13, 0.04);
  hand.add(socket);

  return { hand, socket };
}

/** Generates crisp 512x512 Canvas2D Albedo + Emissive maps for the solid R6 Torso & R6 Arms (zero geometry Z-fighting!). */
function createR6OutfitTextures(
  outfit: OutfitKind,
  primaryHex: string,
  secondaryHex: string,
  glowHex: string
): {
  torsoMap: THREE.CanvasTexture;
  torsoEmissive: THREE.CanvasTexture;
  armMap: THREE.CanvasTexture;
  armEmissive: THREE.CanvasTexture;
} {
  const makePair = () => {
    const ac = document.createElement("canvas");
    ac.width = 512;
    ac.height = 512;
    const ec = document.createElement("canvas");
    ec.width = 512;
    ec.height = 512;
    const a = ac.getContext("2d")!;
    const e = ec.getContext("2d")!;
    e.fillStyle = "#000000";
    e.fillRect(0, 0, 512, 512);
    return { ac, ec, a, e };
  };

  const T = makePair();
  const A = makePair();

  T.a.fillStyle = primaryHex;
  T.a.fillRect(0, 0, 512, 512);
  A.a.fillStyle = primaryHex;
  A.a.fillRect(0, 0, 512, 512);

  if (outfit === "hunter_trench") {
    // Inspired directly by #34 & #55: Deep matte obsidian coat, V-neck shirt, 2 round buttons, glowing lapel & sleeve runes!
    T.a.fillStyle = "#1C2334";
    T.a.beginPath();
    T.a.moveTo(180, 0);
    T.a.lineTo(332, 0);
    T.a.lineTo(256, 210);
    T.a.closePath();
    T.a.fill();

    // Coat center seam & 2 round buttons (#55!)
    T.a.strokeStyle = "#06080E";
    T.a.lineWidth = 8;
    T.a.beginPath();
    T.a.moveTo(256, 210);
    T.a.lineTo(256, 512);
    T.a.stroke();

    T.a.fillStyle = "#485268";
    for (const by of [305, 415]) {
      T.a.beginPath();
      T.a.arc(286, by, 18, 0, Math.PI * 2);
      T.a.fill();
    }

    // Crisp glowing geometric coat lapel lines & rune sigils (#34!)
    for (const target of [T.a, T.e]) {
      target.strokeStyle = target === T.a ? secondaryHex : glowHex;
      target.lineWidth = 10;
      target.lineCap = "round";
      target.beginPath();
      target.moveTo(164, 12);
      target.lineTo(242, 216);
      target.lineTo(242, 496);
      target.moveTo(348, 12);
      target.lineTo(270, 216);
      target.lineTo(270, 496);
      target.stroke();
    }

    // Sleeve double trim + glowing rune glyph (#34!)
    for (const target of [A.a, A.e]) {
      target.strokeStyle = target === A.a ? secondaryHex : glowHex;
      target.lineWidth = 12;
      target.strokeRect(24, 396, 464, 68);
      // Angular anime rune on sleeve
      target.lineWidth = 11;
      target.beginPath();
      target.moveTo(220, 230);
      target.lineTo(285, 275);
      target.lineTo(235, 325);
      target.moveTo(265, 255);
      target.lineTo(305, 325);
      target.stroke();
    }
  } else if (outfit === "sovereign_armor") {
    // Inspired directly by #10-#12: Obsidian R6 armor with branching glowing HDR lava cracks across chest & sleeves!
    const cracks: Array<[number, number][]> = [
      [[60, 80], [180, 145], [256, 130], [350, 155], [460, 95]],
      [[90, 240], [205, 255], [256, 290], [330, 250], [440, 265]],
      [[110, 395], [220, 380], [285, 415], [415, 390]],
      [[180, 145], [205, 255], [175, 480]],
      [[350, 155], [330, 250], [355, 485]],
      [[256, 130], [256, 290], [285, 415]],
    ];
    // Dark iron plate framing
    T.a.strokeStyle = "#242632";
    T.a.lineWidth = 18;
    T.a.strokeRect(18, 18, 476, 476);

    for (const target of [T.a, T.e]) {
      target.strokeStyle = glowHex;
      target.lineWidth = target === T.e ? 14 : 10;
      target.lineCap = "round";
      target.lineJoin = "round";
      for (const path of cracks) {
        target.beginPath();
        path.forEach(([x, y], idx) => (idx === 0 ? target.moveTo(x, y) : target.lineTo(x, y)));
        target.stroke();
      }
      // Glowing core emblem on chest
      target.fillStyle = glowHex;
      target.beginPath();
      target.moveTo(256, 168);
      target.lineTo(298, 220);
      target.lineTo(256, 272);
      target.lineTo(214, 220);
      target.closePath();
      target.fill();
    }

    // Arm magma cracks (#12!)
    const armCracks: Array<[number, number][]> = [
      [[40, 130], [190, 175], [340, 145], [475, 180]],
      [[55, 290], [230, 315], [450, 280]],
      [[190, 175], [230, 315], [210, 465]],
      [[40, 430], [472, 430]],
    ];
    for (const target of [A.a, A.e]) {
      target.strokeStyle = glowHex;
      target.lineWidth = target === A.e ? 14 : 10;
      target.lineCap = "round";
      for (const path of armCracks) {
        target.beginPath();
        path.forEach(([x, y], idx) => (idx === 0 ? target.moveTo(x, y) : target.lineTo(x, y)));
        target.stroke();
      }
    }
  } else {
    // "crimson_cloak" / companion tunic (#15-#22 & #39: clean center placket, collar triangles, sleeve cuff trim)
    T.a.strokeStyle = "rgba(0,0,0,0.22)";
    T.a.lineWidth = 10;
    T.a.beginPath();
    T.a.moveTo(256, 95);
    T.a.lineTo(256, 512);
    T.a.stroke();

    T.a.fillStyle = secondaryHex;
    T.a.beginPath();
    T.a.moveTo(110, 0);
    T.a.lineTo(256, 118);
    T.a.lineTo(175, 148);
    T.a.closePath();
    T.a.fill();
    T.a.beginPath();
    T.a.moveTo(402, 0);
    T.a.lineTo(256, 118);
    T.a.lineTo(337, 148);
    T.a.closePath();
    T.a.fill();

    A.a.fillStyle = secondaryHex;
    A.a.fillRect(0, 420, 512, 92);
  }

  const wrap = (c: HTMLCanvasElement) => {
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  return {
    torsoMap: wrap(T.ac),
    torsoEmissive: wrap(T.ec),
    armMap: wrap(A.ac),
    armEmissive: wrap(A.ec),
  };
}

// ==================== CANONICAL ROBLOX R6 CHARACTER RIG BUILDER ====================

export type OutfitKind = "hunter_trench" | "sovereign_armor" | "crimson_cloak";

export type RobloxCharSpec = {
  scale?: number;
  skinColor: string;
  hairColor: string;
  hairStyle: "hero_windswept" | "royal_long" | "twin_ribbon";
  outfit: OutfitKind;
  primaryColor: string;
  secondaryColor: string;
  accentGlowColor?: string;
  fabricPBR?: PBRMapSet;
  initialExpr?: ExpressionId;
  faceOpts?: FaceOptions;
};

export type RobloxCharacterRig = {
  root: THREE.Group;
  hips: THREE.Group;
  waist: THREE.Group;
  chest: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  shoulderL: THREE.Group;
  elbowL: THREE.Group;
  handSocketL: THREE.Group;
  shoulderR: THREE.Group;
  elbowR: THREE.Group;
  handSocketR: THREE.Group;
  hipL: THREE.Group;
  kneeL: THREE.Group;
  hipR: THREE.Group;
  kneeR: THREE.Group;
  hairLocks: THREE.Group[];
  coatPanels: THREE.Group[];
  capeChain: THREE.Group[];
  sacredHalo?: THREE.Group;
  face: AnimeFaceMaps;
  setExpression: (expr: ExpressionId, opts?: FaceOptions) => void;
  setRuneGlow: (intensity: number) => void;
  resetPose: () => void;
  applyWindAndBreathing: (t: number, windStrength: number, windDirX?: number, breathRate?: number) => void;
};

export function createRobloxCharacter(spec: RobloxCharSpec): RobloxCharacterRig {
  const root = new THREE.Group();
  root.scale.setScalar(spec.scale ?? 1.0);

  // Pure smooth matte vinyl Roblox skin (zero plastic shine, zero bump noise!)
  const skinMat = new THREE.MeshStandardMaterial({
    color: spec.skinColor,
    roughness: 0.65,
    metalness: 0.0,
  });

  const glowHex = spec.accentGlowColor ?? "#38F2FF";
  const outfitTex = createR6OutfitTextures(spec.outfit, spec.primaryColor, spec.secondaryColor, glowHex);
  const initialEmissive = spec.outfit === "sovereign_armor" ? 3.2 : spec.outfit === "hunter_trench" ? 0.35 : 0.0;

  const torsoMat = new THREE.MeshStandardMaterial({
    map: outfitTex.torsoMap,
    emissive: new THREE.Color("#FFFFFF"),
    emissiveMap: outfitTex.torsoEmissive,
    emissiveIntensity: initialEmissive,
    roughness: 0.84,
    metalness: spec.outfit === "sovereign_armor" ? 0.25 : 0.05,
  });

  const armMat = new THREE.MeshStandardMaterial({
    map: outfitTex.armMap,
    emissive: new THREE.Color("#FFFFFF"),
    emissiveMap: outfitTex.armEmissive,
    emissiveIntensity: initialEmissive,
    roughness: 0.84,
    metalness: spec.outfit === "sovereign_armor" ? 0.25 : 0.05,
  });

  const pantsMat = new THREE.MeshStandardMaterial({
    color: spec.outfit === "crimson_cloak" ? "#26222B" : "#0D0F16",
    roughness: 0.86,
    metalness: 0.05,
  });
  const secondaryMat = new THREE.MeshStandardMaterial({
    color: spec.secondaryColor,
    roughness: spec.outfit === "sovereign_armor" ? 0.36 : 0.72,
    metalness: spec.outfit === "sovereign_armor" ? 0.78 : 0.12,
    ...(spec.outfit === "crimson_cloak" && spec.fabricPBR
      ? { map: spec.fabricPBR.map, bumpMap: spec.fabricPBR.bumpMap, bumpScale: 0.025 }
      : {}),
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(glowHex).multiplyScalar(3.2),
    toneMapped: false,
  });

  // 1. HIPS (y = 1.20 — exact top of 1.20m Roblox R6 Legs!)
  const hips = new THREE.Group();
  hips.position.y = 1.20;
  root.add(hips);

  // 2. SOLID 1-PIECE ROBLOX R6 TORSO (W 1.20 x H 1.20 x D 0.60 — canonical 2:2:1 ratio!)
  const waist = new THREE.Group();
  hips.add(waist);

  const chest = new THREE.Group();
  waist.add(chest);

  const r6Torso = new THREE.Mesh(smoothRoundedBox(1.20, 1.20, 0.60, 0.038, 10), torsoMat);
  r6Torso.position.y = 0.60;
  r6Torso.castShadow = r6Torso.receiveShadow = true;
  chest.add(r6Torso);

  // 3. CLEAN 3D ROBLOX-ANIME ACCESSORIES ON TORSO
  const coatPanels: THREE.Group[] = [];
  const capeChain: THREE.Group[] = [];
  let sacredHalo: THREE.Group | undefined;

  if (spec.outfit === "hunter_trench") {
    // Jagged torn/popped collar accents (#55!) + clean 3-panel R6 lower coat hem
    const collarMat = new THREE.MeshStandardMaterial({ color: "#151A28", roughness: 0.85 });
    for (const s of [-1, 1]) {
      const col = new THREE.Mesh(smoothRoundedBox(0.10, 0.24, 0.56, 0.02, 6), collarMat);
      col.position.set(s * 0.44, 1.22, -0.02);
      col.rotation.z = -s * 0.16;
      chest.add(col);
    }
    const colBack = new THREE.Mesh(smoothRoundedBox(0.86, 0.24, 0.10, 0.02, 6), collarMat);
    colBack.position.set(0, 1.23, -0.26);
    chest.add(colBack);

    // Diagonal dark iron chain/strap (#09 / #12!)
    const strap = new THREE.Mesh(
      smoothRoundedBox(0.11, 1.32, 0.65, 0.02, 6),
      new THREE.MeshStandardMaterial({ color: "#222634", roughness: 0.55, metalness: 0.45 })
    );
    strap.position.set(0, 0.60, 0);
    strap.rotation.z = 0.54;
    chest.add(strap);

    // Clean non-overlapping 3-panel coat tail hem around hips
    for (const [px, pz, ry, w] of [
      [-0.61, 0.0, Math.PI / 2, 0.58],
      [0.61, 0.0, -Math.PI / 2, 0.58],
      [0.0, -0.32, 0.0, 1.18],
    ] as const) {
      const piv = new THREE.Group();
      piv.position.set(px, 0.04, pz);
      piv.rotation.y = ry;
      const panel = new THREE.Mesh(smoothRoundedBox(w, 0.62, 0.07, 0.02, 6), pantsMat);
      panel.position.y = -0.28;
      piv.add(panel);
      hips.add(piv);
      coatPanels.push(piv);
    }
  } else if (spec.outfit === "sovereign_armor") {
    // Diagonal dark spiked chain sash (#12!) + Sacred Geometric Halo (#01!) + 4-bone Royal Cape
    const sash = new THREE.Mesh(
      smoothRoundedBox(0.14, 1.38, 0.66, 0.02, 6),
      new THREE.MeshStandardMaterial({ color: "#1B1514", roughness: 0.5, metalness: 0.6 })
    );
    sash.position.set(0, 0.60, 0);
    sash.rotation.z = -0.56;
    chest.add(sash);

    // Sacred Geometric Radial Halo hovering behind Monarch's crown & shoulders (#01!)
    sacredHalo = new THREE.Group();
    sacredHalo.position.set(0, 1.52, -0.44);
    const haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#FFAE34").multiplyScalar(3.2),
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    sacredHalo.add(new THREE.Mesh(new THREE.RingGeometry(0.72, 0.78, 40), haloMat));
    sacredHalo.add(new THREE.Mesh(new THREE.RingGeometry(0.94, 0.99, 40), haloMat));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.035, i % 3 === 0 ? 0.48 : 0.28, 0.02), haloMat);
      spoke.position.set(Math.cos(a) * 0.88, Math.sin(a) * 0.88, 0);
      spoke.rotation.z = a - Math.PI / 2;
      sacredHalo.add(spoke);
    }
    chest.add(sacredHalo);

    // 4-bone articulated dark crimson-obsidian cape
    const capeMat = new THREE.MeshStandardMaterial({
      color: "#2C080C",
      roughness: 0.88,
      side: THREE.DoubleSide,
    });
    let pBone: THREE.Group = chest;
    for (let b = 0; b < 4; b++) {
      const bone = new THREE.Group();
      bone.position.set(0, b === 0 ? 1.14 : -0.52, b === 0 ? -0.33 : 0);
      const seg = new THREE.Mesh(smoothRoundedBox(1.26 + b * 0.12, 0.56, 0.06, 0.02, 6), capeMat);
      seg.position.y = -0.26;
      seg.castShadow = true;
      bone.add(seg);
      pBone.add(bone);
      capeChain.push(bone);
      pBone = bone;
    }
  } else {
    // Tactile Knitted Wool Scarf Collar (#02 / #20!) + Pleated Roblox Skirt Block (#16!) + Glowing Brooch
    const scarf = new THREE.Mesh(smoothRoundedBox(1.16, 0.24, 0.68, 0.09, 8), secondaryMat);
    scarf.position.set(0, 1.12, 0.02);
    chest.add(scarf);

    const brooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.10, 0), glowMat);
    brooch.position.set(0, 0.98, 0.35);
    chest.add(brooch);

    const skirt = new THREE.Mesh(
      smoothRoundedBox(1.24, 0.42, 0.64, 0.04, 6),
      new THREE.MeshStandardMaterial({ color: spec.primaryColor, roughness: 0.86 })
    );
    skirt.position.set(0, -0.14, 0);
    hips.add(skirt);
  }

  // 4. HEAD — SITS FLUSH ON ROBLOX R6 TORSO (ZERO EXPOSED NECK CYLINDER!)
  const neck = new THREE.Group();
  neck.position.y = 1.21; // Top of 1.20m R6 torso!
  chest.add(neck);

  const head = new THREE.Group();
  head.position.y = 0.37; // Half of 0.74m head height -> bottom of head sits flush at y = 1.21!
  neck.add(head);

  // Authentic Roblox R6 Blocky Rounded-Bevel Head (0.78 x 0.74 x 0.72, crisp bevel 0.068)
  const headMesh = new THREE.Mesh(smoothRoundedBox(0.78, 0.74, 0.72, 0.068, 14), skinMat);
  headMesh.castShadow = headMesh.receiveShadow = true;
  head.add(headMesh);

  const face = createAnimeFaceMaps(spec.initialExpr ?? "determined", spec.faceOpts);
  const faceMat = new THREE.MeshStandardMaterial({
    map: face.map,
    emissive: new THREE.Color("#FFFFFF"),
    emissiveMap: face.emissiveMap,
    emissiveIntensity: 2.8,
    transparent: true,
    alphaTest: 0.03,
    roughness: 0.65,
    polygonOffset: true,
    polygonOffsetFactor: -3,
  });
  const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), faceMat);
  facePlane.position.set(0, -0.01, 0.363);
  head.add(facePlane);

  const hairBuilt = buildRobloxAnimeHair(spec.hairColor, spec.hairStyle);
  head.add(hairBuilt.group);

  // Spiked Geometric Monarch Crown (#02 / #12!)
  if (spec.outfit === "sovereign_armor") {
    const crown = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({ color: "#D49B2A", roughness: 0.34, metalness: 0.82 });
    const band = new THREE.Mesh(smoothRoundedBox(0.88, 0.14, 0.84, 0.03, 6), goldMat);
    band.position.y = 0.40;
    crown.add(band);
    for (let i = -2; i <= 2; i++) {
      const sh = 0.44 - Math.abs(i) * 0.08;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.075, sh, 4), goldMat);
      spike.position.set(i * 0.17, 0.46 + sh * 0.45, 0.35 - Math.abs(i) * 0.03);
      spike.rotation.y = Math.PI / 4;
      crown.add(spike);
    }
    const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), glowMat);
    jewel.position.set(0, 0.42, 0.44);
    crown.add(jewel);
    head.add(crown);
  }

  // 5. CANONICAL 1-PIECE ROBLOX R6 ARMS (0.58 x 1.16 x 0.58 — flush against 1.20 torso!)
  const makeArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.90, 1.04, 0); // Top of arm (+0.16) aligns flush with y=1.20 top of torso!
    chest.add(shoulder);

    const r6Arm = new THREE.Mesh(smoothRoundedBox(0.58, 1.02, 0.58, 0.036, 8), armMat);
    r6Arm.position.y = -0.35;
    r6Arm.castShadow = r6Arm.receiveShadow = true;
    shoulder.add(r6Arm);

    if (spec.outfit === "sovereign_armor") {
      // Sculpted obsidian-gold Monarch Pauldron + glowing triangle emblem (#12!)
      const pauldron = new THREE.Mesh(smoothRoundedBox(0.70, 0.38, 0.68, 0.04, 6), secondaryMat);
      pauldron.position.set(side * 0.04, 0.02, 0);
      pauldron.rotation.z = -side * 0.12;
      shoulder.add(pauldron);

      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 4), secondaryMat);
      horn.position.set(side * 0.24, 0.28, 0);
      horn.rotation.z = -side * 0.32;
      shoulder.add(horn);
    }

    const elbow = new THREE.Group();
    elbow.position.y = -0.88;
    shoulder.add(elbow);

    const handBuilt = buildRobloxBlockyHand(skinMat, spec.primaryColor);
    elbow.add(handBuilt.hand);

    return { shoulder, elbow, socket: handBuilt.socket };
  };

  const armL = makeArm(-1);
  const armR = makeArm(1);

  // 6. CANONICAL 1-PIECE ROBLOX R6 LEGS (0.58 x 1.20 x 0.58 — flush side-by-side under 1.20 torso!)
  const makeLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.305, 0, 0);
    hips.add(hip);

    const r6Leg = new THREE.Mesh(smoothRoundedBox(0.58, 1.20, 0.58, 0.036, 8), pantsMat);
    r6Leg.position.y = -0.60;
    r6Leg.castShadow = r6Leg.receiveShadow = true;
    hip.add(r6Leg);

    // Subtle Roblox boot sole accent at bottom of R6 leg
    const boot = new THREE.Mesh(
      smoothRoundedBox(0.59, 0.20, 0.61, 0.025, 6),
      new THREE.MeshStandardMaterial({ color: "#08090E", roughness: 0.65 })
    );
    boot.position.set(0, -1.10, 0.015);
    hip.add(boot);

    const knee = new THREE.Group();
    knee.position.y = -0.60;
    hip.add(knee);

    return { hip, knee };
  };

  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  const resetPose = () => {
    hips.position.set(0, 1.20, 0);
    hips.rotation.set(0, 0, 0);
    waist.rotation.set(0, 0, 0);
    chest.position.set(0, 0, 0);
    chest.rotation.set(0, 0, 0);
    chest.scale.set(1, 1, 1);
    neck.rotation.set(0, 0, 0);
    head.rotation.set(0, 0, 0);
    armL.shoulder.rotation.set(0, 0, -0.05);
    armL.elbow.rotation.set(0, 0, 0);
    armR.shoulder.rotation.set(0, 0, 0.05);
    armR.elbow.rotation.set(0, 0, 0);
    legL.hip.rotation.set(0, 0, 0);
    legL.knee.rotation.set(0, 0, 0);
    legR.hip.rotation.set(0, 0, 0);
    legR.knee.rotation.set(0, 0, 0);
  };

  const applyWindAndBreathing = (t: number, windStrength: number, windDirX = 0.2, breathRate = 2.5) => {
    const breath = Math.sin(t * breathRate) * 0.014;
    chest.scale.set(1 + breath * 0.4, 1 + breath, 1 + breath * 0.4);

    if (sacredHalo) {
      sacredHalo.rotation.z = t * 0.32;
    }

    hairBuilt.swayLocks.forEach((lk, i) => {
      const w = Math.sin(t * (3.6 + (i % 3) * 0.7) + i * 0.8) * 0.038 * windStrength;
      lk.rotation.x = w + 0.025 * windStrength;
      lk.rotation.z = w * windDirX;
    });

    coatPanels.forEach((cp, i) => {
      const flare = 0.05 * windStrength + Math.sin(t * 4.2 + i * 1.3) * 0.05 * windStrength;
      cp.rotation.x = -flare;
    });

    capeChain.forEach((cb, bIdx) => {
      const phase = t * 4.5 - bIdx * 0.8;
      cb.rotation.x = 0.10 + 0.14 * windStrength + Math.sin(phase) * (0.07 + bIdx * 0.03) * windStrength;
      cb.rotation.y = Math.cos(phase * 0.7) * 0.03 * windStrength * windDirX;
    });
  };

  return {
    root,
    hips,
    waist,
    chest,
    neck,
    head,
    shoulderL: armL.shoulder,
    elbowL: armL.elbow,
    handSocketL: armL.socket,
    shoulderR: armR.shoulder,
    elbowR: armR.elbow,
    handSocketR: armR.socket,
    hipL: legL.hip,
    kneeL: legL.knee,
    hipR: legR.hip,
    kneeR: legR.knee,
    hairLocks: hairBuilt.swayLocks,
    coatPanels,
    capeChain,
    sacredHalo,
    face,
    setExpression: (e, o) => face.update(e, o),
    setRuneGlow: (intensity: number) => {
      torsoMat.emissiveIntensity = intensity;
      armMat.emissiveIntensity = intensity;
    },
    resetPose,
    applyWindAndBreathing,
  };
}

export {
  createAbyssalKatana,
  createMoltenGreatsword,
  createBreakableHunterSword,
  createBrokenSwordHilt,
  createSummonedSpiritBlades,
} from "./weapons";

