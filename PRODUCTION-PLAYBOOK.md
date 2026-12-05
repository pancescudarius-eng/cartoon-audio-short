# Cartoon Short — production playbook
Version 2026-12-02. Supplemental project preferences and lessons from Bullet Train V1–V8. Read alongside SKILL.md; preserve the original kit as read-only.

## Creative direction
- English narrated vertical educational stories, original scenes and characters, flat white bean-head 2D characters in a textured 3D world. Reference for pacing and clarity: https://www.youtube.com/@RicksClips3000 . Do not reproduce another creator's exact shots, dialogue or character designs.
- Recommended content lane: Hidden Engineering & Forgotten Inventions. Confirm the topic and length through the skill's intake; exactly ten sourced ideas before scripting if starting from ideas. Favor physical cause/effect, escalating visual stakes and an ironic payoff. Focus on reusable interiors and demonstrable mechanisms as well as landscapes.
- English captions are a project preference when requested/approved. Use 1–3 words or short phrases, high contrast white and selective warm yellow emphasis, safe margins away from Shorts UI. Check readability in portrait and never cover key action. Do not invent timing or present estimated captions as word-accurate.
- Preserve the supplied narration and its duration. If the supplied track already contains music/SFX, preserve that mix unless the user asks otherwise; do not layer more sound by default. When provided dry narration, use the skill's audio.py and mix.py with measured relative levels.

## Quality gates (before any full render)
1. Read the actual SKILL.md and prior episode source. Verify facts and asset licenses; write PLAN.md with frame/phrase timing. Run timing.py, use ASR word timings if available, otherwise inspect phrase alignment. Do not pretend timing is exact without verification.
2. Build reusable authored, legally reusable 3D assets with materials and believable proportions, rather than a pile of basic primitives. Existing GLB import pipeline is in episodes/bullet-train-2.5d/. Asset credits must be checked and retained. Avoid using the previous failed visual as a quality baseline.
3. Separate model normalization from placement/variation transforms. Assert bounding-box size in world units. Keep the camera corridor clear of grass, trees, posts, walls and props. Check the actual hero object within 9:16 framing at start, middle, end and transitions.
4. Compose each shot around a focal subject. Use close-ups, inserts, spatial continuity, motivated camera movements, readable silhouettes, textured surfaces, shadows and controlled color; do not equate detail with random clutter.
5. Animate the objects themselves: anticipation, action, settling, secondary motion, pose changes, eye blinks, and meaningful camera movement. No static illustration slideshow substituted for 2.5D animation. Vary shot size and motion throughout the whole video, not only the hook.
6. Render a contact sheet at each shot's middle, transition and key action, plus a short moving sample of difficult sequences. Inspect them visually, not just exit status. Fix clipping, intersecting meshes, oversized vegetation, blank/black frames, illegible captions, and poor lighting. Send preview before starting the long render. Do not launch full render after a known visual failure. Technical success is not artistic approval.
7. Render with original Three.js kit and GitHub Actions if useful. Keep episode code separate; cache pinned assets/dependencies where feasible. Only rerun failed segments when appropriate; do not trigger duplicate expensive full renders. Never commit private audio to public repositories.
8. Final QA: check the whole film's scene transitions, captions/audio alignment, duration, 1080x1920, 30 fps, audio, black/freeze checks and final MP4 playback; disclose any unresolved limitations. Do not claim completion until the output exists.

## Continuous improvement
For each episode, record defects, verified fixes, rejected approaches, user feedback and reusable assets in an episode-specific QA note. Distinguish rules implemented in code from recommendations and planned work. This file is durable project guidance, not a change to the assistant's model or a guarantee of future viral performance.


## 2026-12-05 — cinematic production upgrade
Use [cinematic-shorts](skills/cinematic-shorts/SKILL.md) for all new episodes, covering lighting, original character design, body motion, facial acting, cameras, realistic environments, lens depth, ensemble acting, physics/VFX and timing/QA. The source library under [research](research/SOURCES.md) is pinned and licensed. The [v2 helpers](production/v2/README.md) are opt-in and must pass both numerical tests and actual preview checks before a full render. Existing episodes/kit are preserved. Future benchmark: side-by-side 3–5 second moving tests for planted gait, hand contact, group reactions, material lighting, foliage and camera clearance. Do not claim that reference study equals visual parity with another channel.
