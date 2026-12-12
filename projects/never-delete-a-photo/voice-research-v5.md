# Voice research V5

Reference: user-provided 58261.mp4, stereo audio, 155.46 s. Autocorrelation of 40 ms frames, first 40 s, after 95–3000 Hz bandpass: candidate F0 median ~181.8 Hz for the mixed reference and ~109.6 Hz for local Flite narration. Reference music contaminates the measurement: this is not speaker identification.

## Candidate shared voices
- ElevenLabs Adam — premade pNInz6obpgDQGcFmaJgB; library listing also reports the original Adam eGSd0uV8dNQnZuEEX9lu. Community discussions about In This Town suggest Adam sped up with pitch change, but this specific reference has not been matched. Other creator guides name Chris or Liam. Do not claim exact identity.
- https://www.reddit.com/r/youtubers/comments/1y0axaw/what_text_to_speech_software_do_those_in_this/
- https://www.bloxdevguides.com/guides/roblox-narrator-voice/
- https://visualizemy.com/guides/how-to-make-in-this-town-videos

## Research repositories
- https://github.com/SWivid/F5-TTS and https://github.com/myshell-ai/OpenVoice: reference-conditioned synthesis, requires model weights and consent/appropriate authorization for the reference speaker.
- https://github.com/facebookresearch/demucs: isolate dialogue from mixed audio, requires downloaded checkpoints. Package installed but no weights and DNS/network unavailable on render host.
- Use native 3D trajectory evaluation instead of RIFE across cuts. Motion_v5.py implements this.

## Actual V5 audio
Local narration remains synthetic. Rubberband pitch=1.16, formant preserved, tempo unchanged; EQ and compression; exact target duration 90.708333s. Existing BGM and effects retained. The generated Chase ElevenLabs audio exists in its flow but download to local host remains blocked. No additional ElevenLabs generation credits spent in V5. Do not call this exact reference voice.
