---
name: vincreation-skill
description: >-
  VinCreation Skill — Production-grade vertical 9:16 cartoon 3D story short pipeline
  ("2D expressive slapstick bean-head characters in a sculpted colourful 3D inked world")
  built with Three.js + Remotion. Combines the proven cartoon-3d-short look bible
  (world ink outlines, two-tone shading, depth of field, bloom, color grade) with all
  VinCreation v3 upgrades: sculpted beveled/Lathe 3D assets (no boxy primitives), full
  slapstick character acting (squash-and-stretch, flying hats, 30+ fast comedy beats and
  cutaways), dynamic orbit/crane/breath cameras, 3D particle VFX, outer-edge comic
  speedlines/badges/stamps, mandatory non-obstructive lower-safe-band kinetic subtitles
  (Indonesian & English), expressive VO support, anti-deadlock rendering, and mandatory
  full-frame QA. Use whenever the user asks to make a VinCreation-style cartoon 3D short,
  "pakai VinCreation Skill", "buat video animasi 3D kartun", a viral history/science/story
  short in Indonesian or English, or upgrades an existing Remotion 3D cartoon short to
  VinCreation v3 quality.
---

# VinCreation Skill — Cartoon 3D Story Short (Pro v3)

Self-contained production workflow and starter kit for **high-energy vertical 9:16 cartoon story shorts** (60–115 s) rendered in **Three.js + Remotion** (`1080×1920 @ 30 fps` default; optional `2K 1440×2560` via `--scale 1.3333`).

Proven benchmark: **Ghost Army v3** (104 s, 3,120 frames, Indonesian `[angry]` VO, 30+ slapstick comedy beats & cutaways, mean motion diff `7.48`, `0` black/white/frozen/pop/held frames, `-13.35 LUFS`).

> **Why this skill exists:** Baseline 2D-in-3D shorts easily look flat, boxy, and boring (*"b aja"*) when built with raw boxes, stiff standing characters, slow static cameras, and no visual comedy or subtitles. Every project built with **VinCreation Skill** MUST meet the **VinCreation v3 Quality Standard** on the very first render.
>
> **Other VinCreation Art Styles in this repo:** For dark-fantasy / Solo-Leveling **Roblox Anime-Cinematic** shorts (canonical zero-neck Roblox R6 rigs, sculpted 3D weapons, 10 zero-noise GLSL/3D VFX, 85mm bokeh), load [`./skills/vincreation-roblox-anime/SKILL.md`](./skills/vincreation-roblox-anime/SKILL.md). For "In This Town" / "Di Kota Ini" **Roblox Town Story** shorts with genuine R6 meshes in Blender, load [`./skills/vincreation-roblox-town-story/SKILL.md`](./skills/vincreation-roblox-town-story/SKILL.md).

---

## Core VinCreation Rules (Non-Negotiable)

