// Hand-painted HD Canvas2D textures for the Normandy Ghost Army world:
// grass, cobbles, dirt lane, stone, bricks, plaster/timber facades, roof tiles, clouds (day/golden/night),
// plus WWII military olive rubber (Sherman balloon tank), Panzer grey steel, camo netting, and archive vault oak.
import * as THREE from "three";

export const rng = (seed: number) => {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

const cache = new Map<string, THREE.CanvasTexture>();
export const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => {
  let t = cache.get(key);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    let seed = key.length * 131;
    for (let i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) % 999983;
    draw(cv.getContext("2d")!, rng(seed || 7));
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    cache.set(key, t);
  }
  return t;
};

export const rep = (t: THREE.Texture, x: number, y: number) => {
  const c = t.clone();
  c.repeat.set(x, y);
  c.needsUpdate = true;
  return c;
};

const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length) % a.length];
const _jc = new THREE.Color();
const _hsl = { h: 0, s: 0, l: 0 };
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();
const TAU = Math.PI * 2;

export const jit = (r: () => number, hex: string, dv = 0.1, dh = 5, ds = 0.15) => {
  _jc.set(hex).getHSL(_hsl);
  const k = (a: number) => 1 + (r() * 2 - 1) * a;
  _jc.setHSL((_hsl.h + ((r() * 2 - 1) * dh) / 360 + 1) % 1, Math.min(1, _hsl.s * k(ds)), Math.min(0.97, _hsl.l * k(dv)));
  return "#" + _jc.getHexString();
};

const dim = (hex: string, k: number) => {
  _jc.set(hex).getHSL(_hsl);
  _jc.setHSL(_hsl.h, _hsl.s, Math.min(0.92, _hsl.l * k));
  return "#" + _jc.getHexString();
};

const wrapX = (W: number, x: number, w: number, fn: (x: number) => void) => {
  fn(x);
  if (x + w > W) fn(x - W);
  if (x < 0) fn(x + W);
};

const wrap2 = (W: number, H: number, x: number, y: number, rad: number, fn: (x: number, y: number) => void) => {
  for (const ox of [0, -W, W])
    for (const oy of [0, -H, H]) {
      const X = x + ox;
      const Y = y + oy;
      if (X + rad > 0 && X - rad < W && Y + rad > 0 && Y - rad < H) fn(X, Y);
    }
};

const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, k: number) => {
  k = Math.max(0, Math.min(k, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + k, y);
  g.arcTo(x + w, y, x + w, y + h, k);
  g.arcTo(x + w, y + h, x, y + h, k);
  g.arcTo(x, y + h, x, y, k);
  g.arcTo(x, y, x + w, y, k);
  g.closePath();
};

const blotch = (g: CanvasRenderingContext2D, x: number, y: number, rad: number, sx: number, rgb: string, a: number) => {
  g.save();
  g.translate(x, y);
  g.scale(sx, 1);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
  gr.addColorStop(0, `rgba(${rgb},${a})`);
  gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr;
  g.fillRect(-rad, -rad, rad * 2, rad * 2);
  g.restore();
};

const nail = (g: CanvasRenderingContext2D, x: number, y: number, rad: number, col = "#3a2212") => {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, rad, 0, TAU);
  g.fill();
  g.fillStyle = "rgba(255,240,215,0.55)";
  g.beginPath();
  g.arc(x - rad * 0.32, y - rad * 0.32, rad * 0.36, 0, TAU);
  g.fill();
};

const brickCol = (r: () => number) => {
  const c = jit(r, pick(r, ["#c0583a", "#b44f35", "#c8643f", "#a94a33", "#cf6e45", "#b9603f"]), 0.24, 6, 0.15);
  const u = r();
  return u < 0.12 ? dim(c, 0.68) : u > 0.9 ? dim(c, 1.22) : c;
};

export const brick = () =>
  ctex("brick", 512, 512, (g, r) => {
    g.fillStyle = "#e6d3b3";
    g.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 16; row++)
      for (let i = 0; i < 8; i++) {
        const c = brickCol(r);
        const x = i * 64 + (row % 2) * 32 + 2;
        const y = row * 32 + 2;
        for (const ox of [0, -512]) {
          g.fillStyle = c;
          g.fillRect(x + ox, y, 60, 28);
          g.fillStyle = "rgba(255,235,210,0.16)";
          g.fillRect(x + ox + 2, y, 56, 3);
          g.fillStyle = "rgba(70,30,20,0.14)";
          g.fillRect(x + ox + 2, y + 25, 56, 3);
        }
      }
  });

