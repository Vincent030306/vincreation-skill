// Ufotable / Solo-Leveling Grade Custom GLSL VFX & GPU Particle Engine (v2) for VinCreation Roblox Anime.
// Includes:
//  1. Custom GLSL FBM Turbulent Shadow-Flame & Molten Aura Shader (organic anime flame tongues, never blocks faces)
//  2. Custom Polar-GLSL Procedural Arcane Magic Circle Shader (infinite-resolution rotating sigils & rune glyphs)
//  3. Custom GLSL Ufotable 3D Crescent Sword-Slash Plasma & Expanding Ground Shockwave Shader
//  4. Volumetric Fresnel God-Ray Light Shafts Shader
//  5. 450-Instance Velocity-Stretched GPU Sparks/Embers (ambient drift, blade-clash shower, abyssal tornado)
//  6. Zero-Gravity Levitating Stone Debris + Bullet-Time Mirror Sword Shards + Severable Hologram System Windows
import * as THREE from "three";

const GLSL_NOISE = /* glsl */ `
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = rot * p * 2.05;
    a *= 0.5;
  }
  return v;
}
`;

// ==================== 1. CUSTOM GLSL FBM TURBULENT AURA / SHADOW-FLAME ====================
export type FlameAuraVFX = {
  group: THREE.Group;
  update: (t: number, intensity?: number) => void;
};

