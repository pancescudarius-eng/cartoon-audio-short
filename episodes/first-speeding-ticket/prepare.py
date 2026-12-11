#!/usr/bin/env python3
"""Adapt the original kit in a temporary project, without changing its source."""
import pathlib, shutil, sys
p=pathlib.Path(sys.argv[1])
here=pathlib.Path(__file__).resolve().parent
for src,dst in [('world.js','episode-world.js'),('cast.js','episode-cast.js'),('story.js','story.js')]:
    shutil.copyfile(here/src,p/'web'/dst)
for name in ['motion.mjs','look.mjs','timing.mjs']:
    shutil.copyfile(here.parent.parent/'production'/'v2'/name,p/'web'/name)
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
# Soft volumetric-looking cloud patterns directly in the 3D sky shader.
s=s.replace('void main(){ float h = clamp(vP.y,0.,1.);', '''float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
    float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(3.2,1.7);a*=.5;}return v;}
    void main(){ float h = clamp(vP.y,0.,1.);''')
s=s.replace('gl_FragColor = vec4(c,1.); }', '''vec2 uv=vP.xz/(max(vP.y,.08)+.15)*2.5;
      float cloud=fbm(uv+vec2(1.7,3.4));float mask=smoothstep(.48,.69,cloud)*smoothstep(.015,.16,vP.y);
      c=mix(c,mix(vec3(.58,.68,.77),vec3(.94,.96,.98),smoothstep(.48,.72,cloud)),mask*.78);
      gl_FragColor = vec4(c,1.); }''')
s=s.replace('for (const c of clouds) c.quaternion.copy(camera.quaternion);','for (const c of clouds) c.visible = false;')
# Supersampled render target edges, while keeping native output resolution.
s=s.replace('const rtNd = new THREE.WebGLRenderTarget', 'rtColor.samples = 2;\nconst rtNd = new THREE.WebGLRenderTarget')
# Portrait-safe captions, short phrases, high contrast, slightly left of Shorts controls.
s=s.replace('const posY = H * captionYRatio;', 'const posY = H * captionYRatio; const captionX = W * .455;')
s=s.replace('900 88px', '900 104px')
s=s.replace('hudCtx.lineWidth = 11;', 'hudCtx.lineWidth = 15; hudCtx.lineJoin = "round";')
s=s.replace('hudCtx.strokeText(chunk.text, W / 2, posY);','''let size=104; while(hudCtx.measureText(chunk.text).width>W*.82 && size>58){size-=2;hudCtx.font="900 "+size+"px Arial Black, Arial, sans-serif";}
  hudCtx.strokeText(chunk.text, captionX, posY);''')
s=s.replace("hudCtx.fillStyle = '#ffffff';\n  hudCtx.fillText(chunk.text, W / 2, posY);","hudCtx.fillStyle = '#ffffff';\n  hudCtx.fillText(chunk.text, captionX, posY);")
# Reduced black outline and vignette, daylight balanced.
s=s.replace('edge * 0.48','edge * 0.40')
s=s.replace('t >= c.s - 0.04 && t <= c.e + 0.08','t >= c.s && t < c.e')
# V2: use explicitly linear HDR post targets, convert only at display output.
s=s.replace('colorSpace: THREE.SRGBColorSpace, type: THREE.HalfFloatType','colorSpace: THREE.LinearSRGBColorSpace, type: THREE.HalfFloatType')
s=s.replace('c.rgb = mix(c.rgb, inkCol, edge * 0.40);','c.rgb = mix(c.rgb, inkCol, edge * 0.22); c.rgb = 1.0 - exp(-max(c.rgb,vec3(0.0))*1.28);')
s=s.replace('sun.shadow.mapSize.set(2048, 2048)','sun.shadow.mapSize.set(3072, 3072)')
s=s.replace('sun.shadow.radius = 5.5','sun.shadow.radius = 3.2')
s=s.replace('Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0)','a.fixedYaw ?? (Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0))')
# V14: disable optical blur, retain clear signage and soft daylight shadows.
s=s.replace('dofU.cinf.value = D.cinf;', 'dofU.cinf.value = 0;')
s=s.replace('sun.shadow.radius = 3.2','sun.shadow.radius = 2.8')
main.write_text(s)
shutil.copyfile(here/'words.js',p/'web'/'words.js')