export const grassHD = () =>
  ctex("grassHD", 1024, 1024, (g, r) => {
    const S = 1024;
    g.fillStyle = "#73b23d";
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 18; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 120, 320), light = r() > 0.5;
      wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.4, light ? "140,198,80" : "92,154,48", 0.35));
    }
    g.lineWidth = 2;
    g.lineCap = "round";
    for (let i = 0; i < 1400; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), h = U(r, 7, 16), lean = U(r, -3, 3), light = r() < 0.4;
      wrap2(S, S, x, y, 20, (xx, yy) => {
        g.strokeStyle = light ? "rgba(165,218,98,0.35)" : "rgba(78,138,38,0.45)";
        g.beginPath();
        g.moveTo(xx - 3 + lean, yy - h);
        g.lineTo(xx, yy);
        g.lineTo(xx + 3 + lean, yy - h * 0.8);
        g.stroke();
      });
    }
    for (let i = 0; i < 14; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), c = pick(r, ["#f7f3e8", "#f4d24a", "#f3a9bb"]);
      wrap2(S, S, x, y, 8, (xx, yy) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(xx, yy, 3.5, 0, TAU);
        g.fill();
      });
    }
  });

export const dirtRoadHD = () =>
  ctex("dirtRoadHD", 1024, 1024, (g, r) => {
    const S = 1024;
    g.fillStyle = "#c9aa7c";
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 28; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 80, 220), light = r() > 0.5;
      wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.4, light ? "232,210,170" : "150,118,76", 0.25));
    }
    // subtle longitudinal wheel tracks
    for (const tx of [270, 754]) {
      const gr = g.createLinearGradient(tx - 95, 0, tx + 95, 0);
      gr.addColorStop(0, "rgba(110,82,48,0)");
      gr.addColorStop(0.5, "rgba(110,82,48,0.22)");
      gr.addColorStop(1, "rgba(110,82,48,0)");
      g.fillStyle = gr;
      g.fillRect(tx - 95, 0, 190, S);
    }
    for (let i = 0; i < 320; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 2, 5.5), d = r() < 0.45;
      g.fillStyle = d ? "rgba(110,85,55,0.45)" : "rgba(245,232,202,0.55)";
      g.beginPath();
      g.ellipse(x, y, rad, rad * 0.72, r() * 3, 0, TAU);
      g.fill();
    }
  });

export const cobbleHD = () => {
  const t = ctex("cobbleHD", 1024, 1024, (g, r) => {
    const S = 1024, N = 24, CH = S / N, J = 4;
    g.fillStyle = "#867967";
    g.fillRect(0, 0, S, S);
    const cols = ["#c4b6a0", "#b8aa93", "#cdc1ab", "#af9f88", "#c7baa3", "#bdb19b"];
    for (let row = 0; row < N; row++) {
      const y = row * CH;
      const ws: number[] = [];
      let sum = 0;
      while (sum < S) {
        const w = U(r, 48, 72);
        ws.push(w);
        sum += w;
      }
      const k = S / sum;
      let x = U(r, 0, 60);
      for (const w0 of ws) {
        const w = w0 * k, col = jit(r, pick(r, cols), 0.1, 6, 0.2), dy = U(r, -1.5, 1.5), rad = U(r, 7, 12);
        wrapX(S, x % S, w, (xx) => {
          const X = xx + J / 2, Y = y + J / 2 + dy, W = w - J, H = CH - J;
          rr(g, X, Y, W, H, rad);
          g.fillStyle = col;
          g.fill();
          g.save();
          rr(g, X, Y, W, H, rad);
          g.clip();
          const gr = g.createLinearGradient(X, Y, X + W * 0.6, Y + H);
          gr.addColorStop(0, "rgba(255,250,240,0.20)");
          gr.addColorStop(1, "rgba(70,58,45,0.16)");
          g.fillStyle = gr;
          g.fillRect(X, Y, W, H);
          g.restore();
        });
        x += w;
      }
    }
  });
  return t;
};

