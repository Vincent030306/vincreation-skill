# VinCreation Skill Suite (`vincreation-skill`)

**Production-grade vertical 9:16 animated storytelling skill suite** rendered deterministically in **Three.js + Custom GLSL + Remotion** (styles 1–2) or **Blender + Remotion** (style 3) — complete with portable render, still-check, kinetic ID/EN subtitle, procedural audio, and full-timeline BS.1770-4 LUFS QA scripts.

---

## Included Art Styles

| Style | Skill Path | Visual Aesthetic | Best Genres |
| :--- | :--- | :--- | :--- |
| **1. Cartoon 3D Slapstick (v3)** | [`./SKILL.md`](./SKILL.md) *(repo root)* | 2D expressive slapstick bean-head characters in a sculpted colourful 3D inked world (world `InkPass`, DOF, comic overlays, 30+ comedy cutaways) | History, science, viral story explainers, comedy |
| **2. Roblox Anime-Cinematic (v3)** | [`./skills/vincreation-roblox-anime/SKILL.md`](./skills/vincreation-roblox-anime/SKILL.md) | Authentic zero-neck Roblox R6 characters, matte layered 3D anime hair, bold thick-outlined 2D faces, HDR lava/rune armor textures, sculpted 3D weapons (`Demon-King Longsword`, `Volcanic Greatsword`, `8 Spirit Blades`), 10 zero-noise GLSL/3D VFX (`Arch Portal`, `Erupting Crystal Wave`, `Rising Roblox Cubes`, `Severable Solo-Leveling HUDs`), 85mm `LensBlur` bokeh & 2-frame B&W impact flashes | Dark fantasy, Solo-Leveling / RPG leveling drama, anime action shorts |
| **3. Roblox Town Story** | [`./skills/vincreation-roblox-town-story/SKILL.md`](./skills/vincreation-roblox-town-story/SKILL.md) | Genuine Roblox R6 meshes (read from your own Roblox Studio install) with bendable limbs, IK and spring follow-through, cinematic night town, wet reflections, volumetric haze, layered sparks / smoke / shockwaves, rendered in **Blender EEVEE** | "In This Town" / "Di Kota Ini" stories, absurd-rule worlds, emotional or comedic Roblox stories |
| **4. PS1 / VHS Horror** | [`./skills/vincreation-ps1-vhs-horror/SKILL.md`](./skills/vincreation-ps1-vhs-horror/SKILL.md) | 1998 PlayStation / camcorder look: pixel-grid snap, Bayer dithering, VHS tracking noise, NearestFilter grime, low-poly entity rig, handheld zoom HUD, synthesized tape audio | Analog horror, found footage, urban legends |

**Quick pick:** type `/styles` to list every installed style, or `/styles <style> <idea>` to start right away. See [`./skills/styles/SKILL.md`](./skills/styles/SKILL.md).

**Need a hook first?** [`./skills/vincreation-hook/SKILL.md`](./skills/vincreation-hook/SKILL.md) finds viral hooks and writes original ones for any style, including the "30 TON?!" number-shock beat.

---

## Folder Structure (100% Self-Contained & Portable)

```text
vincreation-skill/
├── SKILL.md                                     # Style 1: VinCreation Cartoon 3D v3 main skill contract
├── README.md                                    # This multi-style suite overview & installation guide
├── LICENSE                                      # MIT License
├── references/                                  # Cartoon 3D v3 style bible, standards, troubleshooting & measured reports
├── templates/
│   ├── scene/                                   # Cartoon 3D v3 Remotion + Three.js starter kit
│   ├── audio/                                   # Pure-NumPy procedural SFX + score + voice-ducked LUFS master template
│   └── scripts/                                 # Portable CLI tools (render-short.mjs, render-stills.mjs, build_subtitles.py, qa_video.py, sbs_sheet.py)
└── skills/
    ├── styles/                                  # `/styles` picker: lists installed styles and loads the chosen one
    ├── vincreation-hook/                        # Hook research and writing for every style (not an art style)
    ├── vincreation-ps1-vhs-horror/              # Style 4: PS1 / VHS analog horror (self-contained)
    ├── vincreation-roblox-town-story/           # Style 3: Roblox Town Story (Blender + genuine R6 meshes, self-contained)
    └── vincreation-roblox-anime/                # Style 2: VinCreation Roblox Anime-Cinematic v3 (self-contained skill!)
        ├── SKILL.md                             # Main Roblox Anime-Cinematic v3 contract & pipeline
        ├── README.md                            # Style-specific quickstart
        ├── references/                          # Style Bible, R6 Rig & Weapons, Spline Cinematography, 10 Zero-Noise VFX
        └── templates/
            ├── scene/                           # 10 Cinema v3 Three.js + GLSL + Remotion modules (incl. weapons.ts & lensblur.ts)
            └── scripts/                         # Portable CLI render, still-check, subtitle & QA scripts
```

