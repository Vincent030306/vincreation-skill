// Authentic 1998 PS1 / Found-Footage Procedural Textures (NearestFilter pixelated grit + stained hospital surfaces)
import * as THREE from "three";

function makePrng(seedInit: number) {
  let s = seedInit >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function finalizePs1Tex(c: HTMLCanvasElement, repeatX = 1, repeatY = 1, nearest = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.colorSpace = THREE.SRGBColorSpace;
  if (nearest) {
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
  }
  t.needsUpdate = true;
  return t;
}

export function makeHospitalTileTex(repeatX = 4, repeatY = 14): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const rnd = makePrng(1998);
  const step = 32;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const checker = ((x / step) + (y / step)) % 2 === 0;
      const v = (checker ? 104 : 74) + Math.floor(rnd() * 18);
      ctx.fillStyle = `rgb(${v - 6}, ${v + 4}, ${v - 4})`;
      ctx.fillRect(x, y, step, step);
    }
  }
  // Grimy grout lines
  ctx.strokeStyle = "rgba(18, 26, 20, 0.85)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  // Damp stains & grime blotches
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = i % 3 === 0 ? "rgba(22, 34, 24, 0.35)" : "rgba(54, 42, 26, 0.25)";
    ctx.beginPath();
    ctx.ellipse(rnd() * 256, rnd() * 256, 8 + rnd() * 26, 6 + rnd() * 20, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizePs1Tex(c, repeatX, repeatY, true);
}

export function makeHospitalWallTex(repeatX = 8, repeatY = 2): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const rnd = makePrng(404);
  // Upper peeling institutional mint-grey plaster
  ctx.fillStyle = "#6C786E";
  ctx.fillRect(0, 0, 256, 136);
  // Horizontal dark hospital dado rail stripe
  ctx.fillStyle = "#2E3A32";
  ctx.fillRect(0, 134, 256, 12);
  // Lower tiled hospital wainscoting
  const step = 32;
  for (let y = 146; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const v = 82 + Math.floor(rnd() * 18);
      ctx.fillStyle = `rgb(${v - 8}, ${v + 6}, ${v - 2})`;
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  // Water leaks dripping down from ceiling & dark mold patches
  for (let i = 0; i < 34; i++) {
    const x = rnd() * 256;
    const h = 24 + rnd() * 110;
    ctx.fillStyle = "rgba(24, 30, 22, 0.32)";
    ctx.fillRect(x, 0, 2 + rnd() * 6, h);
  }
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = "rgba(42, 32, 20, 0.28)";
    ctx.beginPath();
    ctx.arc(rnd() * 256, rnd() * 256, 6 + rnd() * 18, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizePs1Tex(c, repeatX, repeatY, true);
}

export function makeCeilingTileTex(repeatX = 3, repeatY = 12): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const rnd = makePrng(712);
  ctx.fillStyle = "#48504A";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#1E2420";
  ctx.lineWidth = 4;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  for (let i = 0; i < 28; i++) {
    ctx.fillStyle = "rgba(24, 28, 22, 0.42)";
    ctx.beginPath();
    ctx.arc(rnd() * 256, rnd() * 256, 10 + rnd() * 22, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizePs1Tex(c, repeatX, repeatY, true);
}

export function makeRustedMetalDoorTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const rnd = makePrng(991);
  ctx.fillStyle = "#3E4742";
  ctx.fillRect(0, 0, 256, 512);
  // Steel panel border & window frame
  ctx.strokeStyle = "#222825";
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 228, 484);
  // Wired reinforcement glass window pane at upper third
  ctx.fillStyle = "#111A16";
  ctx.fillRect(48, 56, 160, 150);
  ctx.strokeStyle = "rgba(120, 145, 130, 0.35)";
  ctx.lineWidth = 2;
  for (let i = 48; i <= 208; i += 20) {
    ctx.beginPath(); ctx.moveTo(i, 56); ctx.lineTo(i, 206); ctx.stroke();
  }
  for (let j = 56; j <= 206; j += 20) {
    ctx.beginPath(); ctx.moveTo(48, j); ctx.lineTo(208, j); ctx.stroke();
  }
  // Rust streaks & chipped paint
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(95, 42, 22, 0.38)" : "rgba(24, 28, 24, 0.35)";
    ctx.fillRect(rnd() * 240, rnd() * 490, 6 + rnd() * 28, 10 + rnd() * 48);
  }
  // Warning stencil stripe
  ctx.fillStyle = "#8C2622";
  ctx.fillRect(36, 246, 184, 34);
  ctx.fillStyle = "#E8E2CF";
  ctx.font = '900 22px "Consolas", monospace';
  ctx.textAlign = "center";
  ctx.fillText("WARD B", 128, 271);
  return finalizePs1Tex(c, 1, 1, true);
}

