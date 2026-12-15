// Cinema-Grade Post-FX Composition Shell for VinCreation Roblox Anime-Cinematic Skill (v2).
// Pipeline:
//   RenderPass -> LensBlur(pre+main 85mm bokeh) -> [Bloom + ChromaticAberration + AnimeImpactFrame + ACES_FILMIC + Vignette]
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BlendFunction,
  BloomEffect,
  ChromaticAberrationEffect,
  Effect,
  EffectComposer,
  EffectPass,
  RenderPass,
  ToneMappingEffect,
  ToneMappingMode,
  VignetteEffect,
} from "postprocessing";
import { LensBlur } from "./lensblur";
import { Subtitles, SubCue } from "./Subtitles";

export type PostFXState = {
  focusDist: number;
  bokeh: number; // cInf px at 1920h (10-16 on CU, 5-8 on MS, 0 on crisp epic wides)
  chromatic?: number; // 0.0005 subtle -> 0.0085 on sword clashes/awakenings
  impact?: number; // 0..1 Ufotable stark B&W/cyan radial lightning impact frame!
  impactInvert?: boolean;
  impactCenter?: [number, number];
  bloomIntensity?: number;
};

export type RobloxWorldController = {
  root: THREE.Group;
  update: (f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => PostFXState;
  dispose?: () => void;
};

// Ufotable / MAPPA style stark high-contrast radial anime impact frame post-shader
const impactFrag = /* glsl */ `
uniform float strength;
uniform float invertFlag;
uniform vec2 center;

float hash1(float n) { return fract(sin(n) * 43758.5453123); }

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  if (strength < 0.01) { outputColor = inputColor; return; }
  vec2 d = (uv - center) * vec2(0.5625, 1.0);
  float r = length(d);
  float ang = atan(d.y, d.x);
  float sector = floor((ang + 3.14159265) * 28.0);
  float ray = step(0.56, hash1(sector * 13.7)) * smoothstep(0.08, 0.42, r);

  float lum = dot(inputColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  float bw = smoothstep(0.18, 0.42, lum + ray * 0.55);
  if (invertFlag > 0.5) bw = 1.0 - bw;

  vec3 stark = mix(vec3(0.02, 0.03, 0.06), vec3(0.88, 0.97, 1.0), bw);
  outputColor = vec4(mix(inputColor.rgb, stark, clamp(strength, 0.0, 1.0)), inputColor.a);
}`;

class AnimeImpactEffect extends Effect {
  constructor() {
    super("AnimeImpactEffect", impactFrag, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, THREE.Uniform>([
        ["strength", new THREE.Uniform(0)],
        ["invertFlag", new THREE.Uniform(0)],
        ["center", new THREE.Uniform(new THREE.Vector2(0.5, 0.5))],
      ]),
    });
  }
  setParams(strength: number, invert: boolean, cx = 0.5, cy = 0.5) {
    this.uniforms.get("strength")!.value = strength;
    this.uniforms.get("invertFlag")!.value = invert ? 1.0 : 0.0;
    (this.uniforms.get("center")!.value as THREE.Vector2).set(cx, cy);
  }
}

const makeBloom = () => {
  const b = new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity: 1.35,
    luminanceThreshold: 0.95,
    luminanceSmoothing: 0.25,
    mipmapBlur: true,
    levels: 6,
    radius: 0.68,
  });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const Inner: React.FC<{ createWorld: () => RobloxWorldController; onReady: () => void }> = ({
  createWorld,
  onReady,
}) => {
  const f = useCurrentFrame();
  const { gl, camera, scene, size } = useThree();
  const world = useMemo(() => createWorld(), [createWorld]);
  const readyRef = useRef(false);

  const pipeline = useMemo(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const composer = new EffectComposer(gl, {
      frameBufferType: THREE.HalfFloatType,
      multisampling: 4,
    });
    const renderPass = new RenderPass(scene, cam);
    const lens = new LensBlur({ maxCoC: 22, nearScale: 1.25 });
    const bloom = makeBloom();
    const chroma = new ChromaticAberrationEffect({
      offset: new THREE.Vector2(0.0005, 0.0005),
      radialModulation: true,
      modulationOffset: 0.2,
    });
    const impact = new AnimeImpactEffect();
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
    const vignette = new VignetteEffect({ eskil: false, offset: 0.28, darkness: 0.58 });

    composer.addPass(renderPass);
    composer.addPass(new EffectPass(cam, lens.pre));
    composer.addPass(new EffectPass(cam, lens.main));
    composer.addPass(new EffectPass(cam, bloom, chroma, impact, tone, vignette));
    return { composer, lens, bloom, chroma, impact };
  }, [gl, camera, scene]);

  useEffect(() => {
    return () => {
      pipeline.lens.dispose();
      pipeline.composer.dispose();
      world.dispose?.();
    };
  }, [pipeline, world]);

  useLayoutEffect(() => {
    pipeline.composer.setSize(size.width, size.height, false);
  }, [pipeline, size.width, size.height]);

  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const fx = world.update(f, cam, scene);
    pipeline.lens.focus = Math.max(0.4, fx.focusDist);
    pipeline.lens.cInf = fx.bokeh;
    pipeline.bloom.intensity = fx.bloomIntensity ?? 1.35;
    const c = fx.chromatic ?? 0.0005;
    pipeline.chroma.offset.set(c, c * 0.75);
    pipeline.impact.setParams(
      fx.impact ?? 0,
      Boolean(fx.impactInvert),
      fx.impactCenter?.[0] ?? 0.5,
      fx.impactCenter?.[1] ?? 0.5
    );

    pipeline.composer.render();
    if (!readyRef.current) {
      readyRef.current = true;
      onReady();
    }
  }, [f, camera, scene, world, pipeline, size.width, size.height, onReady]);

  useFrame(() => {
    pipeline.composer.render();
  }, 1);

  return <primitive object={world.root} dispose={null} />;
};

export const RobloxAnimeShort: React.FC<{
  createWorld: () => RobloxWorldController;
  cues: SubCue[];
  subtitleMode?: "punch-word" | "safe-pill";
  fps?: number;
}> = ({ createWorld, cues, subtitleMode = "punch-word", fps = 30 }) => {
  const handleRef = useRef<number | null>(null);
  const doneRef = useRef(false);

  if (!doneRef.current && handleRef.current === null) {
    handleRef.current = delayRender("roblox-anime-cinema-init");
  }
  const onReady = useCallback(() => {
    doneRef.current = true;
    if (handleRef.current !== null) {
      const h = handleRef.current;
      handleRef.current = null;
      setTimeout(() => continueRender(h), 0);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (handleRef.current !== null) {
        continueRender(handleRef.current);
        handleRef.current = null;
      }
    };
  }, []);

  return (
    <AbsoluteFill style={{ background: "#04050A" }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        gl={{
          antialias: false,
          stencil: false,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMappingExposure: 1.05,
        }}
        camera={{ fov: 40, near: 0.18, far: 1200 }}
      >
        <Inner createWorld={createWorld} onReady={onReady} />
      </ThreeCanvas>
      <Subtitles cues={cues} fps={fps} mode={subtitleMode} />
    </AbsoluteFill>
  );
};
