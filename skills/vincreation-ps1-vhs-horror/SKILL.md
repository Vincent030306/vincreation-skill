---
name: vincreation-ps1-vhs-horror
description: >-
  VinCreation PS1 / VHS Analog Horror & Found-Footage Skill (v1 Cinema Edition) — Production-grade
  vertical 9:16 1998 PlayStation 1 / MiniDV Camcorder analog horror short pipeline built with
  Three.js + Custom GLSL Shaders + Remotion. Delivers authentic Silent Hill 1 / Puppet Combo /
  Mandela Catalogue / Backrooms found-footage dread at 1080x1920 @ 30fps: custom GLSL PS1/VHS
  post-shader (300x533 pixel grid snap, 4x4 ordered Bayer dithering, 15-bit hardware color
  quantization, rolling VHS tracking distortion, bottom head-switching noise, YIQ RGB chroma bleed,
  CRT scanlines, event-triggered snow bursts, cracked-lens fracture line, and 2-frame stark impact
  flashes), NearestFilter low-res grimy hospital/asylum procedural textures, interconnected multi-room
  3D horror sets (reception, creaking steel doors, flickering fluorescent corridors, live glowing
  green CRT surveillance monitor bank, frosted observation window scares, chained dead-end gates),
  organic low-poly PS1 gaunt entity rig (hunched rounded shoulders, ovoid skull with hollow black
  sockets & flashlight-catching pinprick pupils, tangled matte hair, gaping silent jaw — zero goofy
  blocky heads), realistic handheld camcorder physics (breathing, walking/sprinting footstep bob,
  live 1.0x-2.8x telephoto zoom HUD, blinking REC & LOW BATT OSD, 1998 VCR blue screen & analog
  intertitle cards), and synchronized procedural 60s stereo analog horror soundscapes. Use whenever
  the user asks for a PS1 horror short, VHS analog horror, found-footage horror video, "gaya PS1
  horor", "analog horror VinCreation", Backrooms/asylum/urban-legend horror reels in 9:16.
---

# VinCreation PS1 / VHS Analog Horror Skill (`vincreation-ps1-vhs-horror`)

Self-contained production workflow and starter engine for **authentic 1998 PlayStation 1 / VHS Found-Footage Analog Horror vertical 9:16 shorts** (`45–75 s`, `1080×1920 @ 30 fps`) rendered deterministically in **Three.js + Custom GLSL + Remotion** with synchronized synthesized horror audio.

Proven on **`WARD B — TAPE 04 (1998)`** (`60.000 s`, `1800 frames`, 8-act found-footage asylum horror).

---

## Core Non-Negotiable Visual & Horror Pillars

1. **Authentic 1998 PS1 + VHS Custom GLSL Post-Pipeline (`vhsPost.ts`):**
   - **NEVER** use blurry Gaussian smear or fake static PNG overlays — build the optical look in one deterministic GLSL post-pass (`Ps1VhsHorrorEffect`):
     - Subtle camcorder barrel lens distortion (`1.0 + r² * 0.10`),
     - **PS1 Pixel Grid Snap** (`300 × 533` vertical framebuffer — crisp enough to read CCTV text & entity faces, chunky enough to scream 1998 PS1 hardware),
     - **4×4 Ordered Bayer Dithering + 15-bit Color Quantization** (`floor((col + bayer) * 20) / 20`),
     - **Dynamic VHS Tracking Roll, Head-Switching Bottom Noise, Horizontal Tear Strips, & YIQ RGB Chroma Bleed** driven by `uGlitch` (`0.04` calm suspense → `0.85+` on blackouts, window slams, and lunges),
     - **CRT Scanlines + Animated 30fps Tape Grain + Cracked Lens Fracture (`uCracked`) + 2-Frame High-Contrast Horror Impact Flash (`uImpactFlash`)**.
2. **NearestFilter Pixel-Gritty 1998 Procedural Textures (`textures.ts`):**
   - Every architectural surface (`floor`, `wall`, `ceiling`, `rusted door`, `stenciled signs`, `stained sheets`, `green CRT surveillance feeds`) uses `magFilter = THREE.NearestFilter` with seeded PRNG water stains, peeling institutional paint, grout lines, and rust streaks — zero clean modern PBR plastic!
3. **Organic Low-Poly Uncanny PS1 Entity — ZERO Goofy Box Heads (`sceneWorld.ts`):**
   - **NEVER** build a horror monster with a flat rectangular `BoxGeometry` head or bar shoulders — up close in telephoto zoom or final lunges, boxes look comical instead of scary!
   - Sculpt the Entity with **organic low-poly PS1 facets**:
     - Elongated ovoid skull (`SphereGeometry(0.195, 10, 9)` scaled `0.84 × 1.24 × 0.92`) with deep hollow black eye sockets, tiny flashlight-catching pale pinprick pupils (`toneMapped: false`), tall silent gaping jaw void, and tangled matte-black hair strands,
     - Hunched rounded `CapsuleGeometry` shoulders, weathered stained hospital gown (`makeStainedSheetTex`), and unnaturally long spindly arms & claw fingers hanging past the knees,
     - Controlled exposure on close-ups (`flashIntensity: 30–36` near glass or lunge so the entity stays eerie high-contrast rather than blowing out solid white!).
