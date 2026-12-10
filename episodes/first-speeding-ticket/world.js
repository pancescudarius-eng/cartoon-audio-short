import * as THREE from './lib/three.module.js';
import {worldAt} from './story.js';
import {seeded01,wheelAngle,windAt} from './motion.mjs';
export function buildEpisode(M,P,add,tbox,box,scene){
let seed=1896;const rand=()=>seeded01(seed++);
const root=new THREE.Group();scene.add(root);
const group=(p,n)=>{let g=new THREE.Group();g.name=n;p.add(g);return g};
const mesh=(p,g,m,x=0,y=0,z=0)=>add(g,m,x,y,z,p);
const b=(p,x,y,z,w,h,d,m)=>mesh(p,m.map?tbox(w,h,d,m===brick?1.8:2.4):box(w,h,d),m,x,y,z);
const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const iron=mat('#303738',.48,.52),brass=mat('#b28b42',.38,.67),rubber=mat('#292b28'),leather=mat('#533d2b',.8),paint=mat('#213c35',.45,.12),glass=mat('#526971',.22,.15),wood=mat('#6a4e37'),stone=mat('#a69b83'),roof=mat('#584a43'),white=mat('#d7d2bc');
function texture(base,kind){let c=document.createElement('canvas');c.width=c.height=512;let g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,512,512);
if(kind==='brick'||kind==='cobble'){const h=kind==='brick'?32:55,w=kind==='brick'?76:76;for(let j=0;j<512/h;j++)for(let i=-1;i<512/w;i++){let x=i*w+(j%2)*w/2,y=j*h;g.fillStyle=kind==='brick'?'hsl('+ (14+rand()*12)+', '+(23+rand()*15)+'%, '+(35+rand()*14)+'%)':'hsl(35, '+(7+rand()*10)+'%, '+(35+rand()*15)+'%)';g.fillRect(x+2,y+2,w-4,h-4);g.fillStyle='rgba(255,255,255,.09)';g.fillRect(x+3,y+3,w-6,2);}}
for(let i=0;i<18000;i++){g.fillStyle=rand()<.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.07)';g.fillRect(rand()*512,rand()*512,1+rand()*4,1+rand()*3);}
const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;}
const brick= new THREE.MeshStandardMaterial({map:texture('#a59683','brick'),roughness:.93});
const cobble=new THREE.MeshStandardMaterial({map:texture('#857f72','cobble'),roughness:.94});
const roadMap=texture('#aca08c','dirt');
const rc=roadMap.image,rg=rc.getContext('2d');
for(let i=0;i<1450;i++){const x=rand()*512,y=rand()*512,r=.7+rand()*2.2;rg.fillStyle=i%3?'rgba(75,65,49,.15)':'rgba(235,226,204,.24)';rg.beginPath();rg.ellipse(x,y,r,r*.55,rand()*3.14,0,6.283);rg.fill();}
// Larger, low-contrast surface variation and irregular aggregate on the foreground.
for(let i=0;i<190;i++){const x=rand()*512,y=rand()*512,rx=4+rand()*19,ry=2+rand()*7;rg.fillStyle=i%2?'rgba(75,63,46,.045)':'rgba(242,228,199,.065)';rg.beginPath();rg.ellipse(x,y,rx,ry,rand()*3.14,0,6.283);rg.fill();}
roadMap.needsUpdate=true;
const roadmat=new THREE.MeshStandardMaterial({map:roadMap,bumpMap:roadMap,bumpScale:.025,roughness:1});
const lawnMap=texture('#657646','dirt'),lc=lawnMap.image.getContext('2d');
for(let i=0;i<10000;i++){lc.strokeStyle=['#687943','#7a894f','#4f653b','#8e9255'][i%4];const x=rand()*512,y=rand()*512;lc.lineWidth=.6+rand();lc.beginPath();lc.moveTo(x,y);lc.lineTo(x+(rand()-.5)*5,y-2-rand()*5);lc.stroke();}lawnMap.needsUpdate=true;
const lawn=new THREE.MeshStandardMaterial({map:lawnMap,bumpMap:lawnMap,bumpScale:.035,roughness:1});
function beam(p,a,c,r,m){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...c),d=B.clone().sub(A),o=mesh(p,new THREE.CylinderGeometry(r,r,d.length(),8),m,...A.add(B).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o;}
function panel(p,x,y,z,w,h,label){const cv=document.createElement('canvas');cv.width=512;cv.height=256;let g=cv.getContext('2d');g.fillStyle='#eee4cb';g.fillRect(0,0,512,256);g.strokeStyle='#30332c';g.lineWidth=15;g.strokeRect(12,12,488,232);g.fillStyle='#292e29';g.font='bold 54px Georgia';g.textAlign='center';label.split('|').forEach((l,i)=>g.fillText(l,256,95+i*75));let t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return mesh(p,new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.8,side:THREE.DoubleSide}),x,y,z);}
// Continuous ground under every camera ray, no exposed sky below the sidewalk.
const groundGeo=new THREE.PlaneGeometry(260,160);
groundGeo.rotateX(-Math.PI/2);
const uv=groundGeo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*110,uv.getY(i)*68);
const foundation=mesh(root,groundGeo,lawn,45,-.20,0);foundation.castShadow=false;
b(root,45,-.145,0,240,.25,7.2,roadmat).castShadow=false;
b(root,45,-.085,4.0,240,.22,1.35,cobble).castShadow=false;
b(root,45,-.085,-3.9,240,.22,1.35,cobble).castShadow=false;
b(root,45,-.15,10.5,240,.25,11.8,lawn).castShadow=false;
const curbMat=mat('#b0a694');
const gravelGeo=new THREE.IcosahedronGeometry(1,0),gravel=new THREE.InstancedMesh(gravelGeo,mat('#9e9585'),2100),gd=new THREE.Object3D();
for(let i=0;i<2100;i++){gd.position.set(-45+rand()*190,-.007, (rand()<.5?-1:1)*(2.85+rand()*.45));gd.rotation.y=rand()*6.28;gd.scale.set(.025+rand()*.065,.012+rand()*.012,.025+rand()*.055);gd.updateMatrix();gravel.setMatrixAt(i,gd.matrix);}
gravel.receiveShadow=true;root.add(gravel);
for(let i=-7;i<25;i++){const x=i*6;
for(let j=0;j<10;j++){const xx=x-2.7+j*.6;b(root,xx,.015,-3.18,.58,.14,.23,curbMat);b(root,xx,.015,3.43,.58,.14,.23,curbMat);}
b(root,x,-.25,-8,6,.4,9,lawn);
for(let j=0;j<3;j++){const xx=x-2+j*2;b(root,xx,.08,-4.05,.48,.1,.36,stone);}

// Alternate terraces with open gardens and low stone boundary walls.
if(i%7===4){b(root,x,.43,-4.55,5.6,.86,.48,stone);b(root,x,.91,-4.55,5.7,.12,.58,white);for(let j=0;j<5;j++){const shrub=mesh(root,new THREE.IcosahedronGeometry(.65,2),mat(j%2?'#526a3d':'#64794b'),x-2+j,1.05,-5.35);shrub.scale.set(.9,1.1,.8);}continue;}
const h=4.7+rand()*1.8,d=4.4;
const facade=i%5===0?mat('#c4b79b'):i%5===2?mat('#aeb5a1'):i%3===0?stone:brick;
b(root,x,h/2,-6.8,5.65,h,d,facade);
b(root,x,.28,-4.53,5.65,.46,.12,stone);
if(i%2===0){b(root,x,2.65,-4.52,5.7,.11,.14,white);for(const xx of [x-2.65,x+2.65])b(root,xx,h/2,-4.48,.17,h,.15,stone);}
if(i%5===1){for(let j=0;j<5;j++)b(root,x-2.35+j*1.17,h-.34,-4.44,.14,.54,.19,wood);}

const pitch=.48,span=2.48,sl=Math.hypot(span,span*Math.tan(pitch));
for(const side of [-1,1]){const rr=b(root,x,h+span*Math.tan(pitch)*.5,-6.8+side*span*.5,5.95,.13,sl,roof);rr.rotation.x=side*pitch;}
for(let k=0;k<8;k++){let zz=-6.8+(k-3.5)*.61;let yy=h+(span-Math.abs(zz+6.8))*Math.tan(pitch);b(root,x,yy+.075,zz,5.97,.055,.045,roof);}
b(root,x,h-.05,-4.43,5.85,.18,.23,white);
b(root,x+1.5,h+1.1,-7.7,.58,2,.65,brick);b(root,x+1.5,h+2.15,-7.7,.78,.18,.82,stone);
for(const wx of [-1.52,1.52])for(const wy of [1.55,3.6]){b(root,x+wx,wy,-4.53,1.15,1.5,.15,white);b(root,x+wx,wy,-4.43,.88,1.26,.08,glass);b(root,x+wx,wy,-4.36,.06,1.3,.09,wood);b(root,x+wx,wy,-4.36,.92,.065,.09,wood);b(root,x+wx,wy-.73,-4.34,1.32,.16,.28,stone);}
b(root,x,.99,-4.47,.85,1.98,.17,wood);
if(i%2===1){for(const yy of [.48,1.32])b(root,x,yy,-4.36,.63,.54,.045,leather);mesh(root,new THREE.SphereGeometry(.045,12,8),brass,x+.29,1.02,-4.29);}
if(i%4===2){for(const xx of [x-1.52,x+1.52]){b(root,xx-.67,3.6,-4.33,.25,1.25,.12,wood);b(root,xx+.67,3.6,-4.33,.25,1.25,.12,wood);}}b(root,x,.05,-4.17,1.1,.16,.65,stone);
if(i%3===0){panel(root,x,2.67,-4.25,2.9,.55,['BAKERY','GENERAL STORE','TEA ROOMS'][((i+30)/3)%3]);const awning=b(root,x,2.24,-3.96,2.9,.075,.92,mat(i%2?'#8f5242':'#69784e'));awning.rotation.x=.18;
for(let j=0;j<3;j++){b(root,x-1+j*.82,.23,-4.03,.60,.44,.47,wood);b(root,x-1+j*.82,.47,-4.03,.63,.055,.50,iron);}}
else {for(const xx of [x-1.6,x+1.6]){b(root,xx,.82,-4.22,1.15,.20,.31,wood);for(let k=0;k<4;k++){const o=mesh(root,new THREE.IcosahedronGeometry(.20,1),mat(k%2?'#637b40':'#49683e'),xx-.36+k*.24,1.04,-4.19);o.scale.set(1,1.3,1);}}}

if(i%2===0){beam(root,[x,0,-2.93],[x,2.9,-2.93],.05,iron);b(root,x,3,-2.93,.26,.42,.26,glass);b(root,x,3.25,-2.93,.42,.1,.42,iron);}
}
const trees=[];for(let i=0;i<35;i++){let x=-40+i*5.9,z=-11-rand()*5,g=group(root,'tree');g.position.set(x,0,z);let h=5+rand()*2;beam(g,[0,0,0],[.2,h,0],.18,wood);
for(let j=0;j<10;j++){let a=j*2.399,rr=.7+rand()*1.4,yy=h*.55+rand()*2;beam(g,[0,yy-.6,0],[Math.cos(a)*rr,yy,Math.sin(a)*rr],.045,wood);let o=mesh(g,new THREE.IcosahedronGeometry(1,2),mat(['#40583a','#536c40','#657347'][j%3]),Math.cos(a)*rr,yy,Math.sin(a)*rr);o.scale.set(1.05+rand(),.8+rand(),1.1+rand());}trees.push(g);}
// Break up the terrace rhythm with period street trees and recessed garden details.
for(const x of [-9,9,27,45,63,81,99]){
 const g=group(root,'street lime');g.position.set(x,0,-3.95);
 beam(g,[0,0,0],[.09,3.8,0],.115,wood);
 for(let j=0;j<12;j++){const a=j*2.399,rr=.35+rand()*.65,yy=2.8+rand()*1.35;beam(g,[0,2.45,0],[Math.cos(a)*rr,yy,Math.sin(a)*rr],.035,wood);const o=mesh(g,new THREE.IcosahedronGeometry(.65,2),mat(['#536c40','#657347','#78874d'][j%3]),Math.cos(a)*rr,yy,Math.sin(a)*rr);o.scale.set(1,1.2,1);}
 trees.push(g);
}
b(root,45,-.4,-12,220,.5,20,lawn);
// Gentle grass verge, paving joints and foreground detail; low enough not to block subjects.
const blades=new THREE.InstancedMesh(new THREE.PlaneGeometry(.035,.18),new THREE.MeshStandardMaterial({color:'#73834b',side:THREE.DoubleSide,roughness:1}),3800);
const bd=new THREE.Object3D();for(let i=0;i<3800;i++){bd.position.set(-40+rand()*190,.04,4.9+rand()*4.1);bd.rotation.set((rand()-.5)*.28,rand()*6.28,(rand()-.5)*.35);bd.scale.setScalar(.55+rand()*.8);bd.updateMatrix();blades.setMatrixAt(i,bd.matrix);}// Avoid instanced geometry artifacts in the normal/depth pass on software GL.
// Grass detail is already baked into the textured ground.
blades.dispose();
for(let i=-6;i<24;i++){let x=i*6+2.2;
for(let j=0;j<4;j++)b(root,x+j*.36,.035,3.98,.32,.022,.76,stone);
if(i%3===0){b(root,x,.19,-3.54,.8,.34,.31,wood);for(let j=0;j<4;j++){let o=mesh(root,new THREE.IcosahedronGeometry(.16,1),mat('#657c44'),x-.3+j*.19,.39,-3.54);o.scale.y=1.3;}}
}