---

## How to Install in Any AI Agent

Clone this public repo into your agent's skills directory:

- **Antigravity (Global — all projects):**
  ```bash
  git clone https://github.com/Vincent030306/vincreation-skill.git ~/.agents/skills/vincreation-skill
  ```
  *(Windows PowerShell: `git clone https://github.com/Vincent030306/vincreation-skill.git "$HOME\.agents\skills\vincreation-skill"`)*
  - To also expose **Roblox Anime-Cinematic** as a top-level skill alongside Cartoon 3D, copy `skills/vincreation-roblox-anime` into `~/.agents/skills/vincreation-roblox-anime`.
- **Claude Code:**
  ```bash
  git clone https://github.com/Vincent030306/vincreation-skill.git ~/.claude/skills/vincreation-skill
  ```
  - To enable the `/styles` command, also copy `skills/styles` into `~/.claude/skills/styles`.
- **Codex / Cursor / Other Agent Frameworks:**
  Clone into `<your-project>/.agents/skills/vincreation-skill/` or paste the repo URL directly to your AI agent and ask it to install both styles.

### Prerequisites in Target Remotion Project
- Node.js 18+ with Remotion (`remotion`, `@remotion/bundler`, `@remotion/renderer`, `@remotion/three`, `@react-three/fiber`, `three`, `postprocessing`)
- Python 3.9+ with `numpy` and `pillow` (for `build_subtitles.py`, `build_audio.py`, and `qa_video.py`)
- **Style 3 only:** Blender 5.x and Roblox Studio installed, plus Python `edge-tts`
- Chrome/Chromium (auto-detected) and FFmpeg (auto-detected from Remotion compositor or system `PATH`)

---

## Example Prompts

**Style 1 — Cartoon 3D (Indonesian / English):**
> *"Gunakan VinCreation Skill untuk membuat video kartun 3D vertikal tentang [topik] pakai VO ini. Pastikan kualitas penuh standar VinCreation v3 (model 3D sculpted, akting slapstick + cutaway komedi cepat, kamera dinamis, subtitle kinetik pita aman bawah, dan QA penuh)."*

**Style 2 — Roblox Anime-Cinematic (Indonesian / English):**
> *"Pakai skill `vincreation-roblox-anime` untuk buat video cerita anime Roblox vertikal 9:16 tentang [topik/cerita] dengan karakter R6 otentik, senjata 3D detail, fight scene dinamis, kamera 9:16 anti-terpotong, VFX zero-noise, dan QA penuh."*

**Style 3 — Roblox Town Story (Indonesian):**
> *"/styles roblox-town-story di kota ini, bayangan bisa dijual"*

---

## Credits & License

- Cartoon 3D style builds on top of the open-source MIT foundation from [mromidev/claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) (`cartoon-3d-short`) expanded with all **VinCreation v3** production upgrades.
- Roblox Anime-Cinematic style (`skills/vincreation-roblox-anime`) is engineered cleanly from scratch in Three.js + Custom GLSL + Remotion with canonical Roblox R6 rigs, high-craft 3D weapons, 10 zero-noise VFX modules, and start-to-end 9:16 frustum verification.
- Roblox Town Story style (`skills/vincreation-roblox-town-story`) ships no Roblox files; character meshes are read from the user's own Roblox Studio install. Unofficial and not affiliated with Roblox Corporation.
- Released under the [MIT License](./LICENSE).
