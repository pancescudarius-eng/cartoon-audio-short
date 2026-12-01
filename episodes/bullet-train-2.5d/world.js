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
 // Art-directed procedural assets. No images, no external asset dependencies.
 const phong=(color,shininess=18,specular='#333333')=>new THREE.MeshPhongMaterial({color,shininess,specular});
 function canvasTexture(size,paint){const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
 const soilMap=canvasTexture(512,(c,n)=>{c.fillStyle='#80965b';c.fillRect(0,0,n,n);for(let i=0;i<20000;i++){const x=random()*n,y=random()*n,a=random();c.fillStyle=a<.3?'#5c793d':a<.55?'#a1aa68':a<.8?'#748b4a':'#b0a37b';c.globalAlpha=.16+random()*.27;c.fillRect(x,y,1+random()*5,1+random()*4)}c.globalAlpha=1;for(let i=0;i<900;i++){c.strokeStyle=i%2?'#596e3c':'#b3c274';c.lineWidth=.6;c.beginPath();const x=random()*n,y=random()*n;c.moveTo(x,y);c.lineTo(x+random()*4-2,y-2-random()*5);c.stroke()}});
 const rockMap=canvasTexture(512,(c,n)=>{c.fillStyle='#a5a095';c.fillRect(0,0,n,n);for(let i=0;i<20000;i++){const a=120+Math.floor(random()*75);c.fillStyle='rgba('+a+','+(a-3)+','+(a-9)+',.32)';c.fillRect(random()*n,random()*n,1+random()*7,1+random()*5)}for(let i=0;i<45;i++){c.strokeStyle='rgba(77,74,65,.19)';c.beginPath();const x=random()*n,y=random()*n;c.moveTo(x,y);c.lineTo(x+random()*50,y+random()*17);c.lineTo(x+random()*80,y+random()*25);c.stroke()}});
 const barkMap=canvasTexture(256,(c,n)=>{c.fillStyle='#816449';c.fillRect(0,0,n,n);for(let j=0;j<180;j++){let x=random()*n;c.strokeStyle=j%3===0?'#ab8b63':j%3===1?'#514332':'#6d543b';c.lineWidth=.5+random()*3;c.beginPath();c.moveTo(x,0);for(let y=0;y<=n;y+=16){x+=random()*5-2.5;c.lineTo(x,y)}c.stroke()}});
 const earth=new THREE.MeshPhongMaterial({map:soilMap,color:'#ffffff',shininess:1,specular:'#111111'});soilMap.repeat.set(28,20);
 const stoneMat=new THREE.MeshPhongMaterial({map:rockMap,color:'#d5d1c5',shininess:8,specular:'#242424'});
 const barkMat=new THREE.MeshPhongMaterial({map:barkMap,color:'#e8d1ae',shininess:2});
 const leafMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
 const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
 function branch(g,a,b,r1,r2,m=barkMat){const d=b.clone().sub(a);const o=mesh(g,new THREE.CylinderGeometry(r2,r1,d.length(),9),m,...a.clone().add(b).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize());return o}
 function foliage(g,centers,pink){
  const pos=[],col=[],idx=[];const palette=pink?['#c86c91','#e39aaf','#f1b8c5','#f8d7dc','#b96180']:['#355b30','#507e39','#72974b','#91ac5a','#acc178'];
  const emit=(p,c)=>{pos.push(p.x,p.y,p.z);col.push(c.r,c.g,c.b)};
  for(const [center,rad,count] of centers)for(let k=0;k<count;k++){
   const a=random()*Math.PI*2,h=2*random()-1,rr=rad*Math.cbrt(random()),q=Math.sqrt(1-h*h);
   const v=center.clone().add(vec(Math.cos(a)*q*rr,h*rr*.78,Math.sin(a)*q*rr));
   const yaw=random()*Math.PI*2,tilt=(random()-.5)*Math.PI;
   const d=vec(Math.cos(yaw)*Math.cos(tilt),Math.sin(tilt),Math.sin(yaw)*Math.cos(tilt));const side=vec(-Math.sin(yaw),0,Math.cos(yaw));
   const len=(pink?.12:.17)+random()*(pink?.16:.23),wd=len*(.36+random()*.21);
   const c=new THREE.Color(palette[Math.floor(random()*palette.length)]),i=pos.length/3;
   emit(v.clone().addScaledVector(d,-len*.5),c);emit(v.clone().addScaledVector(side,wd),c);emit(v.clone().add(vec(0,wd*.2,0)),c.clone().multiplyScalar(1.13));emit(v.clone().addScaledVector(d,len*.57),c);emit(v.clone().addScaledVector(side,-wd),c.clone().multiplyScalar(.85));
   idx.push(i,i+1,i+2,i+1,i+3,i+2,i+3,i+4,i+2,i+4,i,i+2);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();const obj=mesh(g,geo,leafMat);obj.userData.ndSkip=true;obj.castShadow=true;return obj
 }
 function tree(g,x,z,size=1,pink=false){const tr=group(g);tr.position.set(x,0,z);tr.scale.setScalar(size);
  const a=vec(0,0,0),b=vec(.05,1.35,0),top=vec(-.03,2.7,.04);branch(tr,a,b,.16,.105);branch(tr,b,top,.105,.038);
  for(let i=0;i<5;i++){const t=i*1.25;branch(tr,vec(Math.cos(t)*.32,.04,Math.sin(t)*.32),vec(0,.35,0),.045,.10)}
  const clusters=[];
  for(let i=0;i<8;i++){const a=i*2.399,rad=.58+random()*.5,cy=1.6+i*.12+random()*.24;const joint=vec(Math.cos(a)*rad,cy,Math.sin(a)*rad);branch(tr,vec(0,.9+i*.12,0),joint,.065,.018);
   for(let j=0;j<2;j++){const v=joint.clone().add(vec((random()-.5)*.8,.22+random()*.4,(random()-.5)*.8));branch(tr,joint,v,.024,.008);clusters.push([v,.54+random()*.18,110])}
  }
  clusters.push([top,.67,150]);foliage(tr,clusters,pink);return tr;
 }
 function grass(g,x0,x1,z0,z1,count){const pos=[],col=[],idx=[],colors=['#55753e','#77994a','#9db25d','#bdc879','#3f6338'];for(let i=0;i<count;i++){const x=x0+(x1-x0)*random(),z=z0+(z1-z0)*random(),h=.035+random()*.15,y=.065,a=random()*6.28,dx=Math.cos(a)*(.009+random()*.017),dz=Math.sin(a)*(.009+random()*.017),bend=.045+random()*.04;const k=pos.length/3;pos.push(x-dx,y,z-dz,x+dx,y,z+dz,x+bend*Math.cos(a+1.57),y+h,z+bend*Math.sin(a+1.57));const c=new THREE.Color(colors[Math.floor(random()*colors.length)]);for(let j=0;j<3;j++){const v=c.clone().multiplyScalar(j===2?1.14:.76);col.push(v.r,v.g,v.b)}idx.push(k,k+1,k+2)}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();const o=mesh(g,geo,leafMat);o.userData.ndSkip=true;o.castShadow=false;return o}
 function pebbleBed(g,x0,x1,z0,z1,n){const geo=new THREE.IcosahedronGeometry(1,1),im=new THREE.InstancedMesh(geo,stoneMat,n),d=new THREE.Object3D();for(let i=0;i<n;i++){d.position.set(x0+random()*(x1-x0),.09+random()*.04,z0+random()*(z1-z0));d.rotation.set(random()*3,random()*3,random()*3);d.scale.set(.045+random()*.09,.025+random()*.04,.045+random()*.09);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,new THREE.Color(['#b2aa98','#8b8b83','#c6bdab','#817b71'][i%4]))}im.instanceMatrix.needsUpdate=true;im.userData.ndSkip=true;im.receiveShadow=true;g.add(im)}
 function house(g,x,z){const h=group(g);h.position.set(x,0,z);const wall=phong('#e7dec6',7),roofMat=phong('#475664',25);cub(h,0,.8,0,2.6,1.6,2.1,wall);
  const roof=mesh(h,new THREE.CylinderGeometry(0,1.95,1.05,4),roofMat,0,1.95,0);roof.rotation.y=Math.PI/4;roof.scale.z=.82;
  for(const sign of [-1,1]){cub(h,sign*1.25,.78,1.07,.12,1.56,.12,barkMat);cub(h,0,1.5,sign*1.06,2.7,.13,.12,barkMat);for(let i=0;i<8;i++)cub(h,-1.15+i*.33,.22,sign*1.07,.21,.22,.07,stoneMat)}
  cub(h,.52,.56,1.08,.57,1.12,.10,barkMat);cub(h,-.57,.96,1.08,.78,.62,.08,palette.dark);cub(h,-.57,.96,1.13,.68,.52,.035,phong('#89bccb',60,'#cccccc'));
  for(let i=0;i<3;i++)cub(h,-.81+i*.24,.96,1.17,.035,.56,.035,barkMat);cub(h,-.57,.96,1.17,.72,.035,.035,barkMat);cub(h,-.57,.61,1.14,.91,.08,.23,barkMat)
 }
 function landscape(g){ground(g,130,100,earth);
  for(let i=0;i<12;i++){const x=-55+i*10,z=-26-random()*15;const h=5+random()*9;const o=sph(g,x,-2,z,12+random()*5,h,11,phong(['#74965b','#8aa76b','#658e65','#a0b887'][i%4],2),32);o.scale.y=h}
  // Layered distant mountain with irregular ridgeline and snowy summit.
  const peak=group(g);peak.position.set(-15,-2,-67);
  const n=64,verts=[],inds=[];for(let j=0;j<=30;j++){const u=j/30,h=u*29;for(let k=0;k<n;k++){const a=k/n*6.283,r=(1-u)**.75*24*(1+.07*Math.sin(a*7+u*5)+.055*Math.cos(a*11-u*7));verts.push(r*Math.cos(a),h,r*Math.sin(a))}}for(let j=0;j<30;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;inds.push(a,b,a+n,b,b+n,a+n)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(inds);geo.computeVertexNormals();const colors=[];for(let j=0;j<=30;j++)for(let k=0;k<n;k++){const snow=j>22+2*Math.sin(k*.39);const c=new THREE.Color(snow?'#eaf0ef':'#829eaa');colors.push(c.r,c.g,c.b)}geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));mesh(peak,geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  // Low forested horizon: layered irregular canopy silhouettes at varied depths.
  const forestGeo=new THREE.IcosahedronGeometry(1,1),forest=new THREE.InstancedMesh(forestGeo,new THREE.MeshLambertMaterial({color:'#ffffff'}),420),dummy=new THREE.Object3D();
  for(let i=0;i<420;i++){const x=-67+random()*134,z=-17-random()*17;dummy.position.set(x,.5+random()*2,z);dummy.scale.set(.55+random()*1.4,1+random()*2.2,.65+random()*1.4);dummy.rotation.y=random()*6.28;dummy.updateMatrix();forest.setMatrixAt(i,dummy.matrix);forest.setColorAt(i,new THREE.Color(['#385b3d','#52734a','#64874e','#7c9a60','#446f51'][i%5]))}forest.instanceMatrix.needsUpdate=true;forest.userData.ndSkip=true;g.add(forest);
  for(let i=0;i<15;i++)tree(g,-23+i*3.1,-5-random()*7,.8+random()*.55,i%4===0);
  for(let i=0;i<5;i++)house(g,7+i*3.2,-13-i%2*2);
  grass(g,-28,28,2.05,5.1,13500);grass(g,-28,28,-5,-1.95,8500);
 }
 // Smooth aerodynamic train shells with curved windows and livery mapped to the geometry.
 const whiteBody=phong('#e9edf0',95,'#b5c5ce'), navy=phong('#174e78',80,'#8facbd'), glassMat=phong('#173749',105,'#8fbad1'), blackRubber=phong('#33383d',10), under=phong('#525b60',25,'#4e4e4e'), lightMat=new THREE.MeshBasicMaterial({color:'#fff1c5'});
 whiteBody.side=THREE.DoubleSide;navy.side=THREE.DoubleSide;glassMat.side=THREE.DoubleSide;
 function shapeAt(profile,x){let k=0;while(k<profile.length-2&&x>profile[k+1][0])k++;const a=profile[k],b=profile[k+1],u=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));return [a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,a[3]+(b[3]-a[3])*u]}
 function skin(profile,x,angle,off=0){const [ry,rz,cy]=shapeAt(profile,x),a=Math.sin(angle),b=Math.cos(angle),power=.72;return [x,cy+Math.sign(a)*Math.pow(Math.abs(a),power)*(ry+off),Math.sign(b)*Math.pow(Math.abs(b),power)*(rz+off)]}
 function patch(g,profile,x0,x1,a0,a1,material,off=.006,nx=24,na=12){const vertices=[],indices=[];for(let j=0;j<=nx;j++)for(let k=0;k<=na;k++)vertices.push(...skin(profile,x0+(x1-x0)*j/nx,a0+(a1-a0)*k/na,off));for(let j=0;j<nx;j++)for(let k=0;k<na;k++){const i=j*(na+1)+k;indices.push(i,i+na+1,i+1,i+1,i+na+1,i+na+2)}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();const obj=mesh(g,geo,material);if(off>0){obj.castShadow=false;obj.receiveShadow=false;obj.userData.ndSkip=true;}return obj}
 function panel(g,profile,x0,x1,a0,a1,material,off=.025){
  // Conformal, densely tessellated glazing; no flat chords cutting through curved nose.
  const vertices=[],indices=[],nx=48,na=20;
  for(let j=0;j<=nx;j++){
   const u=j/nx,r=.105;
   let trim=0;
   if(u<r)trim=r-Math.sqrt(Math.max(0,r*r-(u-r)*(u-r)));
   if(u>1-r)trim=r-Math.sqrt(Math.max(0,r*r-(u-1+r)*(u-1+r)));
   for(let k=0;k<=na;k++){const v=trim+(1-2*trim)*k/na;vertices.push(...skin(profile,x0+(x1-x0)*u,a0+(a1-a0)*v,off+.035));}
  }
  for(let j=0;j<nx;j++)for(let k=0;k<na;k++){const i=j*(na+1)+k;indices.push(i,i+na+1,i+1,i+1,i+na+1,i+na+2)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  const o=mesh(g,geo,material);o.castShadow=false;o.receiveShadow=false;o.userData.ndSkip=true;return o;
 }
 function train(parent,long=false,mini=false){
  const g=group(parent),nose=long?3.7:2.05;
  const profile=[[-5,.67,.67,1.07],[-4.92,.74,.72,1.07],[-1.2,.74,.72,1.07],[-.55,.73,.71,1.07],[0,.69,.70,1.04],[nose*.19,.61,.66,.99],[nose*.39,.48,.58,.89],[nose*.58,.35,.47,.77],[nose*.77,.23,.33,.68],[nose*.91,.12,.19,.64],[nose,.015,.025,.62]];
  patch(g,profile,-5,nose,0,Math.PI*2,whiteBody,0,100,64);
  for(const sign of [1,-1]){
   const ang=sign===1?0:Math.PI;
   patch(g,profile,-5,nose*.83,ang-.095,ang+.095,navy,.009,65,4);
   patch(g,profile,-5,-.4,ang-.22,ang-.19,navy,.010,25,2);
   for(let j=0;j<6;j++){const x=-4.61+j*.59;panel(g,profile,x,x+.40,ang+.24*sign,ang+.57*sign,blackRubber,.011);panel(g,profile,x+.027,x+.373,ang+.28*sign,ang+.53*sign,glassMat,.017)}
   panel(g,profile,-.88,nose*.43,ang+.54*sign,ang+1.42*sign,blackRubber,.028);
   panel(g,profile,-.77,nose*.37,ang+.63*sign,ang+1.36*sign,glassMat,.041);
   panel(g,profile,nose*.60,nose*.87,ang+.08*sign,ang+.23*sign,lightMat,.018);
   // Service door edges, small handle, underbody panel joints.
   for(const x of [-4.78,-.92]){patch(g,profile,x,x+.024,ang-.48,ang+.67,under,.009,2,12)}
   for(let j=0;j<8;j++){const x=-4.5+j*.5;cub(g,x,.37,sign*.59,.33,.10,.045,under)}
  }
  panel(g,profile,-.8,nose*.36,1.35,1.79,glassMat,.045);
  for(const x of [-4,-1]){cub(g,x,.27,0,.78,.25,1.15,under);for(const z of [-.61,.61]){const wheel=cylinder(g,x,.28,z,.26,.13,palette.dark,24);wheel.rotation.x=Math.PI/2;const hub=cylinder(g,x,.28,z*1.1,.11,.08,palette.steel,16);hub.rotation.x=Math.PI/2}}
  cub(g,-2.9,1.82,0,1.4,.09,.63,whiteBody);
  for(let j=0;j<10;j++)cub(g,-3.48+j*.12,1.88,0,.055,.025,.57,under);
  if(!mini)for(let car=1;car<=3;car++){const c=group(g);c.position.x=-5.04-5*car+2.5;const pr=[[-2.5,.67,.68,1.07],[-2.4,.74,.72,1.07],[2.4,.74,.72,1.07],[2.5,.67,.68,1.07]];
   patch(c,pr,-2.5,2.5,0,Math.PI*2,whiteBody,0,40,48);
   for(const sign of [1,-1]){const ang=sign===1?0:Math.PI;patch(c,pr,-2.5,2.5,ang-.095,ang+.095,navy,.009,25,3);for(let j=0;j<7;j++){const x=-2.14+j*.61;panel(c,pr,x,x+.43,ang+.23*sign,ang+.57*sign,blackRubber,.012);panel(c,pr,x+.025,x+.405,ang+.27*sign,ang+.53*sign,glassMat,.017)}}
   cub(c,0,.30,0,4,.23,1.05,under);cub(c,-2.53,1.04,0,.10,1.22,1.1,blackRubber);
   cub(c,0,1.84,0,1.4,.10,.61,whiteBody);
  }
  return g;
 }
 function bird(g){const root=group(g),teal=phong('#237fa0',42,'#71a9c2'),crown=phong('#218ba9',45,'#7db7d2'),orange=phong('#e78d36',14),white=phong('#f5e7d4',9),dark=phong('#263540',55,'#8eacbb');
  sph(root,0,0,0,.48,.28,.29,teal,32);sph(root,.04,-.125,0,.38,.20,.25,orange,28);
  sph(root,.38,.17,0,.27,.25,.25,crown,32);sph(root,.41,.035,0,.22,.15,.23,orange,24);
  for(const z of [-.21,.21]){sph(root,.27,.045,z,.125,.084,.048,white,20);sph(root,.48,.23,z,.058,.068,.035,dark,24);sph(root,.49,.25,z*1.05,.018,.018,.015,white,12)}
  const b=mesh(root,new THREE.ConeGeometry(.092,.64,24),dark,.80,.095,0);b.rotation.z=-Math.PI/2;
  for(let i=0;i<5;i++){const tail=sph(root,-.48-i%2*.03,-.065,(i-2)*.044,.32,.034,.048,teal,18);tail.rotation.z=.10}
  // Individually sculpted feathers with layered coverts, not a solid wing blob.
  const wings=[];for(const sign of [-1,1]){const w=group(root);w.position.set(-.05,.09,sign*.18);
   const base=sph(w,-.03,.005,sign*.15,.30,.075,.29,crown,24);base.rotation.y=sign*.12;
   for(let i=0;i<9;i++){const f=sph(w,-.12-i*.042,-.018,sign*(.26+i*.064),.24+i*.012,.025,.068,i%3===0?navy:teal,18);f.rotation.y=sign*(.15+i*.047)}
   for(let i=0;i<5;i++)sph(w,.03-i*.06,.047,sign*(.15+i*.07),.13,.022,.077,i%2?teal:crown,14);
   wings.push(w)}
  for(let i=0;i<55;i++){const a=random()*Math.PI*2,x=-.35+random()*.53,sz=Math.sqrt(Math.max(.1,1-(x/.5)**2));const o=sph(root,x,.275*Math.sin(a)*sz,.29*Math.cos(a)*sz,.035,.014,.026,i%3===0?crown:teal,8);o.castShadow=false;}
  for(const sign of [-1,1]){const leg=branch(root,vec(-.1,-.22,sign*.095),vec(-.07,-.32,sign*.12),.018,.014,orange);for(let j=0;j<3;j++)branch(root,vec(-.07,-.32,sign*.12),vec(.02,-.325,sign*.12+(j-1)*.025),.012,.006,orange)}
  root.userData.wings=wings;return root;
 }
 function moveBird(b,w){b.position.set(...w.bird);b.rotation.z=w.pitch;b.userData.wings.forEach((v,i)=>v.rotation.x=(i===0?-1:1)*w.flap)}
 const rail=groups.rail=group(scene,'rail');landscape(rail);
 cub(rail,0,.02,0,100,.18,2.7,stoneMat);pebbleBed(rail,-28,28,-1.55,1.55,9000);for(let i=-38;i<=38;i++)cub(rail,i*.65,.12,0,.18,.13,2.22,M.beam);
 for(const z of [-.78,.78]){cub(rail,0,.225,z,100,.13,.055,under);cub(rail,0,.17,z,100,.045,.18,under);cub(rail,0,.305,z,100,.055,.12,phong('#bdc6c9',100,'#eeeeee'));}
 for(let i=0;i<9;i++){const x=-27+i*7;cylinder(rail,x,2.5,-2.0,.07,5,palette.steel);cub(rail,x,4.7,-.9,.10,.10,2.3,palette.steel)}
 cub(rail,0,4.7,0,95,.04,.04,palette.dark);
 // Tunnel portal: actual segmented arch with open bore, long dark lining.
 const portalX=-5.3, archR=2.3, cy=1.05;
 for(let j=0;j<17;j++){const a=j*Math.PI/16;const o=cub(rail,portalX,cy+archR*Math.sin(a),archR*Math.cos(a),.75,.58,.57,M.stone);o.rotation.x=-a;}
 for(const z of [-2.27,2.27]){cub(rail,portalX,.55,z,.85,1.05,.75,M.stone);cub(rail,portalX-6,.55,z,12,1.08,.55,palette.dark)}
 for(let j=0;j<12;j++){const a=(j+.5)*Math.PI/12;const o=cub(rail,portalX-6,cy+archR*Math.sin(a),archR*Math.cos(a),12,.64,.65,palette.dark);o.rotation.x=-a;}
 for(const z of [-3.6,3.6])sph(rail,-13,-.4,z,10,5.5,3.8,earth,32);
 cub(rail,-13,4.1,0,15,2.3,5.4,earth);for(const z of [-3.05,3.05]){cub(rail,portalX,.95,z,.8,1.9,1.1,stoneMat);cub(rail,portalX,2.0,z,.94,.18,1.2,stoneMat)}for(let j=0;j<5;j++){cub(rail,portalX-.08,3.76+j*.18,0,.84,.16,4.9-j*.18,stoneMat)}
 for(let j=0;j<6;j++){const z=5.8+random()*2;tree(rail,-18+j*2,z,.88,j%3===0)}
 for(let j=0;j<10;j++){const x=-3+j*1.7;cub(rail,x,.38,5.2,.11,.76,.11,barkMat);cub(rail,x,.65,5.2,1.7,.09,.10,barkMat)}
 const oldTrain=train(rail,false),newTrain=train(rail,true),heroBird=bird(rail);
 const waveMat=new THREE.MeshBasicMaterial({color:'#d7f0ff',transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide});
 const waves=[];for(let i=0;i<4;i++){const m=waveMat.clone();const o=ring(rail,0,1.2,0,1,.022,m);o.userData.ndSkip=true;waves.push(o)}
 // Engineering workshop: physical models, wind tunnel, plotted traces.
 const lab=groups.lab=group(scene,'lab');ground(lab,18,15,M.plank);cub(lab,0,3,-4.8,18,6,.2,phong('#e6dfc9',5));for(const x of [-5,5]){cub(lab,x,2.8,-4.62,3.3,2.7,.12,phong('#a3cedb',35,'#eeeeee'));for(let j=-1;j<=1;j++)cub(lab,x+j*1.1,2.8,-4.52,.07,2.7,.09,palette.steel);for(let j=-1;j<=1;j++)cub(lab,x,2.8+j*.9,-4.51,3.3,.07,.08,palette.steel)}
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
 // Workshop storage, measuring tools and practical overhead lights.
 for(const x of [-3.9,3.9]){cub(lab,x,1.0,-2.1,1.4,2.0,.95,phong('#71949a',22));for(let j=0;j<4;j++){cub(lab,x,.3+j*.44,-1.6,1.33,.36,.065,phong('#bbc6c6',22));cub(lab,x,.31+j*.44,-1.53,.28,.045,.06,palette.dark)}}
 for(let j=0;j<5;j++){const o=cub(lab,-1.7+j*.14,1.0,.82,.055,.025,.28,palette.steel);o.rotation.y=j*.13}cub(lab,1.77,.963,.65,.63,.03,.43,palette.paper);cub(lab,1.77,.988,.65,.46,.014,.29,palette.blue);
 for(const x of [-2.5,2.5]){cylinder(lab,x,4.4,-.8,.035,1.3,under);const lamp=mesh(lab,new THREE.ConeGeometry(.42,.22,32),under,x,3.7,-.8);sph(lab,x,3.55,-.8,.30,.035,.30,lightMat,20);const light=new THREE.PointLight('#ffe4b2',7,8,2);light.position.set(x,3.46,-.8);lab.add(light)}
 const fan=group(lab);fan.position.set(2.6,1.48,0);
 ring(fan,0,0,0,.52,.08,palette.steel);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const o=cub(fan,0,.26*Math.cos(a),.26*Math.sin(a),.08,.45,.12,palette.blue);o.rotation.x=a;}
 const flows=[];for(let j=0;j<12;j++){const o=cub(lab,0,1.55,-.58+(j%4)*.36,.62,.027,.027,mat('#bde6ed'));flows.push(o)}
 // Stream with actual 3D terrain, pebble beds, moving ripple geometry.
 const river=groups.river=group(scene,'river');ground(river,50,45,earth);grass(river,-11,11,.05,3.7,10000);grass(river,-11,11,-7,-3.75,8000);
 const waterU={time:{value:0}};const water=new THREE.ShaderMaterial({uniforms:waterU,vertexShader:`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float time;varying vec3 wp;void main(){vec2 p=wp.xz;float a=sin(p.x*11.+p.y*7.+time*2.);float b=sin(p.x*4.-p.y*14.+time*1.4);float c=sin(p.x*19.+p.y*23.-time*2.8);float f=pow(max(0.,(a+b+c)*.333),3.);float fine=pow(max(0.,sin(p.x*39.+p.y*23.+time*2.)*sin(p.x*16.-p.y*41.+time)),9.);float bank=smoothstep(.85,1.8,abs(p.y+1.8));vec3 col=mix(vec3(.045,.27,.30),vec3(.11,.42,.38),bank);col+=vec3(.17,.24,.21)*f+vec3(.09,.13,.12)*fine;col+=.018*sin(p.x*2.+time);gl_FragColor=vec4(col,1.);}`});const waterPlane=mesh(river,new THREE.PlaneGeometry(33,3.6),water,0,.092,-1.8);waterPlane.rotation.x=-Math.PI/2;waterPlane.receiveShadow=false;
 for(let i=0;i<24;i++){const x=-11+i*.95;for(const z of [-3.65,.02])sph(river,x,.13,z,.28+random()*.23,.17+random()*.13,.3,stoneMat,18)}
 for(let i=0;i<12;i++)tree(river,-10+i*2,-6-random()*2,1.1+random()*.7,i%3===0);
 for(let i=0;i<3;i++)tree(river,-8+i*7,6+random()*2,.9,true);
 const rb=bird(river);const perch=mesh(river,new THREE.CylinderGeometry(.075,.12,1.8,9),palette.trunk,1.15,.85,-.3);perch.rotation.z=-.15;
 const rippleMat=new THREE.MeshBasicMaterial({color:'#d2f3e9',transparent:true,opacity:.7,depthWrite:false});
 const ripples=[];for(let i=0;i<4;i++){const r=mesh(river,new THREE.TorusGeometry(1,.018,5,32),rippleMat.clone(),1.6,.105,-.35);r.rotation.x=Math.PI/2;r.userData.ndSkip=true;ripples.push(r)}
 const fish=group(river);sph(fish,0,0,0,.23,.08,.08,palette.steel);const ft=mesh(fish,new THREE.ConeGeometry(.10,.18,3),palette.steel,-.25,0,0);ft.rotation.z=-Math.PI/2;
 function update(S,f){const w=worldAt(f);Object.entries(groups).forEach(([name,g])=>g.visible=name===S.set);
  if(S.set==='rail'){
   oldTrain.visible=!w.long;newTrain.visible=w.long;oldTrain.position.x=newTrain.position.x=w.trainX;
   heroBird.visible=S.id==='hook'||S.id==='final';moveBird(heroBird,w);
   waves.forEach((o,i)=>{const p=w.burst-i*.13;o.visible=w.burst>=0&&p>=0&&p<1;if(o.visible){o.position.x=S.id==='pressure'?w.trainX+1.8+p*1.5:portalX+Math.max(0,p)*9;const k=(S.id==='quiet'?.75:1)+p*(S.id==='quiet'?.5:3.3);o.scale.set(1,k,k);o.material.opacity=(1-p)*(S.id==='quiet'?.08:.42)}});
  }
  if(S.set==='lab'){shortModel.visible=S.id!=='design'||w.u<.42;longModel.visible=S.id==='design'&&w.u>=.42;fan.rotation.x=w.t*17;
   flows.forEach((o,i)=>{o.position.x=2.3-((w.t*(S.id==='fail'?3.2:1.7)+i*.55)%4);o.position.y=1.35+.19*Math.floor(i/4);o.visible=S.id!=='design'||w.u>.5;});
  }
  if(S.set==='river'){waterU.time.value=w.t;moveBird(rb,w);perch.visible=S.id==='watch';fish.position.set(w.bird[0]+.73,w.bird[1]+.05,w.bird[2]);fish.visible=(S.id==='dive'&&w.u>.77)||S.id==='beak';
   ripples.forEach((r,i)=>{const p=(S.id==='dive'?w.u-.63:S.id==='beak'?w.u+.1:-1)*2-i*.16;r.visible=p>=0&&p<1;if(r.visible){r.scale.setScalar(.1+p*1.0);r.material.opacity=(1-p)*.65;}});
  }
 }
 return {groups,update};
}