function wheel(p,x,y,z,r,wide=.065){let w=group(p,'spoked wheel');w.position.set(x,y,z);mesh(w,new THREE.TorusGeometry(r,.052,8,48),rubber);mesh(w,new THREE.TorusGeometry(r-.053,.025,8,48),iron);for(let i=0;i<16;i++){let a=i*Math.PI/8;beam(w,[0,0,0],[(r-.06)*Math.cos(a),(r-.06)*Math.sin(a),0],.008,brass);}let hub=mesh(w,new THREE.CylinderGeometry(.066,.066,wide*2,16),brass);hub.rotation.x=Math.PI/2;return w;}
const car=group(root,'1896 carriage'),cw=[],body=group(car,'sprung body');
b(body,0,.67,0,2.65,.18,1.14,wood);b(body,.6,.92,0,1.1,.5,1.05,paint);b(body,-.55,.93,0,1.0,.38,.96,paint);b(body,-.5,1.17,0,.95,.13,.86,leather);b(body,-.96,1.42,0,.12,.6,.87,leather);
for(const x of [-.96,1.03])for(const z of [-.65,.65])cw.push({o:wheel(car,x,.507,z,.49),r:.49});
beam(body,[.25,1,0],[-.10,1.58,0],.028,brass);let steer=mesh(body,new THREE.TorusGeometry(.20,.022,8,28),iron,-.1,1.58,0);steer.rotation.y=Math.PI/2;
for(const z of [-.46,.46]){b(body,1.17,1.22,z,.23,.25,.24,brass);b(body,1.3,1.22,z,.04,.16,.16,glass);}
for(const z of [-.54,.54]){for(const x of [-.96,1.03]){beam(body,[x-.31,.59,z],[x,.55,z],.025,iron);beam(body,[x,.55,z],[x+.31,.59,z],.025,iron);}beam(body,[-1.28,.79,z],[1.27,.79,z],.019,brass);}
b(body,.79,1.16,0,.74,.07,.85,brass);for(let j=0;j<8;j++)b(body,1.161,.83+j*.036,0,.018,.013,.78,iron);
const bike=group(root,'safety bicycle'),bw=[wheel(bike,-.62,.37,0,.35),wheel(bike,.62,.37,0,.35)];
for(const [a,c] of [[[-.62,.37,0],[-.17,.82,0]],[[-.17,.82,0],[.40,.76,0]],[[.40,.76,0],[.62,.37,0]],[[.40,.76,0],[0,.39,0]],[[0,.39,0],[-.62,.37,0]],[[0,.39,0],[-.17,.82,0]]])beam(bike,a,c,.025,iron);
beam(bike,[.40,.76,0],[.46,1.02,0],.022,iron);beam(bike,[.46,1.02,-.25],[.46,1.02,.25],.023,iron);b(bike,-.17,.86,0,.28,.08,.20,leather);
const crank=group(bike,'pedal crank');crank.position.set(0,.39,0);beam(crank,[-.14,0,.12],[.14,0,-.12],.016,iron);b(crank,.14,0,-.14,.11,.035,.15,iron);b(crank,-.14,0,.14,.11,.035,.15,iron);
beam(root,[-3,0,-2.5],[-3,1.75,-2.5],.05,wood);panel(root,-3,1.65,-2.43,1.25,.84,'SPEED LIMIT|2 MPH');
beam(root,[58,0,-2.5],[58,1.75,-2.5],.05,wood);panel(root,58,1.65,-2.43,1.4,.84,'NEW LIMIT|14 MPH');
const flag=group(root,'red warning flag');beam(flag,[0,0,0],[0,2.05,0],.018,wood);const clothGeo=new THREE.PlaneGeometry(.68,.46,18,8);const cloth=mesh(flag,clothGeo,mat('#9f2d25'),.34,1.79,0);cloth.material.side=THREE.DoubleSide;const original=clothGeo.attributes.position.array.slice();
const dust=[];let dm=new THREE.MeshStandardMaterial({color:'#ad9b7c',transparent:true,opacity:.18,depthWrite:false});for(let i=0;i<28;i++){let o=mesh(root,new THREE.IcosahedronGeometry(.12,1),dm);o.castShadow=false;dust.push(o);}
function update(S,f){const {s,x,bx,v,bv,t}=worldAt(f);car.position.set(x,0,0);body.position.y=Math.min(1,v)*.012*Math.sin(x*10);body.rotation.x=Math.min(1,v)*.009*Math.sin(x*7);body.rotation.z=Math.min(1,v)*.006*Math.sin(x*11);for(const w of cw)w.o.rotation.z=wheelAngle(x,w.r);
bike.position.set(bx,0,1.48);bike.visible=['hook','reaction','bike','chase','catch','fine','payoff'].includes(s.id);bike.rotation.x=.012*Math.sin(bx*3)*Math.min(1,bv);for(const w of bw)w.rotation.z=wheelAngle(bx,.35);crank.rotation.z=wheelAngle(bx,.55);
flag.visible=s.id==='flag';flag.position.set(x+2.38,0,.48);const a=clothGeo.attributes.position;for(let i=0;i<a.count;i++){a.setZ(i,.085*Math.sin(original[3*i]*10-t*6)*(original[3*i]+.34));}a.needsUpdate=true;clothGeo.computeVertexNormals();
for(const g of trees)g.rotation.z=.008*windAt(g.position.x,g.position.z,t,4);
for(let i=0;i<dust.length;i++){let o=dust[i],p=(t*.9+i*.137)%1;o.visible=v>0;o.position.set(x-1.1-p*2,.09+p*.3,(i%2?.6:-.6)+(seeded01(i)-.5)*p);o.userData.ndSkip=true;o.scale.setScalar(.3+p*1.8);}
}
return{update};}