1. **Language & Expressive VO:** Supports **Indonesian (`id`) and English (`en`)** natively. Supports expressive narration tones (`[angry]`, comedic, sarcastic, dramatic, or deadpan) — either user-supplied VO audio or generated TTS. Zero dead air: voice starts on frame 1–4, no intro logo, no outro CTA.
2. **Mandatory Non-Obstructive Kinetic Subtitles:** Always include word-highlighted compact single-line subtitles in the **lower safe band (`bottom: 142px`)** with translucent plum pill styling (`Subtitles.tsx`) so subtitles **never cover hero character faces, props, or platform UI**. Frame all hero 3D action in the **upper-middle 68% of the frame**.
3. **Zero Boxy Primitives — Sculpted 3D World Only:** Never build hero vehicles, buildings, or props out of plain stacked `BoxGeometry`. Use `ExtrudeGeometry` with bevels (`bevelBox`, `roundedTrackGeo`), `LatheGeometry` domes/bells/barrels, curved fenders, and **dedicated plane decals** (never UV-tiling markings onto extruded hulls). Dress every zone with lived-in storytelling props (bunting, awnings, crates, easels, signs, trees, fences, furniture) while culling anything blocking camera sight-lines.
4. **Full Slapstick Acting — Zero Frozen Statues:** Every character in frame must be **actively acting** using squash-and-stretch (`squash: [sx, sy]`), flying hats/helmets (`hatPop`), expressive props, acting modes (`run`, `jump_shock`, `poke`, `type_fast`, `point`, `drama`, `shiver`, walk cycles, blinks), and 2D comic FX sprites (`fxSweat`, `fxDustPuff`, `fxBassRattle`, `fxPuzzleBrain`, lightbulbs, flying props).
5. **Fast Comedy Beat Density (30+ Beats / Cutaways per 90–105 s):** Never hold one angle for 10+ seconds while talking about something else. Illustrate every gag literally with **dedicated cutaway zones** (reaction close-ups, enemy POV cutaways, exaggerated physical comparisons, visual metaphors). Land visual reactions **0–3 frames before** their punch word.
6. **Dynamic Camera & 3D Particles:** Combine `orbit()`, `crane()`, subtle organic breath, smooth 18–40 f glides, beat-synced flip-shake `KICKS` decaying over 7 f, and **3D particle pools** (exhaust smoke, rushing clouds, fluttering confetti, flying papers/calendars, floating objects). **0.0% static/held frames** (every hold creeps smoothly).
7. **Comic Overlays (Safe Edges Only):** Enhance peak punchlines with outer-edge radial speedlines (12-frame bursts), slamming comic stamps (e.g. red ❌), and top-right safe-corner badges (`"30 TON?!"`, `"24 KM!!"`, `"400 METER!"`, `"1996!"`) via `Overlays.tsx`. Never obstruct center faces or bottom subtitles.
8. **Original Stories Only:** Jokes must be grounded in researched real facts. Never copy scripts, characters, or shots from third-party channels, and never mention private study references in scripts or metadata.
9. **Default Resolution & Speed:** Render **`1080×1920 @ 30 fps`** (`scale = 1`, H.264 CRF 17, `yuv420p`) by default for fast iteration and crisp vertical delivery; switch to **`1440×2560`** (`scale = 1.3333`) when the user requests 2K/4K master export.
10. **Mandatory Visual Still Gate + Full-Timeline QA Gate:** Never deliver an uninspected render. Inspect **16–20 key beat stills** BEFORE the full render, then run `qa_video.py` on the final muxed MP4 and visually inspect `hero_16_grid.jpg` + overview contact sheets.

---

## Reference Docs & Bundled Starter Kit

Read these on demand inside this skill folder:
- **[references/STYLE_BIBLE.md](./references/STYLE_BIBLE.md)** — Format, script formula, lighting/color/camera/FX bible (upstream + VinCreation v3).
- **[references/VINCREATION_V3_STANDARD.md](./references/VINCREATION_V3_STANDARD.md)** — Exact geometry, slapstick acting, camera, subtitle, overlay, and particle patterns + self-audit rejection checklist.
- **[references/TROUBLESHOOTING.md](./references/TROUBLESHOOTING.md)** — Proven fixes for `delayRender` deadlocks, `ExtrudeGeometry` UV tiling, Windows sandbox/FFmpeg limits, disk temp bloat, and all visual readability traps.
- **[references/reports/](./references/reports/)** — Measured numeric reference targets (`characters.md`, `depth.md`, `grade.md`, `lighting.md`, `motion.md`, `outlines.md`, `textures.md`, `CONTEXT.md`).
- **[templates/scene/](./templates/scene/)** — Complete Ghost Army v3 starter codebase (`GhostArmy.tsx`, `Subtitles.tsx`, `Overlays.tsx`, `build.ts`, `toon.ts`, `cast.ts`, `story.ts`, `world.ts`, `paint.ts`, `lights.ts`, `shade.ts`, `cardshade.ts`, `ink.ts`, `lensblur.ts`, `grade.ts`, `shots.example.json`).
- **[templates/audio/build_audio.py](./templates/audio/build_audio.py)** — Pure-NumPy procedural SFX + score + voice-ducked `-13.5 LUFS` audio master template.
- **[templates/scripts/](./templates/scripts/)** — Cross-platform portable CLI tools:
  - `render-short.mjs` — Multi-tab ANGLE GPU renderer with `REMOTION_TMP` & Chrome auto-detection.
  - `render-stills.mjs` — Fast key-frame still renderer for visual verification.
  - `build_subtitles.py` — Word-synced ID/EN subtitle & 10 Hz voice envelope generator.
  - `qa_video.py` — Frame-by-frame QA + pure-NumPy BS.1770-4 LUFS + `hero_16_grid.jpg` + `overview_XX.jpg`.
  - `sbs_sheet.py` — Side-by-side frame comparison sheet builder.

