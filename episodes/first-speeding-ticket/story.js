import {camFromKeys,idle,blinkAt,q} from './motion.js';
import {smooth,clamp,gaitAt} from './motion.mjs';
import {PRESETS,focusDistance} from './look.mjs';
import {drawWorker} from './episode-cast.js';
export const FPS=30,TOTAL=1510,DECK=0;
export const BEATS=[["hook",0,4.24,"A man got a speeding ticket for driving just eight miles an hour."],["village",4.24,8,"It was eighteen ninety-six, in a small English village."],["limit",8,12.64,"Cars were so new that the speed limit in towns was two miles an hour."],["flag",12.64,16.72,"The law even required a person to walk ahead with a warning flag."],["driver",16.72,21.6,"But Walter Arnold drove his horseless carriage at four times the limit."],["reaction",21.6,26.16,"A policeman noticed him, and had a very unusual way to give chase."],["bike",26.16,29.44,"He jumped onto his bicycle and started pedaling."],["chase",29.44,34,"Imagine being chased by the police, and hearing nothing but a bicycle bell."],["catch",34,37.6,"After about five miles, the officer finally caught him."],["fine",37.6,41.44,"Arnold was fined one shilling for speeding, plus costs."],["change",41.44,46.64,"Later that year, the law changed, and the speed limit was raised to fourteen miles an hour."],["payoff",46.64,50.333333333333336,"The first recorded speeding offender had been caught by a bicycle."]];
export const SHOTS=BEATS.map(([id,start,end,phrase],i)=>({id,start,end,phrase,set:'street',light:'day',a:Math.round(start*30),b:Math.round(end*30)-1,captionY:.71}));
export const shotAt=f=>SHOTS.find(s=>f>=s.a&&f<=s.b)||SHOTS.at(-1);
export const LIGHTS={day:{...PRESETS.day,az:32,el:51,sky:'#ecf5ff',ground:'#c0b29b',hemi:1.65,sun:'#fff5e3',sunI:2.65,fog:'#d7e1e2',fogNear:38,fogFar:120,vig:.025,shadowExt:16}};
export const lightFor=()=>LIGHTS.day;
export function worldAt(f){const s=shotAt(f),t=f/30,u=clamp((f-s.a)/Math.max(1,s.b-s.a));let x=0,bx=-5,v=0,bv=0;
switch(s.id){
case'hook':x=4*u;v=1;bx=x-2.5;bv=1;break;
case'village':x=-4+5*u;v=1;break;
case'limit':x=-1;break;
case'flag':x=-3+2*u;v=.4;break;
case'driver':x=0+12*u;v=2.7;break;
case'reaction':x=12+9*u;v=2.1;bx=11;break;
case'bike':x=21+7*u;v=1.7;bx=11+10*u*u;bv=4.8*u;break;
case'chase':x=28+17*u;v=3;bx=21+22*u;bv=3.9;break;
case'catch':x=45+5*(2*u-u*u);bx=43+4.3*(2*u-u*u);v=2.4*(1-u);bv=3.3*(1-u);break;
case'fine':x=50;bx=47.3;break;
case'change':x=50+18*u;v=3;bx=50;break;
default:x=50;bx=47.3;break;
}return{s,t,u,x,bx,v,bv};}
const K=(pos,look,fov=43,roll=0)=>({pos,look,fov,roll});
export function camAt(f){const w=worldAt(f),{s,x,bx,u}=w;let a,b;
switch(s.id){
case'hook':a=K([x+.65,2.4,8.0],[x,1.05,0],43);b=K([x+.4,2.6,8.2],[x,1.0,0],43);break;
case'village':a=K([x+4.5,4.2,10.6],[x,1.8,0],44);b=K([x+2.6,3.1,8.7],[x,1.58,0],43);break;
case'limit':a=K([-2.8,2.1,5.4],[-3,1.45,-2.5],36);b=K([-2.4,2,4.8],[-3,1.45,-2.5],35);break;
case'flag':a=K([x+1.4,2.5,8.5],[x+1.1,1.22,0],44);b=K([x+1.1,2.4,8.2],[x+1.1,1.22,0],44);break;
case'driver':a=K([x+1.6,1.9,4.5],[x,1.22,0],38);b=K([x+.7,2.1,5.3],[x,1.2,0],41);break;
case'reaction':a=K([11.8,1.9,4.2],[11,1.1,1.9],37);b=K([11.4,1.9,3.7],[11,1.3,1.9],34);break;
case'bike':a=K([bx+.9,2.1,6.5],[bx,.85,1.48],44);b=K([bx+.4,2.2,6.2],[bx,.85,1.48],44);break;
case'chase':{
 // Two motivated side-tracking shots, then reveal both vehicles only when they fit.
 if(u<.43){const k=u/.43;return K([bx+.35-.15*k,2.05,6.65],[bx+.12,.78,1.48],44);}
 if(u<.77){const k=(u-.43)/.34;return K([x+.65-.3*k,2.35,7.8],[x,.83,0],44);}
 const center=(x+bx)/2,dist=Math.abs(x-bx)+2.9;
 const z= Math.max(8.5,dist/(2*Math.tan(44*Math.PI/360)*.5625*.86));
 // Lower eye-line keeps the foreground verge out of frame; reserve margin for the nearer car.
 return K([center+z*.25,1.48,z+.95],[center+.28,1.32,.75],46);
 }
case'catch':{const left=bx-.99,right=x+1.55,center=(left+right)/2; if(u<.48)return K([bx+.7,1.9,6.8],[bx+.20,1.02,1.48],44);const z=Math.max(10.2,(right-left+.65)/(2*Math.tan(44*Math.PI/360)*.5625*.93)+1.48);return K([center+z*.25,1.48,z+.40],[center+.15,1.30,.75],45);}
case'fine':a=K([51.1,2.2,6.9],[50.65,1.2,1.0],42);b=K([51.4,2.05,6.5],[50.95,1.25,1.2],40);break;
case'change':a=K([x+3,3.4,8],[x,1.1,0],44);b=K([60,2.7,6],[58,1.4,-2.5],39);break;
default:{
 // Payoff: establish the stopped pair, then land on the bicycle as the final word arrives.
 if(u>.56){const k=(u-.56)/.44;return K([bx+.45,1.85,7.2-.22*k],[bx+.48,.95,1.48],44);}
 a=K([48.8,2.35,10.6],[48.9,1.22,.75],44);b=K([48.5,2.2,9.8],[48.7,1.15,.75],43);
 break;}
}
const c=camFromKeys([{f:s.a,...a},{f:s.b,...b}],f,{creep:.0001});
const q=(f-s.a)/30;const punch=Math.floor(q/1.8)%2;
// Continuous lens motion only; no arbitrary mid-shot jumps.
if(s.id==='driver')c.fov*=1-.025*Math.sin(Math.PI*u);
return c;}
export const dofAt=f=>{const c=camAt(f);return{focus:focusDistance(c.pos,c.look),cinf:1.6,near:1}};
function actor(f,seed,x,y,z,sz,pose,mood,shirt,extra={}){const a=idle(f,seed),o={seed,pose,mood,shirt,helmet:false,blink:blinkAt(f,seed),head:q(a.headTilt*.008,3),gaze:.2,gesture:q(Math.sin(f*.14),2),...extra};return{key:JSON.stringify(o),draw:p=>drawWorker(p,o),x,y,z,s:sz,blob:y<.2,roll:a.tilt*.001,...(['drive','cycle'].includes(pose)?{fixedYaw:0}: {})};}
export function castAt(f){const {s,x,bx,t,u,v,bv}=worldAt(f),out=[];
const ride=['hook','bike','chase','catch'].includes(s.id);
const stopped=['fine','payoff'].includes(s.id);
out.push(actor(f,1,x-.50,.5375+Math.min(1,v)*.012*Math.sin(x*10),.12,1,'drive','focus','#79604b',{hat:'bowler'}));
if(ride)out.push(actor(f,2,bx-.17,.1625,1.61,1,'cycle','focus','#26394c',{hat:'police',phase:q(-bx/.55,3)}));
if(s.id==='reaction'||stopped)out.push(actor(f,2,s.id==='reaction'?11:s.id==='payoff'?48.65:51.35,0,2.15,1,s.id==='fine'?'point':'idle','focus','#26394c',{hat:'police'}));
if(s.id==='flag'){const g=gaitAt(t,{speed:.8,cycleDistance:1.05});out.push(actor(f,3,x+2.1,0,.15,.87,'wave','focus','#6d5440',{hat:'bowler',legs:[g.left.x-g.hipX,g.left.y,g.right.x-g.hipX,g.right.y]}));}
for(let i=0;i<18;i++){let px=-8+i*5.5;if(Math.abs(px-x)>12)continue;const phase=t*.7+i,walk=i%3===0;const g=gaitAt(phase,{speed:.65,cycleDistance:1.0});out.push(actor(f,20+i,px+(walk?Math.sin(phase*.35)*.6:0),.035,-3.7,.83+(i%4)*.03,walk?'walk':'idle',i%2?'shock':'focus',['#725b46','#536454','#665d66','#89705a'][i%4],{hat:'bowler',legs:walk?[g.left.x-g.hipX,g.left.y,g.right.x-g.hipX,g.right.y]:null,shoulder:g.shoulderRoll}));}
return out;}
export const fxAt=()=>[];

// All episode actors are now real scene meshes; the legacy billboard pass is intentionally empty.
export const actorsAt=()=>[];
