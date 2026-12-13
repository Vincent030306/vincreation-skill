// Ghost Army timeline (3120 frames = 104.000 s @ 30 fps) timed precisely to voice/words.json.
// 16 distinct shots across 5 Normandy zones, continuous slow push-ins, smooth camera glides,
// strategic hard cuts, 7-frame impact kicks, thin-lens DOF table, and 4-frame post-hook white flash.
import { LightName } from "./lights";

export const FPS = 30;
export const TOTAL = 3120; // 104.000 s (audio is 103.967 s)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const glide = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};

// ---------------- key story timestamps (seconds, synced to voice/words.json) ----------------
export const HOOK_POKE = 5.40;       // "cuma pakai BALON!" (f162)
export const HOOK_FLOAT = 7.90;      // "Iya, balon karet!" (f237)
export const FLASH_AT = 280;         // 9.33 s white flash after hook
export const INFLATE_START = 29.10;  // "meniup tank Sherman..." (f873)
export const INFLATE_END = 31.60;    // plump bounce complete (f948)
export const AHA_AT = 45.95;         // "'Aha!'" lightbulb burst (f1378)
export const GOSSIP_AHA = 84.95;     // "langsung yakin 100%!" (f2548)
export const VAULT_SLAM = 92.60;     // "dikunci rapat" padlock slam (f2778)
export const VAULT_OPEN = 96.25;     // "sampai 1996!" padlock pop (f2887)

// ---------------- shots ----------------
export type ShotDef = {
  id: number;
  a: number;
  b: number;
  light: LightName;
  sunAz?: number;
  sunEl?: number;
};

export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 280, light: "day", sunAz: 65, sunEl: 46 },          // Hook: fierce tank -> deflated balloon
  { id: 2, a: 280, b: 540, light: "day", sunAz: 105, sunEl: 45 },       // 1944 Normandy Ghost Army camp establishing
  { id: 3, a: 540, b: 755, light: "day", sunAz: 72, sunEl: 48 },        // Not elite/sniper -> painter, designer, actor, sound
  { id: 4, a: 755, b: 963, light: "day", sunAz: 78, sunEl: 46 },        // Fake giant army -> compressor inflating tank
  { id: 5, a: 963, b: 1150, light: "day", sunAz: 65, sunEl: 48 },       // 4 GIs lifting 30-ton tank past French villagers
  { id: 6, a: 1150, b: 1296, light: "day", sunAz: 70, sunEl: 44 },      // Sloppy crooked camo netting
  { id: 7, a: 1296, b: 1460, light: "golden", sunAz: 15, sunEl: 12 },   // German recon plane + "Aha!" lightbulb
  { id: 8, a: 1460, b: 1520, light: "golden", sunAz: 105, sunEl: 16 },   // Deadpan rubber tank valve hiss ("cuma angin!")
  { id: 9, a: 1520, b: 1742, light: "night", sunAz: 48, sunEl: 34 },    // Night 500W speaker trucks blasting 24 km
  { id: 10, a: 1742, b: 1858, light: "night", sunAz: 55, sunEl: 36 },   // Night fake Morse radio tent & tower
  { id: 11, a: 1858, b: 2000, light: "golden", sunAz: 30, sunEl: 14 },  // 20+ ops 400m from German Panzers
  { id: 12, a: 2000, b: 2196, light: "golden", sunAz: 22, sunEl: 12 },  // German tanks turn away / GIs with brush & pump
  { id: 13, a: 2196, b: 2595, light: "night", sunAz: 45, sunEl: 36 },   // Confirmation bias magnifier -> gossiping corner
  { id: 14, a: 2595, b: 2725, light: "golden", sunAz: 18, sunEl: 13 },  // 25,000 Allied lives saved triumph march
  { id: 15, a: 2725, b: 2928, light: "day", sunAz: 62, sunEl: 42 },     // Locked secret 50 years -> pops open 1996
  { id: 16, a: 2928, b: TOTAL, light: "day", sunAz: 75, sunEl: 48 },    // Clueless family -> balloon tank floats to sky
];

export const XFADE: Record<number, number> = {
  7: 8,
  9: 8,
  11: 8,
  13: 8,
  14: 8,
  15: 8,
  16: 8,
};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) {
      return [
        { id: s.id - 1, alpha: 1 },
        { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) },
      ];
    }
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera engine ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };

const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * k, a.pos[1] + (b.pos[1] - a.pos[1]) * k, a.pos[2] + (b.pos[2] - a.pos[2]) * k],
  look: [a.look[0] + (b.look[0] - a.look[0]) * k, a.look[1] + (b.look[1] - a.look[1]) * k, a.look[2] + (b.look[2] - a.look[2]) * k],
  fov: a.fov + (b.fov - a.fov) * k,
  roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixCam(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 30) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) {
    for (let i = 0; i < Math.min(x, n); i++) {
      s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
    }
  }
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot => ({
  pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k],
  look,
  ...rest,
});
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot => ({
  pos,
  look,
  fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k),
  ...rest,
});
const orbit = (center: V3, r: number, az: number, y: number, look: V3, rest: Partial<Cam> = {}): Shot => ({
  pos: [center[0] + Math.sin(az) * r, y, center[2] + Math.cos(az) * r],
  look,
  ...rest,
});
const lerp3 = (a: V3, b: V3, u: number): V3 => [
  a[0] + (b[0] - a[0]) * u,
  a[1] + (b[1] - a[1]) * u,
  a[2] + (b[2] - a[2]) * u,
];
const crane = (posA: V3, posB: V3, lookA: V3, lookB: V3, arcY: number, u: number, rest: Partial<Cam> = {}): Shot => {
  const g = glide(u);
  const p = lerp3(posA, posB, g);
  p[1] += Math.sin(Math.PI * g) * arcY;
  return { pos: p, look: lerp3(lookA, lookB, g), ...rest };
};