export const stoneHD = (key = "stoneHD") =>
  ctex(key, 1024, 1024, (g, r) => {
    const S = 1024, RH = 128, J = 7;
    const cols = ["#d6c4a8", "#cbb89c", "#decfb5", "#c2ae91", "#d0bea2"];
    g.fillStyle = "#96856e";
    g.fillRect(0, 0, S, S);
    for (let row = 0; row < S / RH; row++) {
      const y = row * RH;
      const ws: number[] = [];
      let sum = 0;
      while (sum < S) {
        const w = U(r, 200, 340);
        ws.push(w);
        sum += w;
      }
      const k = S / sum;
      let x = (row % 2) * 140 + U(r, 0, 60);
      for (const w0 of ws) {
        const w = w0 * k, col = jit(r, pick(r, cols), 0.1, 5, 0.16);
        wrapX(S, x % S, w, (xx) => {
          const X = xx + J / 2, Y = y + J / 2, BW = w - J, BH = RH - J;
          rr(g, X, Y, BW, BH, 5);
          g.fillStyle = col;
          g.fill();
          g.fillStyle = "rgba(255,252,245,0.22)";
          g.fillRect(X + 3, Y, BW - 6, 6);
          g.fillStyle = "rgba(70,55,45,0.14)";
          g.fillRect(X + 3, Y + BH - 5, BW - 6, 5);
        });
        x += w;
      }
    }
  });

export const roofHD = (col: string, slate = false) =>
  ctex("roofHD_" + col, 1024, 1024, (g, r) => {
    const S = 1024, C = 64, TW = slate ? 52 : 77;
    g.fillStyle = col;
    g.fillRect(0, 0, S, S);
    for (let row = 0; row < S / C; row++) {
      const y = row * C, off = ((row % 2) * TW) / 2 + U(r, -6, 6);
      const n = Math.ceil(S / TW) + 1;
      for (let i = 0; i < n; i++) {
        const x = i * TW - off, tone = U(r, -1, 1);
        const fill = tone > 0 ? `rgba(255,240,225,${0.1 * tone})` : `rgba(60,25,20,${-0.1 * tone})`;
        wrapX(S, x, TW, (xx) => {
          g.fillStyle = fill;
          g.fillRect(xx, y, TW, C);
          g.fillStyle = slate ? "rgba(20,25,35,0.25)" : "rgba(60,25,20,0.22)";
          g.fillRect(xx, y, 2, C);
        });
      }
      g.fillStyle = slate ? "rgba(220,230,245,0.18)" : "rgba(255,235,220,0.22)";
      g.fillRect(0, y + C - 9, S, 3);
      g.fillStyle = slate ? "rgba(15,20,30,0.32)" : "rgba(55,22,18,0.32)";
      g.fillRect(0, y + C - 5, S, 5);
    }
  });