---

## 12-Step Production Pipeline

### 1. Topic, Verified Facts & Script
- Pick one surprising true story with concrete visual cause-and-effect + an everyday analogy.
- Put verified facts & sources at the top of `<project>-short/SCRIPT.md`.
- Write a punchy spoken script (~3.5–4.0 words/s, 60–110 s) in the user's requested language (**Indonesian or English**) and tone (e.g. `[angry]`, energetic, comedic):
  - **Hook (sentence 1):** Absurd paradox stated as fact, zero setup.
  - **Escalation (3–6 rapid beats):** Each beat bigger and funnier, with literal visual props and reaction cutaways.
  - **Deadpan contrast:** *"Untungnya ... / Sialnya ..."* or *"Luckily ... / Unluckily ..."*.
  - **Mechanism / Analogy:** Visual explanation of *why* it worked.
  - **Twist & Callback Finale:** Escalated visual payoff ending cleanly on the last beat.
- Never narrate obvious visual filler; let props and slapstick carry the joke.

### 2. Voice-Over & Word-Synced Subtitles
- Place `voice.wav` (48 kHz mono/stereo PCM WAV) and `words.json` (`[{"w": "...", "s": 0.0, "e": 0.4}, ...]`) in `<project>-short/voice/`.
  - If the user uploads an `.mp3`, convert it cleanly to 48 kHz WAV and transcribe/align `words.json` to exact timestamps. Hand-verify key punch-word timestamps — **every visual beat is timed to `words.json`**.
- Generate `src/videos/<name>/subtitles_data.ts`:
  ```bash
  python scripts/build_subtitles.py <project>-short/voice/words.json <project>-short/voice/voice.wav src/videos/<name>/subtitles_data.ts --lang id
  ```
  (Use `--lang en` for English; pass `--emph word1,word2,...` for gold emphasis words.)

### 3. Bootstrap Project from `templates/scene/`
- Copy all files from `./templates/scene/` into `src/videos/<name>/` and portable scripts from `./templates/scripts/` into `scripts/`.
- Rename the composition (`GhostArmyShort` → `<Name>Short`) and register it in `src/Root.tsx` with `width={1080}`, `height={1920}`, `fps={30}`, and `durationInFrames={TOTAL}` matching exact voice duration (`Math.ceil(dur * 30)`).
- **Keep the anti-deadlock `ShotView` pattern intact** (`doneRef` + `setTimeout(() => continueRender(h), 0)`, NEVER `requestAnimationFrame` — see [TROUBLESHOOTING.md](./references/TROUBLESHOOTING.md)).

### 4. Beat-Synced Shot Plan & Cutaway Storyboard (`story.ts` + `shots.json`)
- Define `SHOTS` (typically 12–18 main shots covering `0..TOTAL`), `XFADE` (crossfades on time/place changes), `FLASH_AT` (4-frame white flash after hook), `CAMS` (with `orbit()`, `crane()`, organic breath, and fast reaction cutaways), `KICKS` (12–20 beat-synced flip-shakes), `DOF` (`dofAt`), and `FOREGROUND`.
- **Target at least 25–30 distinct visual comedy beats / cutaways** across a 90–105 s short.
- Frame hero eyes and gag props in the **upper-middle band** so the bottom `~220px` stays clean for `Subtitles.tsx`.
- Export all planned shot starts, crossfades, flashes, cutaway cuts, and stamp slam frames into `<project>-short/shots.json` (`shots`, `xfade`, `flash`, `planned`) so QA distinguishes intentional cuts from glitches.

