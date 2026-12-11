import {camFromKeys,idle,blinkAt,q} from './motion.js';
import {smooth,clamp,gaitAt} from './motion.mjs';
import {PRESETS,focusDistance} from './look.mjs';
import {drawWorker} from './episode-cast.js';
export const FPS=30,TOTAL=1510,DECK=0;
export const BEATS=[["hook",0,4.24,"A man got a speeding ticket for driving just eight miles an hour."],["village",4.24,8,"It was eighteen ninety-six, in a small English village."],["limit",8,12.64,"Cars were so new that the speed limit in towns was two miles an hour."],["flag",12.64,16.72,"The law even required a person to walk ahead with a warning flag."],["driver",16.72,21.6,"But Walter Arnold drove his horseless carriage at four times the limit."],["reaction",21.6,26.16,"A policeman noticed him, and had a very unusual way to give chase."],["bike",26.16,29.44,"He jumped onto his bicycle and started pedaling."],["chase",29.44,34,"Imagine being chased by the police, and hearing nothing but a bicycle bell."],["catch",34,37.6,"After about five miles, the officer finally caught him."],["fine",37.6,41.44,"Arnold was fined one shilling for speeding, plus costs."],["change",41.44,46.64,"Later that year, the law changed, and the speed limit was raised to fourteen miles an hour."],["payoff",46.64,50.333333333333336,"The first recorded speeding offender had been caught by a bicycle."]];
export const SHOTS=BEATS.map(([id,start,end,phrase],i)=>({id,start,end,phrase,set:'street',light:'day',a:Math.round(start*30),b:Math.round(end*30)-1,captionY:.71}));
export const shotAt=f=>SHOTS.find(s=>f>=s.a&&f<=s.b)||SHOTS.at(-1);
export const LIGHTS={day:{...PRESETS.day,az:48,el:39,sky:'#d9e9ff',ground:'#c8af88',hemi:1.18,sun:'#ffe0b0',sunI:3.05,fog:'#d7e1e2',fogNear:75,fogFar:190,vig:.035,shadowExt:13}};
export const lightFor=()=>LIGHTS.day;
export function worldAt(f){const s=shotAt(f),t=f/30,u=clamp((f-s.a)/Math.max(1,s.b-s.a));let x=0,bx=-5,v=0,bv=0;
switch(s.id){
case'hook':x=4*u;v=1;bx=x-2.5;bv=1;break;
case'village':x=-4+5*u;v=1;break;
case'limit':x=-1.8+1.1*u;v=.38;break;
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
export function baseCamAt(f){const w=worldAt(f),{s,x,bx,u}=w;let a,b;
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

// Word-anchored editorial cuts, motivated by a new subject, action or fact.
// Every interval below is under 2.1 seconds; no random lens pulses.
const editorial=[
 [0,1.76,'hookPair'],[1.76,3.44,'carFront'],[3.44,4.24,'wheel'],
 [4.24,6.00,'village'],[6,8,'shop'],
 [8,9.60,'carSide'],[9.60,11.16,'limit'],[11.16,12.64,'limitDetail'],
 [12.64,14.48,'flagWide'],[14.48,15.84,'flagWalk'],[15.84,16.72,'flagDetail'],
 [16.72,18.48,'driver'],[18.48,19.76,'wheel'],[19.76,21.6,'carFront'],
 [21.6,23.44,'officer'],[23.44,24.88,'officerBike'],[24.88,26.16,'bikeReady'],
 [26.16,27.76,'bikeMount'],[27.76,29.44,'pedals'],
 [29.44,31.48,'bikeRide'],[31.48,32.64,'carSide'],[32.64,34,'bell'],
 [34,35.56,'chaseClose'],[35.56,37.6,'catch'],
 [37.6,38.56,'fineWide'],[38.56,40.16,'ticket'],[40.16,41.44,'fineReaction'],
 [41.44,43.44,'changeRoad'],[43.44,45.12,'newLimit'],[45.12,46.64,'newLimitDetail'],
 [46.64,48.56,'payoffPair'],[48.56,50.3333333333,'payoffBike']
];
export function camAt(f){
 const {t,s,x,bx}=worldAt(f),e=editorial.find(v=>t>=v[0]&&t<v[1])||editorial.at(-1);
 const k=smooth(clamp((t-e[0])/(e[1]-e[0]))),p=.20*(1-k);
 switch(e[2]){
 case'hookPair':return K([x+1.2,1.95,10.2-p],[x-.85,1.08,.64],44);
 case'carFront':return K([x+2.6,1.88,6.2-p],[x+.28,1.20,.04],42);
 case'wheel':return K([x+1.7,1.18,4.8-p],[x+.65,.66,.48],36);
 case'village':return K([x+3.1,3.1,9.3-p],[x,1.76,-.55],44);
 case'shop':return K([.8-p,2.8,4.8],[0,2.5,-4.25],43);
 case'carSide':return K([x+.45,1.83,8.2-p],[x,1.07,0],43);
 case'limit':return K([-2.95,1.78,1.35-p],[-3,1.65,-2.43],48);
 case'limitDetail':return K([-3.05,1.76,1.05-p],[-3,1.65,-2.43],52);
 case'flagWide':return K([x+1.6,1.95,8.5-p],[x+1.05,1.13,.1],44);
 case'flagWalk':return K([x+2.9,1.75,4.6-p],[x+2.1,1.1,.20],42);
 case'flagDetail':return K([x+2.8,1.87,3.7-p],[x+2.55,1.52,.40],37);
 case'driver':return K([x+.65,1.87,4.75-p],[x-.38,1.60,.05],40);
 case'officer':return K([11.3,1.77,5.25-p],[11,1.29,2.15],36);
 case'officerBike':return K([11.9,1.85,7.15-p],[11,1.0,1.8],42);
 case'bikeReady':return K([11.9,1.28,5.8-p],[11.3,.73,1.48],40);
 case'bikeMount':return K([bx+.7,1.85,6.5-p],[bx+.10,1.03,1.48],43);
 case'pedals':return K([bx+.42,1.12,4.95-p],[bx+.03,.57,1.48],40);
 case'bikeRide':return K([bx+.45,1.87,6.9-p],[bx+.12,1.02,1.48],43);
 case'bell':return K([bx+.9,1.43,4.5-p],[bx+.46,1.12,1.65],34);
 case'chaseClose':return K([bx+.75,1.8,6.8-p],[bx+.17,1.02,1.48],44);
 case'catch':{const left=bx-.99,right=x+1.55,mid=(left+right)/2,z=Math.max(10.3,(right-left+.65)/(2*Math.tan(45*Math.PI/360)*.5625*.90)+1.4);return K([mid+z*.12,2.1,z+.4],[mid+.16,1.95,.75],45);}
 case'fineWide':return K([51.1,1.93,6.9-p],[50.8,1.2,1.02],42);
 case'ticket':return K([52.10,1.42,4.3-p],[51.78,1.19,2.18],33);
 case'fineReaction':return K([50.2,1.89,4.85-p],[49.70,1.75,.12],40);
 case'changeRoad':return K([x+2.3,2.25,7.9-p],[x,1.05,0],43);
 case'newLimit':return K([58.05,1.78,1.35-p],[58,1.65,-2.43],50);
 case'newLimitDetail':return K([58.05,1.76,1.05-p],[58,1.65,-2.43],54);
 case'payoffPair':return K([49.5,2.0,10.5-p],[48.9,1.65,.75],44);
 case'payoffBike':return K([bx+.25,1.75,7.8-p],[bx+.05,1.15,1.48],48);
 default:return baseCamAt(f);
 }}
// User requests fully sharp environment. Disable depth-of-field blur.
export const dofAt=f=>{const c=camAt(f);return{focus:focusDistance(c.pos,c.look),cinf:0,near:0}};
function actor(f,seed,x,y,z,sz,pose,mood,shirt,extra={}){const a=idle(f,seed),o={seed,pose,mood,shirt,helmet:false,blink:blinkAt(f,seed),head:q(a.headTilt*.008,3),gaze:.2,gesture:q(Math.sin(f*.14),2),...extra};return{key:JSON.stringify(o),draw:p=>drawWorker(p,o),x,y,z,s:sz,blob:y<.2,roll:a.tilt*.001,...(['drive','cycle'].includes(pose)?{fixedYaw:0}: {})};}
export function castAt(f){const {s,x,bx,t,u,v,bv}=worldAt(f),out=[];
const ride=['hook','bike','chase','catch'].includes(s.id);
const stopped=['fine','payoff'].includes(s.id);
out.push(actor(f,1,x-.50,.5375+Math.min(1,v)*.012*Math.sin(x*10),.12,1,'drive','focus','#79604b',{hat:'bowler',lookYaw:s.id==='fine'?-.38*Math.sin(Math.PI*u):0,expression:s.id==='fine'?'shock':'focus'}));
if(ride)out.push(actor(f,2,bx-.17,.1625,1.61,1,'cycle','focus','#26394c',{hat:'police',phase:q(-bx/.55,3),mount:s.id==='bike'?smooth(clamp((t-26.16)/.82)):1}));
if(s.id==='reaction'||stopped)out.push(actor(f,2,s.id==='reaction'?11:s.id==='payoff'?48.65:51.35,0,2.15,1,s.id==='fine'?'point':s.id==='reaction'&&t>23.44?'reach':'idle',s.id==='reaction'&&t<23.44?'shock':'focus','#26394c',{hat:'police',lookYaw:s.id==='reaction'?1.0*smooth(clamp((t-22.24)/.55))-.9*smooth(clamp((t-23.44)/.6)):0}));
if(s.id==='flag'){const g=gaitAt(t,{speed:.8,cycleDistance:1.05});out.push(actor(f,3,x+2.1,0,.15,.87,'wave','focus','#6d5440',{hat:'bowler',legs:[g.left.x-g.hipX,g.left.y,g.right.x-g.hipX,g.right.y]}));}
for(let i=0;i<18;i++){let px=-8+i*5.5;if(Math.abs(px-x)>12)continue;const phase=t*.7+i,walk=i%3===0;const g=gaitAt(phase,{speed:.65,cycleDistance:1.0});out.push(actor(f,20+i,px+(walk?Math.sin(phase*.35)*.6:0),.035,-3.7,.83+(i%4)*.03,walk?'walk':'idle',i%2?'shock':'focus',['#725b46','#536454','#665d66','#89705a'][i%4],{hat:'bowler',legs:walk?[g.left.x-g.hipX,g.left.y,g.right.x-g.hipX,g.right.y]:null,shoulder:g.shoulderRoll}));}
return out;}
export const fxAt=()=>[];

// All episode actors are now real scene meshes; the legacy billboard pass is intentionally empty.
export const actorsAt=()=>[];
