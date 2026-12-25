// Custom GLSL PS1 + 1998 VHS Camcorder Post-Processing Shader
// Features: Pixel-grid PS1 resolution snap, 4x4 ordered Bayer dithering, 15-bit color quantization,
// dynamic VHS tracking tear bands, bottom head-switching noise, RGB chroma bleed, CRT scanlines,
// high-voltage static snow burst, cracked-lens fracture line, and 2-frame impact inversion flash!
import * as THREE from "three";
import { BlendFunction, Effect } from "postprocessing";

const ps1VhsFrag = /* glsl */ `
uniform float uTime;
uniform float uGlitch;      // 0..1 tape tracking tear & snow burst intensity
uniform float uBlackout;    // 0..1 momentary darkness / tape drop
uniform float uImpactFlash; // 0..1 high-contrast horror impact flash
uniform float uCracked;     // 0..1 cracked lens fracture line (Act 8 floor drop)
uniform float uRedAlarm;    // 0..1 subtle crimson emergency bleed

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float bayer4(vec2 p) {
  vec2 f = floor(mod(p, 4.0));
  int idx = int(f.y) * 4 + int(f.x);
  float m = 0.0;
  if (idx == 0) m = 0.0; else if (idx == 1) m = 8.0; else if (idx == 2) m = 2.0; else if (idx == 3) m = 10.0;
  else if (idx == 4) m = 12.0; else if (idx == 5) m = 4.0; else if (idx == 6) m = 14.0; else if (idx == 7) m = 6.0;
  else if (idx == 8) m = 3.0; else if (idx == 9) m = 11.0; else if (idx == 10) m = 1.0; else if (idx == 11) m = 9.0;
  else if (idx == 12) m = 15.0; else if (idx == 13) m = 7.0; else if (idx == 14) m = 13.0; else m = 5.0;
  return (m + 0.5) / 16.0 - 0.5;
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  // Subtle 1998 camcorder barrel distortion
  vec2 centered = uv - 0.5;
  float r2 = dot(centered, centered);
  vec2 duv = clamp(centered * (1.0 + r2 * 0.10) + 0.5, 0.002, 0.998);

  // Rolling VHS tracking disturbance band + dynamic glitch horizontal tearing!
  float rollPos = fract(uTime * 0.18 + 0.25);
  float band = smoothstep(0.055, 0.0, abs(duv.y - rollPos));
  float tearFreq = sin(duv.y * 190.0 + uTime * 37.0);
  float headSwitch = smoothstep(0.035, 0.0, duv.y) * (0.018 + uGlitch * 0.04);
  float glitchStrip = step(0.76 - uGlitch * 0.52, hash12(vec2(floor(duv.y * 42.0), floor(uTime * 24.0))));
  float wobbleX = (band * 0.0085 + headSwitch + glitchStrip * uGlitch * 0.048) * tearFreq;

  // Authentic PS1 low-res pixel grid (300 x 533 vertical — crisp enough to read faces & text, chunky 1998 look!)
  vec2 ps1Res = vec2(300.0, 533.0);
  vec2 puv = floor(clamp(duv + vec2(wobbleX, 0.0), 0.002, 0.998) * ps1Res) / ps1Res;

  // VHS horizontal chroma bleed / YIQ phase separation
  float chromaOff = 0.0032 + uGlitch * 0.014 + band * 0.005;
  float r = texture2D(inputBuffer, clamp(puv + vec2(chromaOff, 0.0), 0.002, 0.998)).r;
  float g = texture2D(inputBuffer, puv).g;
  float b = texture2D(inputBuffer, clamp(puv - vec2(chromaOff, 0.0), 0.002, 0.998)).b;
  vec3 col = vec3(r, g, b);

  // PS1 4x4 ordered Bayer dithering + 15-bit hardware color quantization
  float d = bayer4(gl_FragCoord.xy * 0.5) * 0.058;
  col = floor(clamp(col + d, 0.0, 1.0) * 20.0 + 0.5) / 20.0;

  // Subtle sickly institutional green-cyan tape cast + optional red alarm tint
  col *= vec3(0.95, 1.02, 0.96);
  col += vec3(0.18, 0.01, 0.01) * uRedAlarm * (0.35 + 0.65 * r2);

  // CRT scanlines + animated high-frequency VHS tape grain
  float scan = 0.91 + 0.09 * sin(gl_FragCoord.y * 2.0);
  float tTick = floor(uTime * 30.0);
  float grain = (hash12(floor(gl_FragCoord.xy * 0.5) + tTick * 17.3) - 0.5) * (0.048 + uGlitch * 0.16);
  col = col * scan + vec3(grain * 0.85, grain, grain * 0.90);

  // White VHS static snow bursts on glitch spikes & tracking roll!
  float snow = hash12(floor(gl_FragCoord.xy * vec2(0.25, 0.5)) + tTick * 31.7);
  float snowMask = clamp((band * 0.22 + headSwitch * 8.0 + glitchStrip * uGlitch * 0.72), 0.0, 0.88);
  col = mix(col, vec3(snow * 0.85, snow * 0.92, snow * 0.88), snowMask * step(0.45, snow));

  // Optional cracked camera lens spider-fracture line in Act 8 (dropped on floor!)
  if (uCracked > 0.01) {
    vec2 cp = duv - vec2(0.72, 0.36);
    float c1 = exp(-abs(cp.y - cp.x * 0.82 - sin(cp.x * 22.0) * 0.015) * 280.0);
    float c2 = exp(-abs(cp.y + cp.x * 1.45 - cos(cp.x * 18.0) * 0.012) * 300.0) * step(-0.22, cp.x);
    float c3 = exp(-abs(cp.y - cp.x * 0.18) * 320.0) * step(0.0, -cp.x);
    float crack = clamp(c1 + c2 + c3, 0.0, 1.0) * uCracked;
    col = mix(col, vec3(0.86, 0.95, 0.92), crack * 0.72);
  }

  // Horror 2-frame high-contrast stark impact flash!
  if (uImpactFlash > 0.01) {
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 stark = vec3(smoothstep(0.18, 0.52, lum));
    col = mix(col, mix(stark, 1.0 - stark, 0.25), uImpactFlash);
  }

  // Blackout tape drop & edge vignette
  col *= (1.0 - uBlackout * 0.96);
  float vig = smoothstep(0.98, 0.34, length(centered * vec2(1.12, 1.06)));
  col *= mix(0.35, 1.0, vig);

  outputColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export class Ps1VhsHorrorEffect extends Effect {
  constructor() {
    super("Ps1VhsHorrorEffect", ps1VhsFrag, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, THREE.Uniform>([
        ["uTime", new THREE.Uniform(0)],
        ["uGlitch", new THREE.Uniform(0)],
        ["uBlackout", new THREE.Uniform(0)],
        ["uImpactFlash", new THREE.Uniform(0)],
        ["uCracked", new THREE.Uniform(0)],
        ["uRedAlarm", new THREE.Uniform(0)],
      ]),
    });
  }

  setParams(p: {
    time: number;
    glitch: number;
    blackout: number;
    impactFlash: number;
    cracked: number;
    redAlarm: number;
  }) {
    this.uniforms.get("uTime")!.value = p.time;
    this.uniforms.get("uGlitch")!.value = p.glitch;
    this.uniforms.get("uBlackout")!.value = p.blackout;
    this.uniforms.get("uImpactFlash")!.value = p.impactFlash;
    this.uniforms.get("uCracked")!.value = p.cracked;
    this.uniforms.get("uRedAlarm")!.value = p.redAlarm;
  }
}
