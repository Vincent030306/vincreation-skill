# VinCreation Roblox Anime-Cinematic Skill (`vincreation-roblox-anime` v3)

**Production-grade vertical 9:16 Authentic Roblox Anime-Cinematic story short skill** (*Canonical zero-neck Roblox R6 characters + deep matte layered 3D anime hair + 512×512 Canvas2D HDR lava-crack/rune outfit textures + bold thick-outlined 2D Roblox-Anime faces + dedicated high-craft 3D weapon armory + 10 zero-noise GLSL & Reference VFX modules + 3D spline 85mm LensBlur bokeh cinematography*, rendered deterministically in Three.js + Remotion).

Reverse-engineered directly from 57 frames of viral dark-fantasy Roblox-Anime Reels (`@horizon_rvcu`) and engineered to plug seamlessly into the **VinCreation** multi-style suite alongside `vincreation-skill` (Cartoon 3D).

---

## Folder Structure (100% Self-Contained & Portable)

```text
vincreation-roblox-anime/
├── SKILL.md                                    # Main v3 contract & 8-step production pipeline
├── README.md                                   # Overview & usage guide
├── references/
│   ├── STYLE_BIBLE.md                          # Authentic Roblox R6 rules, chiaroscuro targets & Start-to-End 9:16 Frustum Law
│   ├── EXPRESSION_AND_RIG_SYSTEM.md            # Canonical zero-neck R6 rig, matte 3D hair, 3D weapon armory & 12-expression 2D faces
│   ├── CINEMATOGRAPHY_AND_LIGHTING.md          # 3D CatmullRom spline cameras, fight clearance rules, 5 moods & 6-stage Post-FX
│   └── VFX_AND_TROUBLESHOOTING.md              # 10 zero-noise GLSL/GPU/Reference VFX modules & multi-tab determinism guide
└── templates/
    ├── scene/                                  # 10 drop-in TypeScript Three.js + GLSL + Remotion v3 engine modules
    │   ├── RobloxAnimeShort.tsx                # Anti-deadlock ThreeCanvas + LensBlur + Bloom + Chroma + 2f Impact Flash + ACES
    │   ├── lensblur.ts                         # 2-pass Vogel-disc 85mm thin-lens optical bokeh shader
    │   ├── robloxRig.ts                        # Canonical zero-neck R6 rig, matte layered 3D hair, blocky fingers, HDR outfit maps
    │   ├── weapons.ts                          # Demon-King Longsword, Volcanic Magma Greatsword, Breakable Broadsword & 8 Spirit Blades
    │   ├── animeFace.ts                        # 1024x1024 bold thick-outlined Roblox-Anime 2D faces + HDR glowing eye maps
    │   ├── pbrTextures.ts                      # Procedural PBR maps (knit wool collars, rusted iron chains, timber, stone)
    │   ├── vfx.ts                              # 10 zero-noise VFX modules (FBM Aura, Arcane Circle, Slash Arc, Arch Portal, Crystal Wave, Rising Cubes, Sparks, Shards, Severable HUD)
    │   ├── camera.ts                           # 3D CatmullRomCurve3 spline camera, speed ramps & multi-frequency trauma shake
    │   ├── lights.ts                           # 5 chiaroscuro dark-fantasy cathedral/moonlit lighting moods
    │   └── Subtitles.tsx                       # Dual-mode kinetic subtitles (safe-pill & punch-word, single-word ownership, ID + EN)
    └── scripts/                                # Portable cross-platform CLI tools (render, stills, subtitles, QA)
```

---

## How to Use

Place this folder in `~/.agents/skills/vincreation-roblox-anime/` (Antigravity) or `~/.claude/skills/vincreation-roblox-anime/` (Claude Code), then prompt:

> *"Pakai skill `vincreation-roblox-anime` untuk buat video cerita anime Roblox vertikal 9:16 tentang [topik/cerita] dengan karakter R6 otentik, senjata 3D detail, fight scene dinamis, kamera 9:16 bebas terpotong, VFX zero-noise, dan QA penuh."*