export function createTurbulentFlameAura(
  coreHex = "#38F2FF",
  midHex = "#6B2CF5",
  radius = 1.45,
  height = 4.2
): FlameAuraVFX {
  const group = new THREE.Group();
  const uniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 1.0 },
    uCore: { value: new THREE.Color(coreHex) },
    uMid: { value: new THREE.Color(midHex) },
  };

  const vert = /* glsl */ `
    uniform float uTime;
    uniform float uIntensity;
    varying vec2 vUv;
    varying vec3 vNormalW;
    varying vec3 vViewDir;
    ${GLSL_NOISE}
    void main() {
      vUv = uv;
      float n = fbm(vec2(uv.x * 9.0, uv.y * 3.5 - uTime * 3.6));
      float flare = pow(uv.y, 1.15) * (n - 0.42) * 0.55 * uIntensity;
      vec3 displaced = position + normal * flare;
      vec4 wp = modelMatrix * vec4(displaced, 1.0);
      vNormalW = normalize(mat3(modelMatrix) * normal);
      vViewDir = normalize(cameraPosition - wp.xyz);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const frag = /* glsl */ `
    uniform float uTime;
    uniform float uIntensity;
    uniform vec3 uCore;
    uniform vec3 uMid;
    varying vec2 vUv;
    varying vec3 vNormalW;
    varying vec3 vViewDir;
    ${GLSL_NOISE}
    void main() {
      // Hollow out center facing camera so the character's face & body stay 100% razor-sharp!
      float ndv = abs(dot(normalize(vNormalW), normalize(vViewDir)));
      float rimMask = pow(1.0 - ndv, 1.35);

      float n1 = fbm(vec2(vUv.x * 14.0, vUv.y * 4.5 - uTime * 4.4));
      float n2 = fbm(vec2(vUv.x * 24.0 + 3.1, vUv.y * 7.0 - uTime * 6.2));
      float flame = n1 * 0.68 + n2 * 0.32;

      float vertFade = smoothstep(0.0, 0.16, vUv.y) * pow(1.0 - vUv.y, 1.15);
      float mask = smoothstep(0.34, 0.72, flame * vertFade * (0.45 + 1.35 * rimMask)) * uIntensity;
      if (mask < 0.015) discard;

      vec3 col = mix(uMid * 2.2, uCore * 4.2, smoothstep(0.35, 0.82, flame * rimMask + (1.0 - vUv.y) * 0.35));
      gl_FragColor = vec4(col, clamp(mask * 0.92, 0.0, 1.0));
    }
  `;

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });

  // Outer & inner counter-warped open cylinders tapering upward
  const shell1 = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.55, radius, height, 40, 24, true), mat);
  shell1.position.y = height * 0.48;
  const shell2 = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.85, radius * 1.25, height * 0.85, 36, 20, true), mat);
  shell2.position.y = height * 0.4;
  shell2.rotation.y = 1.1;
  group.add(shell1, shell2);

  return {
    group,
    update(t, intensity = 1.0) {
      uniforms.uTime.value = t;
      uniforms.uIntensity.value = intensity;
      group.visible = intensity > 0.01;
    },
  };
}

// ==================== 2. CUSTOM POLAR-GLSL ARCANE MAGIC CIRCLE ====================
export type ArcaneCircleVFX = {
  mesh: THREE.Mesh;
  update: (t: number, reveal?: number) => void;
};

export function createArcaneMagicCircle(
  primaryHex = "#38F2FF",
  secondaryHex = "#8A42FF",
  diameter = 13.0
): ArcaneCircleVFX {
  const uniforms = {
    uTime: { value: 0 },
    uReveal: { value: 1.0 },
    uColA: { value: new THREE.Color(primaryHex) },
    uColB: { value: new THREE.Color(secondaryHex) },
  };

  const vert = /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const frag = /* glsl */ `
    uniform float uTime;
    uniform float uReveal;
    uniform vec3 uColA;
    uniform vec3 uColB;
    varying vec2 vUv;
    #define PI 3.14159265359

    float ring(float r, float rad, float w) {
      return 1.0 - smoothstep(w * 0.5, w, abs(r - rad));
    }

    void main() {
      vec2 p = (vUv - 0.5) * 2.0;
      float r = length(p);
      if (r > uReveal || r > 0.99) discard;

      float a1 = atan(p.y, p.x) + uTime * 0.45;
      float a2 = atan(p.y, p.x) - uTime * 0.72;

      // Concentric precision rings
      float g = 0.0;
      g += ring(r, 0.92, 0.016);
      g += ring(r, 0.84, 0.010);
      g += ring(r, 0.62, 0.015);
      g += ring(r, 0.34, 0.014);

      // 36 procedural arcane rune glyphs between r=0.84..0.92
      float runeBand = step(0.845, r) * step(r, 0.915);
      float runeCell = fract(a1 * 36.0 / (2.0 * PI));
      float runeHash = fract(sin(floor(a1 * 36.0 / (2.0 * PI)) * 91.7) * 43758.5);
      float glyph = step(0.22, runeCell) * step(runeCell, 0.78) * step(0.35, fract(r * 45.0 + runeHash));
      g += runeBand * glyph * 0.95;

      // Sacred 6-point & 12-point star geometry
      float star6 = abs(cos(a2 * 3.0));
      g += ring(r, 0.36 + star6 * 0.26, 0.014) * 0.9;
      float star12 = abs(sin(a1 * 6.0));
      g += ring(r, 0.62 + star12 * 0.21, 0.011) * 0.75;

      // Radial degree ticks & pulsing shockwave ripple
      float ticks = step(0.92, cos(a2 * 24.0)) * step(0.34, r) * step(r, 0.62);
      g += ticks * 0.65;

      float pulse = ring(r, fract(uTime * 0.55) * 0.95, 0.045) * 0.55;
      g += pulse;

      if (g < 0.03) discard;
      vec3 col = mix(uColB * 2.4, uColA * 4.0, clamp(g, 0.0, 1.0));
      // Bright leading edge when expanding
      float edgeGlow = ring(r, uReveal, 0.05) * step(uReveal, 0.97);
      col += uColA * edgeGlow * 5.0;

      gl_FragColor = vec4(col, clamp(g + edgeGlow, 0.0, 1.0));
    }
  `;

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(diameter, diameter), mat);
  mesh.rotation.x = -Math.PI / 2;

  return {
    mesh,
    update(t, reveal = 1.0) {
      uniforms.uTime.value = t;
      uniforms.uReveal.value = THREE.MathUtils.clamp(reveal, 0, 1);
      mesh.visible = reveal > 0.01;
    },
  };
}

// ==================== 3. UFOTABLE 3D CRESCENT SWORD-SLASH & GROUND SHOCKWAVE ====================
export type SwordSlashVFX = {
  group: THREE.Group;
  triggerAt: (progress: number, intensity?: number) => void; // progress 0..1 across slash lifetime
};

export function createUfotableSlashArc(
  coreHex = "#FFFFFF",
  midHex = "#38F2FF",
  outerHex = "#6B2CF5",
  radius = 5.4,
  arcSpan = Math.PI * 1.32,
  bladeWidth = 2.1
): SwordSlashVFX {
  const group = new THREE.Group();
  const uniforms = {
    uProg: { value: 0 },
    uInt: { value: 1.0 },
    uCore: { value: new THREE.Color(coreHex) },
    uMid: { value: new THREE.Color(midHex) },
    uOuter: { value: new THREE.Color(outerHex) },
  };

  // Build custom curved crescent ribbon geometry: uv.x = along arc (0 tail -> 1 head), uv.y = inner(0) -> outer cutting edge(1)
  const segU = 64;
  const segV = 12;
  const verts: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  for (let iu = 0; iu <= segU; iu++) {
    const u = iu / segU;
    const ang = -arcSpan * 0.5 + u * arcSpan;
    // Crescent tapers at both ends, widest near leading 72%
    const taper = Math.sin(Math.pow(u, 0.75) * Math.PI);
    const rOuter = radius;
    const rInner = radius - bladeWidth * taper;
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const r = THREE.MathUtils.lerp(rInner, rOuter, v);
      const zWarp = Math.sin(v * Math.PI) * 0.16 * taper;
      verts.push(Math.cos(ang) * r, zWarp, Math.sin(ang) * r);
      uvs.push(u, v);
    }
  }
  for (let iu = 0; iu < segU; iu++) {
    for (let iv = 0; iv < segV; iv++) {
      const a = iu * (segV + 1) + iv;
      const b = a + 1;
      const c = (iu + 1) * (segV + 1) + iv + 1;
      const d = c - 1;
      idx.push(a, b, c, a, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);

  const vert = /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const frag = /* glsl */ `
    uniform float uProg;
    uniform float uInt;
    uniform vec3 uCore;
    uniform vec3 uMid;
    uniform vec3 uOuter;
    varying vec2 vUv;
    ${GLSL_NOISE}
    void main() {
      // Head sweeps from 0 -> 1.25; tail dissolves behind it!
      float head = uProg * 1.28;
      float tail = max(0.0, uProg * 1.35 - 0.68);
      if (vUv.x > head || vUv.x < tail) discard;

      float along = (vUv.x - tail) / max(0.001, head - tail);
      float n = fbm(vec2(vUv.x * 16.0 - uProg * 8.0, vUv.y * 8.0));

      // Razor-sharp bright outer cutting rim (vUv.y -> 1.0) + turbulent plasma wake
      float outerEdge = pow(vUv.y, 2.2);
      float shred = smoothstep(0.24, 0.75, along * 0.75 + outerEdge * 0.65 + (n - 0.45) * 0.55);
      float fadeOut = 1.0 - smoothstep(0.75, 1.0, uProg);
      float alpha = shred * fadeOut * smoothstep(0.0, 0.12, along) * (1.0 - smoothstep(0.94, 1.0, along));
      if (alpha < 0.02) discard;

      vec3 col = mix(uOuter * 2.2, uMid * 3.8, smoothstep(0.25, 0.78, outerEdge + n * 0.25));
      col = mix(col, uCore * 5.2, pow(outerEdge * along, 2.6));
      gl_FragColor = vec4(col * uInt, clamp(alpha, 0.0, 1.0));
    }
  `;

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });

  group.add(new THREE.Mesh(geo, mat));
  group.visible = false;

  return {
    group,
    triggerAt(progress, intensity = 1.0) {
      if (progress <= 0 || progress >= 1) {
        group.visible = false;
        return;
      }
      group.visible = true;
      uniforms.uProg.value = progress;
      uniforms.uInt.value = intensity;
    },
  };
}

/** Expanding GLSL ground shockwave ring + dust/mana blast dome! */
export function createGroundShockwave(colorHex = "#FF8C2A", maxRadius = 14): {
  mesh: THREE.Mesh;
  triggerAt: (progress: number) => void;
} {
  const uniforms = {
    uProg: { value: 0 },
    uCol: { value: new THREE.Color(colorHex) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uProg;
      uniform vec3 uCol;
      varying vec2 vUv;
      void main() {
        float r = length((vUv - 0.5) * 2.0);
        float target = uProg * 0.96;
        float w = 0.08 * (1.0 - uProg * 0.5);
        float ring = 1.0 - smoothstep(w * 0.35, w, abs(r - target));
        float fade = pow(1.0 - uProg, 1.25);
        float a = ring * fade;
        if (a < 0.015) discard;
        gl_FragColor = vec4(uCol * 4.2, a);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(maxRadius * 2, maxRadius * 2), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.visible = false;
  return {
    mesh,
    triggerAt(p) {
      if (p <= 0 || p >= 1) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      uniforms.uProg.value = p;
    },
  };
}

// ==================== 4. VOLUMETRIC FRESNEL GOD-RAY LIGHT SHAFTS ====================
export function createVolumetricGodRays(colorHex = "#8EC8FF", shaftCount = 5): THREE.Group {
  const g = new THREE.Group();
  const vert = /* glsl */ `
    varying vec2 vUv;
    varying vec3 vNormalW;
    varying vec3 vViewW;
    void main() {
      vUv = uv;
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vNormalW = normalize(mat3(modelMatrix) * normal);
      vViewW = normalize(cameraPosition - wp.xyz);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;
  const frag = /* glsl */ `
    uniform vec3 uCol;
    varying vec2 vUv;
    varying vec3 vNormalW;
    varying vec3 vViewW;
    void main() {
      float fres = pow(abs(dot(vNormalW, vViewW)), 1.9);
      float vFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
      float a = fres * vFade * 0.17;
      if (a < 0.005) discard;
      gl_FragColor = vec4(uCol * 1.6, a);
    }
  `;
  const mat = new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(colorHex) } },
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });

  for (let i = 0; i < shaftCount; i++) {
    const u = (i / Math.max(1, shaftCount - 1)) - 0.5;
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 3.6, 26, 20, 1, true), mat);
    cone.position.set(u * 6.5, 11.5, -8.5 + Math.abs(u) * 2.0);
    cone.rotation.x = 0.42;
    cone.rotation.z = -u * 0.18;
    g.add(cone);
  }
  return g;
}

