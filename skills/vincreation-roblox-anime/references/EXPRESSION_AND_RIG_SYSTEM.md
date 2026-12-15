# Canonical Roblox R6 Rig, High-Craft 3D Weapon Armory & Bold 2D Anime Face Engine (v3)

Technical specification implemented in `templates/scene/robloxRig.ts`, `templates/scene/weapons.ts`, and `templates/scene/animeFace.ts`.

---

## 1. Canonical Zero-Neck Roblox R6 Proportions (`robloxRig.ts`)

Every character uses `smoothRoundedBox(w, h, d, radius, segs)` (subtle Roblox bevels `0.034–0.068`, smooth continuous normals) arranged in authentic **Roblox R6 `2:2:1` / `1:2:1` proportions** (`1.0×` standing height `~3.1 m`):

| Body Part | Canonical Dimensions (`1.0×`) | Placement & Rig Rule |
| :--- | :--- | :--- |
| **Head** | `W 0.78 × H 0.74 × D 0.72`, `r = 0.068` | Pivots at `neck.y = 1.21` (`head.y = 0.37`) — **ZERO exposed neck cylinder!** Sits flush atop the R6 torso with a crisp `0.01 m` shadow seam. |
| **Torso** | `W 1.20 × H 1.20 × D 0.60`, `r = 0.038` | **Single solid R6 block** pivoted at `waist` (`hips.y = 1.20`). Never split into 3 separate rounded segments! |
| **Arms (L/R)** | `W 0.58 × H 1.02 × D 0.58`, `r = 0.036` | Single solid R6 upper/sleeve block (`shoulder` at `x = ±0.90, y = 1.04`) terminating in a clean cuff + **sculpted Roblox blocky hand** (palm + 4 crisp stacked rectangular fingers + thumb) + centered `handSocketL/R` grip channel. |
| **Legs (L/R)** | `W 0.58 × H 1.20 × D 0.58`, `r = 0.036` | Two solid R6 blocks seated side-by-side (`x = ±0.305`) flush beneath the `1.20`-wide torso with subtle boot soles. |
| **Scale Hierarchy** | Sibling/Companion `0.80×` · Hero `1.00×` · Towering Monarch `1.76×` | Extreme height dominance creates mythic vertical composition on 9:16 screens. |

### Zero-Noise Hair & Canvas2D Albedo+Emissive R6 Outfits
- **Matte Smooth-Normal Hair (`buildRobloxAnimeHair`):** Uses `ring = 12` smooth elliptical spline ribbons (`roughness: 0.93, metalness: 0.0`) + full top/forehead fringe cap (`fringeBase`) so there are **ZERO low-poly flat triangle reflections and ZERO bald forehead gaps**. Colored/silver hair gets a clean procedural vertical strand map (`makeHairStrandTex`).
- **Canvas2D R6 Outfit Textures (`createR6OutfitTextures`):** Paints `512×512` `torsoMap + torsoEmissive` and `armMap + armEmissive` directly onto the solid R6 torso & arms:
  - `"hunter_trench"`: Matte obsidian coat, V-neck shirt, 2 round coat buttons, glowing geometric lapel & sleeve runes driven dynamically by `rig.setRuneGlow(0.25 -> 3.2)`.
  - `"sovereign_armor"`: Obsidian armor inlaid with branching HDR orange-red lava cracks across chest & sleeves, diagonal iron sash, rotating **Sacred Geometric Radial Halo** behind shoulders, spiked gold crown, pauldrons, and 4-bone dark crimson cape.
  - `"crimson_cloak"`: Clean matte tunic placket + **tactile knitted-wool scarf collar** (`makeKnitWoolPBR`), pleated R6 skirt block, and glowing diamond brooch.

---

## 2. Dedicated High-Craft 3D Anime Weapon Armory (`weapons.ts`)

All weapons orient their grip centered at `y = 0` and align their cutting blade edges along `±Z` (with blade flats along `±X`) so mounting them in `handSocketR` (`weapon.rotation.x = Math.PI / 2`) centers the grip inside the closed blocky fist with zero fingertip clipping:

1. **`createAbyssalKatana()` (Abyssal Demon-King Longsword):** Single continuous contoured `ExtrudeGeometry` dark-obsidian war-blade (`2.54 m`) framed by twin blazing HDR electric-cyan plasma cutting edges, aggressive lower ricasso fangs, swept golden demon-wing crossguard cradling a faceted cyan core crystal, glowing violet/cyan center rune slits, diamond-wrapped grip, and open ring pommel.
2. **`createMoltenGreatsword()` (Volcanic Monarch Greatsword):** Broad jagged obsidian executioner blade (`2.98 m`) inlaid with branching HDR magma cracks, molten cutting edge, and horned golden-iron crossguard.
3. **`createBreakableHunterSword()`:** Stateful steel broadsword (`setState("intact" | "cracking" | "broken")`): full `1.88 m` notched steel blade during physical blade-on-blade clash → lights up with glowing orange stress-fractures during strain close-up → snaps cleanly to a jagged stub on the bullet-time shatter frame!
4. **`createSummonedSpiritBlades(count = 8)`:** 8 floating HDR golden/cyan rune-swords with miniature summoning rings supporting `"halo_fan"` (arch fan behind Monarch) and `"bridge_volley"` (staggered supersonic projectile launch down the Luminous Bridge).

---

## 3. Bold Thick-Outlined Roblox-Anime 2D Face Engine (`animeFace.ts`)

Mapped onto a `0.68 × 0.68` plane at `z = +0.363` (`polygonOffsetFactor: -3`) with synchronized `map` + HDR `emissiveMap` (`emissiveIntensity: 2.8`):

- **Iconic Rounded-Box / D-Shaped Eyes (`drawRobloxAnimeEye`):** `186 × 162 px` on `1024²` with thick `#09090D` ink frames (`22–26 px`), bold rounded-rectangle two-tone iris blocks, crisp dark pupils (`pupilScale: 0.32` for shock/terror), and heavy expressive eyebrows (`28–30 px`).
- **12 Expressions (`ExpressionId`):** `cold_glare`, `smug_grin` (`6×2` boxy tooth grin), `pain_strain` (giant bold `> <` chevrons + clenched `6×2` teeth), `worried`, `nervous_sweat` (`~` wavy mouth), `crying` (vertical cyan tear streams + open sobbing mouth), `shock_gasp`, `awakening_glow`, `white_glow`, `abyssal_monarch` (clean solid HDR glowing boxy eyes), `battle_roar`, and `determined`.
- **Stackable Overlays (`FaceOverlays`):** `sweatDrops` (`0 | 1 | 4`), `tearStreams`, `cornerTears`, `scratches`, `bandages` (two-tone anime cheek plaster), `bloodTrickle`, `cheekRune` (glowing vertical Monarch eye scar), and clean optional vector `eyeCometTrail`.
