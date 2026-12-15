// Authentic Roblox-Anime 1024x1024 2D Vector Face Decal + HDR Emissive Eye Engine (v3).
// Grounded directly in the viral Roblox-Anime visual grammar:
//  - Bold thick-outlined (#09090D, 24-28px) rounded-rectangular / D-shaped Roblox-Anime eyes
//  - Crisp two-tone anime iris blocks, heavy expressive brows, boxy 6x2 tooth grids, "> <" strain chevrons
//  - Clean solid HDR glowing awakening eyes (gold / electric-cyan / pure-white) that bloom cleanly without messy noise
//  - Two-tone bandages, diagonal red scratches, translucent cyan tears, anime sweat drops, cheek runes & lip blood trickle
import * as THREE from "three";

export type ExpressionId =
  | "cold_glare"
  | "smug_grin"
  | "pain_strain"
  | "worried"
  | "nervous_sweat"
  | "crying"
  | "shock_gasp"
  | "awakening_glow"
  | "white_glow"
  | "abyssal_monarch"
  | "battle_roar"
  | "determined";

export type FaceOverlays = {
  sweatDrops?: 0 | 1 | 4;
  tearStreams?: boolean;
  cornerTears?: boolean;
  scratches?: boolean;
  bandages?: boolean;
  bloodTrickle?: boolean;
  cheekRune?: string | null;
  eyeCometTrail?: boolean;
};

export type FaceOptions = {
  irisColor?: string;
  glowColor?: string;
  pupilScale?: number; // 0.35 contracted shock -> 1.0 normal
  mouthOpen?: number; // 0..1 dialogue / roar opening
  overlays?: FaceOverlays;
  blink?: boolean;
};

export type AnimeFaceMaps = {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  update: (expr: ExpressionId, opts?: FaceOptions) => void;
  dispose: () => void;
};

const INK = "#09090D";

/** Draws a bold rounded-box / D-shaped Roblox-Anime eye (matches #02, #12, #20, #39, #40, #45). */
function drawRobloxAnimeEye(
  ctx: CanvasRenderingContext2D,
  ectx: CanvasRenderingContext2D,
  ex: number,
  ey: number,
  opts: {
    w?: number;
    h?: number;
    flatTop?: number; // 0 rounded box -> 0.42 half-lidded cold glare
    irisColor: string;
    solidIris?: boolean; // true for Monarch / Awakening glowing boxy eyes (#02, #12, #40)
    darkPupil?: boolean;
    pupilScale?: number;
    emissiveHex?: string | null;
    outline?: boolean;
  }
) {
  const w = opts.w ?? 186;
  const h = opts.h ?? 162;
  const cutTop = (opts.flatTop ?? 0) * h * 0.45;
  const x0 = ex - w / 2;
  const y0 = ey - h / 2 + cutTop;
  const eh = h - cutTop;
  const rad = Math.min(38, eh * 0.34);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x0, y0, w, eh, [opts.flatTop && opts.flatTop > 0.12 ? 12 : rad, opts.flatTop && opts.flatTop > 0.12 ? 12 : rad, rad + 8, rad + 8]);
  ctx.fillStyle = "#F7F7FA";
  ctx.fill();

  ctx.save();
  ctx.clip();

  // Subtle upper eyelid shadow band inside sclera
  ctx.fillStyle = "rgba(18, 18, 30, 0.18)";
  ctx.fillRect(x0 - 6, y0, w + 12, 24);

  // Bold Roblox-Anime rounded-box iris block
  const iw = opts.solidIris ? w * 0.78 : w * 0.68 * Math.min(1.06, 0.72 + (opts.pupilScale ?? 1) * 0.28);
  const ih = opts.solidIris ? eh * 0.84 : eh * 0.80 * Math.min(1.06, 0.72 + (opts.pupilScale ?? 1) * 0.28);
  const ix = ex - iw / 2;
  const iy = y0 + (eh - ih) * 0.52;

  const grad = ctx.createLinearGradient(0, iy, 0, iy + ih);
  if (opts.solidIris) {
    grad.addColorStop(0, opts.irisColor);
    grad.addColorStop(1, "#FFF6D6");
  } else {
    grad.addColorStop(0, "#141624");
    grad.addColorStop(0.35, opts.irisColor);
    grad.addColorStop(1, "#DDF6FF");
  }

  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(ix, iy, iw, ih, 26);
  ctx.fill();
  ctx.stroke();

  if (opts.darkPupil !== false && !opts.solidIris) {
    const ps = opts.pupilScale ?? 1.0;
    const pw = Math.max(20, 56 * ps);
    const ph = Math.max(26, 72 * ps);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.roundRect(ex - pw / 2, iy + (ih - ph) * 0.5, pw, ph, 14);
    ctx.fill();

    // Crisp Roblox-Anime specular catchlight
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(ex - iw * 0.20, iy + ih * 0.28, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + iw * 0.18, iy + ih * 0.68, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (opts.solidIris) {
    // Inner glowing core bar (matches #12, #20, #40)
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.roundRect(ex - iw * 0.28, iy + ih * 0.52, iw * 0.56, ih * 0.24, 10);
    ctx.fill();
  }

  ctx.restore(); // end clip

  // Thick crisp black Roblox-Anime eye frame + heavy upper lash bar
  if (opts.outline !== false) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 22;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.roundRect(
      x0,
      y0,
      w,
      eh,
      [opts.flatTop && opts.flatTop > 0.12 ? 12 : rad, opts.flatTop && opts.flatTop > 0.12 ? 12 : rad, rad + 8, rad + 8]
    );
    ctx.stroke();

    // Bold upper lash overhang bar
    ctx.strokeStyle = INK;
    ctx.lineWidth = 26;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0 - 10, y0 + 2);
    ctx.lineTo(x0 + w + 10, y0 + 2);
    ctx.stroke();
  }
  ctx.restore();

  // Synchronized clean HDR emissive mask (blooms purely from the eye shape, zero noise!)
  if (opts.emissiveHex) {
    ectx.save();
    ectx.fillStyle = opts.emissiveHex;
    ectx.beginPath();
    ectx.roundRect(ix + 4, iy + 4, iw - 8, ih - 8, 22);
    ectx.fill();
    ectx.restore();
  }
}

function drawBrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness = 28
) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = thickness;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function drawToothGridMouth(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  cols = 6,
  grinCurve = 0
) {
  ctx.save();
  const x0 = cx - w / 2;
  const y0 = cy - h / 2;
  ctx.beginPath();
  ctx.roundRect(x0, y0 - grinCurve * 6, w, h, [22, 22, 30 + grinCurve * 14, 30 + grinCurve * 14]);
  ctx.fillStyle = "#F7F7FA";
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  // Horizontal middle tooth split
  ctx.beginPath();
  ctx.moveTo(x0, cy);
  ctx.lineTo(x0 + w, cy);
  ctx.stroke();
  // Vertical tooth grid lines
  for (let i = 1; i < cols; i++) {
    const tx = x0 + (w * i) / cols;
    ctx.beginPath();
    ctx.moveTo(tx, y0 - 10);
    ctx.lineTo(tx, y0 + h + 10);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.roundRect(x0, y0 - grinCurve * 6, w, h, [22, 22, 30 + grinCurve * 14, 30 + grinCurve * 14]);
  ctx.stroke();
  ctx.restore();
}

function drawSweatDrop(ctx: CanvasRenderingContext2D, x: number, y: number, sc = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.bezierCurveTo(32, -6, 36, 36, 0, 38);
  ctx.bezierCurveTo(-36, 36, -32, -6, 0, -44);
  ctx.closePath();
  ctx.fillStyle = "rgba(132, 218, 248, 0.88)";
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "rgba(38, 108, 138, 0.85)";
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.beginPath();
  ctx.arc(-9, 12, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintAnimeFace(
  ctx: CanvasRenderingContext2D,
  ectx: CanvasRenderingContext2D,
  expr: ExpressionId,
  opts: FaceOptions = {}
) {
  const W = 1024;
  const H = 1024;
  ctx.clearRect(0, 0, W, H);
  ectx.fillStyle = "#000000";
  ectx.fillRect(0, 0, W, H);

  const iris = opts.irisColor ?? "#3AA8FF";
  const glow = opts.glowColor ?? "#42F2FF";
  const pScale = opts.pupilScale ?? 1.0;
  const ov = opts.overlays ?? {};

  const LX = 316;
  const RX = 708;
  const EY = 446;

  // Subtle Roblox-Anime nose shadow wedge (matches final_step_85.png!)
  ctx.fillStyle = "rgba(115, 76, 48, 0.26)";
  ctx.beginPath();
  ctx.ellipse(512, 578, 22, 13, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // 1. BACKGROUND STATUS OVERLAYS (Bandages, Scratches, Cheek Runes — drawn under eyes/tears!)
  if (ov.cheekRune) {
    // Glowing vertical Monarch eye/cheek scar (#12 & #52!)
    ctx.strokeStyle = ov.cheekRune;
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(RX + 4, EY - 125);
    ctx.lineTo(RX + 4, EY + 165);
    ctx.stroke();

    ectx.strokeStyle = ov.cheekRune;
    ectx.lineWidth = 20;
    ectx.lineCap = "round";
    ectx.beginPath();
    ectx.moveTo(RX + 4, EY - 125);
    ectx.lineTo(RX + 4, EY + 165);
    ectx.stroke();
  }

  if (ov.scratches) {
    ctx.strokeStyle = "#B82420";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(212 + i * 24, 608 - i * 4);
      ctx.lineTo(238 + i * 24, 658 - i * 4);
      ctx.stroke();
    }
    // Upper brow cut (#55!)
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(205, 290);
    ctx.lineTo(248, 352);
    ctx.stroke();
  }

  if (ov.bandages) {
    // Two-tone anime plaster bandage on right cheek (#55!)
    ctx.save();
    ctx.translate(765, 626);
    ctx.rotate(-0.24);
    ctx.fillStyle = "#B98B6E";
    ctx.beginPath();
    ctx.roundRect(-74, -28, 148, 56, 24);
    ctx.fill();
    ctx.fillStyle = "#9E6D54";
    ctx.beginPath();
    ctx.roundRect(-30, -28, 60, 56, 8);
    ctx.fill();
    ctx.restore();

    // Small chin/cheek scrape patch on left
    ctx.save();
    ctx.translate(274, 690);
    ctx.rotate(-0.32);
    ctx.fillStyle = "#A98262";
    ctx.beginPath();
    ctx.roundRect(-42, -16, 84, 32, 14);
    ctx.fill();
    ctx.restore();
  }

  // 2. BLINK OVERRIDE
  const allowBlink =
    opts.blink &&
    expr !== "pain_strain" &&
    expr !== "crying" &&
    expr !== "awakening_glow" &&
    expr !== "white_glow" &&
    expr !== "abyssal_monarch";

  // 3. EYES & BROWS BY EXPRESSION
  if (allowBlink) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 24;
    ctx.lineCap = "round";
    for (const ex of [LX, RX]) {
      ctx.beginPath();
      ctx.moveTo(ex - 88, EY + 16);
      ctx.quadraticCurveTo(ex, EY + 34, ex + 88, EY + 16);
      ctx.stroke();
    }
    drawBrow(ctx, LX - 85, EY - 105, LX + 85, EY - 92, 26);
    drawBrow(ctx, RX - 85, EY - 92, RX + 85, EY - 105, 26);
  } else if (expr === "pain_strain") {
    // Iconic "> <" Roblox-Anime Squeezed Chevron Eyes (#48 & #55!)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 28;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Left ">"
    ctx.beginPath();
    ctx.moveTo(LX - 86, EY - 56);
    ctx.lineTo(LX + 72, EY + 8);
    ctx.lineTo(LX - 86, EY + 68);
    ctx.stroke();

    // Right "<"
    ctx.beginPath();
    ctx.moveTo(RX + 86, EY - 56);
    ctx.lineTo(RX - 72, EY + 8);
    ctx.lineTo(RX + 86, EY + 68);
    ctx.stroke();

    // Tense worried inner brows
    drawBrow(ctx, LX - 66, EY - 108, LX + 78, EY - 134, 26);
    drawBrow(ctx, RX - 78, EY - 134, RX + 66, EY - 108, 26);
  } else if (expr === "crying") {
    // Vertical translucent cyan tear streams (#22!)
    if (ov.tearStreams !== false) {
      ctx.fillStyle = "rgba(110, 224, 255, 0.72)";
      ctx.fillRect(LX - 44, EY + 18, 88, 490);
      ctx.fillRect(RX - 44, EY + 18, 88, 490);
    }
    // Closed sobbing arch eyelids
    ctx.strokeStyle = INK;
    ctx.lineWidth = 26;
    ctx.lineCap = "round";
    for (const ex of [LX, RX]) {
      ctx.beginPath();
      ctx.moveTo(ex - 82, EY + 24);
      ctx.quadraticCurveTo(ex, EY - 42, ex + 82, EY + 24);
      ctx.stroke();
    }
    drawBrow(ctx, LX - 82, EY - 82, LX + 74, EY - 124, 26);
    drawBrow(ctx, RX - 74, EY - 124, RX + 82, EY - 82, 26);
  } else if (expr === "cold_glare") {
    // Heavy Monarch authority D-eyes (#02-#06!)
    drawRobloxAnimeEye(ctx, ectx, LX, EY, { flatTop: 0.34, irisColor: iris, solidIris: true });
    drawRobloxAnimeEye(ctx, ectx, RX, EY, { flatTop: 0.34, irisColor: iris, solidIris: true });
    drawBrow(ctx, LX - 96, EY - 106, LX + 92, EY - 78, 30);
    drawBrow(ctx, RX - 92, EY - 78, RX + 96, EY - 106, 30);
  } else if (expr === "smug_grin" || expr === "battle_roar") {
    // Glowing Fire-Monarch boxy eyes (#12!)
    drawRobloxAnimeEye(ctx, ectx, LX, EY, {
      flatTop: 0.16,
      irisColor: iris,
      solidIris: true,
      emissiveHex: iris,
    });
    drawRobloxAnimeEye(ctx, ectx, RX, EY, {
      flatTop: 0.16,
      irisColor: iris,
      solidIris: true,
      emissiveHex: iris,
    });
    drawBrow(ctx, LX - 98, EY - 122, LX + 92, EY - 72, 30);
    drawBrow(ctx, RX - 92, EY - 72, RX + 98, EY - 122, 30);
  } else if (expr === "shock_gasp" || expr === "nervous_sweat") {
    // Tall wide Roblox-Anime shock eyes with tiny contracted pupil (#19, #45, #52!)
    drawRobloxAnimeEye(ctx, ectx, LX, EY, {
      w: 184,
      h: 184,
      flatTop: 0,
      irisColor: iris,
      pupilScale: Math.min(0.45, pScale),
    });
    drawRobloxAnimeEye(ctx, ectx, RX, EY, {
      w: 184,
      h: 184,
      flatTop: 0,
      irisColor: iris,
      pupilScale: Math.min(0.45, pScale),
    });
    drawBrow(ctx, LX - 82, EY - 134, LX + 82, EY - 142, 24);
    drawBrow(ctx, RX - 82, EY - 142, RX + 82, EY - 134, 24);
  } else if (expr === "worried") {
    drawRobloxAnimeEye(ctx, ectx, LX, EY, { flatTop: 0.08, irisColor: iris, pupilScale: 0.85 });
    drawRobloxAnimeEye(ctx, ectx, RX, EY, { flatTop: 0.08, irisColor: iris, pupilScale: 0.85 });
    drawBrow(ctx, LX - 88, EY - 88, LX + 82, EY - 126, 26);
    drawBrow(ctx, RX - 82, EY - 126, RX + 88, EY - 88, 26);
  } else if (expr === "awakening_glow" || expr === "abyssal_monarch" || expr === "white_glow") {
    // Clean iconic Roblox-Anime Solid HDR Awakening Eyes (#34 & #40 — crisp boxy glow, ZERO noisy smears!)
    const gCol = expr === "white_glow" ? "#FFFDF5" : glow;
    const useOutline = expr !== "white_glow";
    drawRobloxAnimeEye(ctx, ectx, LX, EY, {
      w: 188,
      h: 158,
      flatTop: 0.22,
      irisColor: gCol,
      solidIris: true,
      emissiveHex: gCol,
      outline: useOutline,
    });
    drawRobloxAnimeEye(ctx, ectx, RX, EY, {
      w: 188,
      h: 158,
      flatTop: 0.22,
      irisColor: gCol,
      solidIris: true,
      emissiveHex: gCol,
      outline: useOutline,
    });
    // Subtle clean outer-corner HDR wing flare if requested (clean crisp vector wedge, never messy!)
    if (ov.eyeCometTrail) {
      for (const s of [-1, 1] as const) {
        const cx = s < 0 ? LX - 90 : RX + 90;
        for (const target of [ctx, ectx]) {
          target.save();
          target.fillStyle = gCol;
          target.beginPath();
          target.moveTo(cx, EY - 18);
          target.lineTo(cx + s * 96, EY - 68);
          target.lineTo(cx + s * 14, EY + 14);
          target.closePath();
          target.fill();
          target.restore();
        }
      }
    }
    drawBrow(ctx, LX - 98, EY - 124, LX + 94, EY - 74, 30);
    drawBrow(ctx, RX - 94, EY - 74, RX + 98, EY - 124, 30);
  } else {
    // "determined" (#39!)
    drawRobloxAnimeEye(ctx, ectx, LX, EY, { flatTop: 0.16, irisColor: iris, pupilScale: 0.92 });
    drawRobloxAnimeEye(ctx, ectx, RX, EY, { flatTop: 0.16, irisColor: iris, pupilScale: 0.92 });
    drawBrow(ctx, LX - 94, EY - 114, LX + 90, EY - 78, 28);
    drawBrow(ctx, RX - 90, EY - 78, RX + 94, EY - 114, 28);
  }

  // 4. MOUTHS
  const MY = 738;
  if (expr === "smug_grin") {
    drawToothGridMouth(ctx, 512, MY, 286, 108, 6, 1);
  } else if (expr === "pain_strain") {
    drawToothGridMouth(ctx, 512, MY, 264, 102, 6, 0);
  } else if (expr === "battle_roar") {
    const openH = 115 + (opts.mouthOpen ?? 0.8) * 48;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(512 - 148, MY - openH / 2, 296, openH, 34);
    ctx.fillStyle = "#3A0D12";
    ctx.fill();
    ctx.save();
    ctx.clip();
    // Upper & lower teeth bars + red tongue
    ctx.fillStyle = "#F8F8FA";
    ctx.fillRect(360, MY - openH / 2, 304, 30);
    ctx.fillRect(360, MY + openH / 2 - 26, 304, 28);
    ctx.fillStyle = "#C82E3B";
    ctx.beginPath();
    ctx.ellipse(512, MY + openH * 0.28, 95, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 22;
    ctx.stroke();
    ctx.restore();
  } else if (expr === "crying") {
    const openH = 88 + (opts.mouthOpen ?? 0.5) * 34;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(512 - 96, MY - openH / 2, 192, openH, [44, 44, 24, 24]);
    ctx.fillStyle = "#421016";
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "#D83A48";
    ctx.beginPath();
    ctx.ellipse(512, MY + openH * 0.26, 68, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 22;
    ctx.stroke();
    ctx.restore();
  } else if (expr === "shock_gasp") {
    ctx.fillStyle = "#381015";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.ellipse(512, MY, 42, 58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expr === "nervous_sweat") {
    // Squiggly nervous cat mouth "~" (#19!)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(436, MY + 4);
    ctx.quadraticCurveTo(474, MY - 24, 512, MY + 4);
    ctx.quadraticCurveTo(550, MY + 30, 588, MY - 2);
    ctx.stroke();
  } else {
    // Confident / stoic anime downturned frown arc (#02, #34, #39, #40!)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(432, MY + 18);
    ctx.quadraticCurveTo(512, MY - 16, 592, MY + 18);
    ctx.stroke();
  }

  // 5. FOREGROUND STATUS OVERLAYS (Corner Tears, Sweat Drops, Lip Blood Trickle)
  if (ov.cornerTears || expr === "pain_strain") {
    if (ov.cornerTears) {
      drawSweatDrop(ctx, LX - 102, EY + 52, 0.56);
      drawSweatDrop(ctx, RX + 102, EY + 52, 0.56);
    }
  }
  if (ov.sweatDrops === 1) {
    drawSweatDrop(ctx, 855, 340, 0.85);
  } else if (ov.sweatDrops === 4) {
    drawSweatDrop(ctx, 138, 438, 0.88);
    drawSweatDrop(ctx, 186, 590, 0.62);
    drawSweatDrop(ctx, 882, 432, 0.88);
    drawSweatDrop(ctx, 842, 575, 0.62);
  }

  if (ov.bloodTrickle) {
    const bx = expr === "pain_strain" ? 604 : 582;
    const by = expr === "pain_strain" ? MY + 22 : MY + 14;
    ctx.strokeStyle = "#C91822";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + 12, by + 112);
    ctx.stroke();
    ctx.fillStyle = "#C91822";
    ctx.beginPath();
    ctx.arc(bx + 12, by + 116, 11, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function createAnimeFaceMaps(initial: ExpressionId = "determined", initialOpts?: FaceOptions): AnimeFaceMaps {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext("2d")!;

  const ec = document.createElement("canvas");
  ec.width = 1024;
  ec.height = 1024;
  const ectx = ec.getContext("2d")!;

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const emissiveMap = new THREE.CanvasTexture(ec);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  const update = (expr: ExpressionId, opts?: FaceOptions) => {
    paintAnimeFace(ctx, ectx, expr, opts);
    map.needsUpdate = true;
    emissiveMap.needsUpdate = true;
  };
  update(initial, initialOpts);

  return {
    map,
    emissiveMap,
    update,
    dispose() {
      map.dispose();
      emissiveMap.dispose();
    },
  };
}