// ==================== 5. 450-INSTANCE VELOCITY-STRETCHED GPU SPARKS ====================
export type SparkSystemMode = "ambient_embers" | "parry_burst" | "abyssal_vortex";

export type GPUSparkSystem = {
  mesh: THREE.InstancedMesh;
  update: (
    t: number,
    mode: SparkSystemMode,
    origin: THREE.Vector3,
    burstProgress?: number,
    tintHex?: string
  ) => void;
};

export function createGPUSparkSystem(count = 450): GPUSparkSystem {
  // Slender octahedron needle aligned along +Y so aligning +Y to velocity creates realistic anime motion-streak sparks!
  const geo = new THREE.OctahedronGeometry(0.045, 0);
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#FFFFFF").multiplyScalar(3.6),
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  // Deterministic per-particle random seeds
  const seeds = Array.from({ length: count }, (_, i) => {
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const h2 = Math.sin(i * 78.233 + 1.7) * 29432.1357;
    const h3 = Math.sin(i * 41.613 + 3.3) * 19384.7731;
    return {
      r1: h1 - Math.floor(h1),
      r2: h2 - Math.floor(h2),
      r3: h3 - Math.floor(h3),
    };
  });

  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const vel = new THREE.Vector3();
  const col = new THREE.Color();

  return {
    mesh,
    update(t, mode, origin, burstProgress = 0, tintHex = "#FF9E38") {
      col.set(tintHex).multiplyScalar(3.4);
      mat.color.copy(col);

      for (let i = 0; i < count; i++) {
        const { r1, r2, r3 } = seeds[i];
        if (mode === "ambient_embers") {
          let rad = 3.2 + r1 * 12.5;
          const ang = r2 * Math.PI * 2 + t * (0.16 + r3 * 0.22);
          // Keep front +Z camera corridor clean so embers never speck across close-up faces!
          if (Math.sin(ang) > 0.35 && rad < 5.5) rad += 3.5;
          const y = ((r3 * 12.0 + t * (0.65 + r1 * 0.9)) % 12.0) + 0.2;
          dummy.position.set(
            origin.x + Math.cos(ang) * rad,
            origin.y + y,
            origin.z + Math.sin(ang) * rad
          );
          vel.set(-Math.sin(ang) * 0.3, 1.0, Math.cos(ang) * 0.3).normalize();
          dummy.quaternion.setFromUnitVectors(up, vel);
          const sc = 0.45 + 0.35 * Math.sin(t * 4.5 + i);
          dummy.scale.set(sc * 0.6, sc * 1.6, sc * 0.6);
        } else if (mode === "parry_burst") {
          // Explosive directional shower of blade-clash sparks originating strictly at sword contact!
          const p = THREE.MathUtils.clamp(burstProgress * (0.75 + r3 * 0.6), 0.001, 1.4);
          const theta = (r1 - 0.5) * Math.PI * 1.35;
          const phi = r2 * Math.PI * 2;
          const spd = 4.2 + r3 * 11.5;
          const vx = Math.sin(theta) * Math.cos(phi) * spd;
          const vy = Math.abs(Math.cos(theta)) * spd * 0.85 + 2.0 - 9.8 * p;
          const vz = Math.sin(theta) * Math.sin(phi) * spd;

          dummy.position.set(
            origin.x + vx * p,
            Math.max(0.05, origin.y + (Math.abs(Math.cos(theta)) * spd * 0.85 + 2.0) * p - 4.9 * p * p),
            origin.z + vz * p
          );
          vel.set(vx, vy, vz).normalize();
          dummy.quaternion.setFromUnitVectors(up, vel);
          const fade = Math.max(0.001, 1.0 - p * 0.82);
          dummy.scale.set(0.50 * fade, (2.6 + r3 * 3.4) * fade, 0.50 * fade);
        } else {
          // "abyssal_vortex": Clean wide perimeter mana vortex (radius >= 2.8m so face/character stays 100% noise-free!)
          const life = (r3 + t * (0.55 + r1 * 0.45)) % 1.0;
          let rad = (2.85 + r1 * 3.6) * (0.85 + life * 0.45);
          const ang = r2 * Math.PI * 2 + t * (2.6 + (1.0 - r1) * 1.8);
          if (Math.sin(ang) > 0.40 && rad < 4.8) rad += 2.8;
          const y = life * 8.2;
          dummy.position.set(
            origin.x + Math.cos(ang) * rad,
            origin.y + y,
            origin.z + Math.sin(ang) * rad
          );
          vel.set(-Math.sin(ang) * rad * 2.5, 2.8, Math.cos(ang) * rad * 2.5).normalize();
          dummy.quaternion.setFromUnitVectors(up, vel);
          const fade = Math.sin(life * Math.PI);
          dummy.scale.set(0.55 * fade, (2.1 + r2 * 2.5) * fade, 0.55 * fade);
        }
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

// ==================== 6. ZERO-GRAVITY LEVITATING STONE DEBRIS & MIRROR SWORD SHARDS ====================
export function createLevitatingDebris(count = 38): {
  group: THREE.Group;
  update: (t: number, liftProgress: number, center: THREE.Vector3) => void;
} {
  const group = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({
    color: "#232634",
    roughness: 0.85,
    metalness: 0.18,
    flatShading: true,
  });
  const rocks: Array<{ m: THREE.Mesh; rx: number; rz: number; maxH: number; rotSpd: number; sz: number }> = [];
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + (i % 3) * 0.21;
    let dist = 1.85 + ((i * 29) % 17) * 0.34;
    // Keep front +Z camera line-of-sight clear so floating boulders never occlude hero close-ups/posters!
    if (Math.sin(ang) > 0.45 && Math.abs(Math.cos(ang)) < 0.75) {
      dist += 3.8;
    }
    const sz = 0.11 + ((i * 13) % 7) * 0.048;
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), rockMat);
    m.scale.set(1.2, 0.72, 0.95);
    m.castShadow = true;
    group.add(m);
    rocks.push({
      m,
      rx: Math.cos(ang) * dist,
      rz: Math.sin(ang) * dist,
      maxH: 0.75 + ((i * 19) % 11) * 0.34,
      rotSpd: 0.6 + (i % 5) * 0.35,
      sz,
    });
  }
  return {
    group,
    update(t, liftProgress, center) {
      const p = THREE.MathUtils.clamp(liftProgress, 0, 1);
      group.visible = p > 0.01;
      if (!group.visible) return;
      rocks.forEach((rk, i) => {
        const tremble = p < 0.25 ? Math.sin(t * 48 + i) * 0.025 : 0;
        const floatY = Math.pow(p, 0.8) * rk.maxH + Math.sin(t * 2.2 + i) * 0.08 * p;
        rk.m.position.set(center.x + rk.rx + tremble, rk.sz * 0.4 + floatY, center.z + rk.rz);
        rk.m.rotation.set(t * rk.rotSpd * p + i, t * rk.rotSpd * 0.8 * p, i * 0.5);
      });
    },
  };
}

/** 18 Mirror-Steel Shattered Blade Shards for Bullet-Time Slow-Motion Orbit! */
export function createShatteredBladeShards(count = 18): {
  group: THREE.Group;
  update: (t: number, explodeProgress: number, origin: THREE.Vector3) => void;
} {
  const group = new THREE.Group();
  const shardMat = new THREE.MeshStandardMaterial({
    color: "#EAF4FF",
    emissive: "#6AE0FF",
    emissiveIntensity: 1.45,
    roughness: 0.06,
    metalness: 0.96,
    flatShading: true,
  });
  const items: Array<{ m: THREE.Mesh; dir: THREE.Vector3; spin: THREE.Vector3 }> = [];
  for (let i = 0; i < count; i++) {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.20 + (i % 3) * 0.07, 0.06);
    s.lineTo(0.09, 0.34 + (i % 4) * 0.08);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.026, bevelEnabled: false });
    g.center();
    const m = new THREE.Mesh(g, shardMat);
    group.add(m);
    const a = (i / count) * Math.PI * 2;
    const el = ((i % 5) - 2) * 0.26;
    const rScale = 0.38 + (i % 4) * 0.16;
    items.push({
      m,
      dir: new THREE.Vector3(Math.cos(a) * rScale, el + 0.12, Math.sin(a) * rScale * 0.75),
      spin: new THREE.Vector3(1.8 + (i % 4), 2.3 - (i % 3), 1.4 + (i % 5) * 0.4),
    });
  }
  return {
    group,
    update(t, explodeProgress, origin) {
      const p = THREE.MathUtils.clamp(explodeProgress, 0, 1);
      group.visible = p > 0.005;
      if (!group.visible) return;
      // Fast initial burst that freezes into dramatic slow-motion drift inside the 9:16 portrait center!
      const dist = Math.pow(p, 0.36) * 1.25;
      items.forEach((it, idx) => {
        it.m.position.set(
          origin.x + it.dir.x * dist,
          origin.y + it.dir.y * dist,
          origin.z + it.dir.z * dist
        );
        it.m.rotation.set(
          idx + dist * it.spin.x + t * 0.45,
          idx * 2 + dist * it.spin.y + t * 0.55,
          dist * it.spin.z
        );
      });
    },
  };
}

