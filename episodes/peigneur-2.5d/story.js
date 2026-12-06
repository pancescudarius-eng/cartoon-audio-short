import {camFromKeys,idle,blinkAt,q} from './motion.js';
import {smooth,clamp,gaitAt,damped,seeded01} from './motion.mjs';
import {PRESETS,portraitDistance,focusDistance} from './look.mjs';
import {drawWorker} from './episode-cast.js';
export const FPS=30,TOTAL=1836,DECK=0;
export const BEATS=[{"id":"hook","a":0,"b":4.469,"set":"lake","light":"day","phrase":"Imagine watching an entire lake disappear down a hole."},{"id":"establish","a":4.469,"b":9.84,"set":"lake","light":"day","phrase":"In November nineteen eighty, workers were drilling for oil on Lake Peigneur in Louisiana."},{"id":"stuck","a":9.84,"b":13.64,"set":"deck","light":"day","phrase":"Everything seemed normal, until their drill got stuck."},{"id":"tilt","a":13.64,"b":16.947,"set":"deck","light":"day","phrase":"The platform began to tilt, and the crew hurried off."},{"id":"mine","a":16.947,"b":21.8,"set":"section","light":"workshop","phrase":"Beneath the lake was an enormous salt mine, filled with underground tunnels."},{"id":"breach","a":21.8,"b":26.08,"set":"section","light":"workshop","phrase":"Water found a way into the mine, dissolving salt and enlarging the opening."},{"id":"drain","a":26.08,"b":29.246,"set":"lake","light":"day","phrase":"The lake suddenly had a giant drain."},{"id":"rig","a":29.246,"b":33.04,"set":"lake","light":"day","phrase":"A whirlpool grew so powerful that it swallowed drilling equipment,"},{"id":"barges","a":33.04,"b":35.12,"set":"lake","light":"day","phrase":"eleven barges, a tugboat,"},{"id":"shore","a":35.12,"b":37.44,"set":"lake","light":"day","phrase":"and even chunks of the shoreline."},{"id":"escape","a":37.44,"b":40.68,"set":"mine","light":"workshop","phrase":"Meanwhile, miners rushed to escape the flooding tunnels."},{"id":"safe","a":40.68,"b":43.2,"set":"shore","light":"day","phrase":"Amazingly, everyone escaped alive."},{"id":"twist","a":43.2,"b":44.96,"set":"canal","light":"day","phrase":"But here's the strangest part."},{"id":"reverse","a":44.96,"b":49.973,"set":"canal","light":"day","phrase":"The canal that normally carried water toward the Gulf of Mexico reversed direction."},{"id":"fall","a":49.973,"b":54.51,"set":"canal","light":"day","phrase":"Water rushed back into the empty basin, creating a temporary waterfall."},{"id":"refill","a":54.51,"b":56.56,"set":"lake","light":"day","phrase":"Within days, the lake was full again."},{"id":"payoff","a":56.56,"b":61.2,"set":"section","light":"day","phrase":"Only now, a shallow freshwater lake had become a much deeper, salty one."}];
export const SHOTS=BEATS.map((s,i)=>({...s,start:s.a,end:s.b,a:Math.round(s.a*30),b:i===BEATS.length-1?TOTAL-1:Math.round(s.b*30)-1,captionY:.71}));
export const shotAt=f=>SHOTS.find(s=>f>=s.a&&f<=s.b)||SHOTS.at(-1);
export const progress=(f,s=shotAt(f))=>clamp((f-s.a)/Math.max(1,s.b-s.a));
export const LIGHTS={...PRESETS,day:{...PRESETS.day,shadowExt:18},golden:{...PRESETS.golden,shadowExt:20},workshop:{...PRESETS.workshop,hemi:.68,sunI:1.6,shadowExt:11,fogNear:15}};
export const lightFor=s=>LIGHTS[s.light];
export function worldAt(f){const s=shotAt(f),u=progress(f,s),t=f/30;let vortex=0,level=0,rigSink=0,tilt=0,flow=0,breach=0;
if(s.id==='hook'){vortex=.8+.2*u;rigSink=.35+.45*u;}
if(s.id==='tilt')tilt=.20*smooth(u)+.025*damped(u,{hz:4,decay:2});
if(s.id==='breach')breach=.12+.88*smooth(u);
if(s.id==='drain'){vortex=.25+.65*smooth(u);}
if(s.id==='rig'){vortex=.95;rigSink=smooth(u);}
if(s.id==='barges'||s.id==='shore'){vortex=1;rigSink=1;level=-.3-.9*u;}
if(s.id==='reverse'){flow=t>=48.36?1:-1;level=-2.4;}
if(s.id==='twist'){level=-2.4;flow=-1;}
if(s.id==='fall'){flow=1;level=-2.4+u*.6;}
if(s.id==='refill')level=-2.1*(1-smooth(u));
return {s,u,t,vortex,level,rigSink,tilt,flow,breach};}
const K=(pos,look,fov=42,roll=0)=>({pos,look,fov,roll});
export function camAt(f){const w=worldAt(f),{s,u}=w;let A,B;const wide=portraitDistance({width:17,height:8,depth:3,vfov:48,occupancy:.87});
switch(s.id){
case'hook':A=K([9,17,18],[0,-.8,0],49,-2);B=K([4,21,14],[0,-1.2,0],48,-1);break;
case'establish':A=K([8,22,wide*.61],[0,1.5,0],48);B=K([6,14,20],[0,1.8,0],45);break;
case'stuck':A=K([1.5,2.4,6.6],[0,1.3,0],40);B=K([.7,2.2,5.4],[0,1.3,0],38);break;
case'tilt':A=K([3,3.8,9],[0,1.2,0],44,-1);B=K([1.7,2.9,7.8],[0,1.2,0],43,4);break;
case'mine':A=K([5,5,24],[0,-2.0,0],45);B=K([2,2.2,22],[0,-2.6,0],43);break;
case'breach':A=K([1.6,1.5,16],[0,-2.7,.1],42);B=K([.3,-.4,13],[0,-3.3,.1],39);break;
case'drain':A=K([6,20,19],[0,-.8,0],47);B=K([4,22,14],[0,-1,0],46);break;
case'rig':A=K([8,11,22],[0,1,0],49);B=K([3,12,17],[0,-.2,0],45);break;
case'barges':A=K([6,23,20],[0,-1,0],49);B=K([1,20,19],[0,-1.4,0],47);break;
case'shore':A=K([17,11,18],[9,-1,0],48);B=K([13,9,15],[8,-1,0],46);break;
case'escape':A=K([2,1.8,6.2],[-1.2,1.1,.4],43);B=K([5.0,2.0,6.2],[1.7,1.1,.4],43);break;
case'safe':A=K([.8,2.3,6.2],[0,1.1,0],40);B=K([.3,2,5.5],[0,1.2,0],38);break;
case'twist':A=K([8,12,19],[0,-.6,0],45);B=K([5,12,16],[0,-1,0],44);break;
case'reverse':A=K([11,14,20],[0,-.4,0],48);B=K([7,14,18],[0,-.5,0],45);break;
case'fall':A=K([5.2,6.5,15],[0,-1.1,0],44);B=K([2.6,5.6,13],[0,-1.4,0],43);break;
case'refill':A=K([12,11,25],[0,0,0],48);B=K([8,8,21],[0,0,0],46);break;
default:A=K([2,4,22],[0,-2,0],45);B=K([0,2.6,20],[0,-2.7,0],43);break;
}
const c=camFromKeys([{f:s.a,...A},{f:s.b,...B}],f,{creep:.00015}); // Keep the horizon high and the action dominant in portrait compositions.
if(['lake','canal'].includes(s.set)){c.pos[1]+=3.8;c.look[1]-=.7;c.fov*=.94;}
if(['deck','shore'].includes(s.set)){c.pos[1]+=.65;c.look[1]-=.12;c.fov*=.94;}
const segment=Math.floor((f-s.a)/54); if(segment%2){c.fov*=.88;} return c;}
export const dofAt=f=>{const c=camAt(f),s=shotAt(f);return{focus:focusDistance(c.pos,c.look),cinf:['deck','mine','shore'].includes(s.set)?3.0:.8,near:1}};
function worker(f,seed,x,y,z,sz,pose,mood,shirt,options={}){const a=idle(f,seed),g=options.gait;const o={pose,mood,shirt,seed,helmet:options.helmet!==false,blink:blinkAt(f,seed),gaze:q(options.gaze??0,2),head:q(a.headTilt*.012,3),gesture:q(Math.sin(f*.14+seed),2),legs:g?[g.left.x-g.hipX,g.left.y,g.right.x-g.hipX,g.right.y].map(v=>q(v,3)):null,shoulder:q(g?.shoulderRoll??a.tilt*.01,3)};return{key:JSON.stringify(o),draw:p=>drawWorker(p,o),x,y:y+(g?.hipBob??a.bob*.35),z,s:sz,roll:a.tilt*.002,blob:true,ground:y,tint:options.tint||'#ffffff'};}
export function actorsAt(f){const w=worldAt(f),{s,u}=w;let out=[];
const put=(seed,x,y,z,sz,p,m,col,opts={})=>out.push(worker(f,seed,x,y,z,sz,p,m,col,opts));
if(s.set==='deck'){const tilt=w.tilt;put(1,-.65,.24-.65*Math.sin(tilt),.36,1.0,s.id==='stuck'?'grip':'brace',s.id==='stuck'?(u>.65?'shock':'focus'):'fear','#d49b44',{gaze:.5});put(2,.8,.24+.8*Math.sin(tilt),-.1,.95,s.id==='tilt'?'point':'idle',s.id==='tilt'?'fear':'focus','#48758a',{gaze:-.5});}
if(s.id==='escape'){for(let i=0;i<3;i++){const t=Math.max(0,(f-s.a)/30-i*.16);const g=gaitAt(t,{speed:1.55,cycleDistance:1.0,lift:.15,stance:.57});put(i+5,-1.7+g.hipX-i*.85,.04,-.3-i*.45,.93,'walk','fear',['#c79743','#6b7b89','#b87b48'][i],{gait:g,gaze:.5,tint:'#f8e6c6'});}}
if(s.id==='safe'){put(5,-.75,.02,.4,1.02,'relief','happy','#c79743');put(6,.65,.02,-.1,.95,'wave','happy','#6b7b89',{gaze:-.4});put(7,1.5,.02,-.95,.8,'idle','happy','#b87b48',{gaze:-.6});}
return out;}
export const fxAt=()=>[];
