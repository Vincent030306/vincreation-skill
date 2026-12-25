// Procedural 60.000s Stereo 44.1kHz Analog Horror Soundscape for "WARD B â€” TAPE 04 (1998)"
// Zero external dependencies â€” writes public/audio/ward-b-horror.wav synchronized to every scare beat!
import fs from "fs";
import path from "path";

const SR = 44100;
const DUR = 60.0;
const N = Math.floor(SR * DUR);
const L = new Float32Array(N);
const R = new Float32Array(N);

let seed = 19981104;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;

function addStereo(startSec, durSec, fn) {
  const i0 = Math.max(0, Math.floor(startSec * SR));
  const i1 = Math.min(N, Math.floor((startSec + durSec) * SR));
  for (let i = i0; i < i1; i++) {
    const lt = (i - i0) / SR;
    const [vl, vr] = fn(lt, durSec, i / SR);
    L[i] += vl;
    R[i] += vr;
  }
}

// 1. Continuous 1998 VHS Tape Hiss + 60Hz Institutional Fluorescent Hum (subtle, warm analog floor)
let lpL = 0, lpR = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const nL = rnd(), nR = rnd();
  lpL = lpL * 0.65 + nL * 0.35;
  lpR = lpR * 0.65 + nR * 0.35;
  const hissGain = t > 58.6 ? 0.015 : 0.032;
  const humGain = t > 5.5 && t < 57.5 && !(t > 29.1 && t < 29.85) ? 0.034 : 0.008;
  const hum = (Math.sin(2 * Math.PI * 60 * t) * 0.65 + Math.sin(2 * Math.PI * 120 * t) * 0.35) * humGain;
  // Dark hospital abyssal room-tone drone
  const drone = Math.sin(2 * Math.PI * 38 * t + Math.sin(t * 0.35) * 1.4) * (t > 5.5 && t < 57.5 ? 0.065 : 0.02);
  L[i] += lpL * hissGain + hum + drone;
  R[i] += lpR * hissGain + hum + drone;
}

// 2. VCR Mechanical Play Click & Static Burst (0.05s, 2.15s, 5.35s)
function addStaticBurst(t0, dur, amp) {
  addStereo(t0, dur, (lt, d) => {
    const env = Math.sin((lt / d) * Math.PI);
    const v = rnd() * amp * env;
    return [v, v * 0.92 + rnd() * amp * 0.15 * env];
  });
}
addStaticBurst(0.05, 0.25, 0.28);
addStaticBurst(2.05, 0.32, 0.35);
addStaticBurst(5.25, 0.42, 0.45);

// 3. Synced Footsteps on Wet Hospital Tile (Act 2 slow walk, Act 3 corridor walk, Act 5 hurry, Act 6 frantic sprint!)
function addFootstep(t0, amp, pan = 0) {
  addStereo(t0, 0.14, (lt) => {
    const env = Math.exp(-lt * 34);
    const thud = Math.sin(2 * Math.PI * (85 - lt * 220) * lt) * 0.65 + rnd() * 0.35 * Math.exp(-lt * 65);
    const v = thud * amp * env;
    return [v * (1 - Math.max(0, pan)), v * (1 + Math.min(0, pan))];
  });
}
for (let t = 6.0; t < 13.4; t += 0.62) addFootstep(t, 0.18, (Math.round(t * 10) % 2 ? -0.15 : 0.15));
for (let t = 14.3; t < 23.6; t += 0.56) addFootstep(t, 0.21, (Math.round(t * 10) % 2 ? -0.18 : 0.18));
for (let t = 32.8; t < 36.2; t += 0.46) addFootstep(t, 0.22, 0.1);
for (let t = 44.3; t < 48.9; t += 0.24) addFootstep(t, 0.34, (Math.round(t * 20) % 2 ? -0.25 : 0.25));

// 4. Rusted Ward B Steel Door Creaking Open On Its Own (10.2s - 13.5s)
addStereo(10.2, 3.3, (lt, d) => {
  const env = Math.sin((lt / d) * Math.PI) * (0.65 + 0.35 * Math.sin(lt * 19));
  const freq = 265 + Math.sin(lt * 2.4) * 58 + Math.sin(lt * 11) * 14;
  const s = (Math.sin(2 * Math.PI * freq * lt) + 0.45 * Math.sin(2 * Math.PI * freq * 2.03 * lt)) * 0.14 * env;
  return [s * 0.7, s * 1.15];
});

// 5. Rising Sub-Bass Dread & High Eerie Tinnitus Ring during Act 4 Live 2.8x Zoom (24.2s - 29.1s)
addStereo(24.2, 4.9, (lt, d) => {
  const p = lt / d;
  const sub = Math.sin(2 * Math.PI * (42 + p * 18) * lt) * (0.12 + p * 0.32);
  const ring = Math.sin(2 * Math.PI * 1980 * lt) * p * p * 0.065;
  const beat = Math.pow(Math.max(0, Math.sin(lt * 6.5)), 8) * 0.18 * p;
  return [sub + ring + beat, sub - ring * 0.7 + beat];
});

