# VinCreation Roblox Town Story (`vincreation-roblox-town-story`)

**Vertical 9:16 Roblox story shorts in the "In This Town" / "Di Kota Ini" format**, using the genuine Roblox R6 meshes, animated and rendered in **Blender (EEVEE)** and assembled in **Remotion**.

- **Characters:** real R6 head, torso and limb meshes read at run time from the user's own Roblox Studio install (no Roblox files are shipped here), with bendable elbows, knees and waist, foot IK, and spring follow-through on chest, head, arms and hair.
- **World:** night town with wet reflective road, lit windows, volumetric haze and warm/cool contrast.
- **VFX:** spark streaks with bounce, soft smoke, shockwaves, debris, star trails and embers, all lit into the scene.
- **Camera:** keyed position, target, lens and roll per shot, with handheld, impact shake and rack focus.
- **Story:** hooks, beats, pacing targets and a script checker based on a breakdown of 9 viral videos.

Docs are written in Indonesian.

## Requirements

Blender 5.x, Roblox Studio (installed, no need to open it), Python 3 with `pillow numpy edge-tts`, and Remotion 4. Tested on Windows with Blender 5.3.

## Structure

```text
vincreation-roblox-town-story/
├── SKILL.md            # Workflow, targets, quality checklist
├── references/         # Viral analysis, story & hooks, art style, camera, animation & VFX, production
├── scripts/            # check_story, narrate, make_sfx, contact_sheet
└── assets/
    ├── blender/        # Rig, motion, town, effects, clothing painter, 12-shot example
    └── remotion/       # Captions, sound and final assembly
```

## How to use

> *"Pakai skill `vincreation-roblox-town-story` untuk buat video 'di kota ini' tentang [ide]."*

Roblox is a trademark of Roblox Corporation. This is an unofficial fan-made toolkit.
