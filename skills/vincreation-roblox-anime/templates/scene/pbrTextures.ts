// Procedural Canvas2D tactile PBR texture generators for VinCreation Roblox Anime-Cinematic Skill.
// Produces paired albedo + bump/roughness CanvasTextures (knit wool, rusted iron, timber wood, plaster, stone, crayon notes)
// so simple blocky R6 silhouettes sit inside rich, tangible cinematic worlds with zero external image assets.
import * as THREE from "three";

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return [c, ctx];
}

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function toTex(c: HTMLCanvasElement, srgb = true, rx = 1, ry = 1): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

export type PBRMapSet = {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
};

/** Chunky woven/knit wool scarf & tunic texture (e.g. Light Monarch braided scarf). */
export function makeKnitWoolPBR(baseHex = "#B7A88E", darkHex = "#6B5E4B", repeat = 2): PBRMapSet {
  const [ac, a] = makeCanvas(512, 512);
  const [bc, b] = makeCanvas(512, 512);
  const [rc, r] = makeCanvas(512, 512);
  a.fillStyle = baseHex;
  a.fillRect(0, 0, 512, 512);
  b.fillStyle = "#555555";
  b.fillRect(0, 0, 512, 512);
  r.fillStyle = "#E4E4E4";
  r.fillRect(0, 0, 512, 512);

  const rand = seeded(101);
  const cols = 16;
  const rows = 28;
  const cw = 512 / cols;
  const rh = 512 / rows;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cx = (x + 0.5) * cw;
      const cy = (y + 0.5) * rh;
      const jitter = (rand() - 0.5) * 10;
      a.strokeStyle = darkHex;
      a.lineWidth = 4;
      a.beginPath();
      a.moveTo(cx - cw * 0.36, cy - rh * 0.42);
      a.quadraticCurveTo(cx - cw * 0.08, cy, cx, cy + rh * 0.45);
      a.quadraticCurveTo(cx + cw * 0.08, cy, cx + cw * 0.36, cy - rh * 0.42);
      a.stroke();

      a.strokeStyle = `rgba(255,248,235,${0.2 + rand() * 0.14})`;
      a.lineWidth = 2.5;
      a.beginPath();
      a.moveTo(cx - cw * 0.25, cy - rh * 0.28);
      a.lineTo(cx + jitter * 0.05, cy + rh * 0.28);
      a.stroke();

      b.strokeStyle = "#EFEFEF";
      b.lineWidth = 6;
      b.beginPath();
      b.moveTo(cx - cw * 0.34, cy - rh * 0.38);
      b.lineTo(cx, cy + rh * 0.4);
      b.lineTo(cx + cw * 0.34, cy - rh * 0.38);
      b.stroke();
    }
  }
  return {
    map: toTex(ac, true, repeat, repeat),
    bumpMap: toTex(bc, false, repeat, repeat),
    roughnessMap: toTex(rc, false, repeat, repeat),
  };
}

/** Heavily corroded orange-brown rusted iron PBR (shackles, dungeon grates, energy-stealing machine). */
export function makeRustedIronPBR(repeat = 1): PBRMapSet {
  const [ac, a] = makeCanvas(512, 512);
  const [bc, b] = makeCanvas(512, 512);
  const [rc, r] = makeCanvas(512, 512);
  a.fillStyle = "#3B2820";
  a.fillRect(0, 0, 512, 512);
  b.fillStyle = "#707070";
  b.fillRect(0, 0, 512, 512);
  r.fillStyle = "#C8C8C8";
  r.fillRect(0, 0, 512, 512);

  const rand = seeded(404);
  const palette = ["#8C3D18", "#B85822", "#592616", "#C97A34", "#2B1D1A"];
  for (let i = 0; i < 650; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rad = 6 + rand() * 34;
    a.fillStyle = palette[Math.floor(rand() * palette.length)];
    a.globalAlpha = 0.28 + rand() * 0.45;
    a.beginPath();
    a.ellipse(x, y, rad, rad * (0.5 + rand() * 0.8), rand() * Math.PI, 0, Math.PI * 2);
    a.fill();

    const bv = Math.floor(40 + rand() * 190);
    b.fillStyle = `rgb(${bv},${bv},${bv})`;
    b.globalAlpha = 0.4;
    b.beginPath();
    b.arc(x, y, rad * 0.7, 0, Math.PI * 2);
    b.fill();

    const rv = Math.floor(150 + rand() * 100);
    r.fillStyle = `rgb(${rv},${rv},${rv})`;
    r.globalAlpha = 0.45;
    r.beginPath();
    r.arc(x, y, rad * 0.8, 0, Math.PI * 2);
    r.fill();
  }
  a.globalAlpha = b.globalAlpha = r.globalAlpha = 1;
  return {
    map: toTex(ac, true, repeat, repeat),
    bumpMap: toTex(bc, false, repeat, repeat),
    roughnessMap: toTex(rc, false, repeat, repeat),
  };
}

