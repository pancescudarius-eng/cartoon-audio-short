import * as THREE from './lib/three.module.js';
import {worldAt} from './story.js';
export function buildEpisode(M,P,add,tbox,box,scene){
let seed=1904;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
const G=(p,n)=>{let o=new THREE.Group();o.name=n||'';p.add(o);return o};
const mesh=(p,g,m,x=0,y=0,z=0)=>add(g,m,x,y,z,p);
const b=(p,x,y,z,w,h,d,m)=>mesh(p,box(w,h,d),m,x,y,z);
const c=(p,x,y,z,r,h,m,n=24)=>mesh(p,new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
const sph=(p,x,y,z,rx,ry,rz,m)=>{let o=mesh(p,new THREE.SphereGeometry(1,18,12),m,x,y,z);o.scale.set(rx,ry,rz);return o};
const mat=(color,shininess=8)=>new THREE.MeshPhongMaterial({color,shininess,specular:'#777068'});
const iron=mat('#383c42',35),brass=mat('#b69a60',48),rubber=mat('#29272a'),wood=mat('#815638'),leather=mat('#5f4030'),cream=mat('#dfd1af'),red=mat('#974b43',18),green=mat('#667c4a'),darkgreen=mat('#405e41'),grass=mat('#809661'),blue=mat('#8caeb7',30),white=mat('#eee5ca'),asphalt=mat('#a18a69');
function texture(base,kind,rx=1,ry=1){let cv=document.createElement('canvas');cv.width=cv.height=512;let ctx=cv.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,512,512);if(kind==='brick'){for(let y=0;y<512;y+=32)for(let x=-64;x<512;x+=64){let a=x+((y/32)%2)*32;ctx.fillStyle=['#a17a66','#b28a72','#bc987b','#98715e'][Math.floor(rand()*4)];ctx.fillRect(a+2,y+2,60,28)}}for(let i=0;i<22000;i++){ctx.fillStyle=rand()<.5?'rgba(26,18,10,.12)':'rgba(255,244,211,.10)';ctx.fillRect(rand()*512,rand()*512,1+rand()*3,1+rand()*2)}const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(rx,ry);map.anisotropy=8;return new THREE.MeshPhongMaterial({map,shininess:3});}
const dirt=texture('#b6a07c','dirt',18,3),turf=texture('#829362','grass',22,14),brick=texture('#a47d68','brick',4,4),track=texture('#b18569','dirt',18,4);
const beam=(p,a,z,r,m)=>{let A=new THREE.Vector3(...a),B=new THREE.Vector3(...z),d=B.clone().sub(A),o=mesh(p,new THREE.CylinderGeometry(r,r,d.length(),10),m,...A.add(B).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o};
function sign(p,text,x,y,z,w,h){let cv=document.createElement('canvas');cv.width=1024;cv.height=256;let ctx=cv.getContext('2d');ctx.fillStyle='#eee0b9';ctx.fillRect(0,0,1024,256);ctx.strokeStyle='#6b4832';ctx.lineWidth=14;ctx.strokeRect(12,12,1000,232);ctx.fillStyle='#473628';ctx.font='bold 100px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,512,132,960);let map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;let m=new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide});return mesh(p,new THREE.PlaneGeometry(w,h),m,x,y,z);}
const groups={road:G(scene,'road'),stadium:G(scene,'stadium'),boston:G(scene,'boston')};
const road=groups.road;b(road,0,-.18,0,120,.2,65,turf);b(road,0,-.07,0,110,.14,5.6,dirt);
for(let x=-48;x<=48;x+=2.6){b(road,x,.45,-3.8,.13,.9,.13,wood);b(road,x+1.3,.65,-3.8,2.65,.11,.08,wood);b(road,x+1.3,.31,-3.8,2.65,.08,.08,wood);}
for(let i=0;i<18;i++){let x=-40+i*4.8,z=-7-rand()*12,r=.9+rand()*.65;c(road,x,1.35,z,.12,2.7,wood,12);for(let j=0;j<4;j++)sph(road,x+(j%2-.5)*.8,2.6+j*.27,z+(j%3-.9)*.35,r,1.05,r*.9,j%2?green:darkgreen);}
for(let i=0;i<9;i++)sph(road,-55+i*14,-2,-37-rand()*12,12+rand()*5,8+rand()*4,12,green);
for(let i=0;i<6;i++){let x=-28+i*11;c(road,x,2.7,-5.5,.09,5.4,wood,12);b(road,x,4.88,-5.5,.95,.1,.13,wood);if(i<5)beam(road,[x,4.83,-5.5],[x+11,4.83,-5.5],.012,iron);}
for(let i=0;i<70;i++){let x=-35+rand()*70,z=(rand()<.5?-1:1)*(2.6+rand()*.8);sph(road,x,.01,z,.035+rand()*.08,.018,.05,asphalt);}
const car=G(road,'1904 automobile');b(car,0,.60,0,3.15,.15,1.38,iron);b(car,.75,.86,0,1.38,.54,1.04,red);b(car,.75,1.15,0,1.38,.10,1.08,red);b(car,1.46,.85,0,.10,.55,.99,brass);
for(let z=-.43;z<.45;z+=.085)b(car,1.52,.86,z,.04,.47,.035,iron);
b(car,-.60,.79,0,1.20,.36,1.20,red);b(car,-.65,1.02,0,1.16,.19,1.17,leather);b(car,-1.15,1.25,0,.16,.51,1.18,leather);
b(car,.05,.80,0,.36,.33,1.2,wood);b(car,.11,1.06,0,.35,.08,1.21,leather);
for(const z of [-.78,.78]){b(car,-.2,.53,z,1.50,.08,.30,wood);for(const x of [-1.1,1.06]){c(car,x,.52,0,.06,1.78,iron,12).rotation.x=Math.PI/2;}}
const wheels=[];for(const x of [-1.08,1.08])for(const z of [-.78,.78]){const w=G(car,'spoked-wheel');w.position.set(x,.49,z);let tire=mesh(w,new THREE.TorusGeometry(.415,.065,12,40),rubber);let rim=mesh(w,new THREE.TorusGeometry(.36,.035,8,36),wood);c(w,0,0,0,.09,.16,brass).rotation.x=Math.PI/2;for(let i=0;i<12;i++){let a=i*Math.PI/6;beam(w,[0,0,0],[.36*Math.cos(a),.36*Math.sin(a),0],.022,wood);}wheels.push(w);}
for(const z of [-.43,.43]){let lamp=c(car,1.32,1.14,z,.14,.18,brass);lamp.rotation.z=Math.PI/2;sph(car,1.43,1.14,z,.03,.105,.105,cream);}
beam(car,[.40,.75,.24],[.14,1.50,.24],.035,iron);let steering=mesh(car,new THREE.TorusGeometry(.18,.025,8,24),wood,.14,1.50,.24);steering.rotation.y=Math.PI/2;steering.rotation.x=.25;
const dust=G(road,'dust');const puffmat=new THREE.MeshBasicMaterial({color:'#dbc4a2',transparent:true,opacity:.18,depthWrite:false});const puffs=[];for(let i=0;i<9;i++){let o=sph(dust,0,0,0,.25,.19,.25,puffmat);o.userData.ndSkip=true;puffs.push(o);}
const smoke=G(road,'smoke');const smokemat=new THREE.MeshBasicMaterial({color:'#77736e',transparent:true,opacity:.22,depthWrite:false});const sm=[];for(let i=0;i<5;i++){let o=sph(smoke,0,0,0,.22,.24,.22,smokemat);o.userData.ndSkip=true;sm.push(o);}
function stadium(p,label){b(p,0,-.15,0,70,.2,38,turf);b(p,0,-.04,0,60,.13,5.9,track);for(let z of [-2.5,-1.15,.2,1.55,2.55])b(p,0,.036,z,60,.012,.034,cream);
for(let i=0;i<4;i++){let y=.33+i*.55,z=-4.1-i*.95;b(p,0,y,z,24,.6,1.0,wood);b(p,0,y+.34,z,24,.10,.72,cream);}
b(p,0,2.35,-8.4,24,.2,1.1,brick);for(let x=-11;x<12;x+=2.2)b(p,x,2.9,-8.2,.16,1.3,.16,iron);
for(let x=-12;x<=12;x+=3){b(p,x,3.6,-7.2,.12,2.9,.12,iron);beam(p,[x,5,-7.2],[x,4.5,-3.3],.09,iron);}
b(p,0,4.74,-5.25,25,.15,4.4,red);for(let i=0;i<36;i++){let x=-11.5+i*.66,z=-6.5-(i%3)*.65,y=1.8+(i%3)*.35;sph(p,x,y+.55,z,.16,.20,.14,cream);b(p,x,y+.22,z,.27,.39,.25,[green,red,iron,blue][i%4]);}
// Finish marker remains behind the action, never in front of the runner or camera.
for(const x of [-2.1,2.1])b(p,x,1.64,-2.86,.13,3.28,.15,white);
b(p,0,3.3,-2.86,4.35,.15,.18,white);sign(p,label,0,3.35,-2.73,3.65,.64);
b(p,0,.042,0,.10,.014,5.25,white);
for(let x=-7;x<=7;x+=1.2){b(p,x,.55,-3.05,.055,1.1,.055,white);b(p,x+.6,.82,-3.05,1.2,.06,.055,white);}
const ribbon=G(p,'finish ribbon');for(let i=0;i<12;i++)b(ribbon,0,1.06,-2.53+i*.46,.018,.09,.46,red);return ribbon;}
const ribbon=stadium(groups.stadium,'ST. LOUIS 1904');const br=stadium(groups.boston,'BOSTON 1905');
for(let i=0;i<8;i++){let x=-20+i*5,z=-13-(i%2)*2,h=4+i%3; b(groups.boston,x,h/2,z,4.4,h,3.4,brick);b(groups.boston,x,h+.13,z,4.7,.24,3.7,cream);for(let j=0;j<3;j++)for(let y=1.1;y<h-.4;y+=1.3){b(groups.boston,x-1.4+j*1.4,y,z+1.74,.65,.82,.06,cream);b(groups.boston,x-1.4+j*1.4,y,z+1.79,.49,.65,.03,blue);}}
function update(S,f){const w=worldAt(f),{s,u,t,carX,carZ,speed}=w;for(let k of Object.keys(groups))groups[k].visible=k===s.set;
car.visible=w.car;car.position.set(carX,.015*Math.sin(t*21)*Math.min(1,speed),carZ);wheels.forEach(o=>o.rotation.z=-t*speed*2.7);
dust.visible=w.car&&speed>.2;puffs.forEach((o,i)=>{let v=(t*.9+i/9)%1;o.position.set(carX-1.5-v*2.2,.12+v*.45,carZ+.15*Math.sin(i*2));o.scale.setScalar(.32+v*.55);});
smoke.visible=s.id==='breakdown'&&u>.24;sm.forEach((o,i)=>{let v=(t*.8+i/5)%1;o.position.set(carX+1.05-v*.3,1.2+v*1.6,carZ+.13*Math.sin(i*3));o.scale.setScalar(.17+v*.36);});
ribbon.visible=s.id==='finish'&&w.heroX<0;br.visible=s.id==='boston'&&w.heroX<0;
}
return {update};}