export const facadeHD = (key: string, wm: number, hm: number, o: { wall: string; shutter: string; door?: boolean; timber?: boolean; brick?: boolean }) => {
  const PX = Math.min(72, 1024 / Math.max(wm, hm));
  const W = Math.round(wm * PX), H = Math.round(hm * PX), m = (v: number) => v * PX;
  return ctex("facHD_" + key, W, H, (g, r) => {
    if (o.brick) {
      g.fillStyle = "#e9d3b4";
      g.fillRect(0, 0, W, H);
      const bw = m(0.25), bh = m(0.085);
      for (let y = 0, row = 0; y < H; y += bh, row++)
        for (let x = (-(row % 2) * bw) / 2; x < W; x += bw) {
          g.fillStyle = brickCol(r);
          g.fillRect(x + 1, y + 1, bw - 2, bh - 2);
        }
    } else {
      g.fillStyle = o.wall;
      g.fillRect(0, 0, W, H);
      const n = Math.round((wm * hm) / 3) + 6;
      for (let i = 0; i < n; i++) {
        const light = r() > 0.5;
        blotch(g, U(r, 0, W), U(r, 0, H), m(U(r, 0.4, 1.5)), 1.5, light ? "255,255,255" : "120,90,60", light ? 0.07 : 0.05);
      }
    }
    const floors = Math.max(1, Math.floor(hm / 2.8));
    const nWin = Math.max(1, Math.floor(wm / 2.2));
    g.fillStyle = "rgba(70,55,45,0.28)";
    g.fillRect(0, H - m(0.45), W, m(0.45));
    const timberBeam = (x: number, y: number, w: number, h: number) => {
      g.fillStyle = "#6e4a30";
      g.fillRect(x, y, w, h);
      g.strokeStyle = "rgba(40,25,15,0.5)";
      g.lineWidth = 2;
      g.strokeRect(x + 1, y + 1, w - 2, h - 2);
    };
    if (o.timber) {
      const t = m(0.18);
      timberBeam(0, 0, t, H);
      timberBeam(W - t, 0, t, H);
      timberBeam(0, 0, W, t);
      for (let fl = 1; fl < floors; fl++) timberBeam(0, H - m(fl * 2.8) - t / 2, W, t);
      for (let i = 1; i < nWin; i++) timberBeam((i * W) / nWin - t / 2, 0, t, H - m(2.8));
    }
    for (let fl = 0; fl < floors; fl++)
      for (let i = 0; i < nWin; i++) {
        const cx = ((i + 0.5) * W) / nWin, by = H - m(fl * 2.8 + 0.9);
        if (o.door && fl === 0 && i === Math.floor(nWin / 2)) {
          const dw = m(1.1), dh = m(2.1);
          g.fillStyle = "#7a4a2c";
          g.beginPath();
          g.moveTo(cx - dw / 2, H);
          g.lineTo(cx - dw / 2, H - dh + dw / 2);
          g.arc(cx, H - dh + dw / 2, dw / 2, Math.PI, 0);
          g.lineTo(cx + dw / 2, H);
          g.closePath();
          g.fill();
          g.strokeStyle = "rgba(40,25,15,0.7)";
          g.lineWidth = 2;
          g.stroke();
          nail(g, cx + dw / 3, H - dh / 2, m(0.035), "#d9b04a");
          continue;
        }
        const ww = m(0.85), wh = m(1.25), x0 = cx - ww / 2, y0 = by - wh, tr = m(0.08), sw = m(0.45);
        for (const sx of [x0 - tr - sw - m(0.02), x0 + ww + tr + m(0.02)]) {
          g.fillStyle = o.shutter;
          g.fillRect(sx, y0, sw, wh);
          g.strokeStyle = "rgba(40,30,40,0.55)";
          g.lineWidth = 1.5;
          g.strokeRect(sx, y0, sw, wh);
        }
        g.fillStyle = "#f7f2e8";
        g.fillRect(x0 - tr, y0 - tr, ww + 2 * tr, wh + 2 * tr);
        const gl = g.createLinearGradient(0, y0, 0, y0 + wh);
        gl.addColorStop(0, "#8d9cdb");
        gl.addColorStop(1, "#5761a8");
        g.fillStyle = gl;
        g.fillRect(x0, y0, ww, wh);
        g.fillStyle = "#f7f2e8";
        g.fillRect(cx - m(0.02), y0, m(0.04), wh);
        g.fillRect(x0, y0 + wh * 0.45 - m(0.02), ww, m(0.04));
        g.strokeStyle = "rgba(60,45,40,0.6)";
        g.lineWidth = 1.5;
        g.strokeRect(x0 - tr, y0 - tr, ww + 2 * tr, wh + 2 * tr);
      }
  });
};

// ---------------- WWII painted textures ----------------
/** Olive-drab rubberized canvas skin for inflatable Sherman tanks: matte seams, rubber sheen, crisp white star */
export const tankOliveHD = (withStar = true) =>
  ctex("tankOlive_" + (withStar ? "star" : "plain"), 512, 512, (g, r) => {
    g.fillStyle = "#627347";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 24; i++) {
      const light = r() > 0.5;
      blotch(g, U(r, 0, 512), U(r, 0, 512), U(r, 40, 120), 1.4, light ? "135,155,95" : "60,72,40", 0.22);
    }
    // vulcanized rubber panel seams
    g.strokeStyle = "rgba(32,42,22,0.55)";
    g.lineWidth = 4;
    for (const p of [128, 256, 384]) {
      g.beginPath();
      g.moveTo(0, p);
      g.lineTo(512, p);
      g.stroke();
      g.strokeStyle = "rgba(180,200,130,0.18)";
      g.beginPath();
      g.moveTo(0, p + 4);
      g.lineTo(512, p + 4);
      g.stroke();
      g.strokeStyle = "rgba(32,42,22,0.55)";
    }
    if (withStar) {
      // Allied 5-point stencil star
      const cx = 256, cy = 256, ro = 84, ri = 34;
      g.fillStyle = "#f2eee2";
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? ro : ri;
        const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fill();
      g.strokeStyle = "rgba(40,50,25,0.45)";
      g.lineWidth = 4;
      g.stroke();
    }
  });

