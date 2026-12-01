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
main.write_text(s)
(p/'web'/'words.js').write_text('export const CHUNKS = [];\n')
