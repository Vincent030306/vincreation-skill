# VinCreation PS1 / VHS Analog Horror Skill

Production-grade **9:16 vertical 1998 PlayStation 1 / MiniDV Found-Footage Analog Horror** pipeline built with **Three.js + Custom GLSL + Remotion** and synchronized synthesized horror audio.

## Included Templates & Modules
- `templates/textures.ts` — NearestFilter low-res 1998 hospital grime tiles, peeling plaster walls, rusted Ward B doors, glowing green CRT security monitor screens, stained sheets, and gaunt entity face decals.
- `templates/vhsPost.ts` — Custom GLSL `Ps1VhsHorrorEffect` (300×533 pixel snap, 4×4 Bayer dithering, 15-bit color quantization, VHS tracking tear, head-switching noise, RGB chroma bleed, scanlines, snow burst, cracked lens, and 2-frame horror impact flash).
- `templates/sceneWorld.ts` — Interconnected 3D Ward B asylum (Reception + Creaking Doors + 23m Corridor + 5 Flickering Fluorescents + Red Alarm Strobe + Room 204 CCTV Wall & Frosted Window + Chained Dead-End Gate + Organic Low-Poly PS1 Entity Rig).
- `templates/timeline.ts` — 60.0s (1800 frames @ 30fps) deterministic 8-act found-footage choreography.
- `templates/WardBHorrorShort.tsx` — Complete Remotion composition with 1998 Sony Handycam OSD, live telephoto zoom bar, VCR blue screens, and analog evidence intertitles.
- `scripts/gen-horror-audio.mjs` — Zero-dependency Node stereo 44.1kHz analog horror soundscape generator.

Read [SKILL.md](./SKILL.md) for the complete creative contract and mandatory QA checklist.