// ---- per-shot DYNAMIC camera choreography (subtitle-safe upper-middle framing + 3D orbits, cranes & whip-pans!) ----
const CAMS: Record<number, Key[]> = {
  // Shot 1: Hook — Village Hero Orbit -> FAST CUTAWAY to fierce German Panzers (f72..154) -> Pin-Poke Slapstick & Float!
  1: [
    {
      f: 0,
      s: (f) => {
        const u = clamp01(f / 72);
        const az = 0.52 - glide(u) * 0.65;
        return orbit([0, 0, 0], 11.2 - 1.2 * u, az, 2.25 - 0.3 * u, [0.1, 1.05, 0], { fov: 44 - 2 * u, roll: -0.025 + 0.04 * u });
      },
    },
    {
      f: 72,
      cut: true,
      s: (f) => {
        // Dramatic low-angle cutaway to Zone C fierce German Panzer column & stern monocle General!
        const u = clamp01((f - 72) / 82);
        return crane([-84.5, 2.1, -76.5], [-86.8, 3.2, -79.5], [-93.5, 1.15, -85.5], [-94.5, 1.25, -87.0], 0.3, u, { fov: 42 - 3 * u, roll: 0.045 - 0.03 * u });
      },
    },
    {
      f: 154,
      cut: true,
      s: (f) => {
        const u = clamp01((f - 154) / 79);
        const az = -0.18 + glide(u) * 0.52; // Frames BOTH poking painter AND leaping shocked German scouts!
        return orbit([0.1, 0, 0], 14.8 - 1.1 * u, az, 2.05 + 0.3 * u, [0.1, 1.05, 0], { fov: 46 - 2 * u, roll: -0.032 });
      },
    },
    {
      f: 233,
      dur: 14,
      s: (f) => {
        const u = clamp01((f - 233) / 47);
        const g = glide(u);
        return orbit([0, 0, 0], 11.4 + 0.8 * g, 0.35 + 0.25 * g, 1.8 + 1.4 * g, [-0.2 * g, 1.8 + 3.4 * g, 0], { fov: 44 + 3 * g, roll: 0.04 * g });
      },
    },
  ],

  // Shot 2: 1944 Normandy Ghost Army Camp ([24, 0, -86]) — dramatic swooping aerial crane dive -> low-angle rank glide!
  2: [
    {
      f: 280,
      s: (f) => {
        const u = clamp01((f - 280) / 170);
        return crane([48, 18.5, -50], [28, 4.0, -64], [24, 1.6, -88], [24, 1.2, -80], -2.8, u, { fov: 45 - 3 * glide(u), roll: -0.02 + 0.04 * glide(u) });
      },
    },
    {
      f: 450,
      dur: 24,
      s: (f) => {
        const u = clamp01((f - 450) / 90);
        return crane([28, 2.3, -68], [21.5, 1.75, -69.5], [25, 1.05, -76.5], [22.8, 1.05, -76.5], 0.4, u, { fov: 40 - 2 * u, roll: -0.035 });
      },
    },
  ],

  // Shot 3: Not elite/sniper -> Energetic whip-pan & Dutch-angle punch across all 4 misfit specialists!
  3: [
    { f: 540, s: (f) => dolly([15.2, 1.55, -64.4], [15.2, 1.05, -70], pushK(f, 540, 0.0028), { fov: 38, roll: -0.04 }) },
    { f: 622, dur: 14, s: (f) => dolly([19.8, 1.55, -65.0], [19.8, 1.05, -70], pushK(f, 622, 0.0032, 0.007, 16), { fov: 38, roll: 0.042 }) }, // Pelukis
    { f: 658, dur: 12, s: (f) => dolly([23.0, 1.55, -65.0], [23.0, 1.05, -70], pushK(f, 658, 0.0032, 0.007, 16), { fov: 38, roll: -0.042 }) }, // Desainer
    { f: 696, dur: 12, s: (f) => dolly([26.2, 1.55, -65.0], [26.2, 1.05, -70], pushK(f, 696, 0.0032, 0.007, 16), { fov: 38, roll: 0.045 }) }, // Aktor
    { f: 722, dur: 11, s: (f) => dolly([29.4, 1.55, -64.8], [29.4, 1.05, -70], pushK(f, 722, 0.0035, 0.008, 16), { fov: 38, roll: -0.045 }) }, // Tukang suara
  ],

  // Shot 4: Fake giant army wide crane -> dynamic semi-orbit framing compressor + inflating rubber tank!
  4: [
    {
      f: 755,
      s: (f) => {
        const u = clamp01((f - 755) / 110);
        return crane([22, 8.2, -65], [10, 4.8, -69], [16, 1.3, -90], [8, 1.0, -86], 1.2, u, { fov: 45, roll: 0.02 - 0.04 * glide(u) });
      },
    },
    {
      f: 866,
      cut: true,
      s: (f) => {
        const u = clamp01((f - 866) / 97);
        const az = -0.28 + glide(u) * 0.52; // Keeps BOTH red compressor + pumping painter AND swelling Sherman 100% framed!
        return orbit([6.9, 0, -85.8], 14.6 - 1.0 * u, az, 2.4 - 0.2 * u, [6.9, 0.95, -85.8], { fov: 45 - 2 * u, roll: 0.03 - 0.05 * glide(u) });
      },
    },
  ],

  // Shot 5: 4 GIs tossing 30-ton rubber tank down café lane -> SLAPSTICK REACTION CUTAWAY on French Baker dropping baguette (f1072..1150)!
  5: [
    {
      f: 963,
      s: (f) => {
        const u = clamp01((f - 963) / 109);
        const walkX = -7.0 + ((f - 963) / 187) * 10.5;
        const az = 0.45 - glide(u) * 0.72;
        return orbit([walkX, 0, 0], 11.2 - 0.8 * Math.sin(Math.PI * u), az, 1.9 + 0.45 * u, [walkX + 0.2, 1.5, 0], {
          fov: 44 - 2 * u,
          roll: -0.03 + 0.05 * u,
        });
      },
    },
    {
      f: 1072,
      cut: true,
      s: (f) => {
        // Snappy comedic cutaway onto French Baker's beret popping & baguette flying into the sky!
        const u = clamp01((f - 1072) / 78);
        return orbit([-0.3, 0, -4.3], 6.4 - 0.8 * glide(u), 0.14 - 0.28 * glide(u), 1.65 + 0.2 * u, [-0.3, 1.25, -4.3], {
          fov: 42 - 3 * glide(u),
          roll: 0.04 - 0.07 * glide(u),
        });
      },
    },
  ],

  // Shot 6: Sloppy crooked camo netting at [40, 0, -86] — playful 3D inspection orbit!
  6: [
    {
      f: 1150,
      s: (f) => {
        const u = clamp01((f - 1150) / 146);
        const az = 0.56 - glide(u) * 1.06;
        return orbit([40.0, 0, -86.0], 12.2 - 1.0 * u, az, 2.55 - 0.45 * u, [40.0, 1.1, -86.0], { fov: 43 - 2 * u, roll: -0.035 + 0.07 * glide(u) });
      },
    },
  ],

  // Shot 7: Golden hour German recon plane — aerial banking chase -> cockpit "Aha!" punch -> steep aerial dive onto camp!
  7: [
    {
      f: 1292,
      s: (f) => {
        const u = clamp01((f - 1296) / 76);
        const px = 22 + ((f - 1296) / 164) * 32;
        const az = 0.72 - glide(u) * 0.52;
        return orbit([px, 16.2, -88], 12.6 - 1.8 * u, az, 17.6 - 0.8 * u, [px + 0.4, 15.8, -88], { fov: 44, roll: -0.07 + 0.05 * glide(u) });
      },
    },
    {
      f: 1372,
      cut: true,
      s: (f) => {
        const u = clamp01((f - 1372) / 46);
        const px = 22 + ((f - 1296) / 164) * 32;
        return orbit([px + 0.5, 16.5, -88], 8.6 - 0.9 * u, 0.46 - 0.24 * glide(u), 17.5 + 0.3 * u, [px + 0.5, 16.5, -88], { fov: 41 - 2 * u, roll: 0.055 });
      },
    },
    {
      f: 1418,
      cut: true,
      s: (f) => {
        const u = clamp01((f - 1418) / 42);
        return crane([48, 16.5, -72], [43, 10.5, -76], [40, 0.9, -86], [40, 1.0, -86], -1.0, u, { fov: 42 - 3 * u, roll: -0.04 });
      },
    },
  ],

  // Shot 8: Deadpan close-up on balloon tank valve hissing ("Padahal isinya cuma angin!") — snappy punch-in + Dutch cant!
  8: [
    {
      f: 1460,
      s: (f) => {
        const u = clamp01((f - 1460) / 60);
        return orbit([40.2, 0, -86.2], 10.6 - 1.8 * glide(u), Math.PI - 0.62 + 0.28 * glide(u), 2.15 - 0.2 * u, [40.2, 0.95, -86.2], { fov: 41 - 3 * u, roll: -0.045 });
      },
    },
  ],

  // Shot 9: Night 500W speaker trucks (f1520..1632) -> HILARIOUS 24 KM GERMAN BARRACKS CUTAWAY (f1632..1742)!
  9: [
    {
      f: 1516,
      s: (f) => {
        const u = clamp01((f - 1520) / 112);
        const az = 0.65 - glide(u) * 0.62;
        return orbit([24.0, 0, -106.0], 12.6 - 1.3 * u, az, 2.1 + 1.1 * u, [24.0, 1.8, -106.0], { fov: 44, roll: -0.03 + 0.055 * glide(u) });
      },
    },
    {
      f: 1632,
      cut: true,
      s: (f) => {
        // Inside shaking German barracks tent at Zone F [130, 0, -90] 24 km away — BOTH bouncing pajama soldiers 100% framed!
        const u = clamp01((f - 1632) / 110);
        const shake = Math.sin(f * 1.9) * 0.14;
        return orbit([130, 0, -90.4], 10.8 - 1.0 * glide(u), -0.14 + 0.28 * glide(u), 2.0 + shake, [130, 1.3 + shake * 0.5, -90.4], {
          fov: 47 - 2 * glide(u),
          roll: Math.sin(f * 1.7) * 0.036,
        });
      },
    },
  ],

  // Shot 10: Night fake Morse radio tent — intimate push-in onto solid desk & glowing dials -> vertical crane up radio tower!
  10: [
    {
      f: 1742,
      s: (f) => {
        const u = clamp01((f - 1742) / 60);
        return crane([43.5, 1.95, -100.8], [44.6, 1.85, -102.2], [44.2, 1.15, -108.4], [44.2, 1.25, -108.4], 0.15, u, { fov: 41 - 2 * u, roll: -0.025 });
      },
    },
    {
      f: 1802,
      dur: 22,
      s: (f) => {
        const u = clamp01((f - 1802) / 56);
        return crane([46.2, 2.4, -100.5], [51.2, 5.4, -98.5], [46.5, 4.2, -109.2], [47.2, 7.6, -109.4], 0.8, u, { fov: 44, roll: 0.035 });
      },
    },
  ],

  // Shot 11: Golden hour 400m standoff ridge — soaring sweeping tactical crane across olive balloon decoys to steel German Panzers!
  11: [
    {
      f: 1854,
      s: (f) => {
        const u = clamp01((f - 1858) / 142);
        return crane([-52, 10.5, -72], [-60, 5.4, -79], [-86, 1.2, -89], [-91, 1.1, -90], -1.2, u, { fov: 47 - 2 * glide(u), roll: 0.025 - 0.055 * glide(u) });
      },
    },
  ],

  // Shot 12: German Panzers veer off wrong way -> hard comedic snap-cut to 2 sweating GIs with brush & red tire pump!
  12: [
    {
      f: 2000,
      s: (f) => {
        const u = clamp01((f - 2000) / 68);
        return crane([-84, 3.6, -73], [-90, 2.8, -77], [-95, 1.3, -88], [-100, 1.2, -94], 0.4, u, { fov: 43, roll: 0.035 });
      },
    },
    {
      f: 2068,
      cut: true,
      s: (f) => {
        const u = clamp01((f - 2068) / 128);
        const az = -0.14 + glide(u) * 0.28;
        return orbit([-66.25, 0, -77.3], 9.2 - 1.2 * glide(u), az, 1.75 - 0.12 * u, [-66.25, 0.95, -77.3], { fov: 43 - 3 * glide(u), roll: -0.035 + 0.02 * u });
      },
    },
  ],

  // Shot 13: Night Confirmation Bias stage (with evidence board & spotlight!) -> sneaky night gossip alley creep-in!
  13: [
    {
      f: 2192,
      s: (f) => {
        const u = clamp01((f - 2196) / 290);
        const az = 0.26 - glide(u) * 0.56; // Smooth theatrical arc showcasing General + magnifier + rotating tank + red-string board!
        return orbit([129.9, 0, 0], 12.2 - 0.9 * Math.sin(Math.PI * u), az, 2.65 - 0.2 * u, [129.9, 1.2, -0.3], { fov: 44 - 2 * u, roll: -0.025 + 0.05 * glide(u) });
      },
    },
    {
      f: 2486,
      cut: true,
      s: (f) => {
        const u = clamp01((f - 2486) / 109);
        // Cleanly past corkboard (z <= -3.8) so zero foreground obstruction on left!
        return crane([133.9, 1.95, -3.7], [134.3, 1.72, -4.9], [134.1, 1.05, -11.3], [134.1, 1.0, -11.3], 0.15, u, { fov: 50 - 2 * glide(u), roll: -0.025 + 0.045 * glide(u) });
      },
    },
  ],

  // Shot 14: Golden triumph — 25,000 Allied soldiers marching safely down clear corridor flanked by cheering villagers!
  14: [
    {
      f: 2591,
      s: (f) => {
        const u = clamp01((f - 2595) / 130);
        return crane([-74.5, 3.2, -55.0], [-77.5, 1.9, -56.5], [-76.8, 1.15, -66.5], [-76.8, 1.05, -64.0], 0.45, u, { fov: 43 - 3 * glide(u), roll: 0.03 - 0.055 * glide(u) });
      },
    },
  ],

  // Shot 15: Archive Vault courtyard ([-130, 0, 55]) — tense orbital approach -> padlock slams -> explosive pull-back 1996 reveal!
  15: [
    {
      f: 2721,
      s: (f) => {
        const u = clamp01((f - 2725) / 157);
        const az = 0.35 - glide(u) * 0.52;
        return orbit([-130, 0, 55.8], 10.4 - 1.6 * glide(u), az, 2.4 - 0.15 * u, [-130, 1.85, 55.8], { fov: 44 - 3 * glide(u), roll: -0.025 + 0.045 * glide(u) });
      },
    },
    {
      f: 2882,
      dur: 16,
      s: (f) => {
        const u = clamp01((f - 2882) / 46);
        // Explosive heroic pull-back & low tilt as 1996 padlock snaps open and golden dossiers burst out!
        return orbit([-130, 0, 55.8], 9.0 + 2.4 * glide(u), -0.15 + 0.28 * glide(u), 2.15 + 0.55 * glide(u), [-130, 2.05, 55.8], { fov: 42 + 4 * glide(u), roll: -0.035 });
      },
    },
  ],

  // Shot 16: Clueless family in café plaza -> Grand soaring 3D spiral crane finale with 3 floating Sherman balloon tanks!
  16: [
    {
      f: 2924,
      s: (f) => {
        const u = clamp01((f - 2928) / 108);
        const az = -0.18 + glide(u) * 0.34;
        return orbit([14.35, 0, 0.5], 11.4 - 1.2 * glide(u), az, 1.85 - 0.1 * u, [14.35, 1.05, 0.5], { fov: 43 - 2 * u, roll: -0.02 + 0.04 * glide(u) });
      },
    },
    {
      f: 3036,
      cut: true,
      s: (f) => {
        const u = glide((f - 3036) / 84);
        const az = -0.22 + u * 0.85;
        return orbit([24, 0, -86], 21.5 + 5.5 * u, az, 2.6 + 6.8 * u, [24, 2.6 + 9.4 * u, -86], { fov: 44 + 7 * u, roll: -0.025 + 0.055 * u });
      },
    },
  ],
};

