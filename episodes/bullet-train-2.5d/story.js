import {camFromKeys,idle,blinkAt,q,M,clamp} from './motion.js';
import {drawEngineer} from './episode-cast.js';
export const FPS=30,TOTAL=1861,DECK=0;
const raw=[
 ['hook',0,5.4,'rail','day'],['speed',5.4,10.85,'rail','day'],['boom',10.85,17.7,'rail','day'],
 ['pressure',17.7,21.3,'rail','blue'],['lab',21.3,26.3,'lab','day'],['fail',26.3,33.7,'lab','golden'],
 ['watch',33.7,36.5,'river','golden'],['dive',36.5,41.4,'river','day'],['beak',41.4,45.9,'river','day'],
 ['design',45.9,49.7,'lab','day'],['quiet',49.7,54.5,'rail','day'],['final',54.5,62.04,'rail','golden']
];
export const SHOTS=raw.map(([id,a,b,set,light],i)=>({id,a:Math.round(a*30),b:i===raw.length-1?TOTAL-1:Math.round(b*30)-1,set,light,trans:i>0&&set!==raw[i-1][3]?'whiteFlash':undefined}));
export const shotAt=f=>SHOTS.find(s=>f>=s.a&&f<=s.b)||SHOTS[SHOTS.length-1];
export const LIGHTS={
 day:{az:35,el:48,sky:'#d5e7ff',ground:'#7c9164',hemi:1.25,sun:'#fff6dc',sunI:2.65,fog:'#bcd9e9',fogNear:30,fogFar:150,skyTop:'#176dc2',skyHor:'#c8e8f4',vig:.12,shadowExt:16},
 golden:{az:38,el:32,sky:'#d5bfd7',ground:'#866e4e',hemi:1.2,sun:'#ffe0b9',sunI:2.65,fog:'#e2c6a9',fogNear:35,fogFar:170,skyTop:'#718ab9',skyHor:'#ffdbaf',sunDisc:'#fff3c9',sunSize:.006,vig:.18,shadowExt:16},
 blue:{az:45,el:43,sky:'#b7d5ff',ground:'#6c8192',hemi:1.5,sun:'#ddeeff',sunI:1.5,fog:'#a8c6df',fogNear:30,fogFar:130,skyTop:'#4c6a98',skyHor:'#b9cddd',vig:.18,shadowExt:16}
};
export const lightFor=s=>LIGHTS[s.light];
export const progress=(f,s=shotAt(f))=>clamp((f-s.a)/Math.max(1,s.b-s.a));
export function worldAt(f){
 const s=shotAt(f),u=progress(f,s),t=f/30;
 let trainX=-4+u*12, long=s.id==='quiet'||s.id==='final';
 if(s.id==='hook')trainX=-1+u*7;
 if(s.id==='speed')trainX=-1+u*13;
 if(s.id==='boom')trainX=-9+u*19;
 if(s.id==='pressure')trainX=-10+u*10;
 if(s.id==='quiet')trainX=-7+u*15;
 if(s.id==='final')trainX=-1+u*13;
 let bird=[-1.6,3.8,0],pitch=0,flap=Math.sin(t*24)*.9;
 if(s.id==='hook')bird=[trainX+1.4,3.6+Math.sin(t*2)*.2,.3];
 if(s.id==='watch')bird=[1.1,1.9,-.3],flap=.05;
 if(s.id==='dive'){
  const d=M.smooth(clamp((u-.13)/.52)),up=M.smooth(clamp((u-.67)/.33));
  bird=[-1.5+3.1*d+1.8*up,2.7-2.05*d+1.65*up,-.35];
  pitch=-1.12*d+1.7*up;flap*=d>.3&&up<.15?.18:1;
 }
 if(s.id==='beak')bird=[-.8+2.4*u,.9+.8*Math.sin(Math.PI*u),-.2],pitch=-.3+u*.5;
 if(s.id==='final')bird=[trainX+2.2,3.9+.3*Math.sin(t*2.7),.4];
 return {s,u,t,trainX,long,bird,pitch,flap,burst:s.id==='boom'?clamp((u-.33)/.62):s.id==='pressure'?u:s.id==='quiet'?clamp((u-.36)/.64):-1};
}
export function camAt(f){
 const w=worldAt(f),s=w.s,u=w.u,x=w.trainX;
 const key=(a,b,fov=38,roll=0)=>({pos:a,look:b,fov,roll});
 let A,B;
 switch(s.id){
 case 'hook': A=key([x+7.8,3.9,9.7],[x+1.35,2.05,0],43);B=key([x+7.1,3.5,9.1],[x+1.6,2.15,0],42);break;
 case 'speed': A=key([x+9,3.4,10.8],[x+.6,1.45,0],43);B=key([x+8.5,3.0,9.7],[x+1.1,1.5,0],42);break;
 case 'boom': A=key([7,3.5,10],[-3,1.8,0],45);B=key([8,3.2,9],[0,1.9,0],43,-2);break;
 case 'pressure': A=key([x+8.9,4.5,10.6],[x+1.8,1.55,0],45);B=key([x+8.4,3.9,9.8],[x+1.8,1.6,0],43);break;
 case 'lab': A=key([.9,2.8,8.5],[0,1.6,.1],40);B=key([.6,2.6,7.7],[0,1.5,.2],39);break;
 case 'fail': A=key([.25,2.7,8.2],[0,1.45,.4],41);B=key([.05,2.5,7.7],[0,1.4,.5],40,-1);break;
 case 'watch': A=key([.4,2.9,8.0],[.0,1.48,.1],43);B=key([.2,2.7,7.3],[.0,1.48,.1],42);break;
 case 'dive': A=key([w.bird[0]+3,3.0,5],[w.bird[0],1.2,-.25],38);B=key([w.bird[0]+2.5,2.3,4.4],[w.bird[0],1.0,-.25],37);break;
 case 'beak': A=key([w.bird[0]+1.1,2.5,5.0],[w.bird[0]+.2,w.bird[1],-.2],37);B=key([w.bird[0]+.85,2.3,4.6],[w.bird[0]+.3,w.bird[1],-.2],35);break;
 case 'design': A=key([.6,2.8,8.4],[0,1.6,.25],42);B=key([.25,2.7,7.9],[0,1.5,.35],41);break;
 case 'quiet': A=key([7,3.6,10],[-2,1.5,0],45);B=key([8,3.3,9],[1,1.5,0],43);break;
 default:A=key([x+8,4.7,9],[x+1,2.3,0],43);B=key([x+9,5.5,11],[x,2.2,0],45);break;
 }
 return camFromKeys([{f:s.a,...A},{f:s.b,...B}],f,{creep:.0003,kicks:s.id==='boom'?[{f:s.a+Math.round((s.b-s.a)*.36),a:.045}]:[]});
}
export const dofAt=f=>({focus:Math.hypot(...camAt(f).pos.map((v,i)=>v-camAt(f).look[i])),cinf:shotAt(f).id==='beak'?5:1.1,near:1});
const actor=(f,seed,x,z,s,pose,mood,shirt,step=0)=>{const a=idle(f,seed),o={pose,mood,shirt,step:q(step),tilt:q(a.tilt*.017,3),head:q(a.headTilt*.017,3),blink:blinkAt(f,seed),look:.4,cap:seed===2,glasses:seed!==2};return {key:JSON.stringify(o),draw:p=>drawEngineer(p,o),x,y:a.bob,z,s,roll:a.tilt*.005}};
export function actorsAt(f,T){const w=worldAt(f),id=w.s.id,u=w.u, t=w.t;
 if(id==='boom')return [actor(f,1,1.1,3.25,1.22,u>.32?'ears':'idle',u>.32?'shock':'curious'),actor(f,2,-.4,3.15,1.05,u>.32?'ears':'idle',u>.32?'shock':'curious','#cb9360')];
 if(id==='lab'||id==='fail'||id==='design')return [actor(f,1,-.82,1.65,1.15,id==='design'?'point':id==='fail'?'think':'point',id==='design'?'happy':id==='fail'?'worried':'curious'),actor(f,2,.82,1.65,1.08,id==='design'?'cheer':'idle',id==='design'?'happy':'curious','#b08758')];
 if(id==='watch')return [actor(f,1,-.95,1.15,1.15,'watch','curious')];
 if(id==='dive')return [actor(f,1,-2.5,1.1,.95,u>.6?'point':'watch',u>.6?'shock':'curious')];
 if(id==='quiet')return [actor(f,1,1.1,3.25,1.15,'cheer','happy'),actor(f,2,-.4,3.15,1,'idle','happy','#cb9360')];
 return [];
}
export const fxAt=()=>[];
