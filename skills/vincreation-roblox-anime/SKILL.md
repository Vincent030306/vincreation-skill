---
name: vincreation-roblox-anime
description: >-
  VinCreation Roblox Anime-Cinematic Skill (v3 Authentic Roblox Cinema Edition) — Production-grade
  vertical 9:16 dark-fantasy / Solo-Leveling Roblox anime-cinema story short pipeline built with
  Three.js + Custom GLSL Shaders + Remotion. Reproduces the viral @horizon_rvcu Roblox-Anime
  aesthetic at movie quality: canonical zero-neck Roblox R6 blocky proportions (solid 2:2:1 torso,
  1:2:1 limbs, sculpted blocky fingers, deep matte smooth-normal layered 3D anime hair, crisp
  512x512 Canvas2D Albedo+HDR-Emissive rune & lava-crack outfit maps, sacred geometric halos, and
  knitted-wool collars), bold thick-outlined rounded-box 2D Roblox-Anime faces (12 expressions +
  solid HDR glowing eyes), dedicated high-craft 3D anime weapon armory (contoured Demon-King
  Longsword with twin plasma edges, Volcanic Magma Greatsword, breakable clash broadsword, and
  8-blade summoned spirit volley), 10 clean zero-noise GLSL & 3D VFX modules (FBM shadow-flame
  auras, polar-GLSL arcane circles, Ufotable crescent slashes, Concentric Arch Portals, 22-spike
  Erupting Faceted Glowing-Core Crystal Waves, Rising Translucent Roblox Energy Cubes, face-safe
  GPU sparks, zero-G debris, bullet-time shards, and diagonally severable Solo-Leveling HUDs),
  3D CatmullRomCurve3 spline & speed-ramped cinematography with strict start-to-end 9:16 safe
  frustum framing (zero cropped crowns/arms/weapons/HUDs), 85mm LensBlur bokeh, 2-frame B&W impact
  flashes, ACES Filmic + 6-level Bloom, and non-obstructive lower-safe-band subtitles (ID & EN).
  Use whenever the user asks for a Roblox anime story short, "gaya Roblox anime", "pakai skill
  Roblox VinCreation", dark-fantasy/action Roblox animation in 9:16, or Solo Leveling-style shorts.
---

# VinCreation Roblox Anime-Cinematic Skill (`vincreation-roblox-anime` v3 Authentic Roblox Cinema)

Self-contained production workflow and starter engine for **authentic, zero-noise, movie-grade vertical 9:16 Roblox anime-cinematic films** (`45–90 s`, `1080×1920 @ 30 fps` default; optional `2K 1440×2560` via `scale = 1.3333`) rendered deterministically in **Three.js + Custom GLSL + Remotion**.

Engineered directly from quantitative & visual frame-by-frame dissection of viral dark-fantasy Roblox-Anime Reels (`@horizon_rvcu`) fused with **Ufotable / MAPPA / Solo-Leveling theatrical VFX and spline cinematography**.

---

## Core v3 Authentic Roblox Cinema Pillars (Non-Negotiable)

1. **Authentic Canonical Roblox R6 Silhouette — ZERO Exposed Neck, ZERO Character Noise (`robloxRig.ts`):**
   - **NEVER** add an exposed human neck cylinder, never break the R6 torso into 3 rounded tummy/chest/pelvis sausages, and never slap noisy procedural bump maps onto dark coats or flat-shaded low-poly triangle hair!
   - Use **canonical Roblox R6 proportions** (`smoothRoundedBox` subtle edge bevel `0.036–0.068` with smooth normals):
     - **Solid 1-piece R6 Torso (`1.20 × 1.20 × 0.60`, canonical `2:2:1`)**,
     - **Solid 1-piece R6 Blocky Arms & Legs (`0.58 × 1.20 × 0.58`, canonical `1:2:1`)** flush beside/below the torso, plus **sculpted Roblox blocky hands** (rectangular palm + 4 crisp stacked rectangular fingers + thumb) with weapon sockets dead-center inside the closed grip,
     - **Blocky Rounded-Bevel Roblox Head (`0.78 × 0.74 × 0.72`) seated FLUSH atop the R6 torso (`0` neck gap)**,
     - **Deep Matte Smooth-Normal Layered 3D Hair (`roughness: 0.93, metalness: 0.0`)** wrapping 100% of the forehead hairline (zero bald gaps, zero flat-triangle specular glare), with clean subtle vertical strand maps on colored/silver hair,
     - **Crisp `512×512` Canvas2D Albedo + HDR Emissive R6 Outfit Textures** mapped cleanly onto the solid R6 torso & arms (branching glowing lava cracks on black Monarch armor, glowing cyan/gold geometric lapel & sleeve runes on hunter coats, clean tunic plackets) paired with clean 3D accessories (rotating Sacred Geometric Radial Halo, spiked Monarch crown, knitted wool scarf collar, pauldrons, multi-bone cape).
