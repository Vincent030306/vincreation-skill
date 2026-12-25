// WARD B — TAPE 04 (1998): 60-Second PS1 / VHS Analog Horror Found-Footage Showcase Short
// 1080x1920 @ 30fps (1800 frames), 100% deterministic Three.js + Custom GLSL PS1/VHS Shader + Synthesized Horror Audio
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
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
import { buildWardBWorld } from "./sceneWorld";
import { Ps1VhsHorrorEffect } from "./vhsPost";
import { evaluateWardBFrame, WARD_B_FPS, WARD_B_FRAMES } from "./timeline";

export { WARD_B_FRAMES };

const InnerWardB: React.FC<{ onReady: () => void }> = ({ onReady }) => {
  const frame = useCurrentFrame();
  const { gl, scene, camera, size } = useThree();
  const readyRef = useRef(false);

  const world = useMemo(() => buildWardBWorld(), []);

  const pipeline = useMemo(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const composer = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 0 });
    const renderPass = new RenderPass(scene, cam);
    const bloom = new BloomEffect({
      blendFunction: BlendFunction.ADD,
      intensity: 0.72,
      luminanceThreshold: 0.92,
      luminanceSmoothing: 0.25,
      mipmapBlur: true,
      levels: 5,
      radius: 0.55,
    });
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
    const vhs = new Ps1VhsHorrorEffect();
    composer.addPass(renderPass);
    composer.addPass(new EffectPass(cam, bloom, tone, vhs));
    return { composer, bloom, vhs };
  }, [gl, camera, scene]);

  useEffect(() => {
    return () => {
      pipeline.composer.dispose();
    };
  }, [pipeline]);

  useLayoutEffect(() => {
    pipeline.composer.setSize(size.width, size.height, false);
  }, [pipeline, size.width, size.height]);

  useLayoutEffect(() => {
    const st = evaluateWardBFrame(frame);
    const cam = camera as THREE.PerspectiveCamera;

    // Atmosphere: sickly cold institutional abyssal darkness
    scene.background = new THREE.Color("#030705");
    scene.fog = new THREE.FogExp2(0x040a07, 0.056);

    // Camera transform + handheld roll + telephoto FOV zoom
    cam.fov = st.fov;
    cam.position.set(st.camPos[0], st.camPos[1], st.camPos[2]);
    cam.lookAt(st.camLook[0], st.camLook[1], st.camLook[2]);
    cam.rotateZ(st.camRoll);
    cam.updateProjectionMatrix();

    // Handheld Flashlight mounted slightly below-right of camcorder lens with organic aim lag!
    const forward = new THREE.Vector3(
      st.camLook[0] - st.camPos[0],
      st.camLook[1] - st.camPos[1],
      st.camLook[2] - st.camPos[2]
    ).normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const flashOrigin = new THREE.Vector3(st.camPos[0], st.camPos[1] - 0.14, st.camPos[2]).addScaledVector(right, 0.16);
    world.flashlight.position.copy(flashOrigin);
    world.flashlight.intensity = st.flashIntensity;
    world.flashlightTarget.position.set(
      st.camLook[0] + st.flashAimOffset[0],
      st.camLook[1] + st.flashAimOffset[1],
      st.camLook[2]
    );
    world.flashlightTarget.updateMatrixWorld();

    // Align volumetric flashlight dust cone along the flashlight vector
    const beamDir = new THREE.Vector3().subVectors(world.flashlightTarget.position, flashOrigin).normalize();
    world.flashlightBeam.position.copy(flashOrigin).addScaledVector(beamDir, 3.85);
    world.flashlightBeam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), beamDir);
    world.flashlightBeam.visible = st.flashIntensity > 12;

    // Animated world props (creaking door, swaying hanging sign, surgical lamp, IV stand, rattling chain)
    world.doorRightPivot.rotation.y = st.doorRightAngle;
    world.doorLeftPivot.rotation.y = st.doorLeftAngle;
    world.hangingSign.rotation.x = Math.sin(st.t * 1.45) * 0.065;
    world.surgicalLamp.rotation.z = Math.sin(st.t * 1.65) * 0.14;
    world.surgicalLamp.rotation.x = Math.cos(st.t * 1.15) * 0.08;
    world.ivStand.rotation.z = Math.sin(st.t * 2.1) * 0.035;
    world.stairChain.position.y = 1.48 + Math.abs(st.chainRattle) * 0.18;
    world.stairChain.rotation.z = st.chainRattle;

    // 5 Ceiling Fluorescent Tubes
    for (let i = 0; i < world.ceilingTubes.length; i++) {
      const pwr = st.tubePower[i];
      const tube = world.ceilingTubes[i];
      tube.light.intensity = pwr * 9.5;
      tube.mat.color.setRGB(0.18 + pwr * 1.25, 0.22 + pwr * 1.45, 0.20 + pwr * 1.28);
    }

    // Crimson Emergency Alarm Strobe Beacons
    for (let i = 0; i < world.alarmLights.length; i++) {
      world.alarmLights[i].intensity = st.redAlarmLevel * 24.0;
      world.alarmDomes[i].color.setRGB(0.25 + st.redAlarmLevel * 2.6, 0.04, 0.04);
    }

    // Gaunt PS1 Entity Rig & Window-Tap Hands
    world.windowHands.visible = st.windowHandsVisible;
    world.entity.group.visible = st.entityVisible;
    if (st.entityVisible) {
      world.entity.group.position.set(st.entityPos[0], st.entityPos[1], st.entityPos[2]);
      world.entity.group.rotation.y = st.entityYaw;
      world.entity.head.rotation.z = st.entityHeadTilt;
      world.entity.head.rotation.x = Math.sin(st.t * 3.2) * 0.06;
      world.entity.torso.rotation.x = 0.08 + st.entityArmReach * 0.16;
      world.entity.leftArm.rotation.x = -st.entityArmReach * 1.15;
      world.entity.rightArm.rotation.x = -st.entityArmReach * 1.22;
    }

    // Update Custom GLSL PS1/VHS Post Shader
    pipeline.vhs.setParams({
      time: st.t,
      glitch: st.glitch,
      blackout: st.blackout,
      impactFlash: st.impactFlash,
      cracked: st.cracked,
      redAlarm: st.redAlarmLevel,
    });

    pipeline.composer.render();
    if (!readyRef.current) {
      readyRef.current = true;
      onReady();
    }
  }, [frame, camera, scene, world, pipeline, size.width, size.height, onReady]);

  useFrame(() => {
    pipeline.composer.render();
  }, 1);

  return <primitive object={world.root} dispose={null} />;
};

