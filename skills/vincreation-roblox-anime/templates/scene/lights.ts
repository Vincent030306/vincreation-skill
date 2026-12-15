// Chiaroscuro Cathedral Anime Lighting Engine (v2).
// Sculpted key, colored rim, bounce fill, and dramatic power-surge point light (molten crimson-gold vs abyssal electric-cyan).
import * as THREE from "three";

export type LightMood = "execution_crimson" | "molten_strike" | "bullet_time_cold" | "abyssal_awakening" | "monarch_finale";

export type CathedralLightRig = {
  group: THREE.Group;
  apply: (scene: THREE.Scene, mood: LightMood, focusCenter?: THREE.Vector3, surgeBoost?: number) => void;
};

type MoodSpec = {
  bg: number;
  fogDensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiInt: number;
  keyColor: number;
  keyInt: number;
  keyPos: [number, number, number];
  rimColor: number;
  rimInt: number;
  rimPos: [number, number, number];
  auraColor: number;
  auraInt: number;
  auraOffset: [number, number, number];
};

const MOODS: Record<LightMood, MoodSpec> = {
  execution_crimson: {
    bg: 0x05060c,
    fogDensity: 0.020,
    hemiSky: 0x5c6f94,
    hemiGround: 0x120a0d,
    hemiInt: 0.42,
    keyColor: 0xffe8d2,
    keyInt: 2.35,
    keyPos: [5.5, 11.0, 7.5],
    rimColor: 0x62b8ff,
    rimInt: 2.4,
    rimPos: [-5.5, 7.5, -10.0],
    auraColor: 0xff4428,
    auraInt: 3.2,
    auraOffset: [0, 2.2, -1.8],
  },
  molten_strike: {
    bg: 0x0e0403,
    fogDensity: 0.022,
    hemiSky: 0x782814,
    hemiGround: 0x1a0603,
    hemiInt: 0.36,
    keyColor: 0xff8c36,
    keyInt: 2.95,
    keyPos: [3.2, 7.5, 6.2],
    rimColor: 0xffdf5e,
    rimInt: 2.8,
    rimPos: [-4.5, 8.0, -7.0],
    auraColor: 0xff5514,
    auraInt: 5.5,
    auraOffset: [0, 2.0, 0.4],
  },
  bullet_time_cold: {
    bg: 0x030612,
    fogDensity: 0.018,
    hemiSky: 0x7098c8,
    hemiGround: 0x070a14,
    hemiInt: 0.45,
    keyColor: 0xdceeff,
    keyInt: 2.2,
    keyPos: [-4.5, 8.5, 6.5],
    rimColor: 0x46e6ff,
    rimInt: 2.9,
    rimPos: [4.5, 6.5, -7.5],
    auraColor: 0x55d8ff,
    auraInt: 3.6,
    auraOffset: [0, 2.2, 0.3],
  },
  abyssal_awakening: {
    bg: 0x040510,
    fogDensity: 0.017,
    hemiSky: 0x5c76b8,
    hemiGround: 0x0b0718,
    hemiInt: 0.44,
    keyColor: 0xe6f6ff,
    keyInt: 2.45,
    keyPos: [4.2, 9.5, 6.8],
    rimColor: 0x38f2ff,
    rimInt: 3.4,
    rimPos: [-5.0, 6.5, -7.5],
    auraColor: 0x7b38ff,
    auraInt: 6.2,
    auraOffset: [0, 1.8, 0.4],
  },
  monarch_finale: {
    bg: 0x040714,
    fogDensity: 0.014,
    hemiSky: 0x6c92c8,
    hemiGround: 0x090b16,
    hemiInt: 0.48,
    keyColor: 0xf0f8ff,
    keyInt: 2.4,
    keyPos: [4.5, 10.0, 8.0],
    rimColor: 0x38f2ff,
    rimInt: 3.2,
    rimPos: [0.0, 8.5, -12.0],
    auraColor: 0x38f2ff,
    auraInt: 4.8,
    auraOffset: [0, 2.2, 0.8],
  },
};

export function createCathedralLightRig(): CathedralLightRig {
  const group = new THREE.Group();
  const hemi = new THREE.HemisphereLight(0x5c6f94, 0x120a0d, 0.4);

  const key = new THREE.DirectionalLight(0xffe8d2, 2.3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 48;
  key.shadow.camera.left = -14;
  key.shadow.camera.right = 14;
  key.shadow.camera.top = 14;
  key.shadow.camera.bottom = -14;
  key.shadow.bias = -0.0004;

  const rim = new THREE.DirectionalLight(0x62b8ff, 2.5);
  const aura = new THREE.PointLight(0x38f2ff, 4.0, 22, 1.5);

  group.add(hemi, key, key.target, rim, rim.target, aura);
  const c = new THREE.Vector3();

  return {
    group,
    apply(scene, mood, focusCenter, surgeBoost = 1.0) {
      const m = MOODS[mood];
      c.copy(focusCenter ?? new THREE.Vector3(0, 1.5, 0));

      scene.background = new THREE.Color(m.bg);
      scene.fog = new THREE.FogExp2(m.bg, m.fogDensity);

      hemi.color.setHex(m.hemiSky);
      hemi.groundColor.setHex(m.hemiGround);
      hemi.intensity = m.hemiInt;

      key.color.setHex(m.keyColor);
      key.intensity = m.keyInt;
      key.position.set(c.x + m.keyPos[0], m.keyPos[1], c.z + m.keyPos[2]);
      key.target.position.copy(c);
      key.target.updateMatrixWorld();

      rim.color.setHex(m.rimColor);
      rim.intensity = m.rimInt;
      rim.position.set(c.x + m.rimPos[0], m.rimPos[1], c.z + m.rimPos[2]);
      rim.target.position.copy(c);
      rim.target.updateMatrixWorld();

      aura.color.setHex(m.auraColor);
      aura.intensity = m.auraInt * surgeBoost;
      aura.position.set(c.x + m.auraOffset[0], m.auraOffset[1], c.z + m.auraOffset[2]);
    },
  };
}
