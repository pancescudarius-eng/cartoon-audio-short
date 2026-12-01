import * as THREE from './lib/three.module.js';
import {worldAt} from './story.js';
export function buildEpisode(M,P,add,tbox,box,scene){
let seed=4351;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
const group=(p,n)=>{let g=new THREE.Group();g.name=n;p.add(g);return g};
const mesh=(p,g,m,x=0,y=0,z=0)=>add(g,m,x,y,z,p);
const cub=(p,x,y,z,w,h,d,m)=>mesh(p,box(w,h,d),m,x,y,z);
const cyl=(p,x,y,z,r,h,m,n=64)=>mesh(p,new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
const ring=(p,x,y,z,ro,ri,h,m,n=64)=>{let s=new THREE.Shape();s.absarc(0,0,ro,0,Math.PI*2,false);let hole=new THREE.Path();hole.absarc(0,0,ri,0,Math.PI*2,true);s.holes.push(hole);let o=mesh(p,new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:n}),m,x,y,z);o.rotation.x=-Math.PI/2;return o};
const color=(c,sh=8)=>new THREE.MeshPhongMaterial({color:c,shininess:sh,specular:'#41444b'});
function texture(base,kind){let c=document.createElement('canvas');c.width=c.height=512;let x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,512,512);if(kind==='brick'){for(let y=0;y<512;y+=32){for(let j=-64;j<512;j+=64){let a=j+((y/32)%2)*32;x.fillStyle=['#a88f7e','#b89f8b','#a38b7d','#c3aa96'][Math.floor(rng()*4)];x.fillRect(a+2,y+2,60,28);x.fillStyle='rgba(255,255,255,.13)';x.fillRect(a+3,y+3,58,2);}}}
for(let i=0;i<22000;i++){x.fillStyle=rng()>.55?'rgba(255,255,255,.12)':'rgba(0,0,0,.13)';x.fillRect(rng()*512,rng()*512,1+rng()*3,1+rng()*2)}if(kind==='metal'){for(let i=0;i<100;i++){x.strokeStyle='rgba(195,167,134,.16)';x.beginPath();let a=rng()*512,b=rng()*512;x.moveTo(a,b);x.lineTo(a+12+rng()*35,b+3+rng()*8);x.stroke()}}
let tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=8;return tex;}
const mat=(base,kind,rx=1,ry=1)=>{let map=texture(base,kind);map.repeat.set(rx,ry);return new THREE.MeshPhongMaterial({map,shininess:kind==='metal'?22:3,specular:kind==='metal'?'#77706b':'#242424'})};
const road=mat('#59646b','asphalt',5,5), concrete=mat('#b9bbb4','stone',2,2), brick=mat('#8d7a70','brick',2,2), iron=mat('#515960','metal'), ironEdge=color('#343d45',28), rust=color('#8a644c',10), white=color('#e9e9da'),glass=color('#355d75',45), yellow=color('#edb646',18),red=color('#b75241'), green=color('#3d806f'),dark=color('#212a34'),gold=color('#f0b858'),soil=mat('#806f59','soil',2,2);
const groups={};for(const n of ['street','studio','square','round','shaft'])groups[n]=group(scene,n);
const beam=(p,a,b,r,m)=>{let v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),d=w.clone().sub(v);let o=mesh(p,new THREE.CylinderGeometry(r,r,d.length(),10),m,...v.add(w).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o};
function lid(p,kind='round',size=1.48){let g=group(p,kind+'-lid'),r=size/2; if(kind==='round'){cyl(g,0,0,0,r,.12,iron,96);cyl(g,0,.035,0,r*.95,.075,iron,96);ring(g,0,.075,0,r*.96,r*.90,.022,ironEdge);ring(g,0,.079,0,r*.72,r*.69,.018,ironEdge);
for(let i=0;i<24;i++){let a=i*Math.PI/12;let o=cub(g,Math.cos(a)*r*.82,.086,Math.sin(a)*r*.82,.075,.025,.17,ironEdge);o.rotation.y=-a;}
for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){let x=a*.105,z=b*.105;if(Math.hypot(x,z)<r*.62){let o=cub(g,x,.083,z,.066,.023,.024,ironEdge);o.rotation.y=(a+b)%2?Math.PI/4:-Math.PI/4}}
for(let s of [-1,1])cub(g,s*.41,.085,0,.16,.022,.045,dark);
}else{let w=kind==='rectangle'?size*1.18:size,d=kind==='rectangle'?size*.77:size;if(kind==='hex'){cyl(g,0,0,0,r,.12,iron,6);for(let i=0;i<6;i++)cub(g,Math.cos(i*Math.PI/3)*r*.6,.08,Math.sin(i*Math.PI/3)*r*.6,.10,.03,.20,ironEdge);}else{cub(g,0,0,0,w,.12,d,iron);for(let s of [-1,1]){cub(g,s*(w/2-.055),.077,0,.035,.025,d-.1,ironEdge);cub(g,0,.077,s*(d/2-.055),w-.1,.025,.035,ironEdge)}for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){let x=i*.108,z=j*.108;if(Math.abs(x)<w*.4&&Math.abs(z)<d*.4){let a=cub(g,x,.08,z,.07,.022,.024,ironEdge);a.rotation.y=(i+j)%2?Math.PI/4:-Math.PI/4}}}}
return g;}
function squareFrame(p,outer=1.65,inner=1.30,y=0){let a=(outer-inner)/2;for(let s of [-1,1]){cub(p,s*(inner/2+a/2),y,0,a,.13,outer,ironEdge);cub(p,0,y,s*(inner/2+a/2),inner,.13,a,ironEdge)}}
function roadAround(p,kind='round',w=6,d=6){if(kind==='round'){
let s=new THREE.Shape();s.moveTo(-w/2,-d/2);s.lineTo(w/2,-d/2);s.lineTo(w/2,d/2);s.lineTo(-w/2,d/2);s.closePath();let h=new THREE.Path();h.absarc(0,0,.75,0,Math.PI*2,true);s.holes.push(h);let a=mesh(p,new THREE.ExtrudeGeometry(s,{depth:.20,curveSegments:48,bevelEnabled:false}),road,0,-.20,0);a.rotation.x=-Math.PI/2;ring(p,0,-.08,0,.79,.64,.12,ironEdge);ring(p,0,-.11,0,.66,.60,.12,rust);
}else{let r=.83;for(let s of [-1,1]){cub(p,s*(w/2+r)/2,-.10,0,w/2-r,.20,d,concrete);cub(p,0,-.10,s*(d/2+r)/2,2*r,.20,d/2-r,concrete)}squareFrame(p,1.66,1.30,0)}}
function shaftWalls(p,round,cut=false){if(round){for(let i=0;i<32;i++){let a=i*2*Math.PI/32;if(cut&&Math.sin(a)>.05)continue;let o=cub(p,Math.cos(a)*.74,-1.65,Math.sin(a)*.74,.19,3.2,.19,brick);o.rotation.y=-a;} }else{cub(p,-.77,-1.65,0,.18,3.2,1.7,brick);cub(p,.77,-1.65,0,.18,3.2,1.7,brick);cub(p,0,-1.65,-.77,1.55,3.2,.18,brick);if(!cut)cub(p,0,-1.65,.77,1.55,3.2,.18,brick)}cub(p,0,-3.25,0,1.66,.15,1.66,dark);for(let i=0;i<11;i++){let y=-.35-i*.26;beam(p,[-.28,y,-.55],[.28,y,-.55],.024,rust)}}
const street=groups.street;roadAround(street,'round',22,13);shaftWalls(street,true);
const streetLid=lid(street);streetLid.position.y=.075;
for(let side of [-1,1]){cub(street,0,.02,side*4.6,23,.18,2.5,concrete);cub(street,0,.04,side*3.35,23,.23,.18,white);for(let j=-11;j<12;j++){cub(street,j,.124,side*4.6,.018,.006,2.35,ironEdge)}}
for(let x=-10;x<=10;x+=3.0){if(Math.abs(x)>1.2)cub(street,x,.007,2.15,1.25,.012,.09,white)}
// Street furniture and paving detail, deliberately kept off the camera corridor.
const paving=color('#989b95'),trim=color('#696e6d'),roadWear=color('#747c80');
for(const side of [-1,1]){
 for(let j=-10;j<=10;j++){cub(street,j,.119,side*4.62,.016,.004,2.15,trim);cub(street,j,.128,side*3.35,.96,.024,.17,paving);}
 for(const x of [-7,-2.8,3.8,8.0]){cub(street,x,.012,side*3.18,.53,.025,.22,ironEdge);for(let i=0;i<7;i++)cub(street,x-.21+i*.07,.027,side*3.18,.025,.009,.17,trim);}
}
for(let i=0;i<14;i++){let x=-9+rng()*18,z=-2.9+rng()*5.8;if(Math.hypot(x,z)<1.15)continue;let o=cub(street,x,.002,z,.13+rng()*.30,.003,.012,roadWear);o.rotation.y=rng()*Math.PI;}
for(let x=-9.5;x<-5.4;x+=.7)cub(street,x,.009,0,.32,.014,5.2,white);
for(const x of [-5.6,5.4]){cyl(street,x,.39,-3.85,.14,.56,ironEdge,24);cyl(street,x,.69,-3.85,.17,.045,paving,24);for(let j=0;j<10;j++){const a=j*Math.PI/5;cub(street,x+.143*Math.cos(a),.40,-3.85+.143*Math.sin(a),.022,.45,.022,trim)}}