/** Warm tongue-and-groove timber planks for attic rafters & floorboards. */
export function makeWoodPlankPBR(baseHex = "#8F5426", seamHex = "#2E170A", repeat = 2): PBRMapSet {
  const [ac, a] = makeCanvas(512, 512);
  const [bc, b] = makeCanvas(512, 512);
  const [rc, r] = makeCanvas(512, 512);
  a.fillStyle = baseHex;
  a.fillRect(0, 0, 512, 512);
  b.fillStyle = "#A0A0A0";
  b.fillRect(0, 0, 512, 512);
  r.fillStyle = "#BAAB9A";
  r.fillRect(0, 0, 512, 512);

  const rand = seeded(707);
  const planks = 6;
  const ph = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * ph;
    a.fillStyle = `rgba(0,0,0,${(rand() - 0.5) * 0.16 + 0.08})`;
    a.fillRect(0, y0, 512, ph);
    // Grain streaks
    for (let g = 0; g < 22; g++) {
      const gy = y0 + rand() * ph;
      a.strokeStyle = rand() > 0.5 ? "rgba(45,20,6,0.22)" : "rgba(255,200,130,0.12)";
      a.lineWidth = 1 + rand() * 2.5;
      a.beginPath();
      a.moveTo(0, gy);
      a.bezierCurveTo(170, gy + (rand() - 0.5) * 8, 340, gy + (rand() - 0.5) * 8, 512, gy);
      a.stroke();
    }
    // Dark seam
    a.fillStyle = seamHex;
    a.fillRect(0, y0, 512, 4);
    b.fillStyle = "#181818";
    b.fillRect(0, y0, 512, 5);
  }
  return {
    map: toTex(ac, true, repeat, repeat),
    bumpMap: toTex(bc, false, repeat, repeat),
    roughnessMap: toTex(rc, false, repeat, repeat),
  };
}

/** Weathered dungeon stone blocks or warm attic plaster walls. */
export function makeWallPlasterPBR(baseHex = "#C8A677", mottlingHex = "#8C6942", repeat = 2): PBRMapSet {
  const [ac, a] = makeCanvas(512, 512);
  const [bc, b] = makeCanvas(512, 512);
  const [rc, r] = makeCanvas(512, 512);
  a.fillStyle = baseHex;
  a.fillRect(0, 0, 512, 512);
  b.fillStyle = "#888888";
  b.fillRect(0, 0, 512, 512);
  r.fillStyle = "#DCDCDC";
  r.fillRect(0, 0, 512, 512);

  const rand = seeded(909);
  for (let i = 0; i < 420; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rad = 10 + rand() * 44;
    a.fillStyle = mottlingHex;
    a.globalAlpha = 0.04 + rand() * 0.09;
    a.beginPath();
    a.arc(x, y, rad, 0, Math.PI * 2);
    a.fill();

    const bv = Math.floor(110 + rand() * 45);
    b.fillStyle = `rgb(${bv},${bv},${bv})`;
    b.globalAlpha = 0.25;
    b.beginPath();
    b.arc(x, y, rad * 0.6, 0, Math.PI * 2);
    b.fill();
  }
  a.globalAlpha = b.globalAlpha = 1;
  return {
    map: toTex(ac, true, repeat, repeat),
    bumpMap: toTex(bc, false, repeat, repeat),
    roughnessMap: toTex(rc, false, repeat, repeat),
  };
}

/** Hand-drawn crayon clue paper taped to a wall (4 distinct kid-drawn storytelling doodles!). */
export function makeCrayonNoteTex(
  label = "RAKA?",
  accent = "#E03A2E",
  variant: "castle" | "stick" | "grid" | "questions" = "castle"
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 320);
  ctx.fillStyle = "#F5E9C8";
  ctx.fillRect(0, 0, 256, 320);
  // Tape strip at top
  ctx.fillStyle = "rgba(224, 210, 172, 0.82)";
  ctx.fillRect(88, 0, 80, 24);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (variant === "castle") {
    ctx.fillStyle = accent;
    ctx.font = 'bold 50px "Comic Sans MS", "Trebuchet MS", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(label, 128, 86);
    ctx.strokeStyle = "#D49B1A";
    ctx.lineWidth = 7;
    ctx.strokeRect(58, 174, 140, 96);
    ctx.beginPath();
    ctx.moveTo(58, 174);
    ctx.lineTo(82, 132);
    ctx.lineTo(106, 174);
    ctx.moveTo(150, 174);
    ctx.lineTo(174, 132);
    ctx.lineTo(198, 174);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.beginPath();
    ctx.moveTo(128, 102);
    ctx.lineTo(128, 152);
    ctx.stroke();
  } else if (variant === "stick") {
    ctx.strokeStyle = "#222226";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(96, 108, 28, 0, Math.PI * 2);
    ctx.moveTo(96, 136);
    ctx.lineTo(96, 224);
    ctx.moveTo(58, 168);
    ctx.lineTo(136, 168);
    ctx.moveTo(96, 224);
    ctx.lineTo(66, 278);
    ctx.moveTo(96, 224);
    ctx.lineTo(126, 278);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.fillRect(142, 126, 62, 92);
  } else if (variant === "grid") {
    ctx.strokeStyle = "#C96A24";
    ctx.lineWidth = 6;
    for (const p of [100, 156]) {
      ctx.beginPath();
      ctx.moveTo(p, 76);
      ctx.lineTo(p, 256);
      ctx.moveTo(46, p + 34);
      ctx.lineTo(210, p + 34);
      ctx.stroke();
    }
    ctx.strokeStyle = accent;
    for (const [cx, cy] of [
      [72, 106],
      [182, 106],
      [128, 162],
      [72, 220],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx - 16, cy - 16);
      ctx.lineTo(cx + 16, cy + 16);
      ctx.moveTo(cx + 16, cy - 16);
      ctx.lineTo(cx - 16, cy + 16);
      ctx.stroke();
    }
  } else {
    ctx.font = 'bold 64px "Comic Sans MS", "Trebuchet MS", sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = accent;
    ctx.fillText("?", 82, 126);
    ctx.fillStyle = "#286CE0";
    ctx.fillText("?", 174, 152);
    ctx.fillStyle = "#D49B1A";
    ctx.fillText(label, 128, 246);
  }
  return toTex(c, true, 1, 1);
}
