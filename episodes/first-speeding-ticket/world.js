import * as THREE from './lib/three.module.js';
import {worldAt} from './story.js';
import {seeded01,wheelAngle,windAt} from './motion.mjs';
export function buildEpisode(M,P,add,tbox,box,scene){
let seed=1896;const rand=()=>seeded01(seed++);
const root=new THREE.Group();scene.add(root);
const group=(p,n)=>{let g=new THREE.Group();g.name=n;p.add(g);return g};
const mesh=(p,g,m,x=0,y=0,z=0)=>add(g,m,x,y,z,p);
const b=(p,x,y,z,w,h,d,m)=>mesh(p,box(w,h,d),m,x,y,z);
const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const iron=mat('#303738',.48,.52),brass=mat('#b28b42',.38,.67),rubber=mat('#292b28'),leather=mat('#533d2b',.8),paint=mat('#213c35',.45,.12),glass=mat('#526971',.22,.15),wood=mat('#6a4e37'),stone=mat('#a69b83'),roof=mat('#584a43'),white=mat('#d7d2bc');
function texture(base,kind){let c=document.createElement('canvas');c.width=c.height=512;let g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,512,512);
if(kind==='brick'||kind==='cobble'){const h=kind==='brick'?32:55,w=kind==='brick'?76:76;for(let j=0;j<512/h;j++)for(let i=-1;i<512/w;i++){let x=i*w+(j%2)*w/2,y=j*h;g.fillStyle=kind==='brick'?'hsl('+ (14+rand()*12)+', '+(23+rand()*15)+'%, '+(35+rand()*14)+'%)':'hsl(35, '+(7+rand()*10)+'%, '+(35+rand()*15)+'%)';g.fillRect(x+2,y+2,w-4,h-4);g.fillStyle='rgba(255,255,255,.09)';g.fillRect(x+3,y+3,w-6,2);}}
for(let i=0;i<18000;i++){g.fillStyle=rand()<.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.07)';g.fillRect(rand()*512,rand()*512,1+rand()*4,1+rand()*3);}
const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;}
const brick= new THREE.MeshStandardMaterial({map:texture('#a59683','brick'),roughness:.93});
const cobble=new THREE.MeshStandardMaterial({map:texture('#857f72','cobble'),roughness:.94});
const roadmat=new THREE.MeshStandardMaterial({map:texture('#8d8370','dirt'),roughness:1});
const lawn=new THREE.MeshStandardMaterial({map:texture('#566846','dirt'),roughness:1});
function beam(p,a,c,r,m){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...c),d=B.clone().sub(A),o=mesh(p,new THREE.CylinderGeometry(r,r,d.length(),8),m,...A.add(B).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o;}
function panel(p,x,y,z,w,h,label){const cv=document.createElement('canvas');cv.width=512;cv.height=256;let g=cv.getContext('2d');g.fillStyle='#eee4cb';g.fillRect(0,0,512,256);g.strokeStyle='#30332c';g.lineWidth=15;g.strokeRect(12,12,488,232);g.fillStyle='#292e29';g.font='bold 54px Georgia';g.textAlign='center';label.split('|').forEach((l,i)=>g.fillText(l,256,95+i*75));let t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return mesh(p,new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.8,side:THREE.DoubleSide}),x,y,z);}
for(let i=-7;i<25;i++){const x=i*6;b(root,x,-.16,0,6,.25,7,roadmat);b(root,x,-.10,-3.8,6,.21,1.15,cobble);b(root,x,-.07,3.9,6,.24,1.2,cobble);b(root,x,.025,-3.14,6,.22,.22,stone);b(root,x,-.25,-8,6,.4,9,lawn);
const h=4.7+rand()*1.8,d=4.4;
b(root,x,h/2,-6.8,5.65,h,d,i%3===0?stone:brick);
const ridge=mesh(root,new THREE.CylinderGeometry(3.35,3.35,5.9,3),roof,x,h+.68,-6.8);ridge.rotation.z=Math.PI/2;ridge.rotation.x=Math.PI/2;
b(root,x+1.5,h+1.1,-7.7,.58,2,.65,brick);b(root,x+1.5,h+2.15,-7.7,.78,.18,.82,stone);
for(const wx of [-1.52,1.52])for(const wy of [1.55,3.6]){b(root,x+wx,wy,-4.53,1.15,1.5,.15,white);b(root,x+wx,wy,-4.43,.88,1.26,.08,glass);b(root,x+wx,wy,-4.36,.06,1.3,.09,wood);b(root,x+wx,wy,-4.36,.92,.065,.09,wood);b(root,x+wx,wy-.73,-4.34,1.32,.16,.28,stone);}
b(root,x,.99,-4.47,.85,1.98,.17,wood);b(root,x,.05,-4.17,1.1,.16,.65,stone);
if(i%3===0)panel(root,x,2.67,-4.25,2.9,.55,['BAKERY','GENERAL STORE','TEA ROOMS'][(i+30)%3]);
if(i%2===0){beam(root,[x,0,-2.93],[x,2.9,-2.93],.05,iron);b(root,x,3,-2.93,.26,.42,.26,glass);b(root,x,3.25,-2.93,.42,.1,.42,iron);}
}
const trees=[];for(let i=0;i<35;i++){let x=-40+i*5.9,z=-11-rand()*5,g=group(root,'tree');g.position.set(x,0,z);let h=5+rand()*2;beam(g,[0,0,0],[.2,h,0],.18,wood);
for(let j=0;j<10;j++){let a=j*2.399,rr=.7+rand()*1.4,yy=h*.55+rand()*2;beam(g,[0,yy-.6,0],[Math.cos(a)*rr,yy,Math.sin(a)*rr],.045,wood);let o=mesh(g,new THREE.IcosahedronGeometry(1,2),mat(['#40583a','#536c40','#657347'][j%3]),Math.cos(a)*rr,yy,Math.sin(a)*rr);o.scale.set(1.05+rand(),.8+rand(),1.1+rand());}trees.push(g);}
b(root,45,-.4,-12,220,.5,20,lawn);
function wheel(p,x,y,z,r,wide=.065){let w=group(p,'spoked wheel');w.position.set(x,y,z);mesh(w,new THREE.TorusGeometry(r,.052,8,48),rubber);mesh(w,new THREE.TorusGeometry(r-.053,.025,8,48),iron);for(let i=0;i<16;i++){let a=i*Math.PI/8;beam(w,[0,0,0],[(r-.06)*Math.cos(a),(r-.06)*Math.sin(a),0],.008,brass);}let hub=mesh(w,new THREE.CylinderGeometry(.066,.066,wide*2,16),brass);hub.rotation.x=Math.PI/2;return w;}
const car=group(root,'1896 carriage'),cw=[];
b(car,0,.67,0,2.65,.18,1.14,wood);b(car,.6,.92,0,1.1,.5,1.05,paint);b(car,-.55,.93,0,1.0,.38,.96,paint);b(car,-.5,1.17,0,.95,.13,.86,leather);b(car,-.96,1.42,0,.12,.6,.87,leather);
for(const x of [-.96,1.03])for(const z of [-.65,.65])cw.push({o:wheel(car,x,.52,z,.49),r:.49});
beam(car,[.25,1,0],[-.10,1.58,0],.028,brass);let steer=mesh(car,new THREE.TorusGeometry(.20,.022,8,28),iron,-.1,1.58,0);steer.rotation.y=Math.PI/2;
for(const z of [-.46,.46]){b(car,1.17,1.22,z,.23,.25,.24,brass);b(car,1.3,1.22,z,.04,.16,.16,glass);}
const bike=group(root,'safety bicycle'),bw=[wheel(bike,-.62,.37,0,.35),wheel(bike,.62,.37,0,.35)];
for(const [a,c] of [[[-.62,.37,0],[-.17,.82,0]],[[-.17,.82,0],[.40,.76,0]],[[.40,.76,0],[.62,.37,0]],[[.40,.76,0],[0,.39,0]],[[0,.39,0],[-.62,.37,0]],[[0,.39,0],[-.17,.82,0]]])beam(bike,a,c,.025,iron);
beam(bike,[.40,.76,0],[.46,1.02,0],.022,iron);beam(bike,[.46,1.02,-.25],[.46,1.02,.25],.023,iron);b(bike,-.17,.86,0,.28,.08,.20,leather);
const crank=group(bike,'pedal crank');crank.position.set(0,.39,0);beam(crank,[-.14,0,.12],[.14,0,-.12],.016,iron);b(crank,.14,0,-.14,.11,.035,.15,iron);b(crank,-.14,0,.14,.11,.035,.15,iron);
beam(root,[-3,0,-2.5],[-3,1.75,-2.5],.05,wood);panel(root,-3,1.65,-2.43,1.25,.84,'SPEED LIMIT|2 MPH');
beam(root,[58,0,-2.5],[58,1.75,-2.5],.05,wood);panel(root,58,1.65,-2.43,1.4,.84,'NEW LIMIT|14 MPH');
const flag=group(root,'red warning flag');beam(flag,[0,0,0],[0,2.05,0],.018,wood);const clothGeo=new THREE.PlaneGeometry(.68,.46,18,8);const cloth=mesh(flag,clothGeo,mat('#9f2d25'),.34,1.79,0);cloth.material.side=THREE.DoubleSide;const original=clothGeo.attributes.position.array.slice();
const dust=[];let dm=new THREE.MeshStandardMaterial({color:'#ad9b7c',transparent:true,opacity:.18,depthWrite:false});for(let i=0;i<28;i++){let o=mesh(root,new THREE.IcosahedronGeometry(.12,1),dm);o.castShadow=false;dust.push(o);}
function update(S,f){const {s,x,bx,v,bv,t}=worldAt(f);car.position.set(x,.012*Math.sin(x*10),0);car.rotation.x=.012*Math.sin(x*7);car.rotation.z=.008*Math.sin(x*11);for(const w of cw)w.o.rotation.z=wheelAngle(x,w.r);
bike.position.set(bx,0,1.48);bike.visible=['hook','reaction','bike','chase','catch','fine','payoff'].includes(s.id);bike.rotation.x=.045*Math.sin(bx*3)*Math.min(1,bv);for(const w of bw)w.rotation.z=wheelAngle(bx,.35);crank.rotation.z=wheelAngle(bx,.18);
flag.visible=s.id==='flag';flag.position.set(x+2.38,0,.08);const a=clothGeo.attributes.position;for(let i=0;i<a.count;i++){a.setZ(i,.085*Math.sin(original[3*i]*10-t*6)*(original[3*i]+.34));}a.needsUpdate=true;clothGeo.computeVertexNormals();
for(const g of trees)g.rotation.z=.008*windAt(g.position.x,g.position.z,t,4);
for(let i=0;i<dust.length;i++){let o=dust[i],p=(t*.9+i*.137)%1;o.visible=v>0;o.position.set(x-1.1-p*2,.09+p*.3,(i%2?.6:-.6)+(seeded01(i)-.5)*p);o.scale.setScalar(.3+p*1.8);}
}
return{update};}
