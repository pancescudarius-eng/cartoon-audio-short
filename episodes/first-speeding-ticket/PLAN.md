# The First Speeding Ticket — 1896
Original 2.5D reconstruction, 1080x1920, 30 fps. **Previsualization only until narration is aligned.**
Historical facts: https://nationalmotormuseum.org.uk/help-centre/motoring-firsts/who-was-the-first-person-to-be-charged-for-a-speeding-office/ and https://www.guinnessworldrecords.com/news/2024/1/bizarre-story-of-the-horseless-carriage-charged-with-first-speeding-offence-763941 .
Historical appearance is an artistic reconstruction; bell is a humorous imagined detail, not a documented action.
Research applied: https://github.com/Jbmanllr/agent-skills/tree/main/skills/three-js (directional sun + hemisphere fill, PBR, procedural motion); https://github.com/EL4CTEO/blender-skills/tree/main/skills/blender-animation (blocking, breakdowns, smooth interpolation, overlap and contact stability; not executing Blender).
## Shot timing (provisional)
- 0–4.2s hook: A man got a speeding ticket for driving just eight miles an hour.
- 4.2–8.5s village: It was eighteen ninety-six, in a small English village.
- 8.5–13.3s limit: Cars were so new that the speed limit in towns was two miles an hour.
- 13.3–17.4s flag: The law even required a person to walk ahead with a warning flag.
- 17.4–22s driver: But Walter Arnold drove his horseless carriage at four times the limit.
- 22–26.4s reaction: A policeman noticed him, and had a very unusual way to give chase.
- 26.4–30.6s bike: He jumped onto his bicycle and started pedaling.
- 30.6–36.3s chase: Imagine being chased by the police, and hearing nothing but a bicycle bell.
- 36.3–40.5s catch: After about five miles, the officer finally caught him.
- 40.5–45.3s fine: Arnold was fined one shilling for speeding, plus costs.
- 45.3–51.2s change: Later that year, the law changed, and the speed limit was raised to fourteen miles an hour.
- 51.2–55s payoff: The first recorded speeding offender had been caught by a bicycle.
## Audio and visual gates
Actual voice timestamps required; no narration time stretching. Mix stems with mix.py at −6 dB relative to voice. Camera glides, no dominant empty sky, inspect rider/seat/pedal contacts, side tracking, legible sign, persistent vehicles. Inspect contact sheet and moving sample before full. No external asset downloads or paid voice generation from CI.

## Locked narration timing
ElevenLabs original, 50.32 seconds; 1510 frames. Actual provider word timestamps retained in words.js. Narration stays unmodified. Full rendering uses locked shot timings.
- hook: 0–4.24s
- village: 4.24–8s
- limit: 8–12.64s
- flag: 12.64–16.72s
- driver: 16.72–21.6s
- reaction: 21.6–26.16s
- bike: 26.16–29.44s
- chase: 29.44–34s
- catch: 34–37.6s
- fine: 37.6–41.44s
- change: 41.44–46.64s
- payoff: 46.64–50.333333333333336s

## V2 quality revision — do not deliver unapproved previews
Fix observed foreground void (continuous textured foundation), front-lit facades, explicit linear HDR pipeline with display conversion, replace malformed triangular cylinder roofs with pitched roofs, seated side-profile actor with shared seat and crank dimensions, sprung vehicle body independent of wheels. Retain all original voice timing and captions. Visually inspect all shots and movement before claiming final quality. Artistic parity with reference not objectively certified by CI.

## V3 framing correction
V2 contact and sampled chase frames inspected: ground void eliminated, but cyclist clipped in moving chase and officer overlaps bicycle in fine scene. V3 alternates tracking close-ups of each vehicle and computes wide reveal distance from actual separation. Park bicycle behind car in stopped scenes. Add small road surface detail. Preview only until visual QA passes.

## V4 review
V3 contact sheet and eight chase frames inspected: no lower void, tracking improved, but close tracking still clips wheels and wide reveal has excessive foreground. Widen close shots, reframe reveal and catch, vary facades and add subtle face shading. Preview only.

## V5 visual review
V4 contact sheet and eight chase frames inspected. Chase framing substantially improved; catch vehicles still overlap and flag beat lacks a clear visible flag. V5 preserves separation through braking, widens flag and bicycle framing, moves flag in front of actor, varies shop signage and adds street trees. Preview only.

## V6 visual QA
V5 contact sheet and eight sampled chase frames: continuous terrain and readable light, but captions cross wheels, catch staging crowds vehicles, arbitrary lens punches interrupt continuity, and standing faces remain flat. Lower camera aim for chase/bike to reserve caption space, increase stopping separation, remove arbitrary lens jumps, shade standing faces and seated coats. Preview required before full render.

## V7 delivery candidate
V6 full contact sheet and eight chase sample frames inspected: terrain continuous and front-lit, rider and car tracking readable. V7 tightens village framing, raises wide reveal composition and makes the last shot land on the bicycle. Adds procedural grass blades and subtle road variation. Full render candidate; inspect actual assembled clip before release. Retain original narration and captions.

