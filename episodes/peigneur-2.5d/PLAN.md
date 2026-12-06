# The Lake That Swallowed Everything
61.2 s, 1836 frames, 1080x1920, 30 fps. Original illustrative reconstruction, not scale-accurate fluid simulation. Historical sources: University of Louisiana https://library.louisiana.edu/news-events/news/20221118/fun-fact-friday-special-collections ; contemporaneous https://www.upi.com/Archives/1980/11/21/Drilling-rig-breaks-into-salt-mine-cavity-draining-lake/6665343630800/ . Exact cause of drill mislocation uncertain; avoid claiming proven mapping error. No private audio in GitHub. Voice generation ID vBiTJGDuFxCXyqmzuGfx, one take 1028 credits; transcription free. Timing source: Scribe actual audio; last word end 61.28 clamped to provider duration 61.2 pending decoded MP3 verification.
| Shot | Start | End | Narration |
|---|---:|---:|---|
| hook | 0 | 4.469 | Imagine watching an entire lake disappear down a hole. |
| establish | 4.469 | 9.84 | In November nineteen eighty, workers were drilling for oil on Lake Peigneur in Louisiana. |
| stuck | 9.84 | 13.64 | Everything seemed normal, until their drill got stuck. |
| tilt | 13.64 | 16.947 | The platform began to tilt, and the crew hurried off. |
| mine | 16.947 | 21.8 | Beneath the lake was an enormous salt mine, filled with underground tunnels. |
| breach | 21.8 | 26.08 | Water found a way into the mine, dissolving salt and enlarging the opening. |
| drain | 26.08 | 29.246 | The lake suddenly had a giant drain. |
| rig | 29.246 | 33.04 | A whirlpool grew so powerful that it swallowed drilling equipment, |
| barges | 33.04 | 35.12 | eleven barges, a tugboat, |
| shore | 35.12 | 37.44 | and even chunks of the shoreline. |
| escape | 37.44 | 40.68 | Meanwhile, miners rushed to escape the flooding tunnels. |
| safe | 40.68 | 43.2 | Amazingly, everyone escaped alive. |
| twist | 43.2 | 44.96 | But here's the strangest part. |
| reverse | 44.96 | 49.973 | The canal that normally carried water toward the Gulf of Mexico reversed direction. |
| fall | 49.973 | 54.51 | Water rushed back into the empty basin, creating a temporary waterfall. |
| refill | 54.51 | 56.56 | Within days, the lake was full again. |
| payoff | 56.56 | 61.2 | Only now, a shallow freshwater lake had become a much deeper, salty one. |
## V2 implementation
Use motion.mjs for two-bone IK, distance-based gait, deterministic wind, ballistic spray; look.mjs for portrait distance, presets and focus; timing.mjs for word-derived captions. Animated radial surface, deterministic spiral foam, sinking props, modeled derrick, material textures, mine section, separate character reactions. Preview must verify silhouette, water normals, framing, shaft and actor contact, canopy, foam visibility, and temporal continuity before full render. Effects are visual approximations and not a fluid solver.
## Sound cues
0.0-4.2 water rumble; 6.76 drill motor; 12.8 metallic stall; 14.84 creaking deck; 21.8 underground water; 29.32 rising vortex; 31.44 equipment crash; 33.48 boat creak; 36.4 earth slide; 38.4 footsteps; 42.52 relief; 48.36 reverse water; 53.4 waterfall; 60.4 final low sting. Original synthetic SFX/music may be mixed locally at -6 dB RMS relative to voice; voice unchanged. No additional generation charges without need.

## First preview review — run 47517555923
Contact sheet inspected. Problems: foreground foliage covers rig on establishing shot; trees too spherical; mine section flat; waterfall visually rigid; water lacks fine surface variation. Revision adds irregular foliage with vertex colors, camera corridor changes, extruded tunnel arch openings, continuous waterfall sheet and time-varying ripples/foam. Verify in another preview before full render. Actual uploaded MP3 container duration 61.231020, mixed decoded duration 61.2 seconds. Sound stems and final mix remain private/local.

## Revised preview gate
Run 47518493724, artifact 15932062431: inspected contact sheet (all 17 scenes) and eight extracted frames of 3.8 s vortex sample. Rig framing, irregular foliage, tunnel arches and moving waterfall improved; remaining cutaway and environmental geometry deliberately stylized. Vortex is a procedural approximation. Approved for one full render. Local mix_final.wav verified 61.2 s. Final playback/audio/technical QA pending.


Full render requested after successful revised preview build; visual QA pending.


Full render of validated caption and continuity revision; remaining stylized waterfall and terrain limitations noted.