// ==================== 7. SOLO-LEVELING HOLOGRAM SYSTEM WINDOWS (SEVERABLE IN HALF!) ====================
export type CustomSystemWindowSpec = {
  header: string;
  mainStat: string;
  subLine: string;
  accent: string;
  cracked?: boolean;
};

export type SystemWindowMode =
  | "kael_zero"
  | "system_error"
  | "kael_monarch"
  | "valkor_max"
  | CustomSystemWindowSpec;

function drawSystemHUD(
  ctx: CanvasRenderingContext2D,
  header: string,
  mainStat: string,
  subLine: string,
  accent: string,
  cracked: boolean
) {
  const W = 768;
  const H = 320;
  ctx.clearRect(0, 0, W, H);

  // Translucent dark-abyssal HUD glass + scanlines
  ctx.fillStyle = "rgba(6, 12, 24, 0.80)";
  ctx.beginPath();
  ctx.roundRect(18, 18, W - 36, H - 36, 14);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.03)";
  for (let y = 24; y < H - 24; y += 8) {
    ctx.fillRect(24, y, W - 48, 3);
  }

  // Outer glowing border + ornate anime RPG corner brackets
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  ctx.lineWidth = 11;
  const bLen = 46;
  for (const [bx, by, sx, sy] of [
    [16, 16, 1, 1],
    [W - 16, 16, -1, 1],
    [16, H - 16, 1, -1],
    [W - 16, H - 16, -1, -1],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(bx, by + sy * bLen);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + sx * bLen, by);
    ctx.stroke();
  }

  // Header bar
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.2;
  ctx.fillRect(36, 36, W - 72, 52);
  ctx.globalAlpha = 1.0;

  ctx.fillStyle = accent;
  ctx.textAlign = "center";
  ctx.font = '800 30px "Montserrat", "Segoe UI", sans-serif';
  ctx.fillText(header, W / 2, 72);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '900 84px "Montserrat", "Trebuchet MS", sans-serif';
  ctx.fillText(mainStat, W / 2, 184);

  ctx.fillStyle = accent;
  ctx.font = '800 34px "Montserrat", "Segoe UI", sans-serif';
  ctx.fillText(subLine, W / 2, 256);

  if (cracked) {
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(W * 0.52, 18);
    ctx.lineTo(W * 0.46, 112);
    ctx.lineTo(W * 0.55, 196);
    ctx.lineTo(W * 0.48, H - 18);
    ctx.moveTo(W * 0.46, 112);
    ctx.lineTo(W * 0.28, 164);
    ctx.moveTo(W * 0.55, 196);
    ctx.lineTo(W * 0.74, 242);
    ctx.stroke();
  }
}

