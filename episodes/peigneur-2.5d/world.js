import * as THREE from './lib/three.module.js';
import {worldAt} from './story.js';
import {smooth,clamp,seeded01,windAt,ballistic} from './motion.mjs';
export function buildEpisode(M,P,add,tbox,box,scene){
let seed=1980;const rand=()=>seeded01(seed++);
const G=(p,n)=>{const a=new THREE.Group();a.name=n;p.add(a);return a};
const mesh=(p,g,m,x=0,y=0,z=0)=>add(g,m,x,y,z,p);
const b=(p,x,y,z,w,h,d,m)=>mesh(p,box(w,h,d),m,x,y,z);
const cyl=(p,x,y,z,r,h,m,n=20)=>mesh(p,new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
const mat=(color,roughness=.7,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const iron=mat('#58636b',.42,.65),steel=mat('#849098',.4,.72),yellow=mat('#c59a43',.65,.2),rust=mat('#814f38',.85),wood=mat('#70523d'),leaf=mat('#4b653e'),leaf2=mat('#71814b'),grass=mat('#71835a'),soil=mat('#796049'),salt=mat('#bcb7a6'),rock=mat('#746b5c'),black=mat('#222b30'),foam=mat('#c8e3df',.45),cream=mat('#e1d8ba'),blue=mat('#577b89');
function tex(base,kind,rx=1,ry=1){const cv=document.createElement('canvas');cv.width=cv.height=512;const ctx=cv.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,512,512);for(let i=0;i<19000;i++){ctx.fillStyle=rand()<.5?'rgba(0,0,0,.085)':'rgba(255,255,255,.07)';ctx.fillRect(rand()*512,rand()*512,1+rand()*4,1+rand()*3)}if(kind==='salt'){for(let i=0;i<40;i++){ctx.strokeStyle='rgba(78,66,50,.14)';let y=rand()*512;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(512,y+rand()*20-10);ctx.stroke()}}const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(rx,ry);map.anisotropy=8;return new THREE.MeshStandardMaterial({map,roughness:.88});}
const ground=tex('#69764b','grass',12,12),sediment=tex('#91745b','soil',6,4),saltTex=tex('#b9b29f','salt',5,3),deckMat=tex('#797c76','deck',3,2);
const beam=(p,a,z,r,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...z),d=B.clone().sub(A);let o=mesh(p,new THREE.CylinderGeometry(r,r,d.length(),8),m,...A.add(B).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o};
const sph=(p,x,y,z,rx,ry,rz,m)=>{let o=mesh(p,new THREE.IcosahedronGeometry(1,2),m,x,y,z);o.scale.set(rx,ry,rz);return o};
const sets=Object.fromEntries(['lake','deck','section','mine','shore','canal'].map(n=>[n,G(scene,n)]));
const waterMat=new THREE.MeshStandardMaterial({color:'#52645b',roughness:.48,metalness:.02,emissive:'#000000',emissiveIntensity:0,side:THREE.DoubleSide});
const waterUniform={t:{value:0},v:{value:0}};
// Stable world-space waves, ripples and foam. Single shader with absolute time.
waterMat.onBeforeCompile=shader=>{
 shader.uniforms.uTime=waterUniform.t;shader.uniforms.uVortex=waterUniform.v;
 shader.vertexShader='uniform float uTime; varying vec3 vWaterP;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWaterP=position; transformed.y += .035*sin(position.x*1.6+uTime*2.1)+.022*sin(position.z*2.4-uTime*1.8);');
 shader.fragmentShader='uniform float uTime; uniform float uVortex; varying vec3 vWaterP;\n'+shader.fragmentShader;
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 p=vWaterP.xz;
 float waves=sin(p.x*3.1+p.y*2.1+uTime*1.8)*.45+sin(p.x*7.2-p.y*4.6-uTime*2.4)*.26+sin(p.x*12.3+p.y*8.6+uTime*2.8)*.15;
 diffuseColor.rgb*=1.0+.12*waves;
 float ridges=pow(max(0.,sin(p.x*4.2+p.y*2.3+sin(p.y*1.8-uTime)*1.3+uTime*1.4)),16.);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.48,.43),ridges*.09);
 float r=length(p),ang=atan(p.y,p.x);
 float curls=pow(max(0.,sin(ang*7.-r*2.2+uTime*2.1+sin(r*2.8+uTime)*.23)),13.);
 float vfoam=curls*exp(-r*.075)*uVortex*(.55+.45*sin(r*7.+ang*3.+uTime*3.));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.79,.73),clamp(vfoam*.62,0.,.75));
 diffuseColor.rgb*=1.-uVortex*.48*exp(-r*r/6.);
 `);
};
const lake=sets.lake;
b(lake,0,-6,0,95,2,95,sediment);
const terrainGeo=new THREE.PlaneGeometry(150,150,100,100);terrainGeo.rotateX(-Math.PI/2);
const tp=terrainGeo.attributes.position;for(let i=0;i<tp.count;i++){let x=tp.getX(i),z=tp.getZ(i),r=Math.hypot(x,z);tp.setY(i,r<22?-6: .15+ .42*Math.sin(x*.18)*Math.cos(z*.21)+.16*Math.sin(x*.7+z*.5));}terrainGeo.computeVertexNormals();mesh(lake,terrainGeo,ground);


// Shore is a ring of irregular banks, keeping center open for the vortex.
for(let i=0;i<24;i++){let a=i*Math.PI/12,r=22+2*Math.sin(i*1.9);sph(lake,Math.cos(a)*r,-.15,Math.sin(a)*r,5.5,1.4,5,ground);}
// Irregular, reusable foliage geometry with per-vertex shading rather than spherical canopies.
const canopyGeo=new THREE.IcosahedronGeometry(1,2);
const ca=canopyGeo.attributes.position,cc=[];
for(let i=0;i<ca.count;i++){const x=ca.getX(i),y=ca.getY(i),z=ca.getZ(i),n=.90+.11*Math.sin(x*11+y*17+z*13)+.08*Math.sin(z*29-y*23);ca.setXYZ(i,x*n,y*n,z*n);let t=.78+.20*(y+1)/2+.05*Math.sin(x*24+y*14+z*22);cc.push(t,t,t);}
canopyGeo.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));canopyGeo.computeVertexNormals();
const foliageMats=['#3c5635','#53734a','#71834a','#677c42'].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.98,vertexColors:true}));
const treeList=[];
const bark=tex('#594838','soil',2,5); const leafGeo=new THREE.PlaneGeometry(.24,.15); const leafMat=new THREE.MeshStandardMaterial({color:'#738b46',side:THREE.DoubleSide,roughness:.95});
function tree(p,x,z,y=0,scale=1){const root=G(p,'cypress');root.position.set(x,y,z);root.scale.setScalar(scale);const h=3.0+rand()*1.9;
 beam(root,[0,0,0],[.11,h,0],.115,bark);
 for(let j=0;j<8;j++){const a=j*2.399,r=.55+rand()*.65,yy=h*.42+j*.23,ex=Math.cos(a)*r,ez=Math.sin(a)*r;
  beam(root,[.07,yy,0],[ex,yy+.58,ez],.040,wood);
  for(let k=0;k<3;k++){let aa=a+k*2.1,cr=.28+rand()*.30,o=mesh(root,canopyGeo,foliageMats[(j+k)%4],ex+Math.cos(aa)*cr,yy+.62+k*.16,ez+Math.sin(aa)*cr);o.scale.set(.51+rand()*.23,.50+rand()*.25,.49+rand()*.24);}
 }
 const leaves=new THREE.InstancedMesh(leafGeo,leafMat,240); const dummy=new THREE.Object3D(); for(let k=0;k<240;k++){const a=rand()*6.283,r=.35+rand()*1.25;dummy.position.set(Math.cos(a)*r,h*.48+rand()*h*.65,Math.sin(a)*r);dummy.rotation.set(rand()*6.28,rand()*6.28,rand()*6.28);dummy.scale.setScalar(.6+rand()*.9);dummy.updateMatrix();leaves.setMatrixAt(k,dummy.matrix);} root.add(leaves); let top=mesh(root,canopyGeo,foliageMats[1],.11,h+.16,0);top.scale.set(.60,.86,.61);treeList.push({root,x,z});return root;
}
for(let i=0;i<39;i++){let a=i*2.399,r=24+rand()*5;tree(lake,Math.cos(a)*r,Math.sin(a)*r,.3,.75+rand()*.7)}
// Radially tessellated water surface: animated height and spiral foam paths.
for(let i=0;i<55;i++){let a=i*2.399,r=32+rand()*35;tree(lake,Math.cos(a)*r,Math.sin(a)*r,.2,.7+rand()*.65);}
const rings=44,segments=120,R=22,verts=[],idx=[];for(let j=0;j<=rings;j++){let r=.12+(R-.12)*j/rings;for(let i=0;i<=segments;i++){let a=i/segments*Math.PI*2;verts.push(Math.cos(a)*r,0,Math.sin(a)*r);}}for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){let a=j*(segments+1)+i,k=a+segments+1;idx.push(a,k,a+1,k,k+1,a+1)}
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();const surface=mesh(lake,geo,waterMat);surface.castShadow=false;surface.userData.ndSkip=false;
function depthAt(r,v){return -v*5.2*Math.exp(-r*r/9.5);}
const spiral=[];for(let i=0;i<14;i++){const ar=new Float32Array(84*3);let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(ar,3));let o=new THREE.Line(g,new THREE.LineBasicMaterial({color:i%3===0?'#d9ddd3':'#9ba99c',transparent:true,opacity:.09}));o.frustumCulled=false;lake.add(o);spiral.push(o);}
const core=mesh(lake,new THREE.CylinderGeometry(.8,1.0,1,36),black,0,-4.8,0);core.visible=false;
function rig(p,scale=1){const root=G(p,'drilling platform');root.scale.setScalar(scale);
b(root,0,.12,0,5.8,.46,4.0,iron);b(root,0,.40,0,5.6,.12,3.85,deckMat);
for(const x of [-2.4,2.4])for(const z of [-1.4,1.4]){cyl(root,x,-.32,z,.32,1.25,steel);b(root,x,.39,z,.62,.18,.62,rust);}
for(const s of [-1,1]){const x=s*1.25;for(const z of [-1,1]){beam(root,[x,.45,z],[x*.27,6.5,z*.24],.075,iron);}
for(let j=0;j<6;j++){let y=.55+j*.92,k=1-(y-.45)/6.7;beam(root,[x*(.3+.7*k),y,-(.25+.75*k)],[x*(.3+.7*k),y,(.25+.75*k)],.045,steel);beam(root,[x*(.3+.7*k),y,-(.25+.75*k)],[x*(.3+.7*(k-.13)),y+.9,.25+.75*(k-.13)],.045,steel);}}
for(let y=.6;y<=6.1;y+=.9){let k=1-(y-.45)/6.7;for(const z of [-1,1])beam(root,[-1.25*(.3+.7*k),y,z*(.25+.75*k)],[1.25*(.3+.7*k),y,z*(.25+.75*k)],.055,iron);}
b(root,0,6.45,0,.9,.16,.7,yellow);cyl(root,0,2.65,0,.10,4.8,steel);b(root,-1.9,.94,-1.15,1.1,1.0,1.1,cream);b(root,-1.9,1.03,-.57,.65,.4,.06,blue);b(root,1.9,.71,-1.05,1.25,.55,1.0,rust);return root;}
const rigRoot=rig(lake,1.2);
// Shoreline ground cover, instanced for render performance.
const grassGeo=new THREE.PlaneGeometry(.055,.32);
const grassMat=new THREE.MeshStandardMaterial({color:'#78864a',side:THREE.DoubleSide,roughness:1});
const blades=new THREE.InstancedMesh(grassGeo,grassMat,6500);
const bladeDummy=new THREE.Object3D();
for(let i=0;i<6500;i++){const a=rand()*Math.PI*2,r=23+rand()*3;bladeDummy.position.set(Math.cos(a)*r,.95+rand()*.25,Math.sin(a)*r);bladeDummy.rotation.set((rand()-.5)*.4,rand()*6.28,(rand()-.5)*.5);bladeDummy.scale.setScalar(.5+rand()*1.5);bladeDummy.updateMatrix();blades.setMatrixAt(i,bladeDummy.matrix);}lake.add(blades);
for(let i=0;i<90;i++){const a=rand()*6.28,r=22+rand()*4;const o=sph(lake,Math.cos(a)*r,.85,Math.sin(a)*r,.12+rand()*.22,.08+rand()*.14,.12+rand()*.22,rock);o.rotation.y=rand()*6.28;}

function boat(p,tug=false){const root=G(p,tug?'tugboat':'barge');let shape=new THREE.Shape();shape.moveTo(-1.6,-.6);shape.lineTo(1.25,-.6);shape.lineTo(1.65,-.25);shape.lineTo(1.65,.25);shape.lineTo(1.25,.6);shape.lineTo(-1.6,.6);shape.closePath();let hull=mesh(root,new THREE.ExtrudeGeometry(shape,{depth:.38,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:1}),rust,0,.18,0);hull.rotation.x=-Math.PI/2;b(root,0,.27,0,2.7,.09,1.05,iron);if(tug){b(root,-.3,.73,0,1.1,.85,.85,cream);b(root,.29,.88,0,.06,.34,.64,blue);cyl(root,-.55,1.42,0,.13,.8,black);b(root,-.3,1.20,0,1.25,.10,1.0,iron);}else for(let i=0;i<3;i++)b(root,-.85+i*.78,.5,0,.65,.42,.8,wood);return root;}
const barges=Array.from({length:12},(_,i)=>boat(lake,i===11));
const lands=[];for(let i=0;i<6;i++){let o=G(lake,'eroding bank');sph(o,0,-.25,0,1.5,.8,1.1,soil);tree(o,0,0,.2,.7+rand()*.3);lands.push(o)}
const deck=sets.deck; b(deck,0,-.45,0,25,.15,18,waterMat);const deckGroup=G(deck);b(deckGroup,0,0,0,6,.35,4,deckMat);cyl(deckGroup,0,1.55,-.75,.14,3.1,steel);cyl(deckGroup,0,.58,-.75,.52,.7,iron);b(deckGroup,-2,.7,-1.1,1.4,1.2,1.0,cream);b(deckGroup,-2,.85,-.57,.86,.48,.06,blue);for(let x of [-2.5,2.5])beam(deckGroup,[x,.18,-1.8],[x,4.4,-1.8],.12,steel);for(let y=.6;y<4.2;y+=.7)beam(deckGroup,[-2.5,y,-1.8],[2.5,y+.5,-1.8],.045,iron);
const section=sets.section;
// Cutaway schematic: layered geology, clear front-facing tunnel apertures and shaft.
// Extruded geology with real openings, visible floors, arch roofs and recessed tunnel interiors.
b(section,0,-.6,-2,17,1.1,5,sediment);
const layer=new THREE.Shape();layer.moveTo(-8.5,-5.2);layer.lineTo(8.5,-5.2);layer.lineTo(8.5,-1.15);layer.lineTo(-8.5,-1.15);layer.closePath();
for(let i=0;i<3;i++){let x=-5+i*5,arch=new THREE.Path();arch.moveTo(x-1.95,-4.75);arch.lineTo(x-1.95,-3.6);arch.quadraticCurveTo(x-1.95,-2.55,x,-2.55);arch.quadraticCurveTo(x+1.95,-2.55,x+1.95,-3.6);arch.lineTo(x+1.95,-4.75);arch.closePath();layer.holes.push(arch);}
let block=mesh(section,new THREE.ExtrudeGeometry(layer,{depth:4.7,bevelEnabled:false,curveSegments:18}),saltTex,0,0,-4.2);
b(section,0,-3.35,-4.35,16.9,3.8,.15,black);b(section,0,-6.0,-2,17,1.5,5,rock);b(section,0,-4.88,-1.7,16.9,.26,4.7,salt);
const cutWater=b(section,0,.18,-1.8,16,.55,5,waterMat);
for(const x of [-7.3,-2.5,2.5,7.3]){b(section,x,-3.7,.45,.32,2.0,.22,rock);for(let n=0;n<3;n++)b(section,x,-2.85-n*.57,.61,.45,.06,.12,salt);}
const shaft=b(section,0,-1.95,.57,.24,2.45,.14,black);
const stream=b(section,0,-1.94,.69,.11,2.45,.09,blue);
const pipe=cyl(section,-.1,-.85,.88,.065,3.0,steel);
const deep=b(section,0,-2.2,.82,8.0,4.35,.10,waterMat);deep.visible=false;
const mini=rig(section,.34);mini.position.set(0,.46,-1.15);
const crossGround=b(section,0,-7.0,-5,75,.30,48,sediment);
for(const x of [-8.2,8.2]){b(section,x,.03,-2,1.0,.2,5.1,ground);}

const mine=sets.mine;b(mine,0,-.12,0,20,.24,12,saltTex);b(mine,0,3,-4.5,20,6,.7,saltTex);b(mine,0,4.7,0,20,.5,12,saltTex);for(let x=-8;x<10;x+=4){b(mine,x,2.3,-2.2,.65,4.6,.65,salt);b(mine,x,4.25,-2.2,1.3,.25,.95,wood);let l=new THREE.PointLight('#ffd18c',17,7,2);l.position.set(x,3.9,-1.9);mine.add(l);sph(mine,x,4,-1.9,.11,.08,.11,new THREE.MeshBasicMaterial({color:'#ffe9a8'}));}for(let i=0;i<65;i++){let x=-9+rand()*18,y=.2+rand()*4;let o=sph(mine,x,y,-4.05,.35+rand()*.65,.18+rand()*.35,.12+rand()*.28,saltTex);o.rotation.z=rand()*3;}
for(let i=0;i<35;i++){let x=-9+rand()*18,z=-3+rand()*6;sph(mine,x,.05,z,.08+rand()*.22,.05+rand()*.12,.1+rand()*.2,rock);}
const flood=b(mine,-1,.13,-2.5,19,.23,3.1,waterMat);
const shore=sets.shore;b(shore,0,-.14,0,30,.28,20,ground);b(shore,0,-.16,-7,30,.15,5,waterMat);for(let i=0;i<9;i++)tree(shore,-12+i*3,-6.9,.03,.72+rand()*.36);
const canal=sets.canal;b(canal,0,-3.3,0,33,.6,29,sediment);for(const x of [-8,8]){b(canal,x,-.4,-3,8,2.4,24,sediment);for(let j=0;j<20;j++){let z=-14+j*1.2;sph(canal,x+(rand()-.5)*.8,.85,z,4.0,.65+rand()*.3,1.15,ground);}for(let i=0;i<8;i++)tree(canal,x+(rand()-.5)*3,-13+i*3,1.65,.7+rand()*.5);}b(canal,0,.2,-7.7,7.6,.7,12.4,waterMat);b(canal,0,-2.7,5.4,14,.32,13,waterMat);const falls=G(canal,'waterfall');
// Continuous curved falling sheet with a seamless, vertically scrolling turbulence texture.
const fallCanvas=document.createElement('canvas');fallCanvas.width=256;fallCanvas.height=512;const fc=fallCanvas.getContext('2d');fc.fillStyle='#779eaa';fc.fillRect(0,0,256,512);
for(let i=0;i<480;i++){let x=rand()*256,y=rand()*512,l=12+rand()*170;fc.strokeStyle=i%4===0?'rgba(246,255,255,.55)':'rgba(187,221,222,.27)';fc.lineWidth=.5+rand()*3;for(let off of [-512,0,512]){fc.beginPath();fc.moveTo(x,y+off);fc.quadraticCurveTo(x+3,y+l*.55+off,x-1,y+l+off);fc.stroke();}}
const fallMap=new THREE.CanvasTexture(fallCanvas);fallMap.colorSpace=THREE.SRGBColorSpace;fallMap.wrapS=fallMap.wrapT=THREE.RepeatWrapping;fallMap.repeat.set(2,1.6);
const fallMat=new THREE.MeshStandardMaterial({map:fallMap,color:'#d4e4e6',roughness:.51,metalness:0,emissive:'#4b7480',emissiveIntensity:.02,side:THREE.DoubleSide});
const fallGeo=new THREE.PlaneGeometry(7.5,1,44,28);const fp=fallGeo.attributes.position;
for(let i=0;i<fp.count;i++){const x=fp.getX(i),u=.5-fp.getY(i);fp.setXYZ(i,x,.48-3.04*u*u,-1.53+2.85*u);}
fallGeo.computeVertexNormals();let sheet=mesh(falls,fallGeo,fallMat);sheet.castShadow=false;
const splash=[];for(let i=0;i<110;i++){let o=sph(canal,0,0,0,.11,.13,.11,foam);splash.push(o)}
// Dense, geographically plausible Louisiana backdrop for close and medium shots.
for(const [group,depth,width] of [[deck,-10,42],[shore,-12,48],[canal,-19,52]]){
 const land=b(group,0,-.55,depth,width,1,13,ground);
 for(let i=0;i<24;i++){let x=-width*.48+i*width*.96/23;tree(group,x,depth-2-rand()*5,.05,1.3+rand()*.65);}
 for(let i=0;i<12;i++){let x=-width*.45+i*width*.9/11;sph(group,x,.25,depth+2,1.1+rand(),.5+rand()*.5,.8+rand(),leaf);}
}
for(let i=0;i<8;i++){let x=-12+i*3.4;beam(deck,[x,0,-5],[x,1.1,-5],.055,iron);if(i<7)beam(deck,[x,.9,-5],[x+3.4,.9,-5],.035,steel);}
for(let i=0;i<5;i++){let x=-13+i*6.5; b(shore,x,.65,-10,2.4,1.3,1.7,wood);let roof=mesh(shore,new THREE.CylinderGeometry(0,1.85,.85,4),iron,x,1.65,-10);roof.rotation.y=Math.PI/4;}
// V5: grounded cutaway backdrop, layered forest and deterministic impact FX.
b(section,0,-2,-10,80,15,2,sediment);
b(section,0,-.55,-6,80,1,9,ground);
for(let i=0;i<30;i++)tree(section,-36+i*2.5,-8-rand()*3,.05,.85+rand()*.65);
for(let i=0;i<18;i++){let x=-34+i*4;sph(section,x,-5.7,-3,2.4,.8,1.3,rock);}
const impactDrops=[],impactRings=[];
for(let i=0;i<160;i++){let o=sph(lake,0,0,0,.045,.09,.045,foam);o.visible=false;impactDrops.push(o);}
for(let i=0;i<8;i++){let o=mesh(lake,new THREE.RingGeometry(.92,1,64),new THREE.MeshBasicMaterial({color:'#d5ded2',transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));o.rotation.x=-Math.PI/2;impactRings.push(o);}
const currents=[];for(let i=0;i<18;i++){let o=b(canal,0,.61,0,.065,.012,.7,foam);o.castShadow=false;currents.push(o)}
function update(S,f){const w=worldAt(f),{s,u,t,vortex:v,level,rigSink,tilt,flow,breach}=w;
for(const [name,obj] of Object.entries(sets))obj.visible=name===s.set;
waterUniform.t.value=t;waterUniform.v.value=v;const pos=geo.attributes.position;
if(s.set==='lake'){for(let j=0;j<=rings;j++){let r=.12+(R-.12)*j/rings;for(let i=0;i<=segments;i++){let a=i/segments*Math.PI*2,k=j*(segments+1)+i;pos.setY(k,level+depthAt(r,v)+.07*Math.sin(a*7+r*1.9-t*2.5)*Math.min(1,r*.3));}}pos.needsUpdate=true;geo.computeVertexNormals();}
core.visible=v>.2;core.position.y=level+depthAt(0,v)-.2;core.scale.setScalar(Math.max(.05,v));
for(let j=0;j<spiral.length;j++){let o=spiral[j];o.visible=v>.04;let arr=o.geometry.attributes.position;for(let i=0;i<84;i++){let q=i/83,r=.65+q*17,a=j*Math.PI*2/spiral.length+q*7.0-t*(.8+v*1.3);arr.setXYZ(i,Math.cos(a)*r,level+depthAt(r,v)+.11,Math.sin(a)*r);}arr.needsUpdate=true;}
const rp=t>=33.04?1:s.id==='rig'?clamp((t-29.246)/3.794):rigSink;
const fallP=rp*rp*(2-rp), angle=1.48*fallP;
rigRoot.visible=true;rigRoot.position.set(-2.5*(1-fallP),level-.15-9.5*Math.pow(rp,2.1),.7*Math.sin(rp*Math.PI));
rigRoot.rotation.z=-angle+.045*Math.sin(rp*18)*Math.sin(rp*Math.PI);rigRoot.rotation.x=.14*Math.sin(rp*Math.PI)+.035*Math.sin(t*2)*(v+.1);
for(let i=0;i<barges.length;i++){let o=barges[i],p=t>=35.12?1:s.id==='barges'?smooth(clamp(u*1.6-i*.045)):0,r=(10.4+(i%3)*1.9)*(1-p)+.35*p,a=i*2.399-t*(.12+v*.32)-p*1.8;o.visible=true;o.position.set(r*Math.cos(a),level+depthAt(r,v)-p*7.5,r*Math.sin(a));o.rotation.y=-a+Math.PI*.55;o.rotation.z=-p*.75;o.scale.setScalar(.85);}

for(const a of treeList)a.root.rotation.z=.018*windAt(a.x,a.z,t,12);
for(let i=0;i<lands.length;i++){let o=lands[i],p=clamp((t-35.12-i*.18)/1.45),fall=p*p;
o.visible=t>=35.12&&t<54.51;
o.position.set(13-i*.8-fall*3.8,level-.2-3.8*Math.pow(p,3),(i-2.5)*1.7);
o.rotation.z=1.65*fall;o.rotation.x=.25*fall;
}
for(let i=0;i<impactDrops.length;i++){let o=impactDrops[i],treeHit=i>=80,j=i%80,k=Math.floor(j/14),start=treeHit?35.85+k*.18:30.65+(j%5)*.11,age=t-start,a=j*2.399,vel=1.2+(j%11)*.19,origin=treeHit?[11-k*.8,level+.05,(k-2.5)*1.7]:[-1.2,level-.1,0];
let y=origin[1]+(2.5+(j%7)*.4)*age-4.9*age*age;
o.visible=age>=0&&age<1.2&&y>level-.12;o.position.set(origin[0]+Math.cos(a)*vel*age,y,origin[2]+Math.sin(a)*vel*age);o.scale.setScalar(Math.max(.15,1-age*.65));}
for(let i=0;i<impactRings.length;i++){let o=impactRings[i],age=t-(i<4?30.65+i*.18:35.85+(i-4)*.24);o.visible=age>=0&&age<1.4;o.position.set(i<4?-1.2:11-(i-4)*.8,level+.12,i<4?0:(i-6)*1.7);o.scale.setScalar(.3+Math.max(0,age)*2.4);o.material.opacity=Math.max(0,.35*(1-age/1.4));}

deckGroup.rotation.z=tilt;shaft.scale.x=1+breach*7;stream.visible=s.id==='breach';stream.scale.x=1+breach*7;stream.position.y=-1.85-.15*Math.sin(t*8);pipe.visible=s.id==='mine'||s.id==='breach';cutWater.visible=s.id!=='payoff';deep.visible=s.id==='payoff';deep.scale.y=.25+.75*smooth(u);deep.position.y=-2.8+deep.scale.y*.6;flood.scale.x=.3+.65*u;flood.position.x=-6+u*5;
falls.visible=s.id==='fall';fallMap.offset.y=-t*.8;for(let i=0;i<fp.count;i++){let u=1-fallGeo.attributes.uv.getY(i),x=fp.getX(i);fp.setY(i,.48-3.04*u*u+.055*Math.sin(x*8+t*9+u*17)*u);fp.setZ(i,-1.53+2.85*u+.10*Math.sin(x*13+t*7+u*14)*u);}fp.needsUpdate=true;fallGeo.computeVertexNormals();for(let i=0;i<splash.length;i++){let o=splash[i],phase=(t*1.2+i*.137)%1,pt=ballistic(phase*.56,{origin:[-3.1+(i%12)*.55,-2.44,1.2],velocity:[.12,2.1,.75]});o.visible=s.id==='fall';o.position.set(...pt);o.scale.setScalar(.6+.65*(1-phase));}
for(let i=0;i<currents.length;i++){const o=currents[i],dir=flow||-1;o.position.set(-3.1+(i%6)*1.22,.61,-12+((i*1.37+t*dir*2.7)%9+9)%9);o.visible=s.id==='reverse'||s.id==='twist';}
}
return {update};}
