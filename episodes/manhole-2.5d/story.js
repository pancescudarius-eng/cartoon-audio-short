import {camFromKeys,idle,blinkAt,q,M,clamp} from './motion.js';
import {drawEngineer} from './episode-cast.js';
export const FPS=30,TOTAL=1762,DECK=0;
const raw=[["hook",0,3.98,"street","day"],["city",3.98,7.99,"street","day"],["traffic",7.99,12.03,"street","day"],["strong",12.03,14.93,"studio","day"],["shapes",14.93,21.8,"studio","day"],["problem",21.8,23.66,"square","blue"],["tilt",23.66,29.1,"square","blue"],["shaft",29.1,34.18,"shaft","blue"],["pivot",34.18,36.22,"round","day"],["rotate",36.22,41.34,"round","day"],["proof",41.34,44.22,"round","day"],["roll",44.22,47.79,"street","day"],["fit",47.79,50.7,"street","day"],["final",50.7,58.72,"street","golden"]];
export const SHOTS=raw.map(([id,a,b,set,light],i)=>({id,a:Math.round(a*30),b:i===raw.length-1?TOTAL-1:Math.round(b*30)-1,set,light,captionY:set==='street'?.69:.70,trans:i>0&&set!==raw[i-1][3]?'whiteFlash':undefined}));
export const shotAt=f=>SHOTS.find(s=>f>=s.a&&f<=s.b)||SHOTS[SHOTS.length-1];
export const LIGHTS={
 day:{az:35,el:48,sky:'#d5e7ff',ground:'#7c9164',hemi:1.48,sun:'#fff4db',sunI:2.45,fog:'#bcd9e9',fogNear:24,fogFar:110,skyTop:'#176dc2',skyHor:'#c8e8f4',vig:.12,shadowExt:16},
 golden:{az:38,el:32,sky:'#d5bfd7',ground:'#866e4e',hemi:1.42,sun:'#ffdda7',sunI:2.45,fog:'#e2c6a9',fogNear:35,fogFar:170,skyTop:'#718ab9',skyHor:'#ffdbaf',sunDisc:'#fff3c9',sunSize:.006,vig:.18,shadowExt:16},
 blue:{az:45,el:43,sky:'#b7d5ff',ground:'#6c8192',hemi:1.5,sun:'#ddeeff',sunI:1.5,fog:'#a8c6df',fogNear:30,fogFar:130,skyTop:'#4c6a98',skyHor:'#b9cddd',vig:.18,shadowExt:16}
};
export const lightFor=s=>LIGHTS[s.light];
export const progress=(f,s=shotAt(f))=>clamp((f-s.a)/Math.max(1,s.b-s.a));

