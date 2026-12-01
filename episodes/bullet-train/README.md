# Bullet Train — 3D episode

Original 3D adaptation of the cartoon-audio-short SKILL.md workflow. This episode uses VTK/EGL for local rendering because direct dependency downloads were unavailable in the local environment. The original Three.js kit is unchanged. All models and animation are procedural, not images. The user's mixed narration remains private and is not committed.

Install Python VTK, NumPy, Pillow and FFmpeg. `FULL=1 python render.py 0 1861 silent.mp4` renders 720×1280 at 30 fps. For preview create `/mnt/data/train3d` or edit the storyboard output path and run `python render.py preview`. Mux your own audio with FFmpeg; timing is approximate from the supplied 62.04-second track. Rendered frames can be upscaled to 1080×1920 for delivery.