export function createSeverableSystemWindow(mode: SystemWindowMode, width = 3.2): {
  group: THREE.Group;
  setMode: (m: SystemWindowMode) => void;
  setSever: (splitAmount: number) => void; // 0 intact -> 1 sliced diagonally into two drifting halves!
} {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 320;
  const ctx = c.getContext("2d")!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const paintMode = (m: SystemWindowMode) => {
    if (typeof m === "object") {
      drawSystemHUD(ctx, m.header, m.mainStat, m.subLine, m.accent, Boolean(m.cracked));
    } else if (m === "kael_zero") {
      drawSystemHUD(ctx, "[ SISTEM PENGHAKIMAN ]", "LEVEL: 000", "STATUS: VONIS EKSEKUSI", "#FF3B48", false);
    } else if (m === "system_error") {
      drawSystemHUD(ctx, "[ PERINGATAN KRITIS !! ]", "ERROR: ???", "BATAS SISTEM HANCUR", "#38F2FF", true);
    } else if (m === "kael_monarch") {
      drawSystemHUD(ctx, "[ OTORITAS TERTINGGI ]", "LEVEL: ∞", "SOVEREIGN BAYANGAN", "#38F2FF", false);
    } else {
      drawSystemHUD(ctx, "[ SOVEREIGN ABU — VALKOR ]", "99,999 MAX", "TINGKAT BENCANA: DEWA", "#FFB02E", false);
    }
    tex.needsUpdate = true;
  };
  paintMode(mode);

  const h = width * (320 / 768);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    side: THREE.DoubleSide,
    toneMapped: false,
  });

  // Build TWO complementary diagonal triangle meshes so the HUD window can literally be SLICED IN HALF by Kael's katana!
  const makeHalf = (upperLeft: boolean) => {
    const hw = width / 2;
    const hh = h / 2;
    const geo = new THREE.BufferGeometry();
    const pos = upperLeft
      ? new Float32Array([-hw, -hh, 0, hw, hh, 0, -hw, hh, 0])
      : new Float32Array([-hw, -hh, 0, hw, -hh, 0, hw, hh, 0]);
    const uvs = upperLeft
      ? new Float32Array([0, 0, 1, 1, 0, 1])
      : new Float32Array([0, 0, 1, 0, 1, 1]);
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    return new THREE.Mesh(geo, mat);
  };

  const group = new THREE.Group();
  const halfA = makeHalf(true);
  const halfB = makeHalf(false);
  group.add(halfA, halfB);

  let currentKey = typeof mode === "string" ? mode : JSON.stringify(mode);
  return {
    group,
    setMode(m) {
      const nextKey = typeof m === "string" ? m : JSON.stringify(m);
      if (nextKey !== currentKey) {
        currentKey = nextKey;
        paintMode(m);
      }
    },
    setSever(s) {
      halfA.position.set(-s * 0.65, s * 0.42, s * 0.15);
      halfA.rotation.z = s * 0.22;
      halfB.position.set(s * 0.65, -s * 0.42, -s * 0.15);
      halfB.rotation.z = -s * 0.24;
    },
  };
}