// ---------------- 7-frame alternating impact kicks synced to angry VO punchlines ----------------
const KICKS: [number, number][] = [
  [0.12, 0.85],        // "Bayangin!"
  [HOOK_POKE, 1.35],   // "cuma pakai BALON!"
  [HOOK_FLOAT, 0.75],  // "Iya, balon karet!"
  [19.72, 0.65],       // "bukan sniper!"
  [36.02, 0.75],       // "tank 30 ton!"
  [AHA_AT, 0.95],      // "Aha!"
  [48.95, 0.7],        // "Padahal isinya cuma angin!"
  [50.92, 0.9],        // 500W speaker blast onset
  [62.20, 0.65],       // "400 meter dari musuh!"
  [69.20, 0.7],        // "Sialnya..."
  [76.35, 0.75],       // "Namanya bias konfirmasi!"
  [GOSSIP_AHA, 0.9],   // "langsung yakin 100%!"
  [86.80, 0.65],       // "25.000 nyawa!"
  [VAULT_SLAM, 1.4],   // "dikunci rapat!"
  [VAULT_OPEN, 1.15],  // "sampai 1996!"
  [102.58, 0.75],      // "cuma bermodal angin!"
];

export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};

export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f);
  const t = f / FPS;
  const a = kickAt(t);
  // Subtle organic living camera breath so no shot ever feels like a dead robotic tripod
  const bx = Math.sin(t * 1.7 + id) * 0.025;
  const by = Math.cos(t * 2.1 + id * 1.3) * 0.02;
  const br = Math.sin(t * 1.3 + id * 0.7) * 0.0045;

  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d);
  const h = Math.hypot(d[0], d[2]) || 1;
  const m = a ? (3.2 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a : 0;
  return {
    ...c,
    pos: [c.pos[0] + bx, c.pos[1] + by, c.pos[2]],
    look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m],
    roll: c.roll + br + a * 0.0045,
  };
};

