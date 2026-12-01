#!/usr/bin/env python3
"""Download pinned CC0 models and generate accurate rolling stock from its upstream source."""
import pathlib, sys, urllib.request, urllib.parse, time, subprocess, json, struct, tempfile, shutil
root=pathlib.Path(sys.argv[1]).resolve(); assets=root/'web'/'assets'; vendor=root/'web'/'vendor'
assets.mkdir(parents=True,exist_ok=True)
def fetch(url,dest):
    dest.parent.mkdir(parents=True,exist_ok=True)
    for n in range(3):
        try:
            req=urllib.request.Request(url,headers={'User-Agent':'cartoon-audio-short-render'})
            with urllib.request.urlopen(req,timeout=90) as r: data=r.read()
            if dest.suffix=='.glb' and data[:4]!=b'glTF': raise ValueError('Not a GLB: '+url)
            dest.write_bytes(data); print('downloaded',dest.name,len(data),flush=True); return
        except Exception:
            if n==2: raise
            time.sleep(4*(n+1))
base='https://raw.githubusercontent.com/petroulacl/fps-buildings-env-kit/1dd8e932402deb82422920df2e7fd079391e55d3/environment/vegetation/polypizza-stylized-nature-gltf/'
files={'tree-a':'Tree.glb','tree-b':'Tree-QVOop92WmG.glb','tree-c':'Tree-aVOxaHRPWe.glb','twisted':'Twisted Tree.glb','pine':'Pine.glb','bush':'Bush.glb','flowers':'Flower Group.glb','fern':'Fern.glb','grass':'Grass.glb','tall-grass':'Tall Grass.glb','rock':'Rock Medium.glb'}
for k,v in files.items(): fetch(base+urllib.parse.quote(v),assets/(k+'.glb'))
three='https://raw.githubusercontent.com/mrdoob/three.js/r160/examples/jsm/'
for rel in ['loaders/GLTFLoader.js','loaders/DRACOLoader.js','utils/BufferGeometryUtils.js','libs/meshopt_decoder.module.js']:
    dest=vendor/rel;fetch(three+rel,dest)
    if rel.startswith(('loaders/','utils/')):
        dest.write_text(dest.read_text().replace("from 'three'","from '../../lib/three.module.js'"))
for n in ['draco_decoder.js','draco_decoder.wasm','draco_wasm_wrapper.js']:
    fetch(three+'libs/draco/gltf/'+n,vendor/'draco'/n)
# The upstream code creates its GLB in Node, so no browser export, credentials, or asset store account is required.
with tempfile.TemporaryDirectory(prefix='rail-island-') as td:
    d=pathlib.Path(td)
    def run(*cmd): subprocess.run(cmd,cwd=d,check=True)
    run('git','init','-q')
    run('git','remote','add','origin','https://github.com/rail-island/rail-island-factory.git')
    run('git','sparse-checkout','init','--cone')
    run('git','sparse-checkout','set','generator','src')
    run('git','fetch','--depth=1','--filter=blob:none','origin','3d32f45d17b85674b48290db7bc4499a8d7b75b4')
    run('git','checkout','--detach','FETCH_HEAD')
    (d/'package.json').write_text(json.dumps({'type':'module','private':True,'dependencies':{'three':'0.160.1','tsx':'4.19.0'}}))
    run('npm','install','--no-audit','--no-fund')
    shutil.copyfile(pathlib.Path(__file__).with_name('export-trains.ts'),d/'export-trains.ts')
    run('npx','--no-install','tsx','export-trains.ts',str(assets))
for file in sorted(assets.glob('*.glb')):
    data=file.read_bytes()
    if data[:4]!=b'glTF':raise RuntimeError('Invalid GLB '+str(file))
    print(file.name,len(data),flush=True)