function formatCamTimecode(frame: number): string {
  const totalSec = Math.floor(frame / WARD_B_FPS);
  const sec = (9 + totalSec) % 60;
  const min = 14 + Math.floor((9 + totalSec) / 60);
  return `02:${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")} AM`;
}

export const WardBHorrorShort: React.FC = () => {
  const frame = useCurrentFrame();
  const st = evaluateWardBFrame(frame);

  const handleRef = useRef<number | null>(null);
  const doneRef = useRef(false);
  if (!doneRef.current && handleRef.current === null) {
    handleRef.current = delayRender("ward-b-horror-init");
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

  const recBlink = Math.floor(frame / 15) % 2 === 0;
  const battBlink = !st.lowBattery || Math.floor(frame / 8) % 2 === 0;
  const zoomBlocks = Math.round(((st.zoomValue - 1.0) / 1.8) * 8);

  return (
    <AbsoluteFill style={{ background: "#030504" }}>
      {/* Synchronized 60s Analog Horror Synthesized Soundscape */}
      <Audio src={staticFile("audio/ward-b-horror.wav")} volume={1.0} />

      {/* Live 3D PS1/VHS Found-Footage Engine */}
      <ThreeCanvas
        width={1080}
        height={1920}
        gl={{
          antialias: false,
          stencil: false,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMappingExposure: 1.05,
        }}
        camera={{ fov: 54, near: 0.12, far: 120 }}
      >
        <InnerWardB onReady={onReady} />
      </ThreeCanvas>

      {/* ==================== AUTHENTIC 1998 VCR BLUE SCREEN (ACT 1 INTRO & ACT 8 NO SIGNAL) ==================== */}
      {(st.vcrMode === "intro_blue" || st.vcrMode === "outro_nosignal") && (
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, #0A1B96 0%, #071478 100%)",
            fontFamily: '"Consolas", "Courier New", monospace',
            color: "#F0F6FF",
            padding: "130px 72px",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 48, fontWeight: 900, textShadow: "4px 4px 0 rgba(0,0,0,0.45)" }}>
            <span>{st.vcrMode === "intro_blue" ? "PLAY ▶" : "STOP ■"}</span>
            <span>SP</span>
          </div>
          <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ fontSize: 54, fontWeight: 900, letterSpacing: "0.08em", textShadow: "4px 4px 0 rgba(0,0,0,0.5)" }}>
              {st.vcrMode === "intro_blue" ? "TAPE #04 — WARD B" : "NO SIGNAL"}
            </div>
            <div style={{ fontSize: 32, opacity: 0.9 }}>
              {st.vcrMode === "intro_blue" ? "AUTO TRACKING..." : "TAPE CORRUPTED // END OF REEL"}
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, fontWeight: 700 }}>
            <span>CH-03 LINE IN</span>
            <span>{st.vcrMode === "intro_blue" ? "00:00:00" : "00:00:57"}</span>
          </div>
        </AbsoluteFill>
      )}

      {/* ==================== CHILLING ANALOG HORROR INTERTITLE CARDS (ACT 1 & FINAL TWIST) ==================== */}
      {(st.vcrMode === "intro_warning" || st.vcrMode === "outro_text") && (
        <AbsoluteFill
          style={{
            background: "#040506",
            fontFamily: '"Consolas", "Courier New", monospace',
            color: "#E8EFE8",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 86px",
            textAlign: "center",
          }}
        >
          {st.vcrMode === "intro_warning" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 30, alignItems: "center" }}>
              <div style={{ fontSize: 30, letterSpacing: "0.18em", color: "#FF4A4A", fontWeight: 800 }}>
                EVIDENCE REEL #04 // ST. JUDE ASYLUM
              </div>
              <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.38, textShadow: "0 0 14px rgba(180,255,210,0.28)" }}>
                RECOVERED FROM SUB-LEVEL 2
                <br />
                NOVEMBER 4, 1998
              </div>
              <div style={{ fontSize: 28, opacity: 0.78, marginTop: 12 }}>
                OWNER NEVER FOUND.
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "center" }}>
              <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1.4, color: "#F2F7F2", textShadow: "0 0 18px rgba(255,70,70,0.35)" }}>
                WARD B WAS DEMOLISHED
                <br />
                IN 1994.
              </div>
              <div style={{ fontSize: 26, letterSpacing: "0.14em", color: "#FF5252", opacity: 0.9 }}>
                [END OF ARCHIVE]
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* ==================== LIVE 1998 SONY HANDYCAM OSD OVERLAY ==================== */}
      {st.vcrMode === "live" && (
        <AbsoluteFill style={{ pointerEvents: "none", fontFamily: '"Consolas", "Courier New", monospace', color: "#E6FFF0" }}>
          {/* Top-left REC dot + Battery Bar */}
          <div style={{ position: "absolute", top: 76, left: 58, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 36, fontWeight: 800, textShadow: "0 0 10px rgba(0,255,140,0.4)", display: "flex", alignItems: "center", gap: 14 }}>
              <span
                style={{
                  display: "inline-block",
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background: recBlink ? "#FF2A2A" : "rgba(255,42,42,0.22)",
                  boxShadow: recBlink ? "0 0 14px #FF2A2A" : "none",
                }}
              />
              REC
            </div>
            {battBlink && (
              <div style={{ fontSize: 24, fontWeight: 700, color: st.lowBattery ? "#FF4444" : "#C8F5DA" }}>
                {st.lowBattery ? "[! LOW BATT]" : "[|||| ] BATT"}
              </div>
            )}
          </div>

          {/* Top-right Live Timecode */}
          <div style={{ position: "absolute", top: 78, right: 58, fontSize: 32, fontWeight: 800, textAlign: "right", textShadow: "0 0 8px rgba(0,255,140,0.3)" }}>
            <div>{formatCamTimecode(frame)}</div>
            <div style={{ fontSize: 22, opacity: 0.82, marginTop: 6 }}>F2.0  1/60  IR-OFF</div>
          </div>

          {/* Center-bottom Live Telephoto ZOOM Indicator (visible during Act 4 zoom!) */}
          {st.zoomValue > 1.05 && (
            <div
              style={{
                position: "absolute",
                bottom: 245,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div style={{ fontSize: 30, fontWeight: 800, background: "rgba(0, 14, 8, 0.55)", padding: "8px 22px", border: "2px solid rgba(200,255,220,0.55)" }}>
                ZOOM W [{"|".repeat(zoomBlocks)}{"-".repeat(Math.max(0, 8 - zoomBlocks))}] T  {st.zoomValue.toFixed(1)}x
              </div>
            </div>
          )}

          {/* Subtle Corner Viewfinder Brackets */}
          <div style={{ position: "absolute", top: 44, left: 32, width: 42, height: 42, borderTop: "4px solid rgba(220,255,232,0.55)", borderLeft: "4px solid rgba(220,255,232,0.55)" }} />
          <div style={{ position: "absolute", top: 44, right: 32, width: 42, height: 42, borderTop: "4px solid rgba(220,255,232,0.55)", borderRight: "4px solid rgba(220,255,232,0.55)" }} />
          <div style={{ position: "absolute", bottom: 72, left: 32, width: 42, height: 42, borderBottom: "4px solid rgba(220,255,232,0.55)", borderLeft: "4px solid rgba(220,255,232,0.55)" }} />
          <div style={{ position: "absolute", bottom: 72, right: 32, width: 42, height: 42, borderBottom: "4px solid rgba(220,255,232,0.55)", borderRight: "4px solid rgba(220,255,232,0.55)" }} />

          {/* Bottom-left Date & Bottom-right Camera Location Tag */}
          <div style={{ position: "absolute", bottom: 102, left: 58, fontSize: 30, fontWeight: 700, opacity: 0.9 }}>
            SP  1998-11-04
          </div>
          <div style={{ position: "absolute", bottom: 102, right: 58, fontSize: 28, fontWeight: 700, opacity: 0.9 }}>
            {st.camLabel}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