// ==================== 8. REFERENCE REEL SIGNATURE VFX: ARCH PORTAL (#43), CRYSTAL WAVE (#49) & RISING ROBLOX CUBES ====================

/** Concentric Golden/Abyssal Arch Portal (#43 in reference Reel!) — 3 nested glowing U-arch shells + blazing HDR core! */
export function createConcentricArchPortal(outerHex = "#FFB028", coreHex = "#FFF6D2"): {
  group: THREE.Group;
  update: (t: number, openProgress: number) => void;
} {
  const group = new THREE.Group();

  const makeArchGeo = (w: number, h: number, depth: number) => {
    const s = new THREE.Shape();
    const hw = w / 2;
    const r = hw;
    const straight = Math.max(0.4, h - r);
    s.moveTo(-hw, 0);
    s.lineTo(-hw, straight);
    s.absarc(0, straight, r, Math.PI, 0, true);
    s.lineTo(hw, 0);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 24 });
    g.translate(0, 0, -depth / 2);
    return g;
  };

  const shells: THREE.Mesh[] = [];
  for (const [scale, op, depth] of [
    [1.32, 0.22, 0.65],
    [1.15, 0.42, 0.48],
    [1.0, 0.78, 0.30],
  ] as const) {
    const m = new THREE.Mesh(
      makeArchGeo(3.6 * scale, 4.8 * scale, depth),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(outerHex).multiplyScalar(1.9),
        transparent: true,
        opacity: op,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      })
    );
    group.add(m);
    shells.push(m);
  }

  const coreMesh = new THREE.Mesh(
    makeArchGeo(2.8, 3.9, 0.16),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(coreHex).multiplyScalar(3.4),
      transparent: true,
      opacity: 0.95,
      toneMapped: false,
    })
  );
  coreMesh.position.z = 0.08;
  group.add(coreMesh);

  return {
    group,
    update(t, openProgress) {
      const p = THREE.MathUtils.clamp(openProgress, 0, 1);
      group.visible = p > 0.01;
      if (!group.visible) return;
      const pulse = 1 + Math.sin(t * 6) * 0.03;
      group.scale.set(p * pulse, Math.pow(p, 0.7) * pulse, 1);
      shells.forEach((sh, idx) => {
        sh.position.z = Math.sin(t * 4 + idx) * 0.06;
      });
    },
  };
}