/** Panzer dark steel grey with rivets and clean geometric cross emblem */
export const panzerGreyHD = (withMark = true) =>
  ctex("panzerGrey_" + (withMark ? "mark" : "plain"), 512, 512, (g, r) => {
    g.fillStyle = "#555d68";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 20; i++) {
      blotch(g, U(r, 0, 512), U(r, 0, 512), U(r, 40, 110), 1.3, r() > 0.5 ? "120,130,145" : "45,50,60", 0.22);
    }
    g.strokeStyle = "rgba(25,28,36,0.6)";
    g.lineWidth = 5;
    g.strokeRect(12, 12, 488, 488);
    for (let x = 36; x <= 476; x += 44) {
      nail(g, x, 28, 5, "#333842");
      nail(g, x, 484, 5, "#333842");
    }
    if (withMark) {
      // clean geometric cross (historical Wehrmacht vehicle marking style)
      const cx = 256, cy = 256;
      g.fillStyle = "#eceae2";
      g.fillRect(cx - 72, cy - 22, 144, 44);
      g.fillRect(cx - 22, cy - 72, 44, 144);
      g.fillStyle = "#22252c";
      g.fillRect(cx - 60, cy - 12, 120, 24);
      g.fillRect(cx - 12, cy - 60, 24, 120);
    }
  });

/** Tank rubber/steel treads */
export const treadsHD = () =>
  ctex("treadsHD", 256, 512, (g) => {
    g.fillStyle = "#33363c";
    g.fillRect(0, 0, 256, 512);
    for (let y = 0; y < 512; y += 32) {
      g.fillStyle = "#484c54";
      g.fillRect(10, y + 4, 236, 20);
      g.fillStyle = "#1f2228";
      g.fillRect(0, y + 26, 256, 6);
    }
  });

/** Burlap camo netting with holes (alphaTest) */
export const camoNetHD = () =>
  ctex("camoNetHD", 512, 512, (g, r) => {
    g.clearRect(0, 0, 512, 512);
    g.strokeStyle = "#5c5338";
    g.lineWidth = 8;
    for (let i = 0; i <= 512; i += 32) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 512);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i);
      g.lineTo(512, i);
      g.stroke();
    }
    const cols = ["#6e7d46", "#8b7a4a", "#4d5e34", "#9e8d5c", "#58683a"];
    for (let i = 0; i < 160; i++) {
      g.fillStyle = pick(r, cols);
      g.save();
      g.translate(r() * 512, r() * 512);
      g.rotate(r() * Math.PI);
      g.fillRect(-16, -9, 32 + r() * 14, 18);
      g.restore();
    }
  });

/** Archive vault heavy oak planks with iron bands */
export const vaultWoodHD = () =>
  ctex("vaultWoodHD", 512, 512, (g, r) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = pick(r, ["#7c5234", "#6e472d", "#855a3b", "#754d31"]);
      g.fillRect(0, i * 64, 512, 64);
      g.fillStyle = "#362012";
      g.fillRect(0, i * 64, 512, 4);
      for (let k = 0; k < 5; k++) {
        g.strokeStyle = "rgba(45,22,10,0.28)";
        g.lineWidth = 2;
        const y = i * 64 + 10 + r() * 44;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(170, y + 5, 340, y - 5, 512, y);
        g.stroke();
      }
    }
    // iron reinforcement straps
    g.fillStyle = "#3c404a";
    g.fillRect(0, 48, 512, 34);
    g.fillRect(0, 430, 512, 34);
    for (let x = 28; x < 512; x += 56) {
      nail(g, x, 65, 7, "#20232a");
      nail(g, x, 447, 7, "#20232a");
    }
  });

/** Text-free bold red archive wax seal (padlock icon inside concentric rings) */
export const redSealHD = () =>
  ctex("redSealHD", 512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    const cx = 256, cy = 256;
    // scalloped wax badge
    g.fillStyle = "#b82e2e";
    g.beginPath();
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * TAU;
      const rad = i % 2 === 0 ? 228 : 210;
      const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
    g.lineWidth = 12;
    g.strokeStyle = "#6e1717";
    g.stroke();
    g.beginPath();
    g.arc(cx, cy, 178, 0, TAU);
    g.lineWidth = 10;
    g.strokeStyle = "#f4d27a";
    g.stroke();
    // crisp yellow keyhole emblem (no text!)
    g.fillStyle = "#f4d27a";
    g.beginPath();
    g.arc(cx, cy - 26, 46, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(cx - 22, cy - 10);
    g.lineTo(cx + 22, cy - 10);
    g.lineTo(cx + 40, cy + 96);
    g.lineTo(cx - 40, cy + 96);
    g.closePath();
    g.fill();
  });

