# VinCreation v3 Quality Standard & Implementation Patterns

This document captures every concrete upgrade that elevated the pipeline from a basic v1 ("b aja" — flat/boxy/static) short into the approved **VinCreation v3** standard. Follow these patterns on every new short.

---

## 1. Sculpted 3D Geometry Standard (Eliminating Boxy Primitives)

Plain `BoxGeometry` and raw cylinders read like cheap Minecraft/LEGO blocks under a 3 px ink outline pass. Always use sculpted helper primitives (see `templates/scene/build.ts`):

- **Beveled Extruded Blocks (`bevelBox`):** Build vehicles, hoods, turrets, crates, padlocks, stone lintels, and furniture using `THREE.ExtrudeGeometry` with `bevelEnabled: true` (`bevelThickness`, `bevelSize`, `bevelSegments: 2–3`) so ink creases catch clean, toy-like chamfered highlights.
- **Rounded Capsule Tracks / Wheels (`roundedTrackGeo`):** Extrude stadium/pill shapes with recessed road wheels and hubs instead of rectangular slabs.
- **Lathed Domes, Cones & Flared Horns (`THREE.LatheGeometry`):** Use `LatheGeometry` for cast-armor tank turrets, exponential megaphone/speaker bells, vintage lamp shades, artillery muzzles, and rounded fuselages.
- **Curved 1940s/Stylized Fenders & Arches:** Shape sweeping fender profiles with `THREE.Shape.quadraticCurveTo` / `absarc` rather than flat boxes.
- **Dedicated Plane Decals (Anti-Tiling Rule):** `ExtrudeGeometry` generates world-unit UVs that tile small insignia textures (`5×` repeating stars/logos!). Always apply a clean solid/camo material to the extruded hull and mount stars, Iron Crosses, emblems, or license plates on separate offset `PlaneGeometry` meshes (`+0.015 m` normal offset, `polygonOffset`).
- **Lived-In Set Dressing:** Every outdoor street or camp needs layered background + midground storytelling density: overhead bunting/flags, striped café awnings, bistro tables, streetlamps (kept clear of camera orbits!), tents, secondary vehicles, crates, sandbags, fences, easels, signs, and foliage clusters.

---

## 2. Full Slapstick Character Acting (`toon.ts` + `cast.ts`)

**Rule: Zero standing statues.** Every visible character must perform a readable physical beat:

- **Feet-Anchored Squash & Stretch (`squash: [sx, sy]`):** Scale around the sole anchor (`y = 975` on the 600×1000 canvas) on jumps, landings, pokes, impacts, and shock bounces — e.g., anticipate `[1.15, 0.85]` → launch `[0.86, 1.18]` → squash landing `[1.20, 0.82]`.
- **Popping Headgear (`hatPop`):** Detach hats, helmets, berets, or nightcaps vertically (`+dy` + slight tilt rotation) on surprise, explosions, loud bass, or victory leaps.
- **Built-In Acting Modes (`mode`):**
  - `run` — fast pumping arms/legs + forward lean + dust puffs
  - `jump_shock` — airborne recoil + wide O-mouth + flying hat + flailing arms
  - `poke` — leaning forward with prop (pin, pointer, stick) synced to impact frame
  - `type_fast` — rapid alternating forearm/hand taps on telegraph/desk
  - `point` — emphatic directional arm extension + leaning torso
  - `drama` — theatrical pose (mask, cape/scarf flourish — **gate props to exact actor `idx`**)
  - `shiver` — high-frequency horizontal micro-jitter + sweat drops + hunched shoulders
