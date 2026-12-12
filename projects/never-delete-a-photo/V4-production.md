# V4 production

Reference: uploaded 58261.mp4. V4 is an original 22-beat Roblox-style story, with 68 authored camera setups, high/group/close/follow shots, and the hook disappearance anchored to the word `erases`. Keep the main branch untouched.

## Render changes
- 720×1280, 30 fps, 2,721 frames, 90.70 s. V4 complete uses the available local narration, not the ElevenLabs take.
- Mipmapped textures to reduce grass and fabric aliasing; detailed staggered wood grain, furnished interiors, additional flower assets, lighter ambient fill; smaller white/yellow captions, no floating rule labels.
- Public-scene passers, wider establishing coverage and close reaction shots. Validate against actual frame sheets; do not claim Roblox Studio/Blender parity.
- The supplied music is numbers-bgm.mp3 from Roblox Reels Skill; exact TikTok music remains unidentified. Music ducks under narration; EQ and dynamics smooth the available local voice. No additional generation credits spent.

## Reusable project overlay
Use the user-provided original Town Story Engine asset archive plus V4 overlay. Copy plan_v4.json to plan.json and timings_local.json to timings.json. Run `python render_v4.py`, then `python mix_v4.py`; mux v4_silent.mp4 and audio/v4_full_audio.wav with ffmpeg. Keep V3 backup plan. The optional retime_v4.py maps source to ElevenLabs measured word starts, preserves caption identity, and rebuilds SFX/music without time-stretching the music. The resulting 78.32 s picture/music bed still requires the actual Chase MP3. Use assemble.py for that file; do not combine the 78.24 s narration with the 90.7 s V4 complete.

## Known limitations
The local renderer is EGL OpenGL, not physically based Blender or Roblox Studio. No exact voice identification or clean separation of reference music; the ElevenLabs audio is available in its workspace, but its transfer into local rendering was blocked. The new V4 complete is a real export, not a fully matched reference recreation.
