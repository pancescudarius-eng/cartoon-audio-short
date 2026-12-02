import {camFromKeys,idle,blinkAt,q,M,clamp} from './motion.js';
import {drawEngineer} from './episode-cast.js';
export const FPS=30,TOTAL=1800,DECK=0;
export const BEATS=[{"id":"hook","a":0,"b":3.5294,"phrase":"This man asked someone to cut the rope holding his elevator.","set":"hall","light":"golden"},{"id":"danger","a":3.5294,"b":5.7754,"phrase":"While he was still standing on it.","set":"hall","light":"golden"},{"id":"fair","a":5.7754,"b":10.5882,"phrase":"In eighteen fifty-four, Elisha Otis brought an unusual machine to an exhibition in New York.","set":"hall","light":"day"},{"id":"cargo","a":10.5882,"b":12.5134,"phrase":"Elevators could already lift heavy objects.","set":"work","light":"day"},{"id":"worry","a":12.5134,"b":16.6845,"phrase":"But trusting your life to a single rope? Not exactly a relaxing ride.","set":"work","light":"blue"},{"id":"idea","a":16.6845,"b":18.2888,"phrase":"Otis had a different idea.","set":"work","light":"day"},{"id":"rise","a":18.2888,"b":22.139,"phrase":"He climbed onto his platform and let it rise above the crowd.","set":"hall","light":"day"},{"id":"cut","a":22.139,"b":24.0642,"phrase":"Then his assistant cut the rope.","set":"hall","light":"golden"},{"id":"stop","a":24.0642,"b":26.3102,"phrase":"The platform dropped a little... and stopped.","set":"hall","light":"golden"},{"id":"safe","a":26.3102,"b":27.5936,"phrase":"Otis was perfectly fine.","set":"hall","light":"day"},{"id":"spring","a":27.5936,"b":30.8021,"phrase":"You see, hidden above him was a powerful metal spring.","set":"detail","light":"blue"},{"id":"tight","a":30.8021,"b":34.3316,"phrase":"When the rope was tight, it held the spring under tension.","set":"detail","light":"blue"},{"id":"release","a":34.3316,"b":36.8984,"phrase":"But when the rope broke, the spring released,","set":"detail","light":"blue"},{"id":"catch","a":36.8984,"b":39.7861,"phrase":"engaging safety catches with notches along the guide rails.","set":"detail","light":"blue"},{"id":"support","a":39.7861,"b":42.9947,"phrase":"The falling platform was suddenly supported by the frame itself.","set":"detail","light":"day"},{"id":"simple","a":42.9947,"b":45.2406,"phrase":"No electricity. No computer. Just clever engineering.","set":"detail","light":"day"},{"id":"shop","a":45.2406,"b":51.016,"phrase":"Three years later, a passenger elevator using his company's technology was installed in a New York department store.","set":"shop","light":"day"},{"id":"tower","a":51.016,"b":54.8663,"phrase":"Buildings could eventually grow taller without forcing everyone to climb endless stairs.","set":"city","light":"golden"},{"id":"payoff","a":54.8663,"b":60,"phrase":"So the man who helped make elevators feel safe... proved his point by deliberately breaking one.","set":"hall","light":"golden"}];
export const SHOTS=BEATS.map((s,i)=>({...s,start:s.a,end:s.b,a:Math.round(s.a*30),b:i===BEATS.length-1?TOTAL-1:Math.round(s.b*30)-1,captionY:s.set==='detail'?.70:.685,trans:i>0&&s.set!==BEATS[i-1].set?'whiteFlash':undefined}));
export const shotAt=f=>SHOTS.find(s=>f>=s.a&&f<=s.b)||SHOTS[SHOTS.length-1];
export const LIGHTS={
 day:{az:35,el:48,sky:'#d5e7ff',ground:'#7c9164',hemi:1.48,sun:'#fff4db',sunI:2.45,fog:'#bcd9e9',fogNear:24,fogFar:110,skyTop:'#176dc2',skyHor:'#c8e8f4',vig:.12,shadowExt:16},
 golden:{az:38,el:32,sky:'#d5bfd7',ground:'#866e4e',hemi:1.42,sun:'#ffdda7',sunI:2.45,fog:'#e2c6a9',fogNear:35,fogFar:170,skyTop:'#718ab9',skyHor:'#ffdbaf',sunDisc:'#fff3c9',sunSize:.006,vig:.18,shadowExt:16},
 blue:{az:45,el:43,sky:'#b7d5ff',ground:'#6c8192',hemi:1.5,sun:'#ddeeff',sunI:1.5,fog:'#a8c6df',fogNear:30,fogFar:130,skyTop:'#4c6a98',skyHor:'#b9cddd',vig:.18,shadowExt:16}
};
export const lightFor=s=>LIGHTS[s.light];
export const progress=(f,s=shotAt(f))=>clamp((f-s.a)/Math.max(1,s.b-s.a));


