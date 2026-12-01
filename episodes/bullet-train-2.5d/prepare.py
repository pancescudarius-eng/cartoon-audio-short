#!/usr/bin/env python3
"""Adapt the original kit in a temporary project, without changing its source."""
import pathlib, shutil, sys
p=pathlib.Path(sys.argv[1])
here=pathlib.Path(__file__).resolve().parent
for src,dst in [('world.js','episode-world.js'),('cast.js','episode-cast.js'),('story.js','story.js')]:
    shutil.copyfile(here/src,p/'web'/dst)
main=p/'web'/'main.js'
s=main.read_text()
s=s.replace("import { buildSets } from './sets.js';","import { buildEpisode } from './episode-world.js';")
s=s.replace("const SETS = buildSets(M, P, add, tbox, box, scene, glowTexture);","const episode = buildEpisode(M, P, add, tbox, box, scene, glowTexture);")
a=s.index('const worldState = (S, f) => {')
b=s.index('function drawActors(',a)
s=s[:a]+"const worldState = (S, f) => episode.update(S, f);\n\n"+s[b:]
# Restore display transfer function: post buffers are linear; convert only at final pass.
s=s.replace('gl_FragColor = texture2D(tCol, vUv); return;', 'gl_FragColor = linearToOutputTexel(texture2D(tCol, vUv)); return;')
s=s.replace('gl_FragColor = acc / tot;', 'gl_FragColor = linearToOutputTexel(acc / tot);')
s=s.replace('edge * 0.82','edge * 0.48')
s=s.replace('inkU.px.value = 2.4','inkU.px.value = 1.65')
s=s.replace('hudCtx.fillRect(0, 0, W, H);\n\n  // 2.','hudCtx.fillRect(0, 0, W, H);\n\n  // 2.')
s=s.replace("rgba(12,10,18,0.24)","rgba(12,10,18,0.09)")
s=s.replace('const cgeo = new THREE.PlaneGeometry(12, 4.5);','const cgeo = new THREE.PlaneGeometry(38, 13);')
s=s.replace('Math.cos(a) * 320, 85 + (i % 3) * 18, Math.sin(a) * 320','Math.cos(a) * 190, 24 + (i % 3) * 8, Math.sin(a) * 190')
s=s.replace('c.quaternion.copy(camera.quaternion)','c.quaternion.copy(camera.quaternion)')
main.write_text(s)
(p/'web'/'words.js').write_text('export const CHUNKS = [];\n')
