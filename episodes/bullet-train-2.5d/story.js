import {camFromKeys,idle,blinkAt,q,M,clamp} from './motion.js';
import {drawEngineer} from './episode-cast.js';
export const FPS=30,TOTAL=1861,DECK=0;
const raw=[
 ['hook',0,5.4,'rail','day'],['speed',5.4,10.85,'rail','day'],['boom',10.85,17.7,'rail','day'],
 ['pressure',17.7,21.3,'rail','blue'],['lab',21.3,26.3,'lab','day'],['fail',26.3,33.7,'lab','golden'],
 ['watch',33.7,36.5,'river','golden'],['dive',36.5,41.4,'river','day'],['beak',41.4,45.9,'river','day'],
 ['design',45.9,49.7,'lab','day'],['quiet',49.7,54.5,'rail','day'],['final',54.5,62.04,'rail','golden']
];
export const SHOTS=raw.map(([id,a,b,set,light],i)=>({id,a:Math.round(a*30),b:i===raw.length-1?TOTAL-1:Math.round(b*30)-1,set,light,captionY:set==='lab'?.69:set==='river'?.665:.67,trans:i>0&&set!==raw[i-1][3]?'whiteFlash':undefined}));
export const shotAt=f=>SHOTS.find(s=>f>=s.a&&f<=s.b)||SHOTS[SHOTS.length-1];
export const LIGHTS={
 day:{az:35,el:48,sky:'#d5e7ff',ground:'#7c9164',hemi:1.48,sun:'#fff4db',sunI:2.45,fog:'#bcd9e9',fogNear:24,fogFar:110,skyTop:'#176dc2',skyHor:'#c8e8f4',vig:.12,shadowExt:16},
 golden:{az:38,el:32,sky:'#d5bfd7',ground:'#866e4e',hemi:1.42,sun:'#ffdda7',sunI:2.45,fog:'#e2c6a9',fogNear:35,fogFar:170,skyTop:'#718ab9',skyHor:'#ffdbaf',sunDisc:'#fff3c9',sunSize:.006,vig:.18,shadowExt:16},
 blue:{az:45,el:43,sky:'#b7d5ff',ground:'#6c8192',hemi:1.5,sun:'#ddeeff',sunI:1.5,fog:'#a8c6df',fogNear:30,fogFar:130,skyTop:'#4c6a98',skyHor:'#b9cddd',vig:.18,shadowExt:16}
};
export const lightFor=s=>LIGHTS[s.light];
export const progress=(f,s=shotAt(f))=>clamp((f-s.a)/Math.max(1,s.b-s.a));
export function worldAt(f){
 const s=shotAt(f),u=progress(f,s),t=f/30;
 let trainX=-4+u*12, long=s.id==='quiet'||s.id==='final';
 if(s.id==='hook')trainX=-2+u*18;
 if(s.id==='speed')trainX=-6+u*30;
 if(s.id==='boom')trainX=-9+u*19;
 if(s.id==='pressure')trainX=-10+u*10;
 if(s.id==='quiet')trainX=-7+u*15;
 if(s.id==='final')trainX=-3+u*22;
 let bird=[-1.6,3.8,0],pitch=0,flap=Math.sin(t*23.5)*(.92+.14*Math.sin(t*2.1))+.12*Math.sin(t*47);
 if(s.id==='hook')bird=[trainX+2.7+.55*Math.sin(t*1.8),3.12+Math.sin(t*3)*.22,.65+.16*Math.sin(t*2)];
 if(s.id==='watch')bird=[1.1,1.9,-.3],flap=.05;
 if(s.id==='dive'){
  const d=M.smooth(clamp((u-.13)/.52)),up=M.smooth(clamp((u-.67)/.33));
  bird=[-1.5+3.1*d+1.8*up,2.7-2.05*d+1.65*up,-.35];
  pitch=-1.12*d+1.7*up;flap*=d>.3&&up<.15?.18:1;
 }
 if(s.id==='beak')bird=[-.8+2.4*u,.9+.8*Math.sin(Math.PI*u),-.2],pitch=-.3+u*.5;
 if(s.id==='final')bird=[trainX+3.0,3.05+.24*Math.sin(t*2.7),.65];
 return {s,u,t,trainX,long,bird,pitch,flap,burst:s.id==='boom'?clamp((u-.33)/.62):s.id==='pressure'?u:s.id==='quiet'?clamp((u-.36)/.64):-1};
}
export function camAt(f){
 const w=worldAt(f),s=w.s,u=w.u,x=w.trainX;
 const key=(a,b,fov=38,roll=0)=>({pos:a,look:b,fov,roll});
 let A,B;
 switch(s.id){
 case 'hook': {
  // Start with a close bird, widen to its surprising connection with the train.
  const k=M.smooth(clamp(u/.32));const b=w.bird;
  const pos=[b[0]+1.7+(4.2*k),b[1]+.5+(1.1*k),b[2]+3.7+6.6*k];
  const look=[b[0]-.15-2.1*k,b[1]-.12-1.17*k,b[2]*(1-k)];
  return key(pos,look,37+8*k,1.5*(1-k));
 }
 case 'speed':{
  if(u<.47){const q=M.smooth(u/.47);return key([x+8.8,2.35+.4*q,8.4+q],[x+.95,1.5,0],43,-1.8+.8*q);}
  const q=M.smooth((u-.47)/.53);return key([x+3.8,3.9+1.7*q,11.0+1.4*q],[x-.2,1.4,0],44,-.4);
 }
 case 'boom': A=key([6.7,3.1,10.4],[-2.2,1.9,0],43);B=key([7.9,3.3,10],[.4,1.9,0],44,-2);break;
 case 'pressure': A=key([x+7.0,3.6,7.9],[x+1.6,1.35,0],40);B=key([x+8.1,4.3,9.5],[x+1.5,1.55,0],43);break;
 case 'lab': if(u>.57){const q=M.smooth((u-.57)/.43);return key([2.1-.6*q,2.6,5.6-.35*q],[.35,1.3,0],39,0);} A=key([.9,2.8,8.5],[0,1.6,.1],40);B=key([.6,2.6,7.7],[0,1.5,.2],39);break;
 case 'fail': if(u>.66){const q=M.smooth((u-.66)/.34);return key([-.3,2.6,5.7-.7*q],[-.75,1.5,1.1],37,-1.7*q);} A=key([.25,2.7,8.2],[0,1.45,.4],41);B=key([.05,2.5,7.7],[0,1.4,.5],40,-1);break;
 case 'watch': A=key([.7,2.9,7.8],[.0,1.48,.1],43);B=key([1.3,2.55,6.6],[.3,1.55,.1],42);break;
 case 'dive': {const y=w.bird[1];return key([w.bird[0]+2.05,y+1.4,4.9],[w.bird[0]+.15,y-.1,-.25],40,2*Math.sin(Math.PI*u));}
 case 'beak': A=key([w.bird[0]+.7,2.35,4.6],[w.bird[0]+.25,w.bird[1],-.2],36);B=key([w.bird[0]+.8,2.3,4.1],[w.bird[0]+.35,w.bird[1],-.2],35);break;
 case 'design': if(u>.34&&u<.72){const q=M.smooth((u-.34)/.38);return key([2.4-1.4*q,2.45,5.2],[.65,1.25,0],36);} A=key([.6,2.8,8.4],[0,1.6,.25],42);B=key([.25,2.7,7.9],[0,1.5,.35],41);break;
 case 'quiet': A=key([8.2,3.6,11],[-1.4,1.6,0],45);B=key([8,3.3,10.3],[1.3,1.6,0],44);break;
 default:A=key([x+8.0,4.8,10.7],[x+1.45,2.1,0],44);B=key([x+9.5,6.1,12.5],[x+1.2,2.3,0],46);break;
 }
 return camFromKeys([{f:s.a,...A},{f:s.b,...B}],f,{creep:.0003,kicks:s.id==='boom'?[{f:s.a+Math.round((s.b-s.a)*.36),a:.045}]:[]});
}
export const dofAt=f=>({focus:Math.hypot(...camAt(f).pos.map((v,i)=>v-camAt(f).look[i])),cinf:shotAt(f).id==='beak'?5:1.1,near:1});
const actor=(f,seed,x,z,s,pose,mood,shirt,step=0)=>{const a=idle(f,seed),o={pose,mood,shirt,step:q(step),gesture:q(Math.sin(f*.105+seed)*.55,2),tilt:q(a.tilt*.019+.014*Math.sin(f*.095+seed),3),head:q(a.headTilt*.019+.027*Math.sin(f*.11+seed),3),blink:blinkAt(f,seed),look:.4,cap:seed===2,glasses:seed!==2};return {key:JSON.stringify(o),draw:p=>drawEngineer(p,o),x,y:a.bob,z,s,roll:a.tilt*.005}};
export function actorsAt(f,T){const w=worldAt(f),id=w.s.id,u=w.u, t=w.t;
 if(id==='boom')return [actor(f,1,1.1,3.25,1.22,u>.32?'ears':'idle',u>.32?'shock':'curious'),actor(f,2,-.4,3.15,1.05,u>.32?'ears':'idle',u>.32?'shock':'curious','#cb9360')];
 if(id==='lab'||id==='fail'||id==='design')return [actor(f,1,-.82,1.65,1.15,id==='design'?(u>.45?'cheer':'point'):id==='fail'?(u>.4?'think':'idle'):(u>.15?'point':'idle'),id==='design'?'happy':id==='fail'?'worried':'curious'),actor(f,2,.82,1.65,1.08,id==='design'?(u>.43?'cheer':'think'):id==='lab'&&u>.55?'point':'idle',id==='design'?'happy':id==='fail'?'worried':'curious','#b08758')];
 if(id==='watch')return [actor(f,1,-.95,1.15,1.15,'watch','curious')];
 if(id==='dive')return [actor(f,1,-2.5,1.1,.95,u>.6?'point':'watch',u>.6?'shock':'curious')];
 if(id==='quiet')return [actor(f,1,1.1,3.25,1.15,'cheer','happy'),actor(f,2,-.4,3.15,1,'idle','happy','#cb9360')];
 return [];
}
export const fxAt=()=>[];