export function worldAt(f){const s=shotAt(f),u=progress(f,s),t=f/30;return {s,u,t}}
export function camAt(f){const {s,u,t}=worldAt(f),key=(pos,look,fov=42,roll=0)=>({pos,look,fov,roll});let A,B;
switch(s.id){
case 'hook': A=key([1.2,1.3,2.4],[0,.08,0],39);B=key([2.4,2.4,4.2],[0,.40,0],42);break;
case 'city': A=key([4.7,4.1,8.2],[0,1.15,0],46);B=key([3.9,3.1,7.5],[0,.9,0],44);break;
case 'traffic': A=key([3.2,1.2,5.6],[0,.45,0],43);B=key([2.5,1.45,4.9],[0,.45,0],42);break;
case 'strong': A=key([2.2,2.9,4.4],[0,.85,0],39);B=key([1.6,2.5,3.8],[0,.82,0],38);break;
case 'shapes': A=key([.5,4.8,4.1],[0,.65,0],46);B=key([-.6,4.2,4.2],[0,.65,0],43);break;
case 'problem': A=key([2.6,3.7,4.5],[0,.05,0],40);B=key([2.1,3.4,4],[0,.12,0],39);break;
case 'tilt': A=key([2.4,3.1,4.1],[0,.18,0],42);B=key([2.5,2.8,3.9],[0,-.35,0],42,-2);break;
case 'shaft': A=key([2.65,.85,4.9],[0,-1.45,0],46);B=key([1.9,-.15,4.5],[0,-2.05,0],45);break;
case 'pivot': A=key([2.3,3.2,4.6],[0,.15,0],40);B=key([1.7,2.6,3.8],[0,.25,0],39);break;
case 'rotate': A=key([2.8,2.9,4.0],[0,.2,0],42);B=key([-2.4,2.8,4.1],[0,.2,0],42);break;
case 'proof': A=key([0,5.4,1.3],[0,.15,0],40);B=key([.15,5.1,1.5],[0,.15,0],38);break;
case 'roll': {const x=-1.65+3.1*M.smooth(clamp((t-45.5)/2.25));return key([x+2.3,1.8,4.1],[x,.85,.25],40);}
case 'fit': A=key([2.6,2.3,4.2],[0,.6,0],42);B=key([1.7,2.9,3.5],[0,.3,0],39);break;
default:A=key([3.5,3.2,6.8],[0,.6,0],44);B=key([1.3,1.4,2.7],[0,.08,0],38);break;
}return camFromKeys([{f:s.a,...A},{f:s.b,...B}],f,{creep:.0003,kicks:s.id==='tilt'?[{f:830,a:.04}]:[]});}
export const dofAt=f=>{const c=camAt(f);return {focus:Math.hypot(...c.pos.map((v,i)=>v-c.look[i])),cinf:shotAt(f).id==='hook'?5:1.6,near:1}};
const actor=(f,seed,x,z,s,pose,mood,shirt,step=0)=>{const a=idle(f,seed),o={pose,mood,shirt,step:q(step),gesture:q(Math.sin(f*.105+seed)*.55,2),tilt:q(a.tilt*.019+.014*Math.sin(f*.095+seed),3),head:q(a.headTilt*.019+.027*Math.sin(f*.11+seed),3),blink:blinkAt(f,seed),look:.4,cap:true,glasses:seed===2};return {key:JSON.stringify(o),draw:p=>drawEngineer(p,o),x,y:a.bob,z,s,roll:a.tilt*.005}};

export function actorsAt(f,T){const {s,u,t}=worldAt(f);const a=(seed,x,z,pose,mood,step=0)=>actor(f,seed,x,z,.88,pose,mood,seed===1?'#dc8b37':'#487a92',step);
if(s.id==='city')return [a(1,-.8,-1.2,'point','curious'),a(2,.8,-1.45,'idle','curious'),a(3,-2+4*u,-3.3,'idle','happy',t*1.7)];
if(s.id==='traffic')return [a(1,-.9,-1.25,'point','curious'),a(2,1.1,-1.5,'idle','curious')];
if(s.id==='problem'||s.id==='tilt')return [a(1,-1.12,-.95,u>.6?'ears':'point',u>.6?'shock':'curious'),a(2,1.03,-1.1,u>.6?'think':'idle',u>.6?'worried':'curious')];
if(s.id==='shaft')return [a(1,-.9,-1.0,'think','worried')];
if(s.id==='pivot'||s.id==='rotate')return [a(1,-1.12,-1.1,'point','curious'),a(2,1.12,-1.1,'idle','happy')];
if(s.id==='roll'){const x=-1.65+3.1*M.smooth(clamp((t-45.5)/2.25));return [a(1,x-.75,.28,'point','happy',t*2.2)];}
if(s.id==='fit')return [a(1,-1.05,-.8,'point','happy'),a(2,1.05,-1.1,'cheer','happy')];
if(s.id==='final')return u<.48?[a(1,-.95,-1.35,'cheer','happy'),a(2,.9,-1.35,'idle','happy')]:[];
return [];}
export const fxAt=()=>[];
