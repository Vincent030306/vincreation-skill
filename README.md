# VinCreation Skill (`vincreation-skill`)

**Production-grade vertical 9:16 cartoon 3D story short skill** (*2D slapstick bean-head characters in a sculpted colourful 3D inked world*, rendered in Three.js + Remotion).

Combines the proven visual foundation of `cartoon-3d-short` (`STYLE_BIBLE`, measured lighting/ink/DOF/bloom/grade numeric reports) with every **VinCreation v3** upgrade proven on *Ghost Army v3*:
- Sculpted beveled/Lathe 3D vehicles & lived-in environments (zero boxy primitives)
- Full 2D slapstick character acting (`squash`, `hatPop`, props, comic FX, zero frozen statues)
- 30+ fast comedy beats & off-stage reaction cutaways
- Dynamic `orbit` / `crane` / breath cameras & 3D particle pools
- Mandatory non-obstructive lower-safe-band kinetic subtitles (**Indonesian & English**) + expressive VO support
- Outer-edge comic speedlines, slamming stamps, and top-right safe-corner badges
- Portable cross-platform render, still-check, subtitle, audio, and full-timeline BS.1770-4 LUFS QA scripts

---

## Folder Structure (100% Self-Contained & Portable)

```text
vincreation-skill/
├── SKILL.md                          # Main skill contract & 12-step pipeline
├── README.md                         # This installation & usage guide
├── references/
│   ├── STYLE_BIBLE.md                # Upgraded VinCreation v3 style bible
│   ├── VINCREATION_V3_STANDARD.md    # Sculpted 3D, slapstick, camera, subtitle & overlay craft rules
│   ├── TROUBLESHOOTING.md            # Battle-tested fixes (delayRender, UV tiling, FFmpeg/Windows, readability traps)
│   └── reports/                      # Measured numeric reference reports (lighting, ink, depth, motion, etc.)
└── templates/
    ├── scene/                        # Complete proven Ghost Army v3 Remotion + Three.js starter kit
    ├── audio/                        # Pure-NumPy procedural SFX + score + voice-ducked LUFS master template
    └── scripts/                      # Portable CLI tools (render-short.mjs, render-stills.mjs, build_subtitles.py, qa_video.py, sbs_sheet.py)
```

---

## How to Install in Any AI Agent

Clone this public repo (or copy the `vincreation-skill/` folder intact) into your target agent's skills directory:

- **Antigravity (Global — all projects):**
  ```bash
  git clone https://github.com/Vincent030306/vincreation-skill.git ~/.agents/skills/vincreation-skill
  ```
  *(Windows PowerShell: `git clone https://github.com/Vincent030306/vincreation-skill.git "$HOME\.agents\skills\vincreation-skill"`)*
- **Antigravity (Workspace-specific):**
  `<your-project>/.agents/skills/vincreation-skill/`
- **Claude Code:**
  ```bash
  git clone https://github.com/Vincent030306/vincreation-skill.git ~/.claude/skills/vincreation-skill
  ```
- **Codex / Cursor / Other Agent Frameworks:**
  Clone into `<your-project>/.agents/skills/vincreation-skill/` or paste the repo URL directly to your AI agent and ask it to install the skill.

### Prerequisites in Target Remotion Project
- Node.js 18+ with Remotion (`remotion`, `@remotion/bundler`, `@remotion/renderer`, `@remotion/three`, `@react-three/fiber`, `three`, `postprocessing`)
- Python 3.9+ with `numpy` and `pillow` (for `build_subtitles.py`, `build_audio.py`, and `qa_video.py`)
- Chrome/Chromium (auto-detected) and FFmpeg (auto-detected from Remotion compositor or system `PATH`)

---

## Example Prompts to Trigger VinCreation Skill

**Indonesian:**
> *"Gunakan VinCreation Skill untuk membuat video kartun 3D vertikal tentang [topik] pakai VO ini. Pastikan kualitas penuh standar VinCreation v3 (model 3D sculpted, akting slapstick + cutaway komedi cepat, kamera dinamis, subtitle kinetik pita aman bawah, dan QA penuh)."*

**English:**
> *"Use VinCreation Skill to create a vertical 9:16 cartoon 3D story short about [topic] with full VinCreation v3 quality (sculpted 3D world, slapstick acting & cutaways, dynamic camera, lower-safe-band kinetic subtitles, comic overlays, and full QA)."*

---

## Credits & License

- Built on top of the open-source MIT foundation from [mromidev/claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) (`cartoon-3d-short`) and expanded with all **VinCreation v3** production upgrades (sculpted 3D geometry, slapstick acting & 30+ cutaway comedy beats, kinetic ID/EN subtitles, comic overlays, 3D particle pools, anti-deadlock rendering, and portable BS.1770-4 QA).
- Released under the [MIT License](./LICENSE).
