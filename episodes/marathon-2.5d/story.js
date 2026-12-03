import {camFromKeys,idle,blinkAt,q,M,clamp} from './motion.js';
import {drawRunner} from './episode-cast.js';
export const FPS=30,TOTAL=1325,DECK=0;
export const BEATS=[{"id":"hook","a":0,"b":3.36,"set":"road","light":"golden","phrase":"This man nearly won an Olympic marathon..."},{"id":"reveal","a":3.36,"b":5.28,"set":"road","light":"golden","phrase":"by taking a car."},{"id":"heat","a":5.28,"b":10.24,"set":"road","light":"day","phrase":"In nineteen oh four, runners in Saint Louis faced brutal heat and dusty roads."},{"id":"tired","a":10.24,"b":13.84,"set":"road","light":"day","phrase":"Fred Lorz was exhausted just nine miles into the race."},{"id":"climb","a":13.84,"b":15.72,"set":"road","light":"day","phrase":"So he climbed into an automobile"},{"id":"wave","a":15.72,"b":18.08,"set":"road","light":"day","phrase":"and waved at the other runners as he passed."},{"id":"breakdown","a":18.08,"b":20.24,"set":"road","light":"golden","phrase":"But then the car broke down."},{"id":"resume","a":20.24,"b":23.573,"set":"road","light":"day","phrase":"Feeling refreshed, Fred got out and ran the rest of the way."},{"id":"arrival","a":23.573,"b":26.267,"set":"stadium","light":"day","phrase":"When he entered the stadium, the crowd cheered."},{"id":"finish","a":26.267,"b":28.3,"set":"stadium","light":"day","phrase":"He crossed the finish line first!"},{"id":"problem","a":28.3,"b":30.533,"set":"stadium","light":"golden","phrase":"There was just one problem."},{"id":"officials","a":30.533,"b":34.32,"set":"stadium","light":"golden","phrase":"Officials found out about his little shortcut, and he was disqualified."},{"id":"hicks","a":34.32,"b":39.34,"set":"stadium","light":"golden","phrase":"Thomas Hicks, the actual winner, finished the race in almost three and a half hours."},{"id":"boston","a":39.34,"b":42.987,"set":"boston","light":"day","phrase":"And Fred? The following year, he won the Boston Marathon."},{"id":"payoff","a":42.987,"b":44.16,"set":"boston","light":"golden","phrase":"This time, on foot."}];
export const SHOTS=BEATS.map((s,i)=>({...s,start:s.a,end:s.b,a:Math.round(s.a*30),b:i===BEATS.length-1?TOTAL-1:Math.round(s.b*30)-1,captionY:.73,trans:undefined}));
export const shotAt=f=>SHOTS.find(s=>f>=s.a&&f<=s.b)||SHOTS[SHOTS.length-1];
export const progress=(f,s=shotAt(f))=>clamp((f-s.a)/Math.max(1,s.b-s.a));
export const LIGHTS={
day:{az:35,el:51,sky:'#d5e7ff',ground:'#8e8d69',hemi:1.55,sun:'#fff3da',sunI:2.35,fog:'#c5dbe2',fogNear:24,fogFar:110,skyTop:'#377ab9',skyHor:'#c8e8f4',vig:.10,shadowExt:16},
golden:{az:35,el:28,sky:'#e2d4bd',ground:'#90754e',hemi:1.45,sun:'#ffe0b0',sunI:2.25,fog:'#e2c6a9',fogNear:25,fogFar:115,skyTop:'#8ba1bb',skyHor:'#ffdbaf',vig:.14,shadowExt:16}
};
export const lightFor=s=>LIGHTS[s.light];
const smooth=x=>M.smooth(clamp(x));
export function worldAt(f){const s=shotAt(f),u=progress(f,s),t=f/30;let carX=-.15,carZ=-.25,car=false,speed=0,heroX=0,heroZ=.75,run=false;
switch(s.id){
case'hook':car=true;carX=-.9+1.6*u;speed=.8;heroX=carX-.65;heroZ=carZ+.28;break;
case'reveal':car=true;carX=-1.2+2.6*u;speed=2.2;heroX=carX-.65;heroZ=carZ+.28;break;
case'heat':heroX=-1.1+2.2*u;run=true;break;
case'tired':heroX=-.65+.65*smooth(u);run=u<.3;break;
case'climb':car=true;carX=.6;heroX=-1.3+1.25*smooth(u);heroZ=.75-.72*smooth(u);break;
case'wave':car=true;carX=-1+2.2*u;speed=2.6;heroX=carX-.65;heroZ=carZ+.28;break;
case'breakdown':car=true;carX=.15+1.1*(1-Math.pow(1-u,3));speed=2*(1-u);heroX=carX-.65;heroZ=carZ+.28;break;
case'resume':car=true;carX=-.8;heroX=-1.4+3.1*smooth(u);run=u>.38;break;
case'arrival':heroX=-2.3+3.3*u;run=true;break;
case'finish':heroX=-1.3+2.9*u;run=u<.77;break;
case'problem':heroX=.05;break;
case'officials':heroX=-.7;break;
case'hicks':heroX=-1.4+2.5*u;run=true;break;
case'boston':heroX=-1.5+3.0*u;run=true;break;
case'payoff':heroX=.2;break;
}
return{s,u,t,carX,carZ,car,speed,heroX,heroZ,run};}
export function camAt(f){const w=worldAt(f),{s,u,heroX,carX}=w;const k=(pos,look,fov=42,roll=0)=>({pos,look,fov,roll});let a,b;
switch(s.id){
case'hook':return k([carX-.9,2.1,5.3],[carX-.45,1.35,0],39,-1.2+u);
case'reveal':return k([carX+2.0,2.45,7.6],[carX,.95,0],44);
case'heat':return k([heroX+.4,2.1,6.6],[heroX,1.0,.3],43);
case'tired':a=k([.25,1.8,4.6],[-.25,1.25,.5],37);b=k([.15,1.65,4.0],[0,1.15,.5],35,-2);break;
case'climb':a=k([1.7,2.0,6.8],[.0,1.0,0],42);b=k([1.1,1.9,5.8],[.2,1.1,0],40);break;
case'wave':return k([carX+1.5,2.2,7.0],[carX-.15,1.05,0],43);
case'breakdown':return k([carX+1.8,1.95,5.8],[carX+.18,.95,0],40,Math.sin(u*29)*Math.exp(-u*5)*1.8);
case'resume':return k([heroX+.7,2.0,6.5],[heroX,1.0,.25],43);
case'arrival':return k([heroX+2.0,2.65,7.5],[heroX,1.0,.3],45);
case'finish':return k([heroX+.35,2.05,5.9],[heroX,1.15,.3],42);
case'problem':a=k([.2,1.8,4.6],[0,1.35,.4],36);b=k([.1,1.7,3.8],[0,1.45,.4],34,-1.4);break;
case'officials':a=k([.4,2.2,6.8],[0,1.15,0],42);b=k([.2,2.0,6.15],[0,1.25,0],40);break;
case'hicks':return k([heroX+.45,2.0,6.1],[heroX,1.1,.35],41);
case'boston':return k([heroX+1.0,2.6,7.4],[heroX,1.05,.15],44);
default:a=k([.7,1.9,5.6],[.2,1.15,.5],40);b=k([.2,1.6,4.6],[.2,1.35,.5],36);
}return camFromKeys([{f:s.a,...a},{f:s.b,...b}],f,{creep:.0004});}
export const dofAt=f=>{const c=camAt(f);return{focus:Math.hypot(...c.pos.map((v,i)=>v-c.look[i])),cinf:2.2,near:1}};
function actor(f,seed,x,y,z,size,pose,mood,shirt,role='runner',bib='31'){const a=idle(f,seed),o={pose,mood,shirt,role,bib,step:q(f*.105+seed*.31),tilt:q(a.tilt*.013+(pose==='run'?.04:0),3),head:q(a.headTilt*.014,3),blink:blinkAt(f,seed),gesture:q(Math.sin(f*.14+seed),2)};return{key:JSON.stringify(o),draw:p=>drawRunner(p,o),x,y:y+a.bob*(pose==='run'?1.25:.5),z,s:size,roll:a.tilt*.003,blob:y<.2,shadow:true};}
export function actorsAt(f){const w=worldAt(f),{s,u,car,carX,carZ,heroX,heroZ,run}=w;const out=[],a=(seed,x,y,z,sz,p,m,col,role,bib)=>out.push(actor(f,seed,x,y,z,sz,p,m,col,role,bib));
let pose=run?'run':'idle',mood='focused',y=.02,sz=1.0;
if(['hook','reveal','wave','breakdown'].includes(s.id)){pose=s.id==='breakdown'?'sit':'wave';mood=s.id==='breakdown'?'shock':'happy';y=.47;sz=.85;}
if(s.id==='climb'){pose=u>.62?'sit':'climb';y=.02+.45*smooth(u);sz=.96-.11*smooth(u);}
if(s.id==='tired'&&!run){pose='tired';mood='tired';}
if(s.id==='finish'&&u>.65){pose='cheer';mood='happy';}
if(s.id==='problem'||s.id==='officials'){mood='worried';pose='shrug';}
if(s.id==='payoff'){pose='cheer';mood='happy';}
if(s.id==='hicks'){mood='tired';a(9,heroX,.02,heroZ,.98,'run','tired','#547c9b','runner','20');}
else a(1,heroX,y,heroZ,sz,pose,mood,'#b64c42','runner','31');
if(car)a(8,carX+.42,.45,carZ+.14,.83,'drive',s.id==='breakdown'?'worried':'focused','#596269','driver','');
if(s.id==='heat'||s.id==='wave'||s.id==='reveal'||s.id==='hook'){for(let i=0;i<3;i++){let x=s.id==='heat'?heroX+(-1.75+i*1.6):carX-1.6-i*1.3+(1-u)*.7; a(2+i,x,.02,-.9-i*.38,.87,'run','tired',['#547c9b','#729064','#d7ae5b'][i],'runner',String(14+i*7));}}
if(s.id==='officials'||s.id==='problem'){a(12,.88,.02,.1,1.05,'point','stern','#3f4b60','official','');if(s.id==='officials')a(13,1.85,.02,-.45,.92,'idle','stern','#6b6054','official','');}
if(s.set!=='road'&&s.id!=='problem'&&s.id!=='officials'){for(let i=0;i<7;i++)a(20+i,-5.7+i*1.8,.82,-3.9,.70,'cheer','happy',['#596c73','#8c695a','#8e7c56'][i%3],'spectator','');}
return out;}
export const fxAt=()=>[];
