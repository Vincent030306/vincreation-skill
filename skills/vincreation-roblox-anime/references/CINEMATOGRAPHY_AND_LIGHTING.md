# Spline Cinematography, Fight Camera Rules, Chiaroscuro Lighting & Post-FX (v3)

Complete technical reference for `templates/scene/camera.ts`, `lights.ts`, `lensblur.ts`, and `RobloxAnimeShort.tsx`.

---

## 1. 3D Spline & Speed-Ramped Cinematography (`camera.ts`)

Every shot uses **`applySplineCamera(cam, spec, uRaw, f, fps, traumaHits)`**:
- Evaluates `THREE.CatmullRomCurve3` across 2–4 control points for both `posPoints` and `lookPoints`, returning exact `focusDist = cam.position.distanceTo(tmpLook)` for 85mm optical `LensBlur`.
- **5 Speed-Ramp Modes (`SpeedRampMode`):** `"easeOutSnap"` (`1 - (1-u)^3.2`), `"bulletTime"` (fast entry → silky slow-motion glide), `"whipPan"`, `"easeInOut"`, and `"smooth"`.
- **Multi-Frequency `traumaShake(f, hitFrames)` + Organic Float:** Ensures `0.0%` frozen/held frames while decaying 11-frame shakes (`0.72^df`) sell physical sword impacts.

### Mandatory Fight-Scene & Unclipped Camera Rules (Lessons From v2 → v3)
1. **Open-Side Clash Framing (Never Shoot Into the Wielder's Back Shoulder):**
   - When a `1.76×` right-handed boss (`facing +Z`) slams his sword onto a protagonist (`facing -Z`), shooting from `+X` puts the boss's massive right arm directly between the lens and the sword lock! Always position the two-shot clash camera on the **`-X` open side** (`x = -8.5..-8.8`) and rotate both fighters slightly open (`±0.28 rad`) so **both faces, both full bodies from boots to crown, and the exact blade-on-blade contact point** read cleanly!
2. **Verify Bridge Pillar & Prop Line-of-Sight Clearance:**
   - Before finalizing any wide side/diagonal shot inside an arena with flanking columns (`x = ±5.8, z ∈ {-11, -5, +1, +7}`), compute the camera-to-target ray at `x = ±5.8` to verify it stays `>= 1.2 m` clear of every pillar!
3. **2-Beat Reference Combat Rhythm:**
   - Lead explosive clashes with an **Elevated Luminous Bridge Tracking Shot** (showing spatial travel as Spirit Swords & boss charge down the energy bridge toward the defender) before cutting on the exact impact flash frame into the **Side-3/4 Two-Shot Blade-on-Blade Lock**.
4. **Animate Actual Sword Swings (Never Hold Static Weapons During a Slash!):**
   - Synchronize `shoulderR.rotation`, `waist.rotation.y`, and `weapon.rotation` across a full `140–160°` arc (`u = 0..0.34`) timed directly to `UfotableSlashArc.triggerAt()` and `SystemWindow.setSever()`!
5. **Straight-On Portrait Close-Ups (`facePoint`):**
   - Query `rig.head.getWorldPosition()` after `root.updateMatrixWorld(true)`, hide any non-speaking character inside the camera corridor (`other.root.visible = false`), and offset `lookY` upward (`+0.16 m`) on crowned Monarchs so crown spikes never clip the top edge.

---

## 2. The 5 Chiaroscuro Lighting Moods (`lights.ts`)

`createCathedralLightRig()` manages a `2048×2048` shadow-casting key `DirectionalLight`, colored back/side rim `DirectionalLight`, `HemisphereLight` fill, and dynamic `PointLight` surge light (`surgeBoost`), resetting `scene.background` and `THREE.FogExp2` deterministically every frame:

1. **`execution_crimson`**: Obsidian night `#05060C`, warm key `#FFE8D2 (2.35)`, moonlight rim `#62B8FF (2.4)`, crimson under-glow `#FF4428 (3.2)`.
2. **`molten_strike`**: Ember void `#0E0403`, fiery key `#FF8C36 (2.95)`, gold rim `#FFDF5E (2.8)`, magma surge `#FF5514 (5.5)`.
3. **`bullet_time_cold`**: Frozen abyss `#030612`, ice key `#DCEEFF (2.2)`, electric-cyan rim `#46E6FF (2.9)`, frozen glow `#55D8FF (3.6)`.
4. **`abyssal_awakening`**: Deep void `#040510`, pale cyan key `#E6F6FF (2.45)`, blazing cyan rim `#38F2FF (3.4)`, royal violet surge `#7B38FF (6.2)`.
5. **`monarch_finale`**: Moonlit night `#040714`, silver key `#F0F8FF (2.4)`, Full-Moon rim `#38F2FF (3.2)`, Sovereign cyan aura `#38F2FF (4.8)`.

---

## 3. 6-Stage Cinema Post-Processing Stack (`RobloxAnimeShort.tsx` + `lensblur.ts`)

Exact `EffectComposer` (`HalfFloatType`, `multisampling: 4`) order:
1. **`RenderPass(scene, cam)`** — Clean PBR + custom additive GLSL VFX (`InkPass` intentionally omitted).
2. **`LensBlur` Pre + Main (`lensblur.ts`)** — Deterministic 2-pass (`16 + 48` tap) Vogel-disc 85mm optical bokeh (`bokeh: 13–15` on portrait CUs, `5–8` on mediums, `3–4` on crisp epic wides).
3. **`BloomEffect`** — `luminanceThreshold: 0.95`, `intensity: 1.20–1.55`, `mipmapBlur: true`, `levels: 6`, `radius: 0.68` (normalized to `1920` height).
4. **`ChromaticAberrationEffect`** — Ultra-clean `0.0003` baseline (zero edge fringing on R6 silhouettes!) pulsing briefly up to `0.0045` on major impact hits.
5. **`AnimeImpactEffect` (Custom GLSL)** — 2-frame Ufotable stark B&W + inverted radial lightning flash (`impact: 0.95`, `impactInvert: false -> true`) on the 2–3 climax hits.
6. **`ToneMappingEffect(ACES_FILMIC)` + `VignetteEffect(offset: 0.28, darkness: 0.58)`**.