### 5. Sculpted 3D World, Cutaway Sets & HD Textures (`paint.ts`, `build.ts`, `world.ts`)
- Paint HD Canvas2D textures in `paint.ts` with darkened seam lines (wood planks, cobblestones, bricks, awnings, signs, folders, calendars, blueprints). Give readable painted signs/posters an unlit material so side-lit shadows don't turn them murky grey-blue.
- Sculpt hero 3D models in `build.ts` using beveled `ExtrudeGeometry` (`bevelBox`, `roundedTrackGeo`), `LatheGeometry` (domes, funnels, speakers, barrels), and smooth curved surfaces — **zero crude box stacks**.
- Build **dedicated cutaway zones** (e.g. enemy camp/barracks, street reaction corner, interior tent/office, vault/archive) away from the main set so cameras can cut cleanly with zero set collisions.
- Wire 3D animated particle pools in `world.ts` (smoke/exhaust puffs, rushing clouds, confetti petals, fluttering papers, floating finale props).
- Always reset animated transforms (`position`, `rotation`, `scale`, `visible`) in **every branch** of `world.update()` so state never leaks between shots or random Remotion seek frames!

### 6. Slapstick 2D Character Acting (`toon.ts`, `cast.ts`, `cardshade.ts`)
- All 2D character billboards & comic FX cards live on the `NOINK` layer (they carry their own plum ink `#241726` so the 3D world ink pass never doubles their outline) and use `cardshade.ts` so scene lighting tints them naturally.
- Proportions: bean head `h/w ~0.93–0.94`, adults `~3.5` head-heights, stick limbs `~0.055` head width, ink-dot hands, no blush, blinks every `0.5–2.3 s` lasting `4 f`.
- Animate EVERY visible character with `squash: [sx, sy]` (feet-anchored!), `hatPop` (flying hats/helmets on shock/jump), directional lean, walk bob (`3–7%`), acting modes (`run`, `jump_shock`, `poke`, `type_fast`, `point`, `drama`, `shiver`), props, and 2D comic FX (`fxSweat`, `fxDustPuff`, `fxBassRattle`, `fxPuzzleBrain`, flying objects).
- Check multi-character loops carefully: gate single-character props (masks, signs, tools) to the exact intended `idx` so props never duplicate onto adjacent hands.

### 7. Post-Processing, Overlays & Subtitles (`<Name>.tsx`, `ink.ts`, `lensblur.ts`, `grade.ts`, `Overlays.tsx`, `Subtitles.tsx`)
- Keep the exact `EffectComposer` pass order (MSAA 4, `HalfFloatType`):
  `RenderPass → InkPass → LensBlur(pre) → LensBlur(main) → [Bloom + NEUTRAL ToneMapping + Grade]`
- Never merge `InkPass` into the DOF pass (DOF overwrites ink). Keep film grain **OFF**.
- Configure `Overlays.tsx` with beat-synced outer-edge radial speedlines (12 f bursts), slamming comic stamps (e.g. red ❌), and top-right safe-corner comic badges (`top: 120px, right: 52px`).
- Wire `Subtitles.tsx` at `bottom: 142px` (single compact line, `gap: "8px 18px"`, `#1f1324` 8px stroke, gold active-word pop).

### 8. Procedural Audio Master (`audio/build_audio.py`)
- Lock picture/VO timing constants first.
- Synthesize original rhythmic background score + beat-synced procedural SFX (pops, inflates, bass rumbles, whooshes, Morse beeps, stamp slams, applause, confetti, vault unlock) ducked smoothly under the voice track.
- Export 48 kHz stereo `mix.wav` of **exact video duration** (`TOTAL / 30` seconds).
- Audio targets: **`-13.5 ± 0.8 LUFS` integrated**, **Sample Peak ≤ `-0.9 dBFS`**, **0 silences ≥ 0.5 s** below `-45 dBFS`.

### 9. Mandatory Typecheck & Visual Still Verification (16–20 Stills)
- Run `npx tsc --noEmit` — must have **0 errors** in `src/videos/<name>/*` and `src/Root.tsx`.
- Render **16–20 key beat stills** at `scale = 0.5` using `scripts/render-stills.mjs` covering:
  - Hook & hook twist, every cutaway zone, every comic stamp/badge/speedline beat, tightest close-up, widest aerial, night/golden lighting shifts, and the finale.
- **Visually inspect EVERY still** via image reading before running the full render! Check specifically for:
  - UV decal tiling on extruded meshes
  - Characters clipped at frame edges or blocked by foreground poles/props
  - Floating furniture/legs or intersecting rails/fences
  - Subtitles overlapping faces or wrapping awkwardly onto 3 lines
  - Unreadable dark signs or state-leaked rotations
