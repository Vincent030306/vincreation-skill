# 10 Clean GLSL & Reference VFX Modules + Production Troubleshooting (v3)

Technical reference for `templates/scene/vfx.ts`, `templates/scene/weapons.ts`, and Remotion multi-tab rendering rules.

---

## 1. The 10 Zero-Noise GLSL & Reference VFX Modules (`templates/scene/vfx.ts`)

All VFX materials set `toneMapped: false` with HDR color multipliers (`1.9× – 5.2×`) so `BloomEffect` produces crisp optical halos while **front `+Z` camera-corridor clearance** keeps faces 100% free of distracting particle noise:

1. **Turbulent FBM Flame / Shadow Aura (`createTurbulentFlameAura`)** — 4-octave FBM noise fragment shader with Fresnel center-hollowing (`mix(0.32, 1.15, 1 - |N·V|)`) so flames frame outer silhouettes without muddying 2D anime faces. Set intensity to `0` on tight face close-ups.
2. **Polar-GLSL Arcane Rune Circle (`createArcaneMagicCircle`)** — Single-quad zero-aliasing polar shader rendering counter-rotating rings, 8-point sacred star, and 36 procedural arcane glyphs (`update(t, reveal)`).
3. **Ufotable 3D Crescent Sword-Slash (`createUfotableSlashArc`) & Ground Shockwave (`createGroundShockwave`)** — Custom curved ribbon mesh with UV-swept white-hot outer cutting edge (`pow(vUv.y, 2.2)`) and FBM plasma wake.
4. **Concentric Arch Portal (`createConcentricArchPortal`)** — 3 nested translucent HDR golden/crimson U-arch shells framing an over-bright white-gold portal core at the head of a Luminous Bridge.
5. **Erupting Faceted Glowing-Core Crystal Wave (`createEruptingCrystalWave`)** — 22 forward-leaning faceted crystal spikes pairing translucent icy-cyan outer shells with over-bright HDR yellow-white cores, popping sequentially down the bridge (`triggerAt(progress)`) with anime overshoot!
6. **Rising Translucent Roblox Energy Cubes (`createRisingRobloxCubes`)** — 20 clean beveled translucent HDR cubes floating upward around an awakening character, with **dynamic `+Z` front-corridor push** (`frontPush = 2.8 * sin(curAng)` when `sin(curAng) > 0.15`) so no cube ever pops across the hero's chest or face!
7. **Face-Safe Velocity-Stretched GPU Sparks (`createGPUSparkSystem`)** — Single-draw-call `InstancedMesh`:
   - `"parry_burst"`: Directional ballistic shower strictly originating from the 3D blade-on-blade contact point.
   - `"ambient_embers"` / `"abyssal_vortex"`: Enforces perimeter radius `>= 2.85–3.2 m` + `+Z` corridor exclusion so zero white spark needles ever cross close-up faces!
8. **Zero-G Levitating Stone Debris (`createLevitatingDebris`)** — Automatically excludes boulders from the front `+Z` camera corridor so rocks frame the perimeter without blocking hero posters.
9. **18 Bullet-Time Mirror Blade Shards (`createShatteredBladeShards`)** — Compact radial spread (`<= 1.1 m`) keeping all 18 high-glint metal fragments suspended directly inside the 9:16 frame center during slow-motion orbits.
10. **Diagonally Severable Solo-Leveling System HUD (`createSeverableSystemWindow`)** — Two complementary diagonal triangle meshes (`upperLeft` + `lowerRight`) supporting built-in presets or any custom `{ header, mainStat, subLine, accent, cracked }` spec, cleaving cleanly into two drifting halves via `setSever(0..1)`!

*(Plus **`createSummonedSpiritBlades(count)`** in `templates/scene/weapons.ts` for floating Gate-of-Babylon style sword arrays and supersonic bridge volleys!)*

---

## 2. Production Troubleshooting & Multi-Tab Determinism Rules

### A. Mandatory Top-of-Frame Stateless Reset (`world.update(f)`)
Remotion renders across 4 parallel Chromium tabs jumping out of order across frames. ALWAYS reset at line 1 of `world.update(f)`:
- `rig.resetPose()`, `rig.root.visible = true`, `rig.setRuneGlow(...)`
- `hud.group.visible = false`, `hud.group.scale.setScalar(1)`, `hud.group.rotation.set(0,0,0)`, `hud.setSever(0)`
- All VFX `update(t, 0)` / `triggerAt(0)` and weapon state `hunterSword.setState(...)`

### B. Register Planned Sub-Cuts & 2-Frame Impact Flashes in `shots.json`
- Every intentional mid-shot camera cut (e.g., Shot 5 Lyra→Kael reaction, Shot 7 Bridge→Blade-Lock) and 2-frame `AnimeImpactEffect` flash MUST be listed in `"planned"` inside `<project>-short/shots.json` so `qa_video.py` separates intentional sakuga flashes from unintended glitches.

### C. Prevent Merged Words in `Subtitles.tsx`
- Enforce strict single active word ownership (`findIndex((w) => t >= w.start && t < w.end)`) and constant `fontSize` (`41px`, `gap: "8px 19px"`) so Indonesian/English words never visually collide or reflow horizontally.

### D. Disk Space, `delayRender`, & Windows FFmpeg
- Keep `doneRef` + `setTimeout(() => continueRender(h), 0)` in `RobloxAnimeShort.tsx` (never `requestAnimationFrame`).
- Point `REMOTION_TMP`, `TEMP`, and `TMP` to a drive with `>= 20 GB` free (`D:/remotion-tmp` with forward slashes), mux explicitly with `-map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest`, and purge temporary webpack bundles and Chrome profiles after QA passes.