## V8 full-render review
V7 full artifact inspected at 2-second intervals and chase/catch at 0.5-second intervals. Ground is continuous; catch framing still cuts off cyclist and car because camera keys interpolate moving positions twice. Replace with per-frame bounds camera and include officer in bicycle payoff. Preview before another full render.

## V9 preview QA
V8 contact sheet and eight chase frames inspected. Catch vehicles fit, but a conspicuous black striped rendering artifact appears in the foreground of the last catch sample. Remove instanced grass blades (retain textured grass), raise catch aim and widen hook and cyclist tracking. Preview only until artifact is absent. Reference files unavailable in this run.

## V10 preview
Address V9 review: break repeated terraces with garden gaps, stone walls and shrubs, add door panels and shutters, raise wide chase and catch composition without changing fit distance. Preview required; character depth and physical contact still need review. No audio changes.


## V11 full candidate
V11 preview run 48651749928: inspected 36 stills and eight chase samples; continuous ground, readable captions, seated cyclist and vehicle framing acceptable for full-motion candidate. Directional face and garment shading improved; still a stylized 2.5D reconstruction, not reference-identical. Full render for complete motion, transitions and audio QA; not a release approval. Retain the original narration and 1510-frame timing.


## V12 3D cast and catch reframe
Full V11 checked: 1510 frames, continuous ground, readable captions, but cast still flat and catch foreground empty. Recover original 50.376 s MP3 from Library and test mux at 50.333 s without stretching narration. New shared 3D mesh cast, articulated joints, crank-phase pedal targets, handlebar targets, head/hat volume, cast shadows and angled chase/catch coverage. Preview only; inspect before full render.

## V13 framing and prop contact
V12 preview run 48671086752: inspected contact sheet and eight chase samples. Real 3D cast is visible; no lower void, seated rider has visible pedal and handlebar contact. Last angled chase frame crops carriage nose; wide foreground verge distracts. Lower camera, reserve carriage margins and align flag grip with pole. Preview only, no duplicate full. Original audio recovered in Library.


## V13 export requested
User explicitly requests export now despite remaining foreground composition concern. Render full once; retain locked narration, 1510 frames, 1080x1920, 30 fps. Mux recovered original audio and perform technical QA before delivery.


## V14 user feedback: audio, signs, depth, daylight, pace
User requests remove unpleasant background audio, larger legible shop signage, no defocused backgrounds, brighter cinematic daylight inspired by Ricks Clips, a meaningful change at least every ~2 seconds, more entertaining staging. Keep original words, captions at 71%, 1510 frames and 1080x1920. Use the clean original voice-only Library file `ElevenLabs_audio_elevenlabs-v4_A man got a spe_2026-12-09T21_27_59.mp3` (file_000000007b78820a8afd3324f7ca131e), not the mixed MP3. Remove all background sound by default, normalize dialogue with FFmpeg without stretching. New 32 word-anchored camera beats, close-up signage, mount action, bell, illustrated fine notice, officer head turns; no DOF blur. Preview gate then full only after actual visual review. Sign and fine notice are artistic reconstructions. References and operational QA in V14-SKILL.md. Do not claim exact visual match or that a successful CI proves quality.


## V15 preview corrections
V14 contact sheet and eight chase samples inspected. Signage larger and sharp, rider contact visible, flag and fine notice visible. Catch/payoff wide frames still have excess green foreground and car-side shot crops vehicle. Reframe wide shots toward lower aim, widen car side and hook, widen final bicycle. Preview only; inspect before full. No claim of exact reference match.


## V16 preview
V15 contact and eight chase frames inspected: sharp readable signs, visible pedal/handlebar contact, but catch and payoff still show excessive grass; previous downward aim worsened composition. Raise aim instead, retain wide vehicle fit. Move legal-sign insert cameras behind the vehicle lane to avoid occlusion. Preview required before full export.


## V16 full-motion QA candidate
Preview run 48704458124 inspected: contact sheet and eight chase frames. Sharp signage, continuous terrain, visible flag grip and rider contact, distinct fine insert. Wide catch retains excess foreground and legal sign inserts crop edges slightly; full-motion review required to assess continuity and legibility at native resolution. Approve full render for QA only, not final release. Preserve clean isolated narration and timing.


## V17 full-render corrections
V16 full artifact 16487727155 inspected at all 32 beat midpoints and +/-1 frame around each cut. Legal signs visibly crop text; final bicycle crops rider; wide catch still has excess foreground. Widen legal sign inserts and final bike framing, raise catch aim. Preview before full. No final approval yet.


## V18 preview
V17 contact sheet and eight chase samples inspected. Sign text fits but moving carriage occludes both legal-sign inserts; final officer stands at right edge. Move sign cameras inside sidewalk side of vehicle lane with wider lens, center final shot on stopped officer/bicycle area. Preview before full. Catch remains wide, terrain continuous. No final approval.


## V18 full-motion QA candidate
Preview run 48726499045 artifact 16493726072 inspected: contact sheet and eight chase frames. Both legal signs now fully legible and unobstructed in sampled inserts; final officer centered, rider grip and pedal contact visible, flag and fine visible. Catch wide still has excess green foreground; assess at full resolution and across cuts. Full render for QA, not release approval. Preserve original isolated narration and timing.
