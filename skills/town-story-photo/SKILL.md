# Town Story Photo — Roblox vertical narrative

## Goal
Create original 60–120 s 9:16 stories beginning with `In this town...`, using an immediate visible consequence, rule, escalation, timer, and resolution. Never mark a preview as a final render.

## Production pipeline
1. Use the user's uploaded Town Story Engine (MIT code; third-party assets retain their licenses), Roblox Reels Skill and shot references. The engine is the source of the rigged classic avatars, spring-based actions and camera timing. Keep character identities consistent.
2. Save an original script and 22-beat plan, then generate a natural English library-voice narration. Obtain word timestamps from the actual narration; re-time shot boundaries and SFX to those timestamps. Do not claim a voice match until the source voice is identified or confirmed. Use original music or a licensed clean instrumental.
3. For final Blender renders run `python make_video.py check never_delete_a_photo` then `python make_video.py final never_delete_a_photo` inside Town Story Engine. Ensure Blender, FFmpeg and dependencies are installed. For a restricted host, use the supplied EGL fallback `render_v2.py` at 540x960, 24 actual frames per second; its procedural clouds, contact shadows, secondary lighting and detailed materials are improvements over the first draft, not an equivalent to Blender physically based rendering.
4. Captions: lower-case single words, bold Montserrat, black outline, selective yellow/green/red emphasis, position near 60% screen height. Never duplicate words or drift from narration. Keep critical action above captions.
5. Sound: narrator foreground, instrumental quiet, discrete UI taps, disappearance, chase, and restoration sounds; avoid constant hiss. Use a limiter and check actual audio loudness. Do not extract contaminated music from mono source and label it clean.
6. QA: inspect hook and each beat, check camera cropping, actor overlaps, temporal coherence, narrative continuity, readable captions, and final duration/audio/video streams using ffprobe. A short proof is not the full deliverable. Export MP4 H.264/AAC, preferably 1080x1920 for the final Blender version.

## Reference resources
- https://github.com/CocajolaOffical/town-story-engine (public repository found by GitHub search; use the supplied archive for exact source version)
- https://github.com/facebookresearch/demucs (optional source separation, only when weights and permissions are available)
- https://github.com/SYSTRAN/faster-whisper (word timing, requires downloaded model)

## Current project
Never Delete a Photo: Leo accidentally deletes his father's photo; a photographer is erasing the town; Recently Deleted holds a 24-hour recovery window. Restoration succeeds at the last second. Preserve this premise and the existing story plan.

## Acceptance gate
No claim of graphic parity or exact reference audio without side-by-side verification. Keep the final status, limitations, and original source licenses in the project notes.
