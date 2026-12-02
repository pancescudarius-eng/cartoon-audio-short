import * as THREE from './lib/three.module.js';
import {worldAt} from './story.js';
export function buildEpisode(M,P,add,tbox,box,scene){
 let seed=1854;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
 const G=(p,n)=>{const a=new THREE.Group();a.name=n;p.add(a);return a};
 const m=(p,g,mat,x=0,y=0,z=0)=>add(g,mat,x,y,z,p);
 const b=(p,x,y,z,w,h,d,mat)=>m(p,box(w,h,d),mat,x,y,z);
 const c=(p,x,y,z,r,h,mat,n=24)=>m(p,new THREE.CylinderGeometry(r,r,h,n),mat,x,y,z);
 const sph=(p,x,y,z,rx,ry,rz,mat)=>{let o=m(p,new THREE.SphereGeometry(1,24,16),mat,x,y,z);o.scale.set(rx,ry,rz);return o};
 const col=(color,shininess=12)=>new THREE.MeshPhongMaterial({color,shininess,specular:'#7d776d'});
 const steel=col('#384954',52),brass=col('#ad8651',42),iron=col('#535c60',28),cream=col('#d8cbb1'),dark=col('#272e36'),glass=col('#8db6bc',48),green=col('#3e5e56'),red=col('#985444'),highlight=new THREE.MeshBasicMaterial({color:'#ffd572'});
 function tex(base,kind,rx=1,ry=1){const can=document.createElement('canvas');can.width=can.height=512;const ctx=can.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,512,512);
 if(kind==='wood'){for(let i=0;i<8;i++){const y=i*64;ctx.fillStyle=i%2?'#8f694c':'#a47b56';ctx.fillRect(0,y,512,62);ctx.fillStyle='#594637';ctx.fillRect(0,y+62,512,2);for(let j=0;j<18;j++){const v=y+rand()*62;ctx.strokeStyle='rgba(55,30,17,.14)';ctx.beginPath();ctx.moveTo(0,v);ctx.bezierCurveTo(160,v+rand()*5,360,v-rand()*5,512,v);ctx.stroke()}}}
 if(kind==='brick'){for(let y=0;y<512;y+=32)for(let x=-64;x<512;x+=64){let a=x+((y/32)%2)*32;ctx.fillStyle=['#a17a66','#b28a72','#bc987b','#98715e'][Math.floor(rand()*4)];ctx.fillRect(a+2,y+2,60,28);ctx.fillStyle='rgba(255,255,255,.13)';ctx.fillRect(a+3,y+3,58,2);}}
 for(let i=0;i<18000;i++){ctx.fillStyle=rand()<.5?'rgba(0,0,0,.09)':'rgba(255,255,255,.09)';ctx.fillRect(rand()*512,rand()*512,1+rand()*3,1+rand()*2)}
 const map=new THREE.CanvasTexture(can);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(rx,ry);map.anisotropy=8;return new THREE.MeshPhongMaterial({map,shininess:kind==='wood'?12:4,specular:'#38342e'});
 }
 const wood=tex('#997452','wood'),floor=tex('#967452','wood',12,10),brick=tex('#ad8972','brick',3,4),stone=tex('#c7bca9','stone',2,2);
 const beam=(p,a,z,r,mat)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...z),d=B.clone().sub(A);let o=m(p,new THREE.CylinderGeometry(r,r,d.length(),10),mat,...A.add(B).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o};
 const tube=(p,pts,r,mat)=>m(p,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(x=>new THREE.Vector3(...x))),36,r,8,false),mat);
 const groups={};for(const n of ['hall','work','detail','shop','city'])groups[n]=G(scene,n);
 const hall=groups.hall;
 // Continuous exhibition architecture: opaque distant wall, clerestory and iron gallery.
 b(hall,0,4.1,-13.1,16,8.2,.22,cream);
 for(let x=-7;x<=7;x+=1.4){b(hall,x,5.6,-12.91,1.19,4.6,.09,glass);b(hall,x,5.6,-12.83,.045,4.6,.08,green);}
 for(let y=3.4;y<=7.8;y+=1.1)b(hall,0,y,-12.8,15,.07,.08,green);
 for(const side of [-1,1]){b(hall,side*6.2,3.0,-5.5,1.6,.22,13,wood);b(hall,side*5.45,3.95,-5.5,.10,.10,13,brass);for(let z=-11.8;z<1;z+=.42)b(hall,side*5.45,3.48,z,.055,.9,.055,green);}

 b(hall,0,-.10,0,36,.2,28,floor);
 // Glazed Victorian exhibition hall: repeated iron trusses, mullions and galleries.
 for(let z=-12;z<=-3;z+=3){
  for(const x of [-7,-3.9,3.9,7]){c(hall,x,4.5,z,.12,9,green);c(hall,x,.19,z,.24,.35,brass);c(hall,x,4.5,z,.17,.19,brass);}
  let pts=[];for(let i=0;i<=12;i++){let a=Math.PI*i/12;pts.push([7*Math.cos(a),8.0+3*Math.sin(a),z]);}
  tube(hall,pts,.095,green);
  for(let i=0;i<pts.length;i++)beam(hall,pts[i],[pts[i][0],pts[i][1],z-3],.035,steel);
  for(let i=0;i<pts.length-1;i++){const A=pts[i],B=pts[i+1];beam(hall,A,B,.035,brass);}
  for(const x of [-7,7]){b(hall,x,2.3,z,.18,.17,3.0,brass);b(hall,x,4.5,z,.22,.21,3.0,green);}
 }
 const windowMat=new THREE.MeshPhongMaterial({color:'#b8d7e1',shininess:40,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide});
 for(let x=-6.5;x<=6.5;x+=1.3){let o=b(hall,x,5.3,-12.1,1.24,5.7,.05,windowMat);o.userData.ndSkip=true;b(hall,x,5.3,-12.0,.055,5.7,.06,green);}
 for(let y=2.5;y<8.5;y+=1.3)b(hall,0,y,-11.99,14,.06,.07,green);
 for(let x=-5.8;x<=5.8;x+=2.9){b(hall,x,1.0,-5.7,1.8,2.0,1.1,wood);b(hall,x,2.05,-5.7,2.0,.13,1.25,brass);for(let j=0;j<3;j++)b(hall,x-.58+j*.58,2.25,-5.7,.40,.30,.39,j%2?iron:cream);}
 for(let i=0;i<18;i++){let x=-6.8+(i%9)*1.7,z=-4.5-Math.floor(i/9)*3.1;const l=c(hall,x,3.5,z,.045,2.2,steel);sph(hall,x,2.44,z,.18,.18,.18,cream);}
 const ropeMat=col('#b28d60',5);
 function rope(p,x,y,z,h){const o=c(p,x,y,z,.035,1,ropeMat,12);o.scale.y=h;return o}
 function rig(p,{scale=1,detail=false}={}){
  const root=G(p,'lift-frame');root.scale.setScalar(scale);
  const xRail=1.48;
  for(let side of [-1,1]){let x=side*xRail;b(root,x,3.1,-.25,.23,6.2,.35,wood);b(root,x-side*.145,3.1,-.18,.065,6.0,.27,steel);
   for(let j=0;j<24;j++){const y=.2+j*.24;let o=b(root,x-side*.19,y,-.15,.18,.08,.28,iron);o.rotation.z=side*.15;}
   b(root,x,.07,0,.65,.14,.95,steel);for(let y of [.15,5.65]){b(root,x,y,-.25,.31,.16,.42,brass);for(let z of [-.42,-.08])sph(root,x,y+.095,z,.04,.025,.04,steel);}
  }
  b(root,0,6.12,-.25,3.35,.27,.39,wood);b(root,0,6.26,-.25,3.48,.10,.46,steel);
  for(let side of [-1,1])beam(root,[side*1.48,5.35,-.25],[side*.75,6.10,-.25],.055,iron);
  const wheel=c(root,0,5.94,0,.34,.15,steel,48);wheel.rotation.x=Math.PI/2;
  const hub=c(root,0,5.94,.09,.105,.05,brass);hub.rotation.x=Math.PI/2;
  for(let j=0;j<8;j++){const a=j*Math.PI/4;beam(root,[0,5.94,.115],[Math.cos(a)*.28,5.94+Math.sin(a)*.28,.115],.022,brass);}
  const cabin=G(root,'open-platform');
  b(cabin,0,0,0,2.50,.19,1.55,wood);b(cabin,0,-.095,0,2.63,.085,1.64,steel);
  for(let i=0;i<11;i++)b(cabin,-1.18+i*.235,.102,0,.012,.008,1.52,iron);
  for(let side of [-1,1]){b(cabin,side*1.17,1.11,-.52,.11,2.25,.12,steel);b(cabin,side*1.17,.54,-.54,.06,.07,.45,brass);b(cabin,side*1.17,.15,.25,.12,.12,.98,iron);}
  b(cabin,0,2.16,-.52,2.48,.18,.18,steel);
  // Tensioned bowed leaf spring: its ends engage the guide rails on release.
  const spring=G(cabin,'leaf-spring');
  const leaves=[];for(let j=0;j<19;j++){const o=b(spring,0,0,-.29,.155,.095,.34,j%2?iron:steel);leaves.push(o);}
  const shoes=[-1,1].map(side=>{const o=b(cabin,side*1.03,2.31,-.17,.22,.13,.30,brass);return o});
  const safetyMark=[-1,1].map(side=>{const o=c(cabin,side*1.24,2.31,-.005,.047,.045,brass,12);o.rotation.x=Math.PI/2;return o});
  const r1=rope(root,0,0,-.29,1),r2=rope(root,0,0,-.29,1);
  function set(h,rel,broken,phase=0){
   cabin.position.y=h;const span=1.03+.23*rel,arch=.23*(1-rel);
   leaves.forEach((o,j)=>{let k=j/9-1;o.position.set(k*span,2.31+arch*(1-k*k),-.29);o.rotation.z=Math.atan(-2*arch*k/span);});
   shoes.forEach((o,i)=>{const side=i===0?-1:1;o.position.x=side*span;});safetyMark.forEach(o=>o.visible=detail&&rel>.85);
   const top=5.75,bot=h+2.32+arch;
   const length=Math.max(.04,top-bot);r1.visible=true;r2.visible=broken;
   if(!broken){r1.position.set(0,(top+bot)*.5,-.29);r1.scale.y=length;r1.rotation.z=0;}
   else{let cut=top-.38;r1.position.set(.03,(top+cut)*.5,-.29);r1.scale.y=top-cut;r1.rotation.z=.10*Math.sin(phase*8);
     const low=Math.max(.08,length-.47);r2.scale.y=low;r2.position.set(.21,bot+low*.5-.07,-.29);r2.rotation.z=-.29+.10*Math.sin(phase*7);}
  }
  return {root,cabin,set,wheel};
 }
 const hero=rig(hall);
 // Bolted base plates and diagonal braces make the demonstration a supported machine.
 for(const side of [-1,1]){b(hall,side*1.48,.055,-.25,.78,.11,1.18,iron);for(const z of [-.68,.18]){c(hall,side*1.48,.13,z,.065,.07,brass,6);}beam(hall,[side*1.48,.15,-1.65],[side*1.48,2.1,-.25],.075,iron);}

 // Separate cinematic insert of the demonstration's rope and iron cutting tool.
 // The insert is illustrative, not a reconstruction of a particular historical tool.
 const insert=G(hall,'rope-cut-insert');insert.position.set(0,5.46,-.26);
 const steelBlade=col('#a6b0b3',65),handleMat=col('#82553c',12);
 const cutters=G(insert,'cutters');cutters.position.set(.66,0,.12);
 const blades=[-1,1].map(side=>{const g=G(cutters,'moving-jaw');
  const shape=new THREE.Shape();shape.moveTo(.10,side*.025);shape.lineTo(-.64,side*.04);shape.quadraticCurveTo(-.83,side*.085,-.82,side*.17);shape.lineTo(-.24,side*.17);shape.lineTo(.10,side*.075);shape.closePath();
  const blade=m(g,new THREE.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1}),steelBlade,0,0,-.022);
  b(g,.29,side*.08,0,.49,.115,.10,handleMat);sph(g,.52,side*.08,0,.07,.07,.06,handleMat);
  return g;});
 const pivot=c(cutters,0,0,0,.058,.075,brass,24);pivot.rotation.x=Math.PI/2;
 // Rope insert is more legible than the distant rig's short hanging section.
 const upper=rope(insert,0,.29,0,.58),lower=rope(insert,0,-.30,0,.60);
 const fibers=[];for(let i=0;i<8;i++){const a=i*Math.PI/4;const o=beam(insert,[.025*Math.cos(a),.02,.025*Math.sin(a)],[.08*Math.cos(a),-.065,.08*Math.sin(a)],.006,ropeMat);fibers.push(o);}
 insert.visible=false;
 const work=groups.work;b(work,0,-.09,0,15,.18,14,floor);b(work,0,3,-4.5,15,6,.24,brick);for(let i=-6;i<=6;i+=3){b(work,i,3,-4.32,.15,6,.23,wood);b(work,i,5.8,-1.9,.18,.25,5.3,wood);}
 for(let x of [-4,0,4]){b(work,x,3.6,-4.31,2.3,1.9,.07,cream);b(work,x,3.6,-4.24,2.12,1.72,.05,glass);b(work,x,3.6,-4.18,.055,1.75,.04,wood);b(work,x,3.6,-4.18,2.1,.055,.04,wood);}
 const freight=G(work,'freight-hoist');freight.position.set(0,0,-.55);for(let x of [-1.45,1.45])b(freight,x,2.7,0,.23,5.4,.28,wood);b(freight,0,5.35,0,3.2,.24,.32,wood);const crate=G(freight,'cargo');b(crate,0,.12,0,2.4,.21,1.3,wood);for(let j=0;j<3;j++){const x=-.72+j*.72;b(crate,x,.58,0,.63,.77,.71,wood);for(let side of [-1,1])b(crate,x+side*.27,.58,.36,.065,.75,.035,iron);}const freightRope=rope(freight,0,3,0,3);
 for(let x of [-3.6,3.6]){b(work,x,.8,-2.8,2.0,.13,.9,wood);for(let z of [-2.4,-3.2])b(work,x,.4,z,.13,.8,.13,steel);for(let i=0;i<4;i++)b(work,x-.6+i*.4,.99,-2.8,.27,.24,.3,iron);}
 const detail=groups.detail;b(detail,0,-.1,0,15,.2,15,floor);b(detail,0,3,-4.5,15,6,.25,brick);for(let x=-6;x<=6;x+=3)b(detail,x,3,-4.35,.16,6,.18,wood);for(const x of [-3.6,3.6]){b(detail,x,3.6,-4.22,2.3,1.9,.09,cream);b(detail,x,3.6,-4.15,2.12,1.72,.05,glass);b(detail,x,3.6,-4.10,.06,1.72,.06,wood);b(detail,x,3.6,-4.10,2.12,.06,.06,wood);}
 // Schematic model is scaled and translated so the spring is the visual focal point.
 const demo=rig(detail,{scale:1,detail:true});demo.root.position.y=-1.05;
 const shop=groups.shop;b(shop,0,-.09,0,16,.18,14,stone);b(shop,0,3.5,-3.8,16,7,.25,brick);for(let x of [-3.8,3.8]){b(shop,x,2.3,-3.4,2.4,3.8,.18,wood);for(let j=0;j<4;j++){b(shop,x,.65+j*.86,-3.15,2.2,.10,.68,wood);for(let i=0;i<4;i++)b(shop,x-.78+i*.52,.91+j*.86,-3.14,.36,.4,.32,[cream,green,red,brass][(i+j)%4]);}}
 const passenger=G(shop,'passenger-lift');b(passenger,0,.08,-.3,2.1,.16,1.6,wood);for(let x of [-1,1])b(passenger,x,1.2,-.8,.12,2.4,.12,brass);b(passenger,0,2.42,-.3,2.2,.22,1.65,wood);for(let i=0;i<10;i++)b(passenger,-.95+i*.21,1.27,-.99,.035,2.2,.035,brass);
 const door=[-1,1].map(side=>{const g=G(passenger);for(let i=0;i<6;i++)b(g,side*(.10+i*.16),1.25,.53,.035,2.19,.035,brass);b(g,side*.5,2.34,.53,.96,.08,.08,wood);b(g,side*.5,.17,.53,.96,.08,.08,wood);return g;});
 const city=groups.city;b(city,0,-.10,0,80,.2,50,stone);
 for(let i=0;i<12;i++){let x=-20+i*3.65,z=-5-(i%3)*3.5;const height=4+(i%5)*2.1+(i===5?9:0),fac=G(city,'masonry-tower');fac.position.set(x,0,z);b(fac,0,height*.5,0,3.25,height,2.9,brick);b(fac,0,height+.05,0,3.5,.20,3.2,cream);
 for(let y=1.3;y<height-.4;y+=1.35){for(let j=0;j<3;j++){let xx=-1.02+j*1.02;b(fac,xx,y,1.46,.63,.87,.07,cream);b(fac,xx,y,1.51,.49,.73,.04,glass);b(fac,xx,y-.42,1.56,.74,.08,.18,stone);}if(Math.round(y)%3===0)b(fac,0,y-.62,1.48,3.35,.08,.12,cream);}
 if(i===5){b(fac,0,height+.55,0,2.6,1.0,brick);b(fac,0,height+1.4,0,1.8,.75,brick);c(fac,0,height+2.35,0,.075,1.2,brass);}
 }
 function update(S,f){const w=worldAt(f),{s,u,t,h,release,broken}=w;for(let k of Object.keys(groups))groups[k].visible=k===s.set;
 hero.set(h,release,broken,t);hero.wheel.rotation.z=t*(s.id==='rise'?1.7:.03);
 insert.visible=s.id==='cut';if(insert.visible){
   const a=Math.max(0,Math.min(1,(u-.32)/.50)),k=a*a*(3-2*a);
   cutters.position.x=.90-.24*k;blades.forEach((g,i)=>g.rotation.z=(i===0?1:-1)*(.38*(1-k)+.012));
   upper.position.set(0,.29,0);lower.position.set(broken?.12*Math.sin(u*10):0,-.30-(broken?.25*(u-.82)/.18:0),0);lower.rotation.z=broken?.24:0;
   fibers.forEach(o=>o.visible=broken);
 }
 crate.visible=s.id==='cargo'||s.id==='worry';crate.position.y=s.id==='cargo'?.2+1.25*Math.sin(u*Math.PI*.5):1.45;freightRope.position.y=(5.2+crate.position.y+.9)/2;freightRope.scale.y=Math.max(.1,5.2-crate.position.y-.9);freightRope.visible=s.id==='cargo'||s.id==='worry';freight.visible=s.id==='cargo'||s.id==='worry';
 demo.set(.75-.13*release,release,broken,t);
 if(s.set==='shop'){let k=Math.sin(Math.PI*Math.min(1,u*1.4));door.forEach((g,i)=>g.position.x=(i===0?-1:1)*.86*k);}
 }
 return {update};
}