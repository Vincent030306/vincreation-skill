// Light presets per story beat: bright Normandy day, warm backlit golden hour, and saturated storybook night-blue.
type C3 = [number, number, number];
export type LightName = "day" | "golden" | "night";

export type LightPreset = {
  az: number;
  el: number;
  lit: C3;
  shade: C3;
  lift: C3;
  lambert: number;
  sideK: number;
  term: number;
  charTint: C3;
  charShade: number;
  charGrad: number;
  bodyGrad: number;
  sideTint: C3;
  blob: C3;
  actorShadow: boolean;
  top: string;
  hor: string;
  skyCurve: C3;
  fog: string;
  fogNear: number;
  fogFar: number;
  sunDisc: string;
  sunCol: string;
  sunI: number;
  sky: string;
  ground: string;
  hemiI: number;
  bias: number;
  normalBias: number;
};

export const LIGHTS: Record<LightName, LightPreset> = {
  day: {
    az: 75,
    el: 48,
    lit: [1.58, 1.5, 1.33],
    shade: [0.3, 0.29, 0.36],
    lift: [0.05, 0.06, 0.11],
    lambert: 0.35,
    sideK: 0.84,
    term: 0.2,
    charTint: [1.0, 0.94, 0.92],
    charShade: 0.86,
    charGrad: 0.07,
    bodyGrad: 0.2,
    sideTint: [0.92, 0.9, 0.96],
    blob: [0.62, 0.58, 0.58],
    actorShadow: false,
    top: "#3e7fd2",
    hor: "#b8d0ec",
    skyCurve: [0.0, 0.5, 0.6],
    fog: "#b8d0ec",
    fogNear: 25,
    fogFar: 300,
    sunDisc: "#000000",
    sunCol: "#fff3e0",
    sunI: 2.8,
    sky: "#dcecff",
    ground: "#b49a78",
    hemiI: 0.55,
    bias: -0.00025,
    normalBias: 0.015,
  },
  golden: {
    az: 18,
    el: 11,
    lit: [1.55, 0.78, 0.32],
    shade: [0.18, 0.18, 0.36],
    lift: [0.05, 0.06, 0.17],
    lambert: 0.35,
    sideK: 0.82,
    term: 0.09,
    charTint: [1.0, 0.8, 0.58],
    charShade: 0.88,
    charGrad: 0.1,
    bodyGrad: 0.25,
    sideTint: [0.85, 0.8, 0.95],
    blob: [0.75, 0.74, 0.9],
    actorShadow: true,
    top: "#6a4f8c",
    hor: "#ffd08a",
    skyCurve: [0.05, 0.6, 1.0],
    fog: "#efb489",
    fogNear: 48,
    fogFar: 360,
    sunDisc: "#ffcf9e",
    sunCol: "#ffab5e",
    sunI: 5.5,
    sky: "#d8b0b8",
    ground: "#8a6a60",
    hemiI: 0.5,
    bias: -0.0006,
    normalBias: 0.03,
  },
  night: {
    az: 52,
    el: 34,
    lit: [0.88, 1.04, 1.48],
    shade: [0.2, 0.23, 0.42],
    lift: [0.06, 0.09, 0.2],
    lambert: 0.35,
    sideK: 0.85,
    term: 0.2,
    charTint: [0.86, 0.92, 1.08],
    charShade: 0.84,
    charGrad: 0.08,
    bodyGrad: 0.22,
    sideTint: [0.78, 0.84, 1.0],
    blob: [0.55, 0.58, 0.72],
    actorShadow: false,
    top: "#101b42",
    hor: "#2f4e8c",
    skyCurve: [0.0, 0.5, 0.8],
    fog: "#2a457c",
    fogNear: 28,
    fogFar: 260,
    sunDisc: "#e6f2ff",
    sunCol: "#bfd8ff",
    sunI: 2.4,
    sky: "#4b6eb5",
    ground: "#222b4d",
    hemiI: 0.45,
    bias: -0.0003,
    normalBias: 0.02,
  },
};

export type WorldLook = {
  sky: { c: string[]; e: number[] };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
};

export const LOOK: Record<LightName, WorldLook> = {
  day: {
    sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0, 0, 0],
    sat: 1.08,
  },
  golden: {
    sky: { c: ["#ffc47c", "#f7ae78", "#e8967c", "#c4848e", "#8a6f8a"], e: [0, 4, 10, 20, 40] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.04, 0.02, 0.0],
    sat: 1.1,
  },
  night: {
    sky: { c: ["#345494", "#27417c", "#1c2f63", "#14224d", "#0c1534"], e: [0, 5, 12, 24, 45] },
    cloud: { lit: "#6f8ec9", mid: "#445f9c", shade: "#26396b" },
    bounce: [0.02, 0.03, 0.07],
    sat: 1.06,
  },
};