2. **Bold Thick-Outlined Roblox-Anime 2D Faces (`animeFace.ts`):**
   - Zero 3D world ink outlines (`InkPass` is intentionally omitted!).
   - Faces are high-DPI `1024×1024` Canvas2D decals featuring **large, bold, thick-outlined (`#09090D`, `22–28 px`) rounded-box / D-shaped Roblox-Anime eyes**, two-tone iris blocks, crisp contracted shock pupils (`pupilScale: 0.32`), solid HDR glowing awakening eyes (`awakening_glow` / `abyssal_monarch` / `white_glow`), `6×2` boxy tooth grins, and iconic **`> <`** pain-strain chevrons with corner tears, 4 sweat drops, two-tone bandages, scratches, cheek runes, and red lip blood trickle.
3. **Dedicated High-Craft 3D Anime Weapon Armory (`weapons.ts`):**
   - **NEVER** use segmented neon lightsaber sticks, flat coin guards, or weapons pointing backward out of frame!
   - Build continuous contoured `ExtrudeGeometry` 3D fantasy weapons aligned dead-center inside the Roblox palm grip:
     - **`createAbyssalKatana()` (Demon-King Longsword):** Contoured dark-obsidian forged core framed by razor-sharp twin glowing HDR cyan plasma cutting edges, aggressive lower ricasso fangs, swept golden demon-wing crossguard with faceted core crystal, violet/cyan center rune slits, diamond-wrapped grip, and open ring pommel.
     - **`createMoltenGreatsword()` (Volcanic Monarch Greatsword):** Colossal jagged dark-iron executioner blade inlaid with branching HDR orange-red magma cracks, molten cutting edge, and horned crossguard.
     - **`createBreakableHunterSword()`:** Full `1.88 m` notched steel broadsword during clash (`"intact"`) → develops glowing orange stress-fractures under pressure (`"cracking"`) → snaps cleanly to a jagged stub (`"broken"`) on the exact shatter frame!
     - **`createSummonedSpiritBlades(count)`:** 8 floating HDR golden/cyan rune-swords fanning behind a Monarch (`"halo_fan"`) and launching in staggered supersonic volleys down a bridge (`"bridge_volley"`).
4. **Monumental Moonlit Bridge & Three-Throne Arena + Reference-Grounded Fight Choreography:**
   - Stage the entire 4-act drama in **ONE cohesive dark-fantasy arena** (`buildZones.ts`): **Colossal Cratered Full Moon** in an abyssal night sky, **Three Towering Spiked Obsidian Monarch Thrones** on a circular summoning dais, a **Grand Luminous Judgment Bridge** spanning an abyssal chasm, and rusted-iron shackle arches.
   - Choreograph **bug-free, crystal-clear anime combat** matching viral reference fight grammar:
     1. Concentric Golden Arch Portal erupts + 8 floating Spirit Swords fan behind Monarch,
     2. Elevated Luminous Bridge tracking shot as Spirit Swords & boss charge toward defender,
     3. Unobstructed side-3/4 two-shot where **BOTH full bodies, crowns, faces, AND intersecting blades physically lock** at the exact spark contact point (never let a foreground arm or pillar block the clash!),
     4. Strain close-up with stress-cracked blade → slow-mo bullet-time shatter into 18 mirror shards → System HUD cracking to `[ERROR: ???]`,
     5. Awakening with glowing coat runes, 11.5 m Arcane Rune Circle & **Rising Translucent Roblox Energy Cubes** → **22-Spike Erupting Faceted Glowing-Core Crystal Wave** surging down the bridge → **full animated 160° cross-body Demon-Longsword slash** cleaving the boss's `99,999 MAX` HUD diagonally in two!
5. **10 Clean Zero-Noise GLSL & 3D VFX Modules (`vfx.ts`):**
   - Every particle/debris/cube module enforces **front `+Z` camera-corridor clearance** (`rad >= 2.85 m` / `frontPush`) so **ZERO white needles, cubes, or dark rocks EVER drift across characters' faces or chests**!