/** Erupting Faceted Crystal / Abyssal Spike Wave (#49 in reference Reel!) — translucent cyan outer facets + glowing HDR yellow-white cores! */
export function createEruptingCrystalWave(
  outerHex = "#62E4FF",
  coreHex = "#FFF3AE",
  count = 22
): {
  group: THREE.Group;
  triggerAt: (progress: number) => void;
} {
  const group = new THREE.Group();
  const outerMat = new THREE.MeshStandardMaterial({
    color: outerHex,
    emissive: outerHex,
    emissiveIntensity: 0.55,
    roughness: 0.14,
    metalness: 0.25,
    transparent: true,
    opacity: 0.74,
    flatShading: true,
  });
  const coreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(coreHex).multiplyScalar(3.1),
    toneMapped: false,
  });

  const spikes: Array<{ holder: THREE.Group; order: number; targetScale: number }> = [];

  for (let i = 0; i < count; i++) {
    const u = i / Math.max(1, count - 1); // 0 (start near Kael) -> 1 (surging forward down bridge!)
    const holder = new THREE.Group();
    const lane = (i % 3) - 1; // -1, 0, +1
    const jitterX = Math.sin(i * 7.3) * 0.45;
    holder.position.set(lane * 0.85 + jitterX, -0.1, -u * 7.8);

    // Aggressive forward-leaning anime crystal crest angle (#49!)
    holder.rotation.x = -0.52 - (i % 4) * 0.08;
    holder.rotation.z = -lane * 0.28 + Math.cos(i * 3.1) * 0.14;

    const h = 1.65 + u * 1.85 + (i % 3) * 0.35;
    const r = 0.26 + u * 0.16;

    const outerCone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), outerMat);
    outerCone.position.y = h * 0.45;
    holder.add(outerCone);

    const innerCore = new THREE.Mesh(new THREE.ConeGeometry(r * 0.52, h * 0.78, 5), coreMat);
    innerCore.position.y = h * 0.40;
    holder.add(innerCore);

    group.add(holder);
    spikes.push({ holder, order: u, targetScale: 1.0 });
  }

  return {
    group,
    triggerAt(progress) {
      const p = THREE.MathUtils.clamp(progress, 0, 1);
      group.visible = p > 0.01;
      if (!group.visible) return;
      spikes.forEach(({ holder, order, targetScale }) => {
        const local = THREE.MathUtils.clamp((p - order * 0.58) * 3.2, 0, 1);
        // Snappy anime overshoot pop!
        const pop = local < 1 ? 1 + 1.8 * Math.pow(local - 1, 3) + 0.8 * Math.pow(local - 1, 2) : 1;
        const s = Math.max(0.001, (local > 0 ? pop : 0) * targetScale);
        holder.visible = local > 0.01;
        holder.scale.set(s, s, s);
      });
    },
  };
}

