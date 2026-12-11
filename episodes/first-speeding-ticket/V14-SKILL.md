---
name: animated-story-quality
description: Operational quality gates for Darius's Clips 3D history shorts.
---
# Production skill: readable, dynamic, clean
## Sources reviewed (techniques, not copied assets)
- https://github.com/thuann-vn/claude-3d-animated-shorts/blob/main/SKILL.md — true 3D, source-motivated light, short story cuts, phone legibility.
- https://github.com/NurMohammadDuari/ricksclips-animation-skill/blob/main/RicksClips_Skill_V1.1/SKILL.md — action anticipation, contact, hold versus action, world movement, word-aligned shots.
- https://github.com/svenkatreddy/universal-video-skills/tree/main/skills/dialogue-and-audio — isolated narration and post mix.
- https://github.com/svenkatreddy/universal-video-skills/tree/main/skills/cinematic-direction — camera direction, intentional framing.
- https://github.com/svenkatreddy/universal-video-skills/tree/main/skills/story-and-shots — shot lists, editorial gates.
- https://github.com/Jbmanllr/agent-skills/blob/main/skills/three-js/references/05-lighting.md — physically placed sun, hemisphere fill and soft shadows.
- https://github.com/fahniazz/claude-shorts-skills/tree/main/skills/cartoon-3d-short — idle and safe-zone QA.
- Reference channel: https://www.youtube.com/@RicksClips3000/shorts . Reference videos are not assets; do not copy characters, footage or script.
## Acceptance gates
1. Clean original voice only, no music/drone/noise bed. Use original isolated file, highpass 75 Hz, lowpass 14 kHz, mild compression, target -16 LUFS/-1.5 dBTP, 48 kHz AAC. No time stretch; pad/trim to 50.333333 s. Verify full decode and listen to beginning, middle, end. If no audio playback available state limitation; compare source and levels.
2. Store signs and legal limits large, high contrast, no clipping. Show actual close-up. No DOF blur: cinf=0, check sharpness across depth and in moving frames.
3. Outdoor warm sun and cooler ambient fill, readable highlights and shadows; no dark void at bottom, no overexposure. Inspect color and individual scenes instead of claiming reference parity.
4. Editorial change around every 2 seconds, tied to narration; insert detail, reaction, action, reveal, not just an arbitrary zoom. Maintain continuity and planted contacts. Check all cut boundaries, freeze flags and scene purpose.
5. Every render: compare contact sheet and actual chase motion. For full, sample all 32 camera beats, ±1 frame around each cut and several motion sequences; verify no black/void, limbs/vehicle continuity, caption timing and audio.
6. Only approved MP4; keep originals, no paid voice generation, no duplicate jobs. Automated QA does not establish artistic parity.