// 6. Fluorescent Tube Explosion / Blackout POP & Violent VHS Tracking Tear (29.1s - 29.85s)
addStereo(29.1, 0.75, (lt) => {
  const pop = Math.exp(-lt * 22) * (Math.sin(2 * Math.PI * 140 * lt) * 0.55 + rnd() * 0.65);
  const tear = Math.exp(-lt * 3.5) * rnd() * 0.38;
  return [pop + tear, pop * 0.9 + tear];
});

// 7. Room 204 CRT Surveillance Hum & Eerie Motion-Alert Beep (36.5s - 40.9s)
for (const bt of [37.4, 38.6, 39.8]) {
  addStereo(bt, 0.16, (lt) => {
    const env = Math.exp(-lt * 18);
    const v = Math.sin(2 * Math.PI * 1420 * lt) * 0.14 * env;
    return [v, v];
  });
}

// 8. ACT 6 WINDOW SLAM SCARE AT 41.52s!! (Massive low-end glass slam + static rip!)
addStereo(41.5, 0.65, (lt) => {
  const slam = Math.exp(-lt * 14) * (Math.sin(2 * Math.PI * 62 * lt) * 0.78 + rnd() * 0.62);
  const screech = Math.exp(-lt * 5.5) * Math.sin(2 * Math.PI * (780 - lt * 220) * lt) * 0.24;
  return [slam + screech, slam + screech * 0.9];
});
addStaticBurst(41.48, 0.55, 0.42);

// 9. Spinning Red Emergency Alarm Klaxon & Frantic Heartbeat Sprint (41.6s - 52.0s)
addStereo(41.7, 10.2, (lt) => {
  const pulse = 0.5 + 0.5 * Math.sin(lt * 11.5);
  const klaxFreq = 440 + pulse * 190;
  const klax = Math.sin(2 * Math.PI * klaxFreq * lt) * 0.085 * pulse;
  const hb = (Math.pow(Math.max(0, Math.sin(lt * 12.2)), 14) + Math.pow(Math.max(0, Math.sin(lt * 12.2 - 0.85)), 16) * 0.7) * 0.28;
  return [klax * 0.85 + hb, klax * 1.1 + hb];
});

// 10. Chained Dead-End Gate Metallic Rattle (49.1s - 51.2s)
addStereo(49.1, 2.1, (lt, d) => {
  const env = Math.sin((lt / d) * Math.PI);
  const clank = (Math.sin(2 * Math.PI * 840 * lt) + Math.sin(2 * Math.PI * 1310 * lt) * 0.6 + rnd() * 0.8) * Math.pow(Math.abs(Math.sin(lt * 19)), 4) * 0.24 * env;
  return [clank, clank * 0.9];
});

// 11. Sequential Fluorescent Lights Clicking OFF One by One (52.2, 52.7, 53.2, 53.7, 54.2s)
for (const ct of [52.2, 52.7, 53.2, 53.7, 54.2]) {
  addStereo(ct, 0.09, (lt) => {
    const v = Math.exp(-lt * 65) * (Math.sin(2 * Math.PI * 320 * lt) * 0.45 + rnd() * 0.55) * 0.45;
    return [v, v];
  });
}

// 12. FINAL ENTITY LUNGE STINGER + STATIC SCREAM (54.7s - 55.6s) + Dropped Camcorder Clatter (55.6s) + VCR STOP CLUNK (57.5s)
addStereo(54.7, 0.92, (lt, d) => {
  const p = lt / d;
  const screech = (Math.sin(2 * Math.PI * (340 + p * 620) * lt) * 0.42 + Math.sin(2 * Math.PI * (517 + p * 900) * lt) * 0.34 + rnd() * 0.55) * (0.25 + p * 0.75);
  return [screech * 0.65, screech * 0.65];
});
addStereo(55.55, 0.42, (lt) => {
  const clatter = Math.exp(-lt * 16) * (Math.sin(2 * Math.PI * 110 * lt) * 0.55 + rnd() * 0.52) * 0.55;
  return [clatter, clatter * 0.85];
});
addStaticBurst(57.25, 0.48, 0.55);
// Mechanical VCR Tape Stop Clunk at 57.5s
addStereo(57.5, 0.18, (lt) => {
  const v = Math.exp(-lt * 38) * Math.sin(2 * Math.PI * 95 * lt) * 0.52;
  return [v, v];
});

// Soft-clip master limiter & encode 16-bit PCM Stereo WAV
const outPath = "public/audio/ward-b-horror.wav";
fs.mkdirSync(path.dirname(outPath), { recursive: true });
const dataBytes = N * 4;
const buf = Buffer.alloc(44 + dataBytes);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + dataBytes, 4);
buf.write("WAVE", 8);
buf.write("fmt ", 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); // PCM
buf.writeUInt16LE(2, 22); // Stereo
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(dataBytes, 40);

let off = 44;
for (let i = 0; i < N; i++) {
  const sl = Math.tanh(L[i] * 0.92);
  const sr = Math.tanh(R[i] * 0.92);
  buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(sl * 32767))), off);
  buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(sr * 32767))), off + 2);
  off += 4;
}
fs.writeFileSync(outPath, buf);
console.log(`WROTE ${outPath} (${(buf.length / 1024 / 1024).toFixed(2)} MB, ${DUR.toFixed(1)}s stereo 44.1kHz)`);