/** Rising Translucent Beveled Roblox Energy Cubes — clean, iconic zero-noise Roblox-Anime awakening VFX! */
export function createRisingRobloxCubes(count = 20): {
  group: THREE.Group;
  update: (t: number, intensity: number, center: THREE.Vector3, colorHex?: string) => void;
} {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#48F0FF").multiplyScalar(2.6),
    transparent: true,
    opacity: 0.74,
    toneMapped: false,
  });

  const geo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
  const cubes: Array<{ m: THREE.Mesh; ang: number; rad: number; spd: number; phase: number; sz: number }> = [];
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + (i % 3) * 0.28;
    let rad = 1.65 + (i % 5) * 0.48;
    const sz = 0.60 + (i % 4) * 0.22;
    const m = new THREE.Mesh(geo, mat);
    group.add(m);
    cubes.push({
      m,
      ang,
      rad,
      spd: 0.55 + (i % 4) * 0.22,
      phase: (i * 0.37) % 1.0,
      sz,
    });
  }

  return {
    group,
    update(t, intensity, center, colorHex = "#48F0FF") {
      const k = THREE.MathUtils.clamp(intensity, 0, 1);
      group.visible = k > 0.01;
      if (!group.visible) return;
      mat.color.set(colorHex).multiplyScalar(2.2);
      mat.opacity = 0.72 * k;
      cubes.forEach((cb, idx) => {
        const life = (cb.phase + t * cb.spd * 0.35) % 1.0;
        const y = 0.25 + life * 4.4;
        const fade = Math.sin(life * Math.PI) * k;
        const curAng = cb.ang + t * 0.32;
        // Dynamically push cubes out of the +Z front camera corridor so no cube ever blocks a character's chest or face!
        const frontPush = Math.sin(curAng) > 0.15 ? 2.8 * Math.sin(curAng) : 0;
        const rNow = cb.rad + frontPush;
        cb.m.position.set(
          center.x + Math.cos(curAng) * rNow,
          center.y + y,
          center.z + Math.sin(curAng) * rNow
        );
        cb.m.rotation.set(t * 1.4 + idx, t * 1.1 + idx * 0.5, idx);
        cb.m.scale.setScalar(Math.max(0.01, cb.sz * fade));
      });
    },
  };
}