export function makeSignTex(line1: string, line2: string, bg: string, fg: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext("2d")!;
  const rnd = makePrng(line1.length * 73);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 172);
  ctx.fillStyle = fg;
  ctx.font = '900 58px "Impact", "Arial Black", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(line1, 256, line2 ? 96 : 118);
  if (line2) {
    ctx.font = '700 28px "Consolas", monospace';
    ctx.fillText(line2, 256, 148);
  }
  // Grime & rust flecks over sign
  for (let i = 0; i < 55; i++) {
    ctx.fillStyle = "rgba(18, 14, 10, 0.32)";
    ctx.fillRect(rnd() * 512, rnd() * 192, 6 + rnd() * 24, 4 + rnd() * 14);
  }
  return finalizePs1Tex(c, 1, 1, true);
}

export function makeCrtMonitorTex(camLabel: string, hasEntity: boolean): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext("2d")!;
  const rnd = makePrng(camLabel.charCodeAt(4) * 97);
  ctx.fillStyle = "#081C12";
  ctx.fillRect(0, 0, 256, 192);
  // Perspective hallway wireframe lines on CRT surveillance screen
  ctx.strokeStyle = "rgba(65, 225, 130, 0.32)";
  ctx.lineWidth = 2;
  ctx.strokeRect(68, 44, 120, 96);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(68, 44);
  ctx.moveTo(256, 0); ctx.lineTo(188, 44);
  ctx.moveTo(0, 192); ctx.lineTo(68, 140);
  ctx.moveTo(256, 192); ctx.lineTo(188, 140);
  ctx.stroke();

  // Eerie silhouette on the surveillance monitor!
  if (hasEntity) {
    ctx.fillStyle = "#040A06";
    ctx.beginPath();
    ctx.ellipse(128, 72, 16, 20, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(108, 88, 40, 86);
    // Two glowing white surveillance-camera eye reflections!
    ctx.fillStyle = "#E8FFF2";
    ctx.fillRect(120, 68, 5, 5);
    ctx.fillRect(132, 70, 5, 5);
  }

  // CRT scanlines & static
  for (let y = 0; y < 192; y += 4) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.fillRect(0, y, 256, 2);
  }
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = "rgba(130, 255, 175, 0.14)";
    ctx.fillRect(rnd() * 256, rnd() * 192, 4, 2);
  }
  ctx.fillStyle = "#9BFFBE";
  ctx.font = '700 18px "Consolas", monospace';
  ctx.fillText(camLabel, 12, 24);
  ctx.fillStyle = hasEntity ? "#FF4444" : "#9BFFBE";
  ctx.fillText(hasEntity ? "MOTION!" : "LIVE", 174, 24);
  return finalizePs1Tex(c, 1, 1, true);
}

export function makeStainedSheetTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const rnd = makePrng(666);
  ctx.fillStyle = "#9E9B8E";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = i < 4 ? "rgba(88, 18, 16, 0.45)" : "rgba(55, 50, 38, 0.28)";
    ctx.beginPath();
    ctx.ellipse(rnd() * 256, rnd() * 256, 12 + rnd() * 34, 8 + rnd() * 26, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizePs1Tex(c, 1, 1, true);
}

export function makeEntityFaceTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const rnd = makePrng(1337);
  // Ashen pale rotting PS1 skin
  ctx.fillStyle = "#8C9188";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = "rgba(28, 32, 28, 0.22)";
    ctx.fillRect(rnd() * 256, rnd() * 256, 8 + rnd() * 20, 8 + rnd() * 20);
  }
  // Hollow deep sunken pitch-black eye sockets!
  ctx.fillStyle = "#040605";
  ctx.beginPath();
  ctx.ellipse(88, 108, 26, 30, -0.1, 0, Math.PI * 2);
  ctx.ellipse(168, 108, 26, 30, 0.1, 0, Math.PI * 2);
  ctx.fill();
  // Uncanny pinprick pale staring pupils catching the flashlight!
  ctx.fillStyle = "#F0FFF6";
  ctx.beginPath();
  ctx.arc(88, 108, 5.5, 0, Math.PI * 2);
  ctx.arc(168, 108, 5.5, 0, Math.PI * 2);
  ctx.fill();
  // Tall gaping silent jaw/mouth void
  ctx.fillStyle = "#060405";
  ctx.beginPath();
  ctx.ellipse(128, 186, 26, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  return finalizePs1Tex(c, 1, 1, true);
}