export const cloudHD = (seed: number, pal: { lit: string; mid: string; shade: string }) =>
  ctex(`cloudHD_${pal.lit}_${seed}`, 1024, 512, (g) => {
    const r = rng(seed * 7919 + 17);
    const W = 1024, H = 512, base = 400;
    const n = 6 + Math.floor(r() * 4);
    const lobes: { x: number; y: number; r: number }[] = [];
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const rad = (60 + 110 * Math.sin(Math.PI * t) ** 0.8) * U(r, 0.75, 1.15);
      lobes.push({ x: 150 + t * 724 + U(r, -30, 30), y: base - rad * U(r, 0.35, 0.65), r: rad });
    }
    for (let i = 0; i < Math.floor(n / 2); i++) {
      const t = U(r, 0.25, 0.75), rad = U(r, 60, 110);
      lobes.push({ x: 150 + t * 724, y: base - 150 - rad * U(r, 0.3, 0.7), r: rad });
    }
    const layer = (dx: number, dy: number, k: number, col: string, blur: number) => {
      g.save();
      g.filter = `blur(${blur}px)`;
      g.fillStyle = col;
      g.beginPath();
      for (const l of lobes) {
        const x = l.x + dx * l.r, y = l.y + dy * l.r;
        g.moveTo(x + l.r * k, y);
        g.arc(x, y, l.r * k, 0, TAU);
      }
      g.fill();
      g.restore();
    };
    layer(0, 0, 1.0, pal.shade, 6);
    layer(-0.04, -0.12, 0.9, pal.mid, 8);
    layer(-0.1, -0.26, 0.72, pal.lit, 10);
    g.globalCompositeOperation = "destination-in";
    const m = g.createLinearGradient(0, base - 18, 0, base + 6);
    m.addColorStop(0, "rgba(0,0,0,1)");
    m.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = m;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over";
  });

/** Striped French cafe / boulangerie fabric awning */
export const awningHD = (c1 = "#c9473a", c2 = "#f5ecd7") =>
  ctex(`awning_${c1}_${c2}`, 512, 256, (g) => {
    const sw = 64;
    for (let x = 0; x < 512; x += sw) {
      g.fillStyle = (x / sw) % 2 === 0 ? c1 : c2;
      g.fillRect(x, 0, sw, 256);
    }
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "rgba(255,250,240,0.18)");
    gr.addColorStop(0.85, "rgba(40,20,15,0.12)");
    gr.addColorStop(1, "rgba(40,20,15,0.3)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 256);
  });

/** WWII stenciled wooden military supply crate */
export const crateWoodHD = () =>
  ctex("crateWoodHD", 512, 512, (g, r) => {
    g.fillStyle = "#a67e4c";
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      g.fillStyle = jit(r, "#9e7745", 0.08, 4, 0.1);
      g.fillRect(0, y + 3, 512, 58);
      g.fillStyle = "#5c3f22";
      g.fillRect(0, y, 512, 4);
    }
    // Outer frame battens + diagonal brace
    g.strokeStyle = "#7a5832";
    g.lineWidth = 42;
    g.strokeRect(21, 21, 470, 470);
    g.beginPath();
    g.moveTo(42, 42);
    g.lineTo(470, 470);
    g.lineWidth = 34;
    g.stroke();
    // Stencil star + stripe
    g.fillStyle = "rgba(240,225,165,0.75)";
    g.fillRect(140, 224, 232, 18);
    g.fillRect(175, 258, 162, 12);
    for (const [nx, ny] of [[24, 24], [488, 24], [24, 488], [488, 488]]) nail(g, nx, ny, 7, "#3a2514");
  });

/** Woven burlap sandbag texture */
export const sandbagHD = () =>
  ctex("sandbagHD", 256, 256, (g, r) => {
    g.fillStyle = "#c9b386";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(110,88,52,0.22)";
    g.lineWidth = 2;
    for (let i = 0; i < 256; i += 8) {
      g.beginPath();
      g.moveTo(i, 0); g.lineTo(i, 256);
      g.moveTo(0, i); g.lineTo(256, i);
      g.stroke();
    }
    for (let i = 0; i < 12; i++) blotch(g, U(r, 0, 256), U(r, 0, 256), U(r, 25, 60), 1.3, "130,105,65", 0.16);
  });

