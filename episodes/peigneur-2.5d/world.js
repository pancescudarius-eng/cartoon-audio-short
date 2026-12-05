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
const ground=tex('#819063','grass',12,12),sediment=tex('#91745b','soil',6,4),saltTex=tex('#b9b29f','salt',5,3),deckMat=tex('#797c76','deck',3,2);
const beam=(p,a,z,r,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...z),d=B.clone().sub(A);let o=mesh(p,new THREE.CylinderGeometry(r,r,d.length(),8),m,...A.add(B).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o};
const sph=(p,x,y,z,rx,ry,rz,m)=>{let o=mesh(p,new THREE.IcosahedronGeometry(1,2),m,x,y,z);o.scale.set(rx,ry,rz);return o};
const sets=Object.fromEntries(['lake','deck','section','mine','shore','canal'].map(n=>[n,G(scene,n)]));
const waterMat=new THREE.MeshStandardMaterial({color:'#3b8190',roughness:.30,metalness:.18,side:THREE.DoubleSide});
const waterUniform={t:{value:0},v:{value:0}};
waterMat.onBeforeCompile=shader=>{shader.uniforms.uTime=waterUniform.t;shader.uniforms.uVortex=waterUniform.v;shader.vertexShader='uniform float uTime; uniform float uVortex;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float rr=length(position.xz); transformed.y += .065*sin(position.x*1.6+uTime*2.1)+.045*sin(position.z*2.4-uTime*1.8);');shader.fragmentShader='uniform float uTime;\n'+shader.fragmentShader;};
const lake=sets.lake;
b(lake,0,-6,0,95,2,95,sediment);
// Shore is a ring of irregular banks, keeping center open for the vortex.
for(let i=0;i<24;i++){let a=i*Math.PI/12,r=22+2*Math.sin(i*1.9);sph(lake,Math.cos(a)*r,-.15,Math.sin(a)*r,5.5,1.4,5,ground);}
const treeList=[];function tree(p,x,z,y=0,scale=1){const root=G(p,'cypress');root.position.set(x,y,z);root.scale.setScalar(scale);const h=2.9+rand()*1.7;let trunk=beam(root,[0,0,0],[.12,h,0],.14,wood);for(let j=0;j<5;j++){let a=j*2.399,r=.55+rand()*.45,yy=h*.55+j*.33;beam(root,[.07,yy,0],[Math.cos(a)*r,yy+.55,Math.sin(a)*r],.055,wood);sph(root,Math.cos(a)*r,yy+.65,Math.sin(a)*r,.95,.75,.9,j%2?leaf:leaf2);}sph(root,.12,h+.25,0,.78,1.0,.76,leaf);treeList.push({root,x,z});return root;}
for(let i=0;i<39;i++){let a=i*2.399,r=24+rand()*5;tree(lake,Math.cos(a)*r,Math.sin(a)*r,.3,.75+rand()*.7)}
// Radially tessellated water surface: animated height and spiral foam paths.
const rings=44,segments=120,R=22,verts=[],idx=[];for(let j=0;j<=rings;j++){let r=.12+(R-.12)*j/rings;for(let i=0;i<=segments;i++){let a=i/segments*Math.PI*2;verts.push(Math.cos(a)*r,0,Math.sin(a)*r);}}for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){let a=j*(segments+1)+i,k=a+segments+1;idx.push(a,k,a+1,k,k+1,a+1)}
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();const surface=mesh(lake,geo,waterMat);surface.castShadow=false;surface.userData.ndSkip=true;
function depthAt(r,v){return -v*5.2*Math.exp(-r*r/9.5);}
const spiral=[];for(let i=0;i<14;i++){const ar=new Float32Array(84*3);let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(ar,3));let o=new THREE.Line(g,new THREE.LineBasicMaterial({color:i%3===0?'#d9ece2':'#80b7bd',transparent:true,opacity:.6}));o.frustumCulled=false;lake.add(o);spiral.push(o);}
const core=mesh(lake,new THREE.CylinderGeometry(.8,1.0,1,36),black,0,-4.8,0);core.visible=false;
function rig(p,scale=1){const root=G(p,'drilling platform');root.scale.setScalar(scale);
b(root,0,.12,0,5.8,.46,4.0,iron);b(root,0,.40,0,5.6,.12,3.85,deckMat);
for(const x of [-2.4,2.4])for(const z of [-1.4,1.4]){cyl(root,x,-.32,z,.32,1.25,steel);b(root,x,.39,z,.62,.18,.62,rust);}
for(const s of [-1,1]){const x=s*1.25;for(const z of [-1,1]){beam(root,[x,.45,z],[x*.27,6.5,z*.24],.075,iron);}
for(let j=0;j<6;j++){let y=.55+j*.92,k=1-(y-.45)/6.7;beam(root,[x*(.3+.7*k),y,-(.25+.75*k)],[x*(.3+.7*k),y,(.25+.75*k)],.045,steel);beam(root,[x*(.3+.7*k),y,-(.25+.75*k)],[x*(.3+.7*(k-.13)),y+.9,.25+.75*(k-.13)],.045,steel);}}
for(let y=.6;y<=6.1;y+=.9){let k=1-(y-.45)/6.7;for(const z of [-1,1])beam(root,[-1.25*(.3+.7*k),y,z*(.25+.75*k)],[1.25*(.3+.7*k),y,z*(.25+.75*k)],.055,iron);}
b(root,0,6.45,0,.9,.16,.7,yellow);cyl(root,0,2.65,0,.10,4.8,steel);b(root,-1.9,.94,-1.15,1.1,1.0,1.1,cream);b(root,-1.9,1.03,-.57,.65,.4,.06,blue);b(root,1.9,.71,-1.05,1.25,.55,1.0,rust);return root;}
const rigRoot=rig(lake,1.2);
function boat(p,tug=false){const root=G(p,tug?'tugboat':'barge');let shape=new THREE.Shape();shape.moveTo(-1.6,-.6);shape.lineTo(1.25,-.6);shape.lineTo(1.65,-.25);shape.lineTo(1.65,.25);shape.lineTo(1.25,.6);shape.lineTo(-1.6,.6);shape.closePath();let hull=mesh(root,new THREE.ExtrudeGeometry(shape,{depth:.38,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:1}),rust,0,.18,0);hull.rotation.x=-Math.PI/2;b(root,0,.27,0,2.7,.09,1.05,iron);if(tug){b(root,-.3,.73,0,1.1,.85,.85,cream);b(root,.29,.88,0,.06,.34,.64,blue);cyl(root,-.55,1.42,0,.13,.8,black);b(root,-.3,1.20,0,1.25,.10,1.0,iron);}else for(let i=0;i<3;i++)b(root,-.85+i*.78,.5,0,.65,.42,.8,wood);return root;}
const barges=Array.from({length:12},(_,i)=>boat(lake,i===11));
const lands=[];for(let i=0;i<6;i++){let o=G(lake,'eroding bank');sph(o,0,-.25,0,1.5,.8,1.1,soil);tree(o,0,0,.2,.7+rand()*.3);lands.push(o)}
const deck=sets.deck; b(deck,0,-.45,0,25,.15,18,waterMat);const deckGroup=G(deck);b(deckGroup,0,0,0,6,.35,4,deckMat);cyl(deckGroup,0,1.55,-.75,.14,3.1,steel);cyl(deckGroup,0,.58,-.75,.52,.7,iron);b(deckGroup,-2,.7,-1.1,1.4,1.2,1.0,cream);b(deckGroup,-2,.85,-.57,.86,.48,.06,blue);for(let x of [-2.5,2.5])beam(deckGroup,[x,.18,-1.8],[x,4.4,-1.8],.12,steel);for(let y=.6;y<4.2;y+=.7)beam(deckGroup,[-2.5,y,-1.8],[2.5,y+.5,-1.8],.045,iron);
const section=sets.section;
// Cutaway schematic: layered geology, clear front-facing tunnel apertures and shaft.
b(section,0,-.6,-2,17,1.1,5,sediment);b(section,0,-3.1,-2,17,4.2,5,saltTex);b(section,0,-6.0,-2,17,1.4,5,rock);const cutWater=b(section,0,.18,-1.8,16,.55,5,waterMat);const cavern=G(section);for(let i=0;i<3;i++){b(cavern,-5+i*5,-3.9,.56,4.0,1.65,.07,black);b(cavern,-5+i*5,-4.12,.65,3.9,.10,.5,rock);}b(cavern,0,-3.9,.67,11.8,.7,.07,black);const shaft=b(section,0,-2.04,.63,.24,2.6,.09,black);const stream=b(section,0,-2.03,.73,.11,2.7,.08,blue);const pipe=cyl(section,-.1,-.85,.88,.065,3.0,steel);const deep=b(section,0,-2.2,.82,8.0,4.35,.10,waterMat);deep.visible=false;
const mine=sets.mine;b(mine,0,-.12,0,20,.24,12,saltTex);b(mine,0,3,-4.5,20,6,.7,saltTex);b(mine,0,4.7,0,20,.5,12,saltTex);for(let x=-8;x<10;x+=4){b(mine,x,2.3,-2.2,.65,4.6,.65,salt);b(mine,x,4.25,-2.2,1.3,.25,.95,wood);let l=new THREE.PointLight('#ffd18c',17,7,2);l.position.set(x,3.9,-1.9);mine.add(l);sph(mine,x,4,-1.9,.11,.08,.11,new THREE.MeshBasicMaterial({color:'#ffe9a8'}));}const flood=b(mine,-1,.13,-2.5,19,.23,3.1,waterMat);
const shore=sets.shore;b(shore,0,-.14,0,30,.28,20,ground);b(shore,0,-.16,-7,30,.15,5,waterMat);for(let i=0;i<9;i++)tree(shore,-12+i*3,-5.7,.03,.8+rand()*.45);
const canal=sets.canal;b(canal,0,-3.3,0,33,.6,29,sediment);for(const x of [-8,8]){b(canal,x,.0,-3,8,3.2,24,ground);for(let i=0;i<8;i++)tree(canal,x+(rand()-.5)*3,-13+i*3,1.65,.7+rand()*.5);}b(canal,0,.2,-8,7.6,.7,13,waterMat);b(canal,0,-2.7,5.4,14,.32,13,waterMat);const falls=G(canal,'waterfall');for(let i=0;i<14;i++){let x=-3.3+i*.51;let a=beam(falls,[x,.45,-1.5],[x,-2.5,1.2],.24,i%3?waterMat:foam);a.castShadow=false;}const splash=[];for(let i=0;i<34;i++){let o=sph(canal,0,0,0,.11,.13,.11,foam);splash.push(o)}
const currents=[];for(let i=0;i<18;i++){let o=b(canal,0,.61,0,.065,.012,.7,foam);o.castShadow=false;currents.push(o)}
function update(S,f){const w=worldAt(f),{s,u,t,vortex:v,level,rigSink,tilt,flow,breach}=w;
for(const [name,obj] of Object.entries(sets))obj.visible=name===s.set;
waterUniform.t.value=t;waterUniform.v.value=v;const pos=geo.attributes.position;
if(s.set==='lake'){for(let j=0;j<=rings;j++){let r=.12+(R-.12)*j/rings;for(let i=0;i<=segments;i++){let a=i/segments*Math.PI*2,k=j*(segments+1)+i;pos.setY(k,level+depthAt(r,v)+.07*Math.sin(a*7+r*1.9-t*2.5)*Math.min(1,r*.3));}}pos.needsUpdate=true;geo.computeVertexNormals();}
core.visible=v>.2;core.position.y=level+depthAt(0,v)-.2;core.scale.setScalar(Math.max(.05,v));
for(let j=0;j<spiral.length;j++){let o=spiral[j];o.visible=v>.04;let arr=o.geometry.attributes.position;for(let i=0;i<84;i++){let q=i/83,r=.65+q*17,a=j*Math.PI*2/spiral.length+q*7.0-t*(.8+v*1.3);arr.setXYZ(i,Math.cos(a)*r,level+depthAt(r,v)+.11,Math.sin(a)*r);}arr.needsUpdate=true;}
rigRoot.visible=!['refill','barges','shore'].includes(s.id)&&rigSink<.99;rigRoot.position.set(-2.5*(1-rigSink),level-.15-rigSink*5.7,0);rigRoot.rotation.z=-rigSink*.95;rigRoot.rotation.x=.07*Math.sin(t*2)*(v+.1);
for(let i=0;i<barges.length;i++){let o=barges[i],p=s.id==='barges'?clamp(u*1.8-i*.05):0,r=10.4+(i%3)*1.9-p*10,a=i*2.399-t*(.12+v*.32)-p*1.8;o.visible=s.id==='barges'||s.id==='rig'||s.id==='hook';o.position.set(r*Math.cos(a),level+depthAt(r,v)-p*2.3,r*Math.sin(a));o.rotation.y=-a+Math.PI*.55;o.rotation.z=-p*.75;o.scale.setScalar(.85);}
for(let i=0;i<lands.length;i++){let o=lands[i],p=s.id==='shore'?smooth(clamp(u*1.7-i*.1)):0;o.visible=s.id==='shore';o.position.set(13-i*.8-p*3.8,level-.2-p*3.4,(i-2.5)*1.7);o.rotation.z=p*.65;}
for(const a of treeList)a.root.rotation.z=.018*windAt(a.x,a.z,t,12);
deckGroup.rotation.z=tilt;shaft.scale.x=1+breach*7;stream.visible=s.id==='breach';stream.scale.x=1+breach*7;stream.position.y=-1.85-.15*Math.sin(t*8);pipe.visible=s.id==='mine'||s.id==='breach';cutWater.visible=s.id!=='payoff';deep.visible=s.id==='payoff';deep.scale.y=.25+.75*smooth(u);deep.position.y=-2.8+deep.scale.y*.6;flood.scale.x=.3+.65*u;flood.position.x=-6+u*5;
falls.visible=s.id==='fall';for(let i=0;i<splash.length;i++){let o=splash[i],phase=(t*1.2+i*.137)%1,pt=ballistic(phase*.56,{origin:[-3.1+(i%12)*.55,-2.44,1.2],velocity:[.12,2.1,.75]});o.visible=s.id==='fall';o.position.set(...pt);o.scale.setScalar(.6+.65*(1-phase));}
for(let i=0;i<currents.length;i++){const o=currents[i],dir=flow||-1;o.position.set(-3.1+(i%6)*1.22,.61,-12+((i*1.37+t*dir*2.7)%9+9)%9);o.visible=s.id==='reverse'||s.id==='twist';}
}
return {update};}
