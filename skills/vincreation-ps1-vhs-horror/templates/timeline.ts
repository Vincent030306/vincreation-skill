// Deterministic 60.0s (1800 frames @ 30fps) Found-Footage Horror Choreography for "WARD B — TAPE 04 (1998)"
import * as THREE from "three";

export const WARD_B_FPS = 30;
export const WARD_B_FRAMES = 1800; // Exact 60.000s!

export interface WardBFrameState {
  t: number;
  camPos: [number, number, number];
  camLook: [number, number, number];
  camRoll: number;
  fov: number;
  // Flashlight & world lighting
  flashIntensity: number;
  flashAimOffset: [number, number]; // subtle natural wrist lag
  tubePower: [number, number, number, number, number]; // 5 corridor ceiling tubes
  redAlarmLevel: number;
  // Animated world props
  doorRightAngle: number;
  doorLeftAngle: number;
  chainRattle: number;
  // Entity state
  entityVisible: boolean;
  entityPos: [number, number, number];
  entityYaw: number;
  entityHeadTilt: number;
  entityArmReach: number;
  windowHandsVisible: boolean;
  // Post-FX & VHS OSD
  glitch: number;
  blackout: number;
  impactFlash: number;
  cracked: number;
  zoomValue: number; // 1.0x .. 2.8x
  lowBattery: boolean;
  vcrMode: "intro_blue" | "intro_warning" | "live" | "outro_nosignal" | "outro_text";
  camLabel: string;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smooth(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerp3(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

// Deterministic pseudo-random flicker helper
function flicker(t: number, rate: number, seed: number): number {
  const step = Math.floor(t * rate);
  const h = Math.sin(step * 127.1 + seed * 311.7) * 43758.5453;
  return h - Math.floor(h);
}

export function evaluateWardBFrame(frame: number): WardBFrameState {
  const t = frame / WARD_B_FPS;

  // Defaults
  let camPos: [number, number, number] = [0.0, 1.65, 6.2];
  let camLook: [number, number, number] = [0.0, 1.75, 0.5];
  let camRoll = 0.0;
  let fov = 54;
  let flashIntensity = 52;
  let flashAimOffset: [number, number] = [Math.sin(t * 1.4) * 0.14, Math.cos(t * 1.1) * 0.08];
  let tubePower: [number, number, number, number, number] = [0.95, 0.85, 0.9, 0.78, 0.9];
  let redAlarmLevel = 0;
  let doorRightAngle = 0.08;
  let doorLeftAngle = 0.0;
  let chainRattle = 0;
  let entityVisible = false;
  let entityPos: [number, number, number] = [0.0, 0.0, -18.5];
  let entityYaw = 0;
  let entityHeadTilt = 0.42;
  let entityArmReach = 0;
  let windowHandsVisible = false;
  let glitch = 0.04;
  let blackout = 0;
  let impactFlash = 0;
  let cracked = 0;
  let zoomValue = 1.0;
  let lowBattery = false;
  let vcrMode: WardBFrameState["vcrMode"] = "live";
  let camLabel = "CAM-04 [WARD B]";

  // Subtle organic handheld breathing sway
  const breathX = Math.sin(t * 1.35) * 0.032;
  const breathY = Math.cos(t * 2.1) * 0.025;
  const walkBob = (speed: number, amp: number) => [
    Math.sin(t * speed) * amp * 0.55,
    Math.abs(Math.sin(t * speed)) * amp,
  ];

  // ==================== ACT 1 (0.0s - 5.5s): VCR PLAY -> ANALOG WARNING CARD ====================
  if (t < 2.2) {
    vcrMode = "intro_blue";
    glitch = t > 1.85 ? smooth(1.85, 2.2, t) * 0.85 : 0.08;
  } else if (t < 5.5) {
    vcrMode = "intro_warning";
    glitch = t < 2.55 ? 0.55 : t > 5.15 ? 0.85 : 0.06;
  }
  // ==================== ACT 2 (5.5s - 14.0s): RECEPTION & RUSTED WARD B DOORS CREAKING OPEN ====================
  else if (t < 14.0) {
    const p = (t - 5.5) / 8.5;
    camLabel = "CAM-04 [RECEPTION]";
    const [wx, wy] = walkBob(5.2, 0.065);
    // Walk slowly past reception desk & glowing CRT toward Ward B double doors
    const basePos = lerp3([0.22, 1.62, 6.8], [0.05, 1.66, 2.05], smooth(0.05, 0.92, p));
    camPos = [basePos[0] + wx + breathX, basePos[1] + wy + breathY, basePos[2]];

    // Glance briefly at glowing CRT monitor on left (7.2s-9.2s), then lock onto double doors creaking ajar!
    const glanceCRT = smooth(7.0, 8.0, t) * (1 - smooth(8.6, 9.6, t));
    const lookUpSign = smooth(9.2, 10.2, t) * (1 - smooth(10.8, 11.8, t));
    camLook = [
      lerp(0.0, -1.45, glanceCRT),
      1.68 + lookUpSign * 1.15 + Math.cos(t * 1.6) * 0.06,
      lerp(0.5, 4.1, glanceCRT),
    ];
    camRoll = Math.sin(t * 2.2) * 0.022;

    // Right Ward B steel door slowly creaks open on its own at 10.2s - 13.8s!
    doorRightAngle = lerp(0.08, -1.28, smooth(10.2, 13.6, t));
    // First corridor fluorescent flickers ominously
    tubePower[0] = flicker(t, 12, 1) > 0.28 ? 0.95 : 0.15;
    glitch = t < 6.0 ? (6.0 - t) * 0.9 : 0.05;
  }
  // ==================== ACT 3 (14.0s - 24.0s): WALKING DOWN INFINITE HOSPITAL CORRIDOR ====================
  else if (t < 24.0) {
    const p = (t - 14.0) / 10.0;
    camLabel = "CAM-04 [WARD B]";
    doorRightAngle = -1.32;
    const [wx, wy] = walkBob(5.8, 0.07);
    const basePos = lerp3([0.1, 1.66, 1.85], [0.0, 1.68, -7.8], smooth(0.0, 0.95, p));
    camPos = [basePos[0] + wx, basePos[1] + wy, basePos[2]];

    // Sweep flashlight left past stained gurney (15.5-17.5s), right past swaying IV stand (18.0-19.8s), then lock dead-ahead!
    const lookGurney = smooth(15.2, 16.2, t) * (1 - smooth(16.8, 17.8, t));
    const lookIV = smooth(18.0, 18.8, t) * (1 - smooth(19.4, 20.4, t));
    camLook = [
      -1.2 * lookGurney + 1.15 * lookIV,
      1.62 - 0.35 * lookGurney + Math.sin(t * 2.5) * 0.04,
      basePos[2] - 8.5,
    ];
    camRoll = Math.sin(t * 2.9) * 0.028;

    // Entity silently appears standing under far flickering tube #4 at z = -18.5!
    entityVisible = true;
    entityPos = [0.05, 0.0, -18.6];
    entityHeadTilt = 0.42 + (flicker(t, 6, 7) > 0.85 ? -0.18 : 0.0);
    tubePower[1] = flicker(t, 14, 2) > 0.22 ? 0.85 : 0.12;
    tubePower[4] = flicker(t, 16, 5) > 0.35 ? 1.05 : 0.18;
    // Slight static ripple when cameraman first spots the entity at 21.5s!
    glitch = t > 21.5 && t < 22.3 ? 0.32 : 0.06;
  }
  // ==================== ACT 4 (24.0s - 32.5s): LIVE CAMCORDER 2.8x TELEPHOTO ZOOM & BLACKOUT! ====================
  else if (t < 32.5) {
    camLabel = "CAM-04 [WARD B]";
    doorRightAngle = -1.32;
    // Cameraman freezes dead in his tracks at z = -7.8, hand trembling!
    const trembleX = Math.sin(t * 17.0) * 0.014 + breathX * 0.6;
    const trembleY = Math.cos(t * 14.0) * 0.012 + breathY * 0.6;
    camPos = [trembleX, 1.68 + trembleY, -7.85];
    camLook = [0.05, 1.88, -18.6];
    camRoll = Math.sin(t * 4.5) * 0.025;

    // Live camcorder zoom smoothly tightens 1.0x -> 2.8x onto the Entity's staring face!
    const zIn = smooth(24.4, 27.6, t);
    const zOut = smooth(30.4, 32.2, t);
    const zoomPhase = zIn * (1 - zOut);
    zoomValue = lerp(1.0, 2.8, zoomPhase);
    fov = lerp(54, 22, zoomPhase);
    flashIntensity = lerp(56, 76, zoomPhase);

    // At 28.4s: Entity's head violently twitches sideways, then at 29.1s: BLACKOUT!
    entityVisible = t < 29.25;
    entityPos = [0.05, 0.0, -18.6];
    entityHeadTilt = t > 28.2 && t < 28.6 ? -0.58 : 0.48;
    entityArmReach = smooth(27.0, 29.0, t) * 0.35;

    // Violent fluorescent tube sputter & total blackout (29.1s - 29.85s) -> Entity VANISHES!
    if (t >= 29.1 && t < 29.85) {
      tubePower = [0, 0, 0, 0, 0];
      flashIntensity = 4;
      blackout = 0.88;
      glitch = 0.92;
    } else if (t >= 29.85) {
      // Corridor is now EERILY EMPTY!!
      tubePower = [0.55, 0.45, 0.4, 0.2, 0.0];
      glitch = smooth(30.4, 29.85, t) * 0.5 + 0.08;
      // Camera nervously darts left & right searching where it went!
      camLook[0] = Math.sin((t - 29.85) * 3.8) * 1.9;
    } else {
      tubePower[4] = flicker(t, 20, 9) > 0.3 ? 1.1 : 0.1;
      glitch = 0.08 + zoomPhase * 0.14;
    }
  }
  // ==================== ACT 5 (32.5s - 41.0s): ENTERING ROOM 204 & CCTV MONITOR WALL ====================
  else if (t < 41.0) {
    const p = (t - 32.5) / 8.5;
    camLabel = "CAM-04 [RM 204]";
    const [wx, wy] = walkBob(6.2, 0.065);

    if (p < 0.45) {
      // Hurry down corridor & duck right through doorway into Room 204 (x = 0 -> +4.4, z = -7.8 -> -11.4)
      const q = smooth(0, 0.45, p);
      const bx = lerp(0.0, 4.35, smooth(0.18, 0.45, p));
      const bz = lerp(-7.85, -11.45, q);
      camPos = [bx + wx, 1.66 + wy, bz];
      camLook = [lerp(1.4, 6.4, smooth(0.12, 0.45, p)), 1.62, lerp(-11.2, -12.15, q)];
    } else {
      // Close inspection of the 4-screen glowing green CCTV security monitor bank showing MOTION on CAM-02!
      const q = smooth(0.45, 0.95, p);
      const bx = lerp(4.35, 5.15, q);
      const bz = lerp(-11.45, -12.15, q);
      camPos = [bx + breathX * 0.6, 1.56 + breathY * 0.6, bz];
      camLook = [6.65, lerp(1.58, 1.46, q), -12.15];
      fov = lerp(54, 42, q);
    }
    camRoll = Math.sin(t * 2.5) * 0.02;
    tubePower = [0.4, 0.4, 0.5, 0.3, 0.0];
    glitch = t > 38.8 ? smooth(38.8, 41.0, t) * 0.35 + 0.08 : 0.07;
  }
  // ==================== ACT 6 (41.0s - 49.0s): 180° WINDOW TAP SCARE & FRANTIC CORRIDOR SPRINT! ====================
  else if (t < 49.0) {
    // Red emergency alarm beacons spin & strobe violently!
    redAlarmLevel = 0.55 + 0.45 * Math.sin(t * 14.0);

    if (t < 44.2) {
      // 41.0s - 44.2s: WHIP 180° toward Room 204 frosted glass observation window -> HANDS SLAM ON GLASS!!
      camLabel = "CAM-04 [RM 204]";
      windowHandsVisible = true;
      const whip = smooth(41.0, 41.55, t);
      camPos = [lerp(5.15, 4.05, smooth(41.0, 44.0, t)) + Math.sin(t * 22) * 0.022, 1.66 + Math.cos(t * 19) * 0.02, -12.65];
      // Sweep look vector 180° around from monitor wall (+6.65) squarely onto the frosted glass window (+2.05, -13.05)!
      const ang = lerp(0, Math.PI, whip);
      camLook = [
        lerp(camPos[0] + Math.cos(ang) * 3.0, 2.05, smooth(41.35, 41.65, t)),
        1.78,
        lerp(camPos[2] - Math.sin(ang) * 1.4, -13.05, smooth(41.35, 41.65, t)),
      ];
      camRoll = Math.sin(t * 14.0) * 0.045;
      fov = lerp(42, 48, whip);
      flashIntensity = 30;
      // 2-frame horror impact flash right on the slam, then crisp clear dread hold!
      impactFlash = t >= 41.52 && t <= 41.62 ? 0.82 : 0;
      glitch = t >= 41.45 && t <= 41.78 ? 0.65 : 0.16;
    } else {
      // 44.2s - 49.0s: BOLT OUT OF ROOM 204 & FRANTIC SPRINT DOWN CORRIDOR TOWARD STAIRWELL!
      camLabel = "CAM-04 [WARD B]";
      windowHandsVisible = false;
      const sp = (t - 44.2) / 4.8;
      const [rx, ry] = walkBob(13.5, 0.14); // Hard frantic running bob!
      const bx = lerp(4.15, 0.0, smooth(0.0, 0.28, sp));
      const bz = lerp(-11.15, -19.8, smooth(0.18, 1.0, sp));
      camPos = [bx + rx, 1.58 + ry, bz];
      camLook = [
        lerp(0.0, 0.1, smooth(0.0, 0.3, sp)) + Math.sin(t * 11.0) * 0.35,
        1.55 + Math.cos(t * 13.0) * 0.18,
        bz - 6.0,
      ];
      camRoll = Math.sin(t * 13.5) * 0.11; // Wild sprinting Dutch horizon tilt!
      fov = 58;
      flashIntensity = 58;
      tubePower = [0.2, 0.25, 0.3, 0.45, 0.65];
      glitch = 0.22 + (flicker(t, 12, 4) > 0.72 ? 0.35 : 0);
    }
  }
  // ==================== ACT 7 (49.0s - 55.5s): CHAINED DEAD-END GATE -> SLOW TURN -> FINAL LUNGE! ====================
  else if (t < 55.5) {
    camLabel = "CAM-04 [STAIRWELL]";
    lowBattery = true;
    redAlarmLevel = 0.35 + 0.35 * Math.sin(t * 11.0);

    if (t < 51.3) {
      // Slam against chained "NO EXIT" stairwell gate! Shake rattling chain furiously!
      const rattle = Math.sin(t * 36.0);
      chainRattle = rattle * 0.14;
      camPos = [rattle * 0.06, 1.62 + Math.cos(t * 28.0) * 0.05, -20.15];
      camLook = [0.0, 1.72, -22.1];
      camRoll = rattle * 0.06;
      fov = 56;
      flashIntensity = flicker(t, 14, 8) > 0.2 ? 52 : 14; // Dying flashlight flicker!
      tubePower = [0.6, 0.6, 0.6, 0.6, 0.75];
      glitch = 0.22;
    } else {
      // 51.3s - 55.5s: Slow, agonizing, trembling 180° turn back toward corridor -> lights click OFF -> LUNGE!
      const turn = smooth(51.3, 52.6, t);
      const ang = lerp(-Math.PI / 2, Math.PI / 2, turn); // -Z -> +Z!
      camPos = [Math.sin(t * 15) * 0.025, 1.64 + Math.cos(t * 12) * 0.02, -20.4];
      camLook = [Math.cos(ang) * 4.0, 1.82, -20.4 + Math.sin(ang) * 6.0];
      camRoll = Math.sin(t * 6.0) * 0.04;
      fov = lerp(56, 50, smooth(52.5, 55.2, t));

      // Sequential ceiling fluorescent tubes click OFF one by one from farthest to closest!
      tubePower = [
        t < 52.2 ? 0.7 : 0,
        t < 52.7 ? 0.7 : 0,
        t < 53.2 ? 0.75 : 0,
        t < 53.7 ? 0.8 : 0,
        t < 54.2 ? 0.85 : 0,
      ];

      // Entity stalks closer out of the darkness and LUNGES STRAIGHT INTO THE LENS at 54.6s - 55.5s!!
      entityVisible = t > 52.2;
      const lungeP = smooth(54.45, 55.35, t);
      const entZ = lerp(-12.2, -19.25, smooth(52.4, 54.45, t) * 0.45 + lungeP * 0.55);
      entityPos = [0.0, 0.0, entZ];
      entityYaw = Math.PI; // Facing toward cameraman at -20.4!
      entityHeadTilt = lerp(0.45, -0.18, lungeP);
      entityArmReach = lerp(0.2, 1.45, lungeP);

      // Dying flashlight flickers ON with balanced horror exposure (no blown-out white face!)
      flashIntensity = t > 54.4 ? 34 : (flicker(t, 16, 11) > 0.35 ? 36 : 8);
      impactFlash = t >= 55.28 && t <= 55.44 ? 0.88 : 0;
      glitch = t > 54.8 ? smooth(54.8, 55.45, t) * 0.85 : 0.14;
    }
  }
  // ==================== ACT 8 (55.5s - 60.0s): DROPPED CRACKED CAMCORDER -> NO SIGNAL -> FINAL TEXT ====================
  else {
    lowBattery = true;
    cracked = 1.0;
    redAlarmLevel = 0.25;
    if (t < 57.5) {
      // Camcorder dropped sideways on the wet tiled floor looking along floor tiles as silhouette drags past!
      camLabel = "CAM-04 [SIGNAL LOST]";
      camPos = [0.45, 0.18, -19.9];
      camLook = [-0.25, 0.48, -13.5];
      camRoll = 1.24; // Sideways floor angle (~71 deg)!
      fov = 58;
      flashIntensity = flicker(t, 18, 13) > 0.35 ? 42 : 6;
      tubePower = [0, 0, 0, 0.18, 0];
      entityVisible = true;
      entityPos = [lerp(-0.9, 1.2, smooth(55.6, 57.4, t)), 0.0, -16.8];
      entityYaw = 0.8;
      glitch = 0.38 + smooth(56.8, 57.5, t) * 0.62;
    } else if (t < 58.6) {
      vcrMode = "outro_nosignal";
      glitch = 0.45;
    } else {
      vcrMode = "outro_text";
      glitch = 0.12;
    }
  }

  return {
    t,
    camPos,
    camLook,
    camRoll,
    fov,
    flashIntensity,
    flashAimOffset,
    tubePower,
    redAlarmLevel,
    doorRightAngle,
    doorLeftAngle,
    chainRattle,
    entityVisible,
    entityPos,
    entityYaw,
    entityHeadTilt,
    entityArmReach,
    windowHandsVisible,
    glitch,
    blackout,
    impactFlash,
    cracked,
    zoomValue,
    lowBattery,
    vcrMode,
    camLabel,
  };
}