/** German WWII recon aircraft wing with crisp Balkenkreuz emblem */
export const planeWingHD = () =>
  ctex("planeWingHD", 1024, 512, (g, r) => {
    g.fillStyle = "#5c6760";
    g.fillRect(0, 0, 1024, 512);
    // Splinter camouflage patches
    g.fillStyle = "#48534c";
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(340, 0); g.lineTo(240, 512); g.lineTo(0, 512);
    g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(640, 0); g.lineTo(1024, 0); g.lineTo(1024, 340); g.lineTo(760, 512);
    g.closePath(); g.fill();
    // Subtle panel ribs
    g.strokeStyle = "rgba(25,30,28,0.28)";
    g.lineWidth = 4;
    for (let x = 64; x < 1024; x += 64) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
    }
    // Crisp Balkenkreuz (Iron Cross markings) on left & right wing tips
    for (const cx of [175, 849]) {
      const cy = 256;
      g.fillStyle = "#f4f2eb";
      g.fillRect(cx - 86, cy - 28, 172, 56);
      g.fillRect(cx - 28, cy - 86, 56, 172);
      g.fillStyle = "#1d2026";
      g.fillRect(cx - 72, cy - 16, 144, 32);
      g.fillRect(cx - 16, cy - 72, 32, 144);
    }
    for (let i = 0; i < 20; i++) blotch(g, U(r, 0, 1024), U(r, 0, 512), U(r, 40, 110), 1.4, "255,255,255", 0.05);
  });

/** Painter's easel canvas showing a comical hand-drawn tank blueprint */
export const blueprintCanvasHD = () =>
  ctex("blueprintCanvasHD", 512, 512, (g) => {
    g.fillStyle = "#f4ead2";
    g.fillRect(0, 0, 512, 512);
    // Faint drafting grid
    g.strokeStyle = "rgba(80,120,175,0.22)";
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 32) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    // Cute painted olive Sherman tank sketch
    g.fillStyle = "#6c8446";
    g.strokeStyle = "#241726";
    g.lineWidth = 10;
    rr(g, 90, 260, 320, 95, 18); g.fill(); g.stroke();
    rr(g, 155, 170, 165, 95, 28); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(320, 212); g.lineTo(445, 206); g.lineWidth = 18; g.stroke();
    // Balloon string & puff arrow!
    g.fillStyle = "#3a4048";
    rr(g, 76, 338, 348, 62, 30); g.fill(); g.stroke();
    // Red crayon circle + white star
    g.fillStyle = "#f5f2e6";
    g.beginPath(); g.arc(240, 306, 18, 0, TAU); g.fill();
    g.strokeStyle = "#d44235";
    g.lineWidth = 8;
    g.beginPath(); g.arc(240, 260, 155, 0.2, TAU - 0.1); g.stroke();
  });

/** Intelligence corkboard with red-string evidence pins (Confirmation Bias stage!) */
export const evidenceBoardHD = () =>
  ctex("evidenceBoardHD", 1024, 512, (g, r) => {
    g.fillStyle = "#b88a58";
    g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 40; i++) blotch(g, U(r, 0, 1024), U(r, 0, 512), U(r, 30, 90), 1.4, "130,85,40", 0.14);
    g.strokeStyle = "#5c3a1e";
    g.lineWidth = 28;
    g.strokeRect(14, 14, 996, 484);
    const cards: [number, number, number, number, number][] = [
      [140, 120, 150, 110, -0.08], [410, 100, 175, 125, 0.06], [710, 125, 165, 115, -0.05],
      [220, 320, 160, 110, 0.09], [560, 310, 185, 120, -0.07], [835, 325, 130, 105, 0.08],
    ];
    for (const [cx, cy, cw, ch, rot] of cards) {
      g.save();
      g.translate(cx, cy);
      g.rotate(rot);
      g.fillStyle = "#f7f0dc";
      g.fillRect(-cw / 2, -ch / 2, cw, ch);
      g.strokeStyle = "#241726";
      g.lineWidth = 5;
      g.strokeRect(-cw / 2, -ch / 2, cw, ch);
      // Simple tank/radar doodle on card
      g.fillStyle = "#5f7044";
      g.fillRect(-cw * 0.28, -ch * 0.06, cw * 0.52, ch * 0.28);
      g.fillRect(-cw * 0.14, -ch * 0.26, cw * 0.26, ch * 0.22);
      g.restore();
    }
    // Dramatic red yarn lines connecting pins
    g.strokeStyle = "#d9322c";
    g.lineWidth = 6;
    const links = [[0, 1], [1, 2], [0, 3], [1, 4], [3, 4], [2, 4], [4, 5], [1, 3]];
    for (const [a, b] of links) {
      g.beginPath();
      g.moveTo(cards[a][0], cards[a][1] - 35);
      g.lineTo(cards[b][0], cards[b][1] - 35);
      g.stroke();
    }
    for (const [cx, cy] of cards) {
      g.fillStyle = "#e8342e";
      g.beginPath(); g.arc(cx, cy - 35, 11, 0, TAU); g.fill();
      g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke();
    }
  });