6. **Start-to-End 9:16 Frustum-Verified Spline Cinematography (`camera.ts` + `RobloxAnimeShort.tsx` + `lensblur.ts`):**
   - Drive every shot with `applySplineCamera()` (`CatmullRomCurve3` splines, speed ramps `easeOutSnap` / `bulletTime` / `whipPan`, `traumaShake`, exact `focusDist` for 2-pass 85mm `LensBlur` bokeh, subtle `ChromaticAberration`, 2-frame Ufotable B&W `AnimeImpactEffect`, ACES Filmic + 6-level Bloom).
   - **MANDATORY START + END FRUSTUM CHECK:** Compute `H_vis = 2 * D * tan(fov/2)` and `W_vis = 0.5625 * H_vis` at **BOTH `u = 0` AND `u = 1`** of every moving shot so crowns, outstretched arms, `2.5 m` sword tips, and floating HUD plaques NEVER clip at the beginning or end of a shot!

---

## Reference Docs & Bundled Starter Kit

Read these on demand inside this skill folder:
- **[references/STYLE_BIBLE.md](./references/STYLE_BIBLE.md)** — Quantitative dark-fantasy luma/contrast/R-B metrics, single-arena 4-act structure, and the Start-to-End 9:16 Portrait Frustum Law.
- **[references/EXPRESSION_AND_RIG_SYSTEM.md](./references/EXPRESSION_AND_RIG_SYSTEM.md)** — Canonical zero-neck Roblox R6 proportions, matte smooth-normal 3D hair, Canvas2D Albedo+Emissive outfit maps, sculpted 3D weapon armory (`weapons.ts`), and 12-expression bold Roblox-Anime 2D face decals.
- **[references/CINEMATOGRAPHY_AND_LIGHTING.md](./references/CINEMATOGRAPHY_AND_LIGHTING.md)** — `CatmullRomCurve3` spline choreography, speed ramps, fight-scene camera clearance rules (`-X` open side, pillar clearance), 5 chiaroscuro lighting moods, and the 6-stage Cinema Post-FX pipeline.
- **[references/VFX_AND_TROUBLESHOOTING.md](./references/VFX_AND_TROUBLESHOOTING.md)** — Complete guide to all 10 GLSL/GPU/Reference VFX modules (including Arch Portal, Crystal Wave, Rising Roblox Cubes, and front-corridor noise prevention), stateless multi-tab reset rules, and Windows/FFmpeg tips.
- **[templates/scene/](./templates/scene/)** — Drop-in v3 Three.js + GLSL + Remotion engine (`RobloxAnimeShort.tsx`, `lensblur.ts`, `robloxRig.ts`, `weapons.ts`, `animeFace.ts`, `vfx.ts`, `camera.ts`, `lights.ts`, `pbrTextures.ts`, `Subtitles.tsx`).
- **[templates/scripts/](./templates/scripts/)** — Cross-platform CLI render & QA tools (`render-short.mjs`, `render-stills.mjs`, `build_subtitles.py`, `qa_video.py`).

---

## 12-Step v3 Production Pipeline

### 1. 4-Act Single-Arena Dramatic Story & Shot Plan (`45–75 s`)
- Anchor all `14–18` shots inside **ONE monumental dark-fantasy arena** (Moonlit Three-Throne Dais + Luminous Judgment Bridge + Rusted Shackle Arch) with zero intro/outro dead air:
  - **Act I (`0–27%`):** Cold open on wounded R6 protagonist + `[LEVEL: 000]` HUD; monumental Moon + Three-Throne establishing shot (`99,999 MAX` cleanly above boss crown + Sacred Halo); straight-on Monarch portrait CU; wide front-3/4 ally shield two-shot; intimate 85mm tear close-up + reaction snap.
  - **Act II (`27–56%`):** Concentric Arch Portal erupts + 8 Spirit Swords fan behind boss; **2-beat fight clash** (elevated Luminous Bridge volley charge → unobstructed `-X` two-shot physical blade-on-blade lock); iconic `> <` strain CU with glowing stress-fractured steel blade; 110° bullet-time slow-mo shatter into 18 mirror shards; System HUD fracturing to `[ERROR: ???]`.
  - **Act III (`56–75%`):** 2-frame B&W impact flash → 11.5 m polar-GLSL Arcane Rune Circle + glowing R6 coat runes + **Rising Translucent Roblox Cubes** + zero-G debris; razor-sharp awakening CU with solid HDR glowing boxy eyes; medium-full hero orbit displaying the full sculpted **Abyssal Demon-King Longsword**.
  - **Act IV (`75–100%`):** Low-diagonal bridge shot of **22-Spike Erupting Faceted Glowing-Core Crystal Wave** smashing toward terrified boss; 2-frame impact flash → **full animated 160° cross-body sword swing** + 7 m crescent slash cleaving the boss's `99,999 MAX` HUD in half; monumental Full-Moon Three-Throne crane pullback finale (`[LEVEL: ∞]`).

