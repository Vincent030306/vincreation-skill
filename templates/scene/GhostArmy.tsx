// "Ghost Army" (104 s vertical cartoon 3D story short in the cartoon-3d-short style).
// Post-processing order (identical to the proven BridgeShort pipeline):
//   RenderPass -> InkPass (world ink lines) -> LensBlur pre + main -> [Bloom + NEUTRAL tone map + Grade] (MSAA 4).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BlendFunction,
  BloomEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  ToneMappingEffect,
  ToneMappingMode,
} from "postprocessing";
import { GhostArmyWorld } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, FLASH_AT, SHOTS, layersAt, dofAt } from "./story";
import { Subtitles } from "./Subtitles";
import { Overlays } from "./Overlays";

export const GHOST_ARMY_FRAMES = TOTAL;

const makeBloom = () => {
  const b = new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity: 0.5,
    luminanceThreshold: 1.0,
    luminanceSmoothing: 0.2,
    mipmapBlur: true,
    levels: 6,
    radius: 0.6,
  });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3();
const fpt = new THREE.Vector3();

const Inner: React.FC<{ id: number; onReady: () => void }> = ({ id, onReady }) => {
  const f = useCurrentFrame();
  const { gl, camera, scene, size } = useThree();
  const world = useMemo(() => new GhostArmyWorld(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const readyRef = useRef(false);

  const pipeline = useMemo(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const composer = new EffectComposer(gl, {
      frameBufferType: THREE.HalfFloatType,
      multisampling: 4,
    });
    const renderPass = new RenderPass(scene, cam);
    const ink = new InkPass(scene, cam);
    const lens = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
    const bloom = makeBloom();
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
    const grade = new GradeEffect(GRADES.day, GRADE_STRENGTH.day);

    composer.addPass(renderPass);
    composer.addPass(ink);
    composer.addPass(new EffectPass(cam, lens.pre));
    composer.addPass(new EffectPass(cam, lens.main));
    composer.addPass(new EffectPass(cam, bloom, tone, grade));
    return { composer, ink, lens, bloom, tone, grade };
  }, [gl, camera, scene]);

  useEffect(() => {
    return () => {
      pipeline.ink.dispose();
      pipeline.lens.dispose();
      pipeline.composer.dispose();
    };
  }, [pipeline]);

  useLayoutEffect(() => {
    pipeline.composer.setSize(size.width, size.height, false);
  }, [pipeline, size.width, size.height]);

  // Pose & render synchronously on every frame update so scene + camera + shaders are exact before capture
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    target.copy(world.update(id, f, cam, scene));
    noInkFallback(world.root);

    const d = dofAt(f);
    cam.getWorldDirection(fwd);
    if (d.focus) fpt.set(...d.focus(f));
    else fpt.copy(target);
    pipeline.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
    pipeline.lens.cInf = d.cInf;
    gradeFor(pipeline.grade, SHOTS[id - 1].light);

    pipeline.composer.render();
    if (!readyRef.current) {
      readyRef.current = true;
      onReady();
    }
  }, [f, id, camera, scene, world, target, pipeline, size.width, size.height, onReady]);

  // Priority > 0 disables R3F default auto-render so EffectComposer output stays intact
  useFrame(() => {
    pipeline.composer.render();
  }, 1);

  return <primitive object={world.root} dispose={null} />;
};

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => {
  const handleRef = useRef<number | null>(null);
  const doneRef = useRef(false);
  if (!doneRef.current && handleRef.current === null) {
    handleRef.current = delayRender(`ghost-army-shot-${id}`);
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
    <AbsoluteFill style={{ opacity: alpha }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        gl={{
          antialias: false,
          stencil: false,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMappingExposure: 1.0,
        }}
        camera={{ fov: 40, near: 0.2, far: 1500 }}
      >
        <Inner id={id} onReady={onReady} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const GhostArmyShort: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {layersAt(f).map((l, i) => (
        <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />
      ))}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      <Overlays />
      <Subtitles />
    </AbsoluteFill>
  );
};
