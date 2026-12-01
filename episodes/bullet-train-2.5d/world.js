import * as THREE from './lib/three.module.js';
import {worldAt} from './story.js';
export function buildEpisode(M,P,add,tbox,box,scene,glowTexture){
 const groups={};const mat=(color)=>new THREE.MeshToonMaterial({color,gradientMap:M.wood.gradientMap});
 const palette={steel:mat('#aeb8bf'),white:mat('#eae8df'),blue:mat('#226fa1'),glass:mat('#263e54'),black:mat('#22252e'),stone:mat('#969998'),grass:mat('#6a9857'),sand:mat('#d6b782'),water:mat('#429aab'),pink:mat('#efb6c8'),trunk:mat('#725345'),orange:mat('#ef9639'),teal:mat('#1985b5'),belly:mat('#ffad48'),dark:mat('#222f3b'),paper:mat('#f9efcc'),red:mat('#cf594c'),leaf:mat('#7aab60'),snow:mat('#f4f3e7')};
 const group=(parent,name)=>{const g=new THREE.Group();g.name=name||'';parent.add(g);return g};
 const mesh=(g,geo,m,x=0,y=0,z=0)=>add(geo,m,x,y,z,g);
 const cub=(g,x,y,z,w,h,d,m)=>mesh(g,box(w,h,d),m,x,y,z);
 const sph=(g,x,y,z,rx,ry,rz,m,n=12)=>{const a=mesh(g,new THREE.SphereGeometry(1,n,8),m,x,y,z);a.scale.set(rx,ry,rz);return a};
 const ground=(g,w,d,m,y=-.06)=>cub(g,0,y,0,w,.12,d,m);
 const cylinder=(g,x,y,z,r,h,m,n=12)=>mesh(g,new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
 const ring=(g,x,y,z,r,t,m)=>{const a=mesh(g,new THREE.TorusGeometry(r,t,5,36),m,x,y,z);a.rotation.y=Math.PI/2;return a};
 const plane=(g,x,y,z,w,h,m)=>mesh(g,new THREE.PlaneGeometry(w,h),m,x,y,z);
 let seed=942;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296};
 function tree(g,x,z,size=1,pink=false){const tr=group(g);tr.position.set(x,0,z);tr.scale.setScalar(size);
  cylinder(tr,0,.8,0,.11,1.6,palette.trunk);
  for(let i=0;i<5;i++){const ang=i*2.4;sph(tr,Math.cos(ang)*.42,1.6+random()*.5,Math.sin(ang)*.42,.65,.6,.65,pink?palette.pink:palette.leaf)}
  return tr;
 }
 function house(g,x,z){const h=group(g);h.position.set(x,0,z);cub(h,0,.75,0,2.3,1.5,1.9,palette.paper);const roof=mesh(h,new THREE.CylinderGeometry(0,1.75,1,4),palette.dark,0,1.95,0);roof.rotation.y=Math.PI/4;roof.scale.z=.82; cub(h,.4,.55,.96,.53,1.05,.05,palette.trunk);cub(h,-.55,.95,.97,.55,.5,.06,palette.glass);for(let i=0;i<3;i++)cub(h,-.74+i*.18,.95,1,.04,.5,.04,palette.paper)}
 function landscape(g){ground(g,130,100,M.grass);for(let i=0;i<14;i++){const x=-50+i*8,z=-23-random()*15; sph(g,x,-2,z,7+random()*5,5+random()*7,7,palette.grass)}
  const mountain=mesh(g,new THREE.ConeGeometry(16,25,24),mat('#6d8d9f'),-10,9,-45);
  mesh(g,new THREE.ConeGeometry(6.7,10.4,24),palette.snow,-10,16.3,-45);
  for(let i=0;i<13;i++)tree(g,-21+i*3,-5-random()*6,.75+random()*.7,i%3===0);
  for(let i=0;i<4;i++)house(g,7+i*3.1,-12-i%2*2);
 }
 // Closed elliptical loft. Profile pairs [x,rY,rZ], oriented along X.
 function loft(profile){
  const n=20,vertices=[],indices=[];
  for(const [x,ry,rz] of profile)for(let k=0;k<n;k++){const a=k/n*2*Math.PI;vertices.push(x,1.05+ry*Math.sin(a),rz*Math.cos(a))}
  for(let j=0;j<profile.length-1;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n,c=(j+1)*n+k,d=(j+1)*n+(k+1)%n;indices.push(a,b,c,b,d,c)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();return geo;
 }
 function train(parent,long=false,mini=false){
  const g=group(parent);const nose=long?3.5:1.5;
  const profile=[[-5,.01,.01],[-4.92,.76,.72],[-.5,.76,.72],[0,.74,.71],[nose*.32,.56,.58],[nose*.68,.28,.37],[nose*.90,.12,.17],[nose,.015,.025]];
  const shell=palette.white.clone();shell.side=THREE.DoubleSide;mesh(g,loft(profile),shell);
  for(const sign of [-1,1]){
   cub(g,-2.6,.95,sign*.69,4.4,.16,.055,palette.blue);
   for(let i=0;i<6;i++)cub(g,-4.47+i*.62,1.39,sign*.645,.43,.32,.08,palette.glass);
   const screen=sph(g,.04,1.57,sign*.4,.66,.23,.26,palette.glass);screen.rotation.z=-.2;
   sph(g,nose*.62,1.11,sign*.31,.31,.095,.075,palette.paper);
  }
  for(const x of [-4,-1]){cub(g,x,.24,0,.7,.25,1.12,palette.black);for(const z of [-.61,.61]){const wheel=cylinder(g,x,.24,z,.26,.12,palette.dark);wheel.rotation.x=Math.PI/2}}
  if(!mini)for(let car=1;car<=2;car++){const x=-5-5.0*car;const c=group(g);c.position.x=x+2.5;
   mesh(c,loft([[-2.5,.02,.02],[-2.4,.76,.72],[2.4,.76,.72],[2.5,.02,.02]]),shell);
   for(const z of [-.69,.69]){cub(c,0,.95,z,4.6,.16,.05,palette.blue);for(let j=0;j<7;j++)cub(c,-1.95+j*.65,1.39,z,.43,.32,.07,palette.glass)}
   cub(c,0,.25,0,4,.22,1.05,palette.dark);
  }
  return g;
 }
 function bird(g){const root=group(g);sph(root,0,0,0,.48,.28,.29,palette.teal);sph(root,.04,-.13,0,.38,.20,.25,palette.belly);
  sph(root,.38,.17,0,.28,.28,.26,palette.teal);sph(root,.43,.04,0,.22,.15,.23,palette.orange);
  for(const z of [-.22,.22]){sph(root,.47,.23,z,.07,.08,.04,palette.black);sph(root,.49,.25,z*1.04,.022,.024,.015,palette.white)}
  const b=mesh(root,new THREE.ConeGeometry(.115,.62,12),palette.dark,.79,.11,0);b.rotation.z=-Math.PI/2;
  const tail=mesh(root,new THREE.ConeGeometry(.15,.55,10),palette.teal,-.52,-.035,0);tail.rotation.z=Math.PI/2;
  const wings=[];for(const s of [-1,1]){const w=group(root);w.position.set(-.05,.09,s*.18);
   const feather=sph(w,-.12,0,s*.33,.38,.08,.49,palette.teal);feather.rotation.y=s*.25;
   for(let i=0;i<4;i++)sph(w,-.22-i*.075,-.025,s*(.42+i*.08),.21,.04,.11,palette.blue);
   wings.push(w)}
  root.userData.wings=wings;return root;
 }
 function moveBird(b,w){b.position.set(...w.bird);b.rotation.z=w.pitch;b.userData.wings.forEach((v,i)=>v.rotation.x=(i===0?-1:1)*w.flap)}
 const rail=groups.rail=group(scene,'rail');landscape(rail);
 cub(rail,0,.02,0,100,.18,2.7,M.stone);for(let i=-38;i<=38;i++)cub(rail,i*.65,.12,0,.18,.13,2.22,M.beam);
 for(const z of [-.78,.78])cub(rail,0,.23,z,100,.14,.12,palette.steel);
 for(let i=0;i<9;i++){const x=-27+i*7;cylinder(rail,x,2.5,-2.0,.07,5,palette.steel);cub(rail,x,4.7,-.9,.10,.10,2.3,palette.steel)}
 cub(rail,0,4.7,0,95,.04,.04,palette.dark);
 // Tunnel portal: actual segmented arch with open bore, long dark lining.
 const portalX=-5.3, archR=2.3, cy=1.05;
 for(let j=0;j<17;j++){const a=j*Math.PI/16;const o=cub(rail,portalX,cy+archR*Math.sin(a),archR*Math.cos(a),.75,.58,.57,M.stone);o.rotation.x=-a;}
 for(const z of [-2.27,2.27]){cub(rail,portalX,.55,z,.85,1.05,.75,M.stone);cub(rail,portalX-6,.55,z,12,1.08,.55,palette.dark)}
 for(let j=0;j<12;j++){const a=(j+.5)*Math.PI/12;const o=cub(rail,portalX-6,cy+archR*Math.sin(a),archR*Math.cos(a),12,.64,.65,palette.dark);o.rotation.x=-a;}
 for(const z of [-3.6,3.6])sph(rail,-13,-.4,z,10,5.5,3.8,palette.grass);
 cub(rail,-13,4.1,0,15,2.3,5.4,palette.grass);
 for(let j=0;j<8;j++){const z=3.0+random()*2;tree(rail,-17+j*1.8,z,.8,j%2===0)}
 for(let j=0;j<8;j++){const x=-3+j*1.7;cub(rail,x,.45,4.6,.12,.9,.13,M.wood);cub(rail,x,.75,4.6,1.7,.1,.13,M.wood)}
 const oldTrain=train(rail,false),newTrain=train(rail,true),heroBird=bird(rail);
 const waveMat=new THREE.MeshBasicMaterial({color:'#fff1c1',transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide});
 const waves=[];for(let i=0;i<4;i++){const m=waveMat.clone();const o=ring(rail,0,1.2,0,1,.045,m);o.userData.ndSkip=true;waves.push(o)}
 // Engineering workshop: physical models, wind tunnel, plotted traces.
 const lab=groups.lab=group(scene,'lab');ground(lab,18,15,M.plank);cub(lab,0,3,-4.8,18,6,.2,palette.paper);
 for(let i=-6;i<=6;i+=3){cub(lab,i,3,-4.6,.14,6,.18,M.beam);cub(lab,i,5,-2, .14,.18,5,M.beam)}
 const desk=cub(lab,0,.83,0,5.1,.2,2.1,M.wood);for(const x of [-2.25,2.25])for(const z of [-.85,.85])cub(lab,x,.37,z,.15,.75,.15,M.beam);
 const shortModel=train(lab,false,true),longModel=train(lab,true,true);
 for(const m of [shortModel,longModel]){m.scale.setScalar(.43);m.position.set(.9,1,0)}
 const blueprint=group(lab);blueprint.position.set(0,2.8,-2.25);cub(blueprint,0,0,0,4.3,2.4,.1,palette.blue);
 for(let i=0;i<9;i++)cub(blueprint,-1.9+i*.48,0,.057,.015,2.1,.012,palette.steel);
 for(let i=0;i<5;i++)cub(blueprint,0,-.96+i*.48,.058,4.0,.015,.012,palette.steel);
 function segment(g,a,b,width,m){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);const o=mesh(g,new THREE.CylinderGeometry(width,width,v.length(),6),m,...A.clone().add(B).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o}
 const outline=group(blueprint);for(const pts of [[[-1.65,-.2,.08],[-1.65,.42,.08],[.4,.42,.08],[1.45,.05,.08],[.4,-.2,.08],[-1.65,-.2,.08]],[[-1.65,-.6,.08],[-1.65,-.35,.08],[.1,-.35,.08],[1.75,-.6,.08],[-1.65,-.6,.08]]])for(let i=1;i<pts.length;i++)segment(outline,pts[i-1],pts[i],.023,palette.paper);
 for(let j=0;j<3;j++){cub(lab,-3.3,.55+j*.35,-2.1,.9,.29,.85,M.beam);cub(lab,3.5,1.0+j*.48,-2.3,1.1,.38,1.0,palette.steel)}
 const fan=group(lab);fan.position.set(2.6,1.48,0);
 ring(fan,0,0,0,.52,.08,palette.steel);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const o=cub(fan,0,.26*Math.cos(a),.26*Math.sin(a),.08,.45,.12,palette.blue);o.rotation.x=a;}
 const flows=[];for(let j=0;j<12;j++){const o=cub(lab,0,1.55,-.58+(j%4)*.36,.62,.027,.027,mat('#bde6ed'));flows.push(o)}
 // Stream with actual 3D terrain, pebble beds, moving ripple geometry.
 const river=groups.river=group(scene,'river');ground(river,50,45,M.grass);
 cub(river,0,.02,-1.8,33,.12,3.6,palette.water);
 for(let i=0;i<24;i++){const x=-11+i*.95;for(const z of [-3.65,.02])sph(river,x,.13,z,.28+random()*.23,.17+random()*.13,.3,M.stone)}
 for(let i=0;i<12;i++)tree(river,-10+i*2,-6-random()*2,1.1+random()*.7,i%3===0);
 for(let i=0;i<4;i++)tree(river,-7+i*4,4+random()*2,.8,true);
 const rb=bird(river);const perch=mesh(river,new THREE.CylinderGeometry(.075,.12,1.8,9),palette.trunk,1.15,.85,-.3);perch.rotation.z=-.15;
 const rippleMat=new THREE.MeshBasicMaterial({color:'#d2f3e9',transparent:true,opacity:.7,depthWrite:false});
 const ripples=[];for(let i=0;i<4;i++){const r=mesh(river,new THREE.TorusGeometry(1,.018,5,32),rippleMat.clone(),1.6,.105,-.35);r.rotation.x=Math.PI/2;r.userData.ndSkip=true;ripples.push(r)}
 const fish=group(river);sph(fish,0,0,0,.23,.08,.08,palette.steel);const ft=mesh(fish,new THREE.ConeGeometry(.10,.18,3),palette.steel,-.25,0,0);ft.rotation.z=-Math.PI/2;
 function update(S,f){const w=worldAt(f);Object.entries(groups).forEach(([name,g])=>g.visible=name===S.set);
  if(S.set==='rail'){
   oldTrain.visible=!w.long;newTrain.visible=w.long;oldTrain.position.x=newTrain.position.x=w.trainX;
   heroBird.visible=S.id==='hook'||S.id==='final';moveBird(heroBird,w);
   waves.forEach((o,i)=>{const p=w.burst-i*.13;o.visible=w.burst>=0&&p>=0&&p<1;if(o.visible){o.position.x=S.id==='pressure'?w.trainX+1.8+p*1.5:portalX+Math.max(0,p)*9;const k=(S.id==='quiet'?.75:1)+p*(S.id==='quiet'?.5:3.3);o.scale.set(1,k,k);o.material.opacity=(1-p)*(S.id==='quiet'?.12:.64)}});
  }
  if(S.set==='lab'){shortModel.visible=S.id!=='design'||w.u<.42;longModel.visible=S.id==='design'&&w.u>=.42;fan.rotation.x=w.t*17;
   flows.forEach((o,i)=>{o.position.x=2.3-((w.t*(S.id==='fail'?3.2:1.7)+i*.55)%4);o.position.y=1.35+.19*Math.floor(i/4);o.visible=S.id!=='design'||w.u>.5;});
  }
  if(S.set==='river'){moveBird(rb,w);perch.visible=S.id==='watch';fish.position.set(w.bird[0]+.73,w.bird[1]+.05,w.bird[2]);fish.visible=(S.id==='dive'&&w.u>.77)||S.id==='beak';
   ripples.forEach((r,i)=>{const p=(S.id==='dive'?w.u-.63:S.id==='beak'?w.u+.1:-1)*2-i*.16;r.visible=p>=0&&p<1;if(r.visible){r.scale.setScalar(.1+p*1.0);r.material.opacity=(1-p)*.65;}});
  }
 }
 return {groups,update};
}