// Detailed original architectural facades: recessed windows, sills, pilasters, brick seams, cornices and awnings.
for(let i=0;i<8;i++){let x=-13.6+i*3.55,z=-6.1,h=4.2+(i%3)*.65;let facade=mat(['#b9a58f','#d2b496','#9dadad','#cc9f83'][i%4],'brick',1,2);cub(street,x,h/2,z,3.42,h,1.6,facade);cub(street,x,h+.07,z,3.55,.18,1.78,white);for(let j=0;j<2;j++)for(let k=0;k<2;k++){let xx=x+(j-.5)*1.46,yy=2.15+k*1.32;cub(street,xx,yy,z+.815,.85,.99,.075,white);cub(street,xx,yy,z+.865,.69,.83,.045,glass);cub(street,xx,yy,z+.9,.045,.84,.025,white);cub(street,xx,yy-.47,z+.92,.98,.08,.22,concrete)}cub(street,x,.85,z+.85,.84,1.53,.1,dark);cub(street,x,1.65,z+.97,1.72,.15,.46,i%2?green:red);for(let j=0;j<5;j++)cub(street,x-.68+j*.34,1.56,z+1.16,.16,.075,.16,white);for(let s of [-1,1])cub(street,x+s*1.58,h/2,z+.85,.12,h,.12,concrete);}
for(let i=-2;i<=2;i++){let x=i*4.7;beam(street,[x,.14,-3.7],[x,2.8,-3.7],.047,ironEdge);beam(street,[x,2.8,-3.7],[x,2.8,-3.35],.036,ironEdge);cub(street,x,2.78,-3.3,.28,.14,.22,white);cyl(street,x,.17,-3.7,.12,.19,ironEdge,16);}
function car(p,paint){let g=group(p,'delivery-car');cub(g,0,.42,0,2.0,.44,.92,paint);cub(g,-.13,.77,0,1.04,.43,.83,paint);cub(g,-.13,.79,.429,.83,.31,.035,glass);cub(g,-.13,.79,-.429,.83,.31,.035,glass);cub(g,-.13,.79,.46,.045,.31,.02,paint);for(let x of [-.68,.68])for(let s of [-1,1]){let w=cyl(g,x,.25,s*.43,.24,.15,dark,28);w.rotation.x=Math.PI/2;let hub=cyl(g,x,.25,s*.515,.12,.025,iron,24);hub.rotation.x=Math.PI/2}for(let s of [-1,1]){cub(g,1.02,.47,s*.29,.055,.14,.20,white);cub(g,-1.02,.47,s*.29,.055,.13,.20,red)}cub(g,1.04,.29,0,.08,.11,.93,ironEdge);return g;}
const carA=car(street,green),carB=car(street,red);
const rollLid=lid(street);
const studio=groups.studio;cub(studio,0,-.08,0,14,.15,14,concrete);const table=group(studio,'exhibit-table');cub(table,0,.68,0,3.3,.14,2.75,mat('#7e949b','stone'));for(let x of [-1.4,1.4])for(let z of [-1.1,1.1])cub(table,x,.31,z,.14,.66,.14,ironEdge);
const back=mat('#bac9ca','stone',2,2);cub(studio,0,2.35,-3.6,14,4.7,.18,back);for(let j=0;j<3;j++){cub(studio,-2.1,1.1+j*.68,-3.25,2.5,.1,.48,ironEdge);for(let i=0;i<4;i++)cub(studio,-3.06+i*.57,1.35+j*.68,-3.24,.32,.36,.33,i%2?concrete:ironEdge);}for(let x of [-.3,2.1]){cub(studio,x,2.75,-3.46,1.7,1.35,.08,white);cub(studio,x,2.75,-3.39,1.55,1.20,.04,glass);cub(studio,x,2.75,-3.36,.055,1.19,.025,white);}
const display=[lid(studio,'square',1.22),lid(studio,'rectangle',1.18),lid(studio,'hex',1.34),lid(studio,'round',1.45)];display.forEach((g,i)=>g.position.set(0,.82,0));
const square=groups.square;roadAround(square,'square',6,6);shaftWalls(square,false);const sq=lid(square,'square',1.48);sq.rotation.order='YXZ';
const shaft=groups.shaft; // sectional demonstrator: open camera-facing wall, platform halves
shaftWalls(shaft,false,true);cub(shaft,-1.58,-.12,0,1.62,.24,1.75,soil);cub(shaft,1.58,-.12,0,1.62,.24,1.75,soil);cub(shaft,0,-.12,-1.45,4.6,.24,1.4,soil);squareFrame(shaft,1.66,1.30,0);const sunk=lid(shaft,'square',1.48);sunk.position.set(0,-2.99,0);sunk.rotation.set(.16,.78,.1);
const round=groups.round;roadAround(round,'round',6,6);shaftWalls(round,true);const rd=lid(round);
const guide=group(round,'diameter-demo');beam(guide,[-.74,.18,0],[.74,.18,0],.024,gold);for(let s of [-1,1]){let x=s*.74;beam(guide,[x,.18,0],[x-s*.12,.18,.07],.022,gold);beam(guide,[x,.18,0],[x-s*.12,.18,-.07],.022,gold);}
const measure=group(round,'opening-and-cover-comparison');const measureC=new THREE.MeshBasicMaterial({color:'#69d8ed'});const measureG=new THREE.MeshBasicMaterial({color:'#ffd05b'});ring(measure,0,.186,0,.646,.627,.006,measureC,64);ring(measure,0,.19,0,.747,.730,.006,measureG,64);
const guidesq=group(square,'diagonal-demo');beam(guidesq,[-.63,.15,-.63],[.63,.15,.63],.024,gold);
function smooth(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function update(S,f){const {s,u,t}=worldAt(f);for(const n of Object.keys(groups))groups[n].visible=n===s.set;
streetLid.visible=s.id!=='roll';streetLid.position.set(0,.075,0);streetLid.rotation.set(0,t*.12,0);rollLid.visible=s.id==='roll';let x=-1.65+3.1*smooth((t-45.5)/2.25);rollLid.position.set(x,.76,.28);rollLid.rotation.set(Math.PI/2,0,-(x+1.65)/.74);
if(s.id==='fit'){let k=smooth((t-48.1)/1.3);streetLid.position.y=.075+.7*(1-k);streetLid.rotation.set((1-k)*1.3,(1-k)*1.8,0)}
carA.visible=s.id==='city'||s.id==='traffic';carB.visible=s.id==='city';carA.position.set(-11+((t*3.1)%22),.02,-2.1);carB.position.set(11-((t*2.3+6)%22),.02,2.6);carB.rotation.y=Math.PI;
display.forEach((o,i)=>{o.visible=s.id==='strong'?i===3:(t<18.12?i===0:t<19.29?i===1:i===2);o.rotation.y=t*.27;o.position.y=.83+.17*Math.sin(Math.PI*smooth(u))});
let tilt=smooth((t-24.0)/2.3),fall=smooth((t-27.55)/1.42);sq.position.set(0,.075+.80*tilt-3.65*fall,0);sq.rotation.set(tilt*Math.PI/2,Math.PI/4*tilt,0);sq.visible=s.id==='problem'||s.id==='tilt';if(s.id==='problem'){sq.position.y=.075;sq.rotation.set(0,0,0)}guidesq.visible=s.id==='tilt'&&t>25.55&&t<27.6;
rd.position.set(0,.075,0);rd.rotation.set(0,0,0);if(s.id==='pivot'){rd.position.y=.08+.64*(1-smooth(u));rd.rotation.y=u*1.5}else if(s.id==='rotate'){let a=Math.sin(Math.PI*u)*1.35;rd.rotation.set(a,u*3,0);rd.position.y=.075+.75*Math.sin(a)}guide.visible=s.id==='proof';measure.visible=s.id==='proof';if(s.id==='proof'){rd.rotation.y=u*Math.PI;guide.rotation.y=u*Math.PI;}
}
return{update};
}