### 2. Audio Master (VO Optional; Dark-Orchestral + Combat SFX Mandatory)
- Target **`-13.5 ± 0.8 LUFS` integrated**, **Sample Peak `<= -1.0 dBFS`**, `48 kHz stereo`, exact video duration, zero dead silences `>= 0.5 s`. Align trauma shakes, 2-frame impact flashes, and subtitle cues (`Subtitles.tsx`, strict single-word active ownership with constant `fontSize` & `gap: 8px 19px`) to exact frame numbers.

### 3. Bootstrap Project from `templates/scene/`
- Copy all 10 files from `templates/scene/*` into `src/videos/<name>/` and `templates/scripts/*` into `scripts/`.
- Register composition in `src/Root.tsx` (`1080×1920`, `30 fps`, exact frame count).

### 4. Build Arena & Canonical Roblox R6 Cast (`robloxRig.ts` + `weapons.ts` + `animeFace.ts`)
- Instantiate characters with `createRobloxCharacter(...)` (zero exposed neck, solid R6 torso/limbs, matte smooth-normal hair, Canvas2D Albedo+Emissive outfit maps, sculpted blocky hands) and mount sculpted weapons from `weapons.ts` directly onto `rig.handSocketR` (`rotation.x = Math.PI / 2`).
- Toggle `rig.setRuneGlow(0.25 -> 3.2)` on awakening and `hunterSword.setState("intact" | "cracking" | "broken")` across the parry-to-shatter sequence!

### 5. Pre-Allocate Zero-Noise GLSL & Reference VFX (`vfx.ts`)
- Pre-allocate `createTurbulentFlameAura`, `createConcentricArchPortal`, `createSummonedSpiritBlades`, `createEruptingCrystalWave`, `createRisingRobloxCubes`, `createArcaneMagicCircle`, `createUfotableSlashArc`, `createGroundShockwave`, `createGPUSparkSystem`, `createLevitatingDebris`, `createShatteredBladeShards`, and `createSeverableSystemWindow`.
- **Stateless Determinism Rule:** At line 1 of `world.update(f)`, ALWAYS reset `rig.resetPose()`, `rig.root.visible = true`, `hud.group.visible = false`, `hud.group.scale.setScalar(1)`, `hud.setSever(0)`, and all VFX progress/intensities to `0` so out-of-order parallel Remotion tabs never leak state!

### 6. Choreograph Unclipped 9:16 Spline Cameras (`camera.ts`)
- Use `applySplineCamera()` + `facePoint()` after `root.updateMatrixWorld(true)`.
- Verify **BOTH `u = 0` AND `u = 1`** of every moving shot against the 9:16 Frustum Law (`W_vis = 1.125 * D * tan(fov/2)`), check line-of-sight past any bridge pillars (`x = ±5.8`), hide inactive characters in tight close-ups/bullet-time shots, and keep weapon swings & blade intersections 100% open to the lens.

### 7. Mandatory Compilation Check & Boundary Still Audit (`18–22 Stills`)
- Verify zero syntax/bundle errors via `esbuild` / `tsc`.
- Render **18–22 stills** via `scripts/render-stills.mjs` explicitly including **start AND end frames of zooming/panning shots** (e.g., `f15` & `f92`, `f1252` & `f1310`, `f1610` & `f1740`) plus every fight beat! Visually inspect EVERY still before committing to a full render.

### 8. Full 30fps Render, Explicit Audio Mux, Full QA & Temp Cleanup
- Point `REMOTION_TMP`, `TEMP`, and `TMP` to a drive with `>= 20 GB` free (forward slashes, e.g., `D:/remotion-tmp`):
  ```bash
  REMOTION_TMP=<big-drive>/remotion-tmp node scripts/render-short.mjs <CompId> <big-drive>/remotion-tmp/video.mp4 4 1
  ffmpeg -y -v error -i <big-drive>/remotion-tmp/video.mp4 -i <project>-short/audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest out/<final>.mp4
  python scripts/qa_video.py out/<final>.mp4 <qa-tmp-dir> <project>-short/shots.json
  ```
- Register all planned shot boundaries, internal sub-cuts, and 2-frame impact flashes in `<project>-short/shots.json` (`"planned"`).
- Require **`QA GATE: PASS`**: `0` black frames, `0` unplanned white frames, `0` frozen spans `>= 12 f`, `< 1%` held frames, `-14.5` to `-12.5 LUFS`. Visually inspect `hero_16_grid.jpg` and all `overview_XX.jpg` sheets, archive QA proof, purge temp folders, and deliver.
