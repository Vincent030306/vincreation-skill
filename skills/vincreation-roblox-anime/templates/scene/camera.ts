// Fluid 3D Spline & Speed-Ramped Anime Cinematography Engine (v2).
// Replaces stiff linear camera lerps with continuous CatmullRomCurve3 3D paths, anime speed-ramps
// (ease-out snap bursts, slow-mo bullet-time orbits, whip-pans), multi-frequency trauma shake,
// and exact focal-plane distance tracking for 85mm optical LensBlur bokeh.
import * as THREE from "three";

export type SpeedRampMode = "smooth" | "easeOutSnap" | "easeInOut" | "bulletTime" | "whipPan";

export type SplineCamSpec = {
  posPoints: [number, number, number][];
  lookPoints: [number, number, number][];
  fov?: number | [number, number];
  rollDeg?: number | [number, number];
  ramp?: SpeedRampMode;
  bokeh?: number; // cInf px at 1920h
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export function remapTime(u: number, mode: SpeedRampMode = "smooth"): number {
  const x = clamp01(u);
  if (mode === "easeOutSnap") {
    // Fast anime burst entry that settles smoothly into an expressive hold/creep
    return 1 - Math.pow(1 - x, 3.2);
  }
  if (mode === "whipPan") {
    // Slow windup -> ultra-fast mid-shot whip -> smooth lock-on
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  if (mode === "bulletTime") {
    // Rapid entry into ultra-smooth constant slow-motion glide
    return x < 0.18 ? (x / 0.18) * 0.35 : 0.35 + ((x - 0.18) / 0.82) * 0.65;
  }
  if (mode === "easeInOut") {
    return x * x * (3 - 2 * x);
  }
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/** Multi-frequency decaying anime trauma shake on sword clashes & awakenings. */
export function traumaShake(f: number, hitFrames: Array<[number, number]>): [number, number, number] {
  let sx = 0;
  let sy = 0;
  let sr = 0;
  for (const [hf, amp] of hitFrames) {
    const df = f - hf;
    if (df >= 0 && df < 11) {
      const decay = Math.pow(0.72, df);
      const s1 = Math.sin(df * 2.7);
      const s2 = Math.cos(df * 4.1);
      sx += s1 * amp * decay;
      sy += s2 * amp * 0.82 * decay;
      sr += s1 * amp * 0.16 * decay;
    }
  }
  return [sx, sy, sr];
}

const tmpPos = new THREE.Vector3();
const tmpLook = new THREE.Vector3();

/** Evaluates a 3D spline camera move, applies organic handheld float + trauma shake, and returns exact eye focus distance! */
export function applySplineCamera(
  cam: THREE.PerspectiveCamera,
  spec: SplineCamSpec,
  uRaw: number,
  f: number,
  fps = 30,
  hits: Array<[number, number]> = []
): { focusDist: number; bokeh: number } {
  const u = remapTime(uRaw, spec.ramp ?? "smooth");
  const t = f / fps;

  if (spec.posPoints.length === 1) {
    tmpPos.set(...spec.posPoints[0]);
  } else {
    const pCurve = new THREE.CatmullRomCurve3(spec.posPoints.map((p) => new THREE.Vector3(...p)));
    pCurve.getPointAt(u, tmpPos);
  }

  if (spec.lookPoints.length === 1) {
    tmpLook.set(...spec.lookPoints[0]);
  } else {
    const lCurve = new THREE.CatmullRomCurve3(spec.lookPoints.map((p) => new THREE.Vector3(...p)));
    lCurve.getPointAt(u, tmpLook);
  }

  const fov = Array.isArray(spec.fov)
    ? THREE.MathUtils.lerp(spec.fov[0], spec.fov[1], u)
    : (spec.fov ?? 38);
  const rollDeg = Array.isArray(spec.rollDeg)
    ? THREE.MathUtils.lerp(spec.rollDeg[0], spec.rollDeg[1], u)
    : (spec.rollDeg ?? 0);

  // Subtle organic anamorphic handheld breathing (guarantees 0.0% static frames!)
  const floatX = Math.sin(t * 1.55) * 0.022 + Math.cos(t * 3.1) * 0.008;
  const floatY = Math.cos(t * 1.25) * 0.018 + Math.sin(t * 2.7) * 0.007;
  const [kx, ky, kr] = traumaShake(f, hits);

  cam.fov = fov;
  cam.position.set(tmpPos.x + floatX + kx, tmpPos.y + floatY + ky, tmpPos.z);
  cam.lookAt(tmpLook);
  cam.rotateZ(THREE.MathUtils.degToRad(rollDeg) + kr);
  cam.updateProjectionMatrix();

  return {
    focusDist: cam.position.distanceTo(tmpLook),
    bokeh: spec.bokeh ?? 8,
  };
}
