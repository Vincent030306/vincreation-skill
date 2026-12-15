# Roblox Anime-Cinematic Style Bible (v3 Authentic Roblox Cinema)

Quantitative dark-fantasy visual profile grounded directly in the viral `@horizon_rvcu` Roblox-Anime aesthetic fused with **Ufotable / MAPPA / Solo-Leveling theatrical VFX** for `1080×1920 @ 30 fps` vertical 9:16 films.

---

## 1. Authentic Roblox-Anime Aesthetic Principles (Zero Noise, Zero Generic Mannequins)

What makes high-end Roblox anime animations look genuinely viral and expensive—and what ruins them:

1. **Unmistakable Canonical Roblox R6 Silhouettes:**
   - Solid `2:2:1` R6 torso + solid `1:2:1` R6 arms & legs + rounded-bevel blocky head seated **flush atop the torso with ZERO exposed cylindrical neck**.
   - **Never** segment the torso into 3 rounded sausages or add skinny robot joints; **never** slap noisy procedural bump maps onto dark coats or flat-shaded low-poly triangle spikes onto hair.
2. **Clean Surface Hierarchy (Matte Skin × Crisp HDR Emissive Inlays × Selective Tactile PBR):**
   - **Skin:** Smooth matte vinyl (`roughness: 0.65, metalness: 0.0`).
   - **Hair:** Deep matte anime finish (`roughness: 0.93, metalness: 0.0`, smooth normals, full seamless forehead hairline coverage, subtle painted hair-strand map on light/colored hair).
   - **R6 Outfits:** Ultra-clean matte obsidian/cloth base inlaid directly via `512×512` Canvas2D Albedo+Emissive maps with razor-sharp glowing lava cracks, geometric coat runes, or crisp plackets. Save tactile knit-wool PBR (`makeKnitWoolPBR`) strictly for thick warm scarf collars, and rusted iron PBR (`makeRustedIronPBR`) for chains, dungeon frames, and braziers!
3. **Zero Face-Blinding Particle Noise:**
   - Characters' faces and silhouettes must read cleanly on mobile screens. Keep ambient embers, spiraling mana vortices, rising Roblox cubes, and levitating boulders **strictly outside a front `+Z` camera corridor** so glowing particles frame the hero without speckling or scratching across faces.
4. **Zero 3D World Ink Outlines — Bold 2D Roblox-Anime Face Decals:**
   - Omit `InkPass` completely. Separate characters from obsidian shadows (`p2 = 0.000`) with colored directional rim kickers, 85mm optical `LensBlur` depth separation, a colossal cratered Full Moon backdrop, and selective HDR Bloom.

---

## 2. Measured Photography, Chiaroscuro & Color Grade Targets

| Metric | Overall Cinema Target | Moonlit Sanctuary / Dark | Molten Clash / Portal | Abyssal Cyan Awakening |
| :--- | :---: | :---: | :---: | :---: |
| **Mean Luma** | **`0.22 – 0.42`** | `0.12 – 0.30` | `0.20 – 0.42` | `0.22 – 0.44` |
| **Contrast (`Luma Std`)** | **`0.22 – 0.34`** | `0.22 – 0.36` | `0.22 – 0.35` | `0.25 – 0.38` |
| **Shadow Floor (`p2`)** | **`0.000`** | `0.000` (`#04050C`) | `0.000` (`#0E0403`) | `0.000` (`#030612`) |
| **Highlight Peak (`p98`)** | **`0.82 – 0.99`** | `0.76 – 0.93` | `0.85 – 0.99` | `0.88 – 0.99` |
| **Warm/Cool `R/B` Ratio** | **Bimodal** | `0.85 – 1.80` *(Moon/Crimson)* | `4.50 – 14.0` *(Blazing)* | `0.45 – 0.88` *(Electric Cyan)* |

---

## 3. The Start-to-End 9:16 Vertical Frustum Law (Zero Cropped Heads, Arms, Weapons, or HUDs)

In Three.js, `PerspectiveCamera.fov` is **vertical** (`fov_y`). On `1080×1920` (`aspect = 0.5625`), at distance `D`:
- `H_vis = 2 * D * tan(fov / 2)`
- **`W_vis = 0.5625 * H_vis`** (nearly half of `H_vis`!)

**MANDATORY RULE:** Check `H_vis` and `W_vis` at **BOTH `u = 0` (start frame) AND `u = 1` (end frame)** of every moving spline shot—especially push-ins and crane pullbacks—and verify **both start and end stills** visually!

| Shot Type | Recommended `FOV` | Min Distance `D` | Visible Width `W_vis` | Safe Framing Rule |
| :--- | :---: | :---: | :---: | :--- |
| **85mm Portrait CU (Protagonist `1.0×`)** | `32° – 34°` | `3.5 – 3.9 m` | `1.15 – 1.35 m` | `0.78 m` R6 head = `58–68%` width; `>= 14%` top hair headroom |
| **85mm Portrait CU (Boss `1.76×` + Crown)** | `34°` | `6.1 – 6.5 m` | `2.10 – 2.24 m` | Aim `lookY = headY + 0.16` so spiked crown has `+0.55 m` top margin |
| **Tight Cracked HUD + Hero Glare** | `41°` | `3.35 m` to HUD | `1.44 m` | Scale HUD to **`<= 1.22 m` width** (`scale = 0.44`) |
| **Hero Kneel + Overhead `[LEVEL: 000]` HUD** | `43° – 45°` | `5.25 m` (`u=1`!) | `2.38 m` | Lock `u=1` push-in so HUD top stays `>= 0.5 m` below frame top |
| **Wide Shielding Two-Shot (Outstretched Arms)** | `48°` | `7.8 m` | `3.90 m` | Separate characters in `X`, spread arms `<= 0.86 rad` (keeps R6 shoulder flush!) |
| **Hero + Full `2.5 m` Longsword Orbit** | `46°` | `6.7 m` (`u=0..1`) | `3.20 m` | Aim `lookY = 2.02` so full blade tip never touches top edge |
| **Two-Shot Boss Fight / Severed HUD Climax** | `50°` | `9.2 – 10.0 m` | `4.8 – 5.2 m` | Open fighters toward camera; check side pillar clearance (`x = ±5.8`) |
| **Monumental Full-Moon Three-Throne Finale** | `46° – 50°` | `7.8 m` (`u=0`!) | `3.7 – 6.0 m` | Start pullback wide enough on `u=0` that `[LEVEL: ∞]` HUD never clips top |