const smooth=x=>M.smooth(clamp(x));
export function worldAt(f){const s=shotAt(f),u=progress(f,s),t=f/30;let h=2.8,release=0,broken=false;
 if(s.id==='hook'||s.id==='danger'||s.id==='fair')h=2.8;
 if(s.id==='rise')h=.18+2.62*smooth(u);
 if(s.id==='cut'){h=2.8;broken=u>.82;release=broken?smooth((u-.82)/.18):0;}
 if(s.id==='stop'){broken=true;release=1;h=2.8-.22*smooth(u/.22)+.035*Math.sin(u*25)*Math.exp(-u*6);}
 if(s.id==='safe'||s.id==='payoff'){h=2.58;release=1;broken=true;}
 if(s.id==='release'){release=smooth(u/.65);broken=u>.12;}
 if(['catch','support','simple'].includes(s.id)){release=1;broken=true;}
 return {s,u,t,h,release,broken};
}
export function camAt(f){const w=worldAt(f),{s,u,h}=w;const k=(pos,look,fov=42,roll=0)=>({pos,look,fov,roll});let A,B;
 switch(s.id){
 case 'hook':A=k([1.7,4.9,5.9],[0,4.1,0],39);B=k([1.2,4.8,6.8],[0,4.1,0],40);break;
 case 'danger':A=k([.8,3.8,5.8],[0,3.75,.2],39);B=k([.4,3.5,5.4],[0,3.8,.2],37,-2);break;
 case 'fair':A=k([5.0,6.3,13.8],[0,3.1,0],47);B=k([2.5,5.6,12.0],[0,3.0,0],44);break;
 case 'cargo':A=k([1.3,3.4,8.0],[0,2.1,-.4],44);B=k([.8,3.0,7.4],[0,2.4,-.4],43);break;
 case 'worry':A=k([1.6,2.5,5.5],[0,1.25,0],41);B=k([.8,2.3,4.9],[0,1.3,0],39);break;
 case 'idea':A=k([.8,2.5,5.2],[-.65,1.25,.1],39);B=k([.6,2.3,4.9],[-.65,1.25,.1],37);break;
 case 'rise':return k([2.0,2.5+h,8.0],[0,h+1.15,0],45);
 case 'cut':A=k([.85,5.65,2.4],[.10,5.47,-.25],38);B=k([.55,5.59,2.05],[.06,5.46,-.26],36);break;
 case 'stop':return k([1.2+.08*Math.sin(u*35)*Math.exp(-u*7),4.6+h*.13,7.2],[0,h+1.4,0],43,2*Math.exp(-u*7)*Math.sin(u*30));
 case 'safe':A=k([.65,4.4,5.7],[0,3.7,.1],38);B=k([.35,4.3,5.2],[0,3.6,.1],37);break;
 case 'spring':A=k([1.0,3.8,6.5],[0,2.1,0],41);B=k([.35,3.3,5.9],[0,2.0,0],39);break;
 case 'tight':A=k([1.6,3.0,6.2],[0,2.0,0],40);B=k([.3,2.9,5.8],[0,2.0,0],38);break;
 case 'release':A=k([.6,3.1,5.9],[0,2.0,0],39);B=k([.1,2.9,5.5],[0,2.0,0],38);break;
 case 'catch':A=k([1.8,2.55,2.8],[1.25,1.88,-.14],35);B=k([1.6,2.4,2.4],[1.25,1.88,-.14],34);break;
 case 'support':A=k([.4,3.1,6.7],[0,1.4,0],42);B=k([.1,2.6,6.3],[0,1.35,0],41);break;
 case 'simple':A=k([-1.3,3.5,6.7],[0,1.9,0],42);B=k([.1,2.9,5.9],[0,1.9,0],40);break;
 case 'shop':A=k([2.2,3.1,8.8],[0,1.6,0],44);B=k([1.15,2.6,7.8],[0,1.5,0],43);break;
 case 'tower':A=k([7,3.1,19],[0,7,0],46);B=k([5,12.4,17],[0,9.3,0],44);break;
 default:A=k([2.4,5.3,8.2],[0,3.7,0],43);B=k([.45,4.4,5.7],[0,3.6,.1],38);break;
 }return camFromKeys([{f:s.a,...A},{f:s.b,...B}],f,{creep:.0003});
}
export const dofAt=f=>{const c=camAt(f);return{focus:Math.hypot(...c.pos.map((v,i)=>v-c.look[i])),cinf:shotAt(f).set==='detail'?1.5:3.0,near:1}};
function actor(f,seed,x,y,z,size,pose,mood,shirt,step=0,role='visitor'){const a=idle(f,seed),o={pose,mood,shirt,role,step:q(step),gesture:q(Math.sin(f*.14+seed)*.6,2),tilt:q(a.tilt*.018+.013*Math.sin(f*.09+seed),3),head:q(a.headTilt*.018+.028*Math.sin(f*.12+seed),3),blink:blinkAt(f,seed),look:.3,cap:false,glasses:false};return{key:JSON.stringify(o),draw:p=>drawEngineer(p,o),x,y:y+a.bob,z,s:size,roll:a.tilt*.004,blob:y<.2,shadow:true};}
export function actorsAt(f){const w=worldAt(f),{s,u,h,t}=w;const a=(seed,x,y,z,sz,pose,mood,shirt,step=0,role='visitor')=>actor(f,seed,x,y,z,sz,pose,mood,shirt,step,role);
 if(s.set==='hall'){
  if(s.id==='cut')return [];
  const relief=['safe','payoff'].includes(s.id)||(s.id==='stop'&&u>.55);
  const mood=relief?'happy':s.id==='stop'?'shock':s.id==='danger'?'worried':'curious';
  let out=[a(1,0,h+.14,.37,1.03,relief?'cheer':s.id==='danger'?'point':s.id==='stop'?'ears':'idle',mood,'#36576c',0,'otis')];
  if(s.id==='fair'||s.id==='rise'||s.id==='stop'){
   for(let i=0;i<5;i++){const x=-2.7+i*1.35;out.push(a(i+3,x,.05,2.2+.36*(i%2),.78,s.id==='stop'?'ears':'watch',s.id==='stop'?'shock':'curious',['#8b654c','#607b78','#764d59','#5d637b','#ab8057'][i],0,'visitor'));}
  }return out;
 }
 if(s.set==='work'){if(s.id==='cargo')return [a(1,-1.55,.03,.95,.83,'point','curious','#36576c',0,'otis')];return [a(1,-.7,.03,.45,1.02,s.id==='idea'?'point':'think',s.id==='idea'?'happy':'worried','#36576c',0,'otis'),a(2,.8,.03,-.35,.86,'idle','worried','#91674b')];}
 if(s.set==='shop')return [a(1,-.65,.09,.75,.9,'point','happy','#36576c',0,'otis'),a(2,.65,.09,1.0,.8,'idle','happy','#98596b'),a(4,-1.5+2.3*u,.08,2.3,.75,'idle','happy','#667e65',u*3)];
 return [];
}
export const fxAt=()=>[];