4. **Interconnected Multi-Room 3D Horror Set (`sceneWorld.ts`):**
   - Build ONE continuous walkable 3D space (no empty black void transitions!) so handheld camera motion feels physically real:
     - **Reception Lobby** (glowing green CRT counter facing camera + overturned chair + swaying `"WARD B"` chain sign + red glowing `EXIT` + hinged rusted double steel doors that creak ajar on their own),
     - **23m Tiled Corridor** (5 individually controllable flickering ceiling fluorescent tubes + 2 crimson emergency alarm strobe beacons + stained gurneys + swaying IV drip stand + reflective wet floor puddle + chained `"NO EXIT"` dead-end stairwell gate),
     - **Side Observation Room (Room 204)** with an open doorway, **4 live glowing green CRT surveillance monitors** (`CAM-02 MOTION!`), swinging surgical operating lamp, and a **frosted glass window** looking back into the corridor for a 180° whip-turn hands-on-glass scare!
5. **Authentic 1998 Sony Handycam Physics & Live OSD (`timeline.ts` + `WardBHorrorShort.tsx`):**
   - Handheld breathing sway (`sin/cos`), footstep walk bob (`5.2–6.2 rad/s`), frantic sprint bob (`13.5 rad/s` + wild Dutch roll), and **live telephoto `ZOOM W [||||||||] T 2.8x`** smoothly tightening FOV (`54° → 22°`) with realistic hand tremor!
   - Authentic **VCR Blue Screen** (`PLAY ▶ / SP / AUTO TRACKING...` & `STOP ■ / NO SIGNAL`), **Analog Evidence Intertitle Cards**, blinking red `● REC`, ticking `02:14:XX AM` timecode, `[! LOW BATT]` warning during climax, and sideways cracked-lens floor drop (`roll = 1.24 rad`)!
6. **Synchronized Procedural Analog Horror Audio (`scripts/gen-horror-audio.mjs`):**
   - Sound carries 50% of horror tension! Synthesize a frame-accurate stereo 44.1kHz WAV matching every visual event: constant VHS tape hiss + 60Hz fluorescent hum + sub-bass room tone + synced footsteps + creaking steel door + rising zoom tinnitus/sub-bass + blackout *POP* + glass *SLAM* + spinning alarm klaxon + frantic heartbeat + rattling gate chain + sequential ceiling light *CLACK* offs + lunge static screech + dropped camcorder clatter + VCR mechanical *CLUNK*!

---

## 8-Act 60-Second Found-Footage Story Formula

| Act | Time | Frames | Beat & Visual Hook |
| :--- | :--- | :--- | :--- |
| **1 — Tape Load** | `0.0–5.5 s` | `0–165` | VCR blue screen `PLAY ▶` → glitch → stark black evidence card (`EVIDENCE REEL #04`) |
| **2 — Threshold** | `5.5–14.0 s` | `165–420` | Reception desk CRT (`MOTION!`), swaying Ward B sign, steel door creaks open on its own |
| **3 — Stalking Hall** | `14.0–24.0 s` | `420–720` | Walking past stained gurney & IV stand → flashlight catches tall gaunt silhouette at far end |
| **4 — Zoom & Blackout** | `24.0–32.5 s` | `720–975` | Live `ZOOM 2.8x` onto tilted staring skull → head twitch → total blackout → corridor EMPTY! |
| **5 — CCTV Reveal** | `32.5–41.0 s` | `975–1230` | Duck into Room 204 → 4 glowing green CRT screens blinking `MOTION!` right outside the room |
| **6 — Window & Sprint** | `41.0–49.0 s` | `1230–1470` | 180° whip turn → pale hands + skull slammed on frosted glass → red alarm strobe frantic sprint! |
| **7 — Dead-End Lunge** | `49.0–55.5 s` | `1470–1665` | Chained `NO EXIT` stairwell gate (`! LOW BATT`) → slow turn → lights click OFF → lens lunge! |
| **8 — Tape Corrupt** | `55.5–60.0 s` | `1665–1800` | Dropped sideways cracked camcorder on floor → `NO SIGNAL` blue screen → chilling twist card |

---

## Mandatory Pre-Render QA Gate (Never Skip!)

1. **12-Frame Multi-Act QA Contact Sheet FIRST:** Render 12 frames covering all 8 acts (especially the reception CRT, 2.8x telephoto entity zoom, Room 204 CCTV screens, frosted glass window scare, chained gate, and final lunge) and inspect every scare frame with `read_file` BEFORE full 1800-frame MP4 export.
2. **Check 4 Horror Failure Modes:**
   - **No blown-out white faces:** Lower `flashIntensity` (`28–36`) on close-up glass & lunge beats so PS1 dithering & dark eye sockets read sharply.
   - **No excessive glitch tearing during readable scare holds:** Spike `uGlitch` (`0.65–0.90`) only on the `0.25–0.40 s` transition/impact frames, then drop to `0.14–0.20` during the hold so viewers clearly see the horror detail!
   - **NaN-safe volumetric cones:** Always guard `pow(max(sin(clamp(vUv.x, 0.0, 1.0) * 3.14159), 0.0), 1.6)` so `BloomEffect` never produces black square artifacts.
   - **Windows Disk Safety:** Set `REMOTION_TMP=TEMP=TMP=D:/remotion-tmp` (or drive with >20 GB free) and `concurrency: 4` with `gl: "angle"`.