- **Comic FX Sprites (`NOINK` layer):**
  - `fxSweat` (animated flying blue sweat droplets around nervous heads)
  - `fxDustPuff` (comic cloud puffs behind running feet, valve air leaks, or collapses)
  - `fxBassRattle` (bouncing music notes + jagged yellow/orange shock zigzags)
  - `fxPuzzleBrain` (two floating puzzle pieces snapping together above a character's head)
  - Flying props (e.g., `fxBaguetteFly` parabolic spinning baguette arc)
  - Lightbulbs (`Aha!`), question marks (`?`), and speech bubbles with animated squiggles.

---

## 3. Fast Comedy Beat Density & Cutaway Architecture (`story.ts`)

To keep retention high across 60–115 seconds, aim for **1 distinct visual beat every ~2.5–3.5 seconds** (**25–35+ beats** per 100 s video):

- **Dedicated Off-Stage Cutaway Zones:** Build 4–6 spatial zones in one unified Three.js scene (e.g., Village Square, Training Field, Enemy Camp/Watchtower, Enemy Barracks Interior, Spotlight Evidence Room, Archive Vault) separated by 40–120 m so cameras can hard-cut between main action and reaction cutaways cleanly with zero background bleed.
- **Camera Motion Vocabulary:**
  - `orbit(center, radius, az0, az1, y0, y1, lookY)` — smooth hero reveal orbits
  - `crane(pos0, pos1, look0, look1)` — sweeping establishing & elevation reveals
  - **Organic Camera Breath:** subtle low-amplitude sinusoidal drift (`±0.03–0.06 m`) on every camera so `0.0%` frames are static/frozen
  - **Beat-Synced `KICKS`:** 12–20 short 7-frame decaying flip-shakes aligned to punch words, stamps, explosions, and slams
  - **Subtitle-Safe Framing:** Compose eyes & hero gag props inside `y = 22%–72%` of vertical frame height so the bottom `~220 px` stays visually uncluttered behind `Subtitles.tsx`.

---

## 4. Non-Obstructive Subtitles & Comic Overlays

### Kinetic Subtitles (`Subtitles.tsx`)
- **Safe Zone:** `paddingBottom: 142px`, `paddingLeft/Right: 54px`, `maxWidth: 960px` (on 1080×1920). Sits cleanly above Reels/Shorts/TikTok bottom captions/buttons AND below upper-middle hero character action.
- **Line Budget:** Max **~26–29 characters per pill** (balanced 1-line grouping in `build_subtitles.py`, zero awkward 1-word orphan lines).
- **Legibility:** Bold sans `44px` (`47px` on emphasized active words), `gap: "8px 18px"`, `WebkitTextStroke: "8px #1f1324"`, `paintOrder: "stroke fill"`, soft translucent plum pill `rgba(24, 16, 30, 0.56)`.
- **Word Highlighting:** Active word pops `scale(1.055)` & `translateY(-3px)` in bright gold (`#ffe55c` / `#ffcb36` for emphasis words).

### Comic Overlays (`Overlays.tsx`)
- **Outer-Edge Radial Speedlines:** 28 radial wedges starting at `rIn >= 460 px` from center `(540, 920)` for 12 frames (`opacity <= 0.72`) — huge kinetic punch on impacts while leaving the center character completely unobstructed.
- **Slamming Comic Stamps:** Giant red ❌ (or checkmark / stamp) slamming in with `backOut` spring scale (`2.4 → 1.0`) over a denial/debunk beat.
- **Top-Right Safe-Corner Badges:** Bold tilted comic plaques (`top: 120px, right: 52px`, thick `#201424` border + hard comic drop shadow `8px 8px 0px #201424`) for unforgettable numbers/facts (`"30 TON?!"`, `"24 KM!!"`, `"400 METER!"`, `"1996!"`). Keep badges strictly to **3–5 peak moments** per video so they feel special, never noisy.

---

## 5. 3D Particle Pools & Finale Escalation (`world.ts`)
Pre-allocate reusable `THREE.Mesh` pools inside `World` construction (never allocate geometries per frame!) and compute deterministic positions purely as a function of `f` (Remotion frames render out-of-order across parallel tabs!):
- Rising diesel/chimney smoke puffs (`SphereGeometry` / low-poly puffs expanding & fading)
- Rushing aerial cloud banks past flying vehicles
- 30–50 fluttering colorful confetti petals on triumph beats (sinusoidal tumble + gravity drift)
- Sequential fluttering vintage calendar pages (`1945 → 1960 → 1975 → 1990 → 1996`) + growing cobweb + bursting classified folders/dossiers
- Escalated multi-object callback finale (e.g., 3 floating balloon tanks rising into the sky over cheering characters).

---

## 6. Pre-Render Self-Audit ("Anti-'B Aja' Rejection Checklist")

Before running a full render, inspect your 16–20 stills and fail yourself if ANY of these are true:
- [ ] Any hero vehicle or prop still looks like stacked plain boxes (`BoxGeometry`)
- [ ] Any shot has characters standing stiffly without squash-stretch, prop acting, or facial reaction
- [ ] Any 8+ second stretch lacks a visual gag, cutaway, camera orbit/crane, or environmental event
- [ ] Subtitles cover a character's face/mouth, collide with a comic badge, or wrap onto 3 lines
- [ ] Any decal/emblem is UV-tiled or stretched across a mesh
- [ ] Any pole, bush, railing, or foreground prop blocks a character's face in a camera orbit
- [ ] Any shot has dead silence (`>= 0.5 s`), flat static camera holds (`>= 12 f`), or state leaking across seeks