- Fix every issue and re-verify affected stills until 100% clean.

### 10. Full Video Render & Audio Mux
- **Disk safety:** Always point `REMOTION_TMP`, `TEMP`, and `TMP` to a drive with ≥ 20 GB free (Remotion copies `public/` into `remotion-webpack-bundle-*` on every bundle). Use forward slashes in JS/env paths (`D:/remotion-tmp`).
- Render video (default `1080×1920 @ 30fps`, `concurrency = 4`):
  ```bash
  REMOTION_TMP=<big-drive>/remotion-tmp node scripts/render-short.mjs <Name>Short <big-drive>/remotion-tmp/<name>-video.mp4 4 1
  ```
  (Pass `1.3333` as the 4th arg only when user explicitly asks for 2K `1440×2560`.)
- Mux video + mastered audio (explicitly mapping `0:v:0` and `1:a:0` because Remotion writes a silent audio track):
  ```bash
  ffmpeg -y -v error -i <big-drive>/remotion-tmp/<name>-video.mp4 -i <project>-short/audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest out/<name>-final.mp4
  ```

### 11. Mandatory Full-Timeline QA & Contact-Sheet Visual Inspection
- Run portable QA on the final muxed MP4:
  ```bash
  python scripts/qa_video.py out/<name>-final.mp4 <qa-tmp-dir> <project>-short/shots.json
  ```
- **Hard QA Gate (all must pass):**
  - Exact specs (`1080×1920` or `1440×2560`, `30/1 fps`, exact frame count & duration, `aac 48000 Hz 2ch`)
  - Loudness `-14.5` to `-12.5 LUFS`, Sample Peak ≤ `-0.5 dBFS`, `SILENCES none`
  - `black []`, `unplanned white []`, `frozen spans >=12f []`, `POPS []`
  - `held frames < 1.0%` (target `0.0%`) and lively motion (`mean diff >= 4.0`)
- **Visually inspect `hero_16_grid.jpg` AND the `overview_XX.jpg` sheets** from the final rendered MP4 to confirm zero visual regressions across all shots.

### 12. Archive QA Proof, Clean Temp & Deliver
- Copy `report.md` and `hero_16_grid.jpg` into `<project>-short/qa/`.
- Clean heavy intermediate files (`<name>-video.mp4`, `remotion-webpack-bundle-*`, `puppeteer_dev_chrome_profile-*`, scratch stills) once QA passes.
- Deliver the final MP4, QA hero grid, and QA report with clickable links and a concise summary of verified specs.

---

## Proven Look Targets (Measured — Keep Intact)

- **Day Light (`lights.ts`):** `az 75 / el 48`, lit `[1.58, 1.5, 1.33]`, shade `[0.30, 0.29, 0.36]`, lift `[0.05, 0.06, 0.11]` (cool tint ONLY in shade), sky `#3e7fd2 → #b8d0ec`, fog = horizon `25→300 m`, `uSat 1.08`, median luma `~0.50–0.65`.
- **Golden Light:** `az 6 / el 7` (backlit low sun), warm key `#FFB36B ×1.5`, **violet-blue shadows** (never muddy brown), sky `#ffc47c → #8a6f8a`, peach fog past `50 m`, sun disc `#ffcf9e + bloom`.
- **Night / Spotlight:** Deep indigo sky + cool moonlight fill + warm tungsten lamps/headlight cones/oscilloscope glow (HDR emissive `> 1.0` triggers bloom cleanly).
- **World Ink (`ink.ts`):** `#030303`, `5.1 px` near (`6 m`) → `3.3 px` far (`90 m`) at 1080w, creases `×0.8` from `35°`, depth jumps from `1%`, character cards strictly on `NOINK`.
- **Depth of Field (`lensblur.ts`):** `cInf` at 1080: CU `12–16 px`, MS `10–12 px`, park/medium-wide `5–7 px`, aerials/wides `0 px`. Focus locked to front-row character eyes.
- **Bloom & Grade:** Threshold `1.0`, intensity `0.5`, 6 levels, radius `0.6`, NEUTRAL tone map, MSAA 4, **grain OFF**.