/** Translucent spinning propeller motion-blur disc */
export const propBlurHD = () =>
  ctex("propBlurHD", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    const cx = 128, cy = 128;
    const gr = g.createRadialGradient(cx, cy, 10, cx, cy, 118);
    gr.addColorStop(0, "rgba(40,45,55,0.45)");
    gr.addColorStop(0.75, "rgba(60,65,78,0.22)");
    gr.addColorStop(0.92, "rgba(245,215,90,0.45)");
    gr.addColorStop(1, "rgba(40,45,55,0)");
    g.fillStyle = gr;
    g.beginPath(); g.arc(cx, cy, 118, 0, TAU); g.fill();
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate(cx, cy);
      g.rotate((i * Math.PI) / 2 + 0.3);
      g.fillStyle = "rgba(35,38,46,0.32)";
      g.beginPath();
      g.moveTo(0, 0); g.arc(0, 0, 114, -0.14, 0.14); g.closePath();
      g.fill();
      g.restore();
    }
  });

/** Classic manila classified dossier folder (flying out of 1996 Archive Vault!) */
export const manilaFolderHD = () =>
  ctex("manilaFolderHD", 256, 320, (g) => {
    g.fillStyle = "#e8cc8c";
    g.fillRect(0, 0, 256, 320);
    g.strokeStyle = "#241726";
    g.lineWidth = 10;
    g.strokeRect(5, 5, 246, 310);
    g.fillStyle = "#c94238";
    g.fillRect(42, 48, 172, 34);
    g.fillStyle = "#3a3532";
    for (let y = 118; y <= 248; y += 28) g.fillRect(36, y, 184 - (y % 3) * 18, 10);
  });

/** Vintage flip-calendar page (red header + bold year numeral) fluttering off during 50-year secret */
export const calendarPageHD = (year: string) =>
  ctex(`calPage_${year}`, 256, 300, (g) => {
    g.fillStyle = "#fbf4e2";
    g.fillRect(0, 0, 256, 300);
    g.fillStyle = "#c93b32";
    g.fillRect(0, 0, 256, 74);
    // Binder holes
    g.fillStyle = "#241726";
    g.beginPath(); g.arc(64, 37, 11, 0, TAU); g.arc(192, 37, 11, 0, TAU); g.fill();
    g.strokeStyle = "#241726";
    g.lineWidth = 10;
    g.strokeRect(5, 5, 246, 290);
    g.fillStyle = "#241726";
    g.font = "900 84px 'Arial Black', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(year, 128, 188);
  });

/** Cartoon cobweb alpha texture for 50-year dusty vault corner */
export const cobwebHD = () =>
  ctex("cobwebHD", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(240, 238, 248, 0.85)";
    g.lineWidth = 4;
    for (let i = 0; i <= 5; i++) {
      const a = (i / 5) * (Math.PI / 2);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 245, Math.sin(a) * 245); g.stroke();
    }
    for (const rad of [55, 105, 158, 212]) {
      g.beginPath();
      for (let i = 0; i <= 5; i++) {
        const a = (i / 5) * (Math.PI / 2);
        const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
        if (i === 0) g.moveTo(px, py);
        else {
          const am = ((i - 0.5) / 5) * (Math.PI / 2);
          g.quadraticCurveTo(Math.cos(am) * rad * 0.86, Math.sin(am) * rad * 0.86, px, py);
        }
      }
      g.stroke();
    }
  });