// ---------------- thin-lens DOF table (cInf px at 1080x1920) ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 12 },       // Hook hero tank sharp, houses softly blurred
  { f: 280, cInf: 0 },      // Camp aerial establishing sharp
  { f: 486, dur: 24, cInf: 10 },
  { f: 540, cInf: 14 },     // Character lineup close-ups (crisp faces, soft meadow)
  { f: 755, cInf: 0 },      // Wide tank row sharp
  { f: 866, cInf: 12 },     // Compressor + inflating tank MS
  { f: 963, cInf: 10 },     // Village lane carrying tank (villagers & tank sharp, houses softly blurred)
  { f: 1150, cInf: 11 },    // Sloppy camo MS
  { f: 1296, cInf: 0 },     // Plane wide sharp
  { f: 1372, cInf: 13 },    // Pilot AHA CU
  { f: 1418, cInf: 0 },     // Aerial down-look sharp
  { f: 1460, cInf: 14 },    // Balloon valve deadpan CU
  { f: 1520, cInf: 9 },     // Night speaker truck MS
  { f: 1624, dur: 24, cInf: 0 }, // Wide 24 km soundwave pull-back sharp
  { f: 1742, cInf: 12 },    // Radio tent operator CU
  { f: 1858, cInf: 0 },     // Tactical 400m valley ridge wide sharp
  { f: 2068, cInf: 14 },    // Sweating GIs with brush & tire pump CU
  { f: 2196, cInf: 11 },    // Confirmation bias magnifying glass
  { f: 2486, cInf: 13 },    // Gossip peeking corner CU
  { f: 2595, cInf: 7 },     // Victory march mild DOF
  { f: 2725, cInf: 10 },    // Archive vault padlock
  { f: 2928, cInf: 12 },    // Clueless family CU
  { f: 3036, cInf: 0 },     // Finale balloon tank floating to sky sharp
];

export const dofAt = (f: number) => {
  let i = 0;
  while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i];
  const p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
