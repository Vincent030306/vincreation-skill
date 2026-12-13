# VinCreation Skill — Troubleshooting & Readability Traps

Every real engineering failure and visual readability trap encountered across upstream `cartoon-3d-short` and Ghost Army v1 → v2 → v3 — documented with exact fixes so no AI agent hits them twice.

---

## 1. Remotion + Three.js Rendering Bugs

### A. Frame 1 `delayRender` Deadlock During Multi-Tab `renderMedia`
- **Symptom:** Stills work fine, or frame 0 renders, then `renderMedia` hangs forever on frame 1 until `timeoutInMilliseconds` expires.
- **Root Cause:**
  1. Clearing `handleRef.current = null` on mount completion causes React re-render on frame 1 to call `delayRender()` a *second* time, while `<Inner>`'s `readyRef.current` is already `true` so `onReady()` never fires again.
  2. Background headless Chrome tabs throttle `requestAnimationFrame()`, stalling `continueRender(h)` when wrapped in `rAF`.
- **Mandatory Fix (built into `templates/scene/GhostArmy.tsx`):**
  ```tsx
  const handleRef = useRef<number | null>(null);
  const doneRef = useRef(false);
  if (!doneRef.current && handleRef.current === null) {
    handleRef.current = delayRender(`shot-${id}`);
  }
  const onReady = useCallback(() => {
    doneRef.current = true;
    if (handleRef.current !== null) {
      const h = handleRef.current;
      handleRef.current = null;
      setTimeout(() => continueRender(h), 0); // NEVER requestAnimationFrame!
    }
  }, []);
  ```

### B. Non-Deterministic State Leaks Across Parallel Render Tabs
- **Symptom:** A padlock stays tilted, a prop stays hidden, or a character jumps when rendered across 4 parallel Chrome tabs (Remotion jumps arbitrarily between frames!).
- **Fix:** **Every single transform (`position`, `rotation`, `scale`, `visible`, material opacity/color) touched in ANY shot MUST be explicitly set or reset in EVERY frame branch of `world.update(id, f, cam, scene)`.** Never rely on `+=` incremental accumulation across frames!

### C. Ink Pass Overwritten by Depth of Field
- **Symptom:** 3D world ink outlines vanish or smudge whenever DOF is active.
- **Fix:** Keep `InkPass` as its own composer pass **before** `LensBlur.pre` and `LensBlur.main`. Never merge `InkPass` into a single `EffectPass` with blur.

### D. Disk Space Exhaustion (`ENOSPC`) from Remotion Temp Bundles
- **Symptom:** System drive (`C:\` on Windows) fills up rapidly during still iterations and renders die with `ENOSPC`.
- **Root Cause:** Every `bundle()` call copies `public/` into `<TEMP>/remotion-webpack-bundle-*` and creates `puppeteer_dev_chrome_profile-*` without deleting them.
- **Fix:**
  1. Always set `REMOTION_TMP`, `TEMP`, and `TMP` to a high-free-space drive (e.g. `D:/remotion-tmp`).
  2. In JS strings always write `"D:/remotion-tmp"`, **never** `"D:\remotion-tmp"` (`\r` becomes a carriage return!).
  3. After final QA passes and no render is running, delete `remotion-webpack-bundle-*`, `puppeteer_dev_chrome_profile-*`, and raw intermediate video files.

### E. Windows Sandbox & Stripped Remotion FFmpeg
- **Symptom 1:** Remotion's bundled `node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe` crashes with exit code `0xC0000005` inside restricted Windows AppContainer sandboxes.
  - **Fix:** Run `ffmpeg`, `ffprobe`, `render-short.mjs`, and `qa_video.py` outside restricted AppContainer sandboxes (or use a full system FFmpeg install).
- **Symptom 2:** Remotion's bundled `ffmpeg` omits `ebur128`, `f32le`, `s16le`, and `rawvideo` muxers/filters, breaking naive QA scripts.
  - **Fix:** Use our bundled `templates/scripts/qa_video.py`, which decodes audio via temp PCM `.wav` (computing exact 48 kHz ITU-R BS.1770-4 digital biquad LUFS in pure NumPy) and decodes video frames via temp `.jpg`.

### F. Silent Audio Track & File Size Pitfalls
- Remotion writes a silent audio stream even when `muted: true`: always mux with `-map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest`.
- Keep film grain **OFF** (film grain quadruples H.264 file size and turns to compression mush on YouTube/TikTok).
- Never save scratch `.ts` files inside `out/` or `src/` — they break `npx tsc --noEmit`. Use `.txt` or a temp directory.

---

## 2. 3D Modeling & Texture Bugs

### A. `ExtrudeGeometry` UV Decal Tiling (5× Repeated Stars/Logos)
- **Symptom:** Applying a texture with an emblem (e.g., white tank star, logo) to a `THREE.ExtrudeGeometry` hull repeats the emblem 4–6 times across the side.
- **Fix:** Give the extruded hull a plain base/camo material and attach the emblem on a dedicated `THREE.PlaneGeometry` mesh offset `+0.015 m` off the surface with `transparent: true`, `polygonOffset: true`.

### B. Kenney / External GLB Kit Material Recoloring
- External CC0 nature kits often ship with dull teal or mismatched vertex/material colors: recolor materials by material name during `build.ts` setup to match the warm saturated storybook palette.

### C. Unreadable Side-Lit Painted Signs
- Painted signs, posters, calendars, and corkboards lit obliquely by a side sun turn dark grey-blue and illegible: assign an **unlit material** (`MeshBasicMaterial` or `untone()`) to readable graphic faces.

### D. Multi-Character Prop Duplication
- When rendering a group of characters in a loop, check that special props (e.g., comedy mask, briefcase, megaphone) are gated to the specific character index (`idx === 1`) so every hand doesn't spawn a duplicate copy.

---

## 3. Visual Readability & Framing Traps (Check Every Still!)

1. **Floating Legs Under Open Desks:** Any seated/standing operator behind a desk or counter needs an enclosed solid front panel so dangling stick legs never look weirdly cut off underneath.
2. **Foreground Obstructions on Camera Orbits:** Streetlamps, trees, bushes, or props closer than `~2 m` to a moving camera lens turn into giant cut-off blobs across the frame edge. Whenever you widen or shift a camera orbit, re-verify every nearby pole/prop and relocate or cull blockers.
3. **Fences & Railings Slicing Torsos:** Keep fences/railings well behind hero staging or raise the lens (`~2.5 m`) so horizontal rails cross legs, never chests or faces.
4. **Cut-Off Foreground Foliage:** A foreground bush half-clipped by the frame edge reads as a confusing "green ball." Either frame it recognizably or remove it.
5. **Hanging-Rope Silhouette Trap:** Any swing or suspended seat must be drawn with **two ropes** attached to a wide plank with the character between them — a single vertical rope disappearing behind a neck reads as a hanging!
6. **Flag Misidentification:** Avoid accidental modern national flag lookalikes (e.g., red field + yellow star reads as Vietnam). Always draw period-accurate bunting or flags.
7. **Inner Golden Rim Only:** Never fake golden rim lighting on 2D character cards with an offset outer copy (it turns hats into weird picture frames). Draw golden rim strictly as an **inner edge highlight** on head/torso only.
8. **Continuous Morph Transitions:** Never snap-swap a prop from flat to full size or grounded to floating in 1 frame. Always interpolate smoothly (`folded tarp → inflating → full tank`; `deflating → lifting off`).
9. **Flat Holds Trigger Frozen-Frame QA:** Any completely motionless span `>= 12 frames` fails QA. Keep gentle camera push-in/breath and character blinks/bobbing alive on every single frame.
