# VinCreation Style Bible (2D Slapstick Characters in a Sculpted 3D Inked World)

Synthesizes measured numeric targets from 20 vertical 2D-in-3D animated shorts (see `./reports/*.md`) with **VinCreation v3** production upgrades proven on *Ghost Army v3*.

---

## 1. Format & Pacing
- **Canvas:** Vertical 9:16 — **`1080×1920 @ 30 fps`** default (fast render, crisp social delivery); optional **`1440×2560` (`--scale 1.3333`)** for 2K master.
- **Duration:** `60–115 s` (`1,800–3,450` frames). Voice starts at frame `1–4` — **no intro logo, no channel bumper, no outro CTA**.
- **Language & Voice:** Flexible **Indonesian (`id`) or English (`en`)**. Fast, punchy pacing (~`3.5–4.1` words/s) with almost zero dead air (no pauses `>= 0.5 s`). Supports expressive narrator delivery (`[angry]`, comedic, sarcastic, dramatic, or deadpan).
- **Audio Mix:** Integrated **`-13.5 ± 0.8 LUFS`**, Sample Peak **`≤ -0.9 dBFS`**, tightly compressed. Rhythmic score + procedural SFX sit cleanly under voice (ducked smoothly during speech, rising during visual punch gaps).
- **Subtitles (Mandatory in VinCreation v3):** Compact single-line kinetic subtitles in the **lower safe band (`bottom: 142px`)**, translucent plum pill (`rgba(24, 16, 30, 0.56)`), word-by-word gold highlight (`#ffe55c` / `#ffcb36`), thick `#1f1324` comic stroke (`8px`), wide word spacing (`gap: 8px 18px`), zero obstruction of hero action or platform UI.

---

## 2. Script Formula (High-Retention Narrative Arc)
1. **Paradox Hook (Sentence 1, zero setup):** Drop the viewer straight into an absurd true fact (*"Bayangin! Di Perang Dunia Kedua, pasukan Jerman yang katanya paling sangar di dunia, berhasil ditipu mentah-mentah cuma pakai balon!"*).
2. **Concrete Setting (1–2 lines):** Year, place, numbers, immediate visual stakes.
3. **Rapid Escalation (4–6 comedy beats):** Each beat raises the absurdity with **literal visual gags and cutaways** (claim vs. reality, reaction close-ups, exaggerated physical props).
4. **Deadpan Contrast Double-Line:** *"Untungnya ... / Sialnya ..."* or *"Luckily ... / Unluckily ..."*.
5. **Mystery & Mechanism Pivot:** *"Kok bisa sih ...?"* / *"You see..."* → explain the real science/psychology/tactic with a crystal-clear everyday analogy (e.g., peeking at neighborhood gossip, kid on a swing).
6. **Historical Payoff & Twist Callback:** Reveal the real-world impact/secrecy, then close on an escalated visual callback to the opening gag. Video ends tightly on the final beat.

---

## 3. Picture & Aesthetic Targets
- **2D Expressive Characters in Sculpted 3D World:**
  - Characters are flat Canvas2D billboards (600×1000 canvas, soles at `y = 975`), bean-shaped heads (`h/w ~0.93–0.94`), stick limbs (`~0.055` head width), ink-dot hands, plum variable-width ink (`#241726`), **no blush or anime eye shine**, lit by scene light (`cardshade.ts`) and casting grounded contact shadows.
  - 3D world uses **sculpted beveled geometry** (`ExtrudeGeometry` bevels, `LatheGeometry` domes/bells, curved fenders — NEVER raw stacked cubes), hand-painted HD Canvas2D textures with dark painted seams, and crisp near-black world ink outlines (`#030303`, ~3–5 px at 1080w) on silhouettes, depth jumps, and creases (`>= 35°`). Character cards strictly stay on layer `NOINK`.
- **Color & Mood Shifts:**
  - Saturated storybook palette with realistic warm-key / cool-shadow contrast: day median luma `~0.50–0.65`, deep darks `p2 ~0.06–0.18` (never crushed black), bright highlights `p98 ~0.73–0.87`, saturation `~0.33–0.65`.
  - Lighting shifts with story tension: **Bright Day** (hook/setup/training) → **Golden Hour** (stakes/revelation/parade) → **Night Blue + Warm Lamps** (secret night ops / radio / barracks cutaway) → **Spotlight Dramatic** (psychology explanation / archive vault) → **Bright Blue Sky** (callback finale).
  - Shadows in golden hour are **violet-blue** (never muddy brown).

---

## 4. Camera, Acting & Visual Comedy
- **Zero Static Holds:** Every shot creeps, orbits (`orbit()`), cranes (`crane()`), or breathes gently so held frames stay **`0.0%`** and motion stays lively (`mean diff >= 4.0`).
- **Ease-Out Bursts & Cutaways:** Use smooth 18–40 f glides within a zone, hard cuts for **fast reaction cutaways** (enemy POV, shocked bystander, vibrating barracks, dramatic stamp), 6–8 f crossfades for time/location shifts, 4 f white flash after the hook, 4–5° Dutch rolls for comedy/drama, and 7 f decaying flip-shake `KICKS` on impacts.
- **Slapstick Physicality:** Characters squash-and-stretch from feet anchor, bounce off furniture, lose hats/helmets (`hatPop`) on shock, wave/snip/poke/type props, sweat bullets, and react **0–3 frames before** the narrator's punch word.
- **Comic 2D + 3D FX Layering:**
  - **In-world 2D FX cards (`NOINK`):** sweat droplets, dust puffs, bass notes & zigzag rattles, snapping puzzle pieces, glowing lightbulbs, flying food/props, speech bubbles.
  - **In-world 3D particle pools:** diesel exhaust puffs, rushing clouds, fluttering victory confetti petals, flying vintage calendar pages, bursting dossiers, floating balloons/props.
  - **Screen-space comic overlays (`Overlays.tsx`):** outer-edge radial speedlines (12 f bursts), slamming red ❌ stamps, and punchy top-right corner badges (`top: 120px, right: 52px`) — always keeping center faces and bottom subtitles 100% clear.
