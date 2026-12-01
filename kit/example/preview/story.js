// Original, silent smoke test for modular sets and character rendering.
export const FPS=30, TOTAL=592, DECK=0;
export const SHOTS=[
 {id:'field',a:0,b:149,set:'fieldRoad',light:'day'},
 {id:'barn',a:150,b:299,set:'rusticBarn',light:'warm'},
 {id:'cages',a:300,b:449,set:'cageBattery',light:'day',doorsOpen:true},
 {id:'field2',a:450,b:591,set:'fieldRoad',light:'warm'}
];
export const shotAt=f=>SHOTS.find(s=>f>=s.a&&f<=s.b)||SHOTS[3];
export const LIGHTS={
 day:{az:140,el:46,sky:'#d5e5ff',ground:'#92886c',hemi:1.4,sun:'#fff1dc',sunI:1.3,fog:'#cadcf0',fogNear:70,fogFar:900,skyTop:'#4388d6',skyHor:'#c3daf2',vig:.2,shadowExt:18},
 warm:{az:45,el:30,sky:'#f6dfc2',ground:'#a88c72',hemi:1.5,sun:'#ffdda5',sunI:1.2,fog:'#f0cfad',fogNear:55,fogFar:700,skyTop:'#9ca8d1',skyHor:'#ffd3a0',vig:.2,shadowExt:18}
};
export const lightFor=s=>LIGHTS[s.light];
export const camAt=f=>{
 const s=shotAt(f), t=(f-s.a)/(s.b-s.a);
 return {pos:[.4-1.0*t,1.8,5.6-.8*t],look:[0,1.05,0],fov:36,roll:0};
};
export const dofAt=f=>({focus:camAt(f).pos[2],cinf:4});
export const actorsAt=(f,T)=>{
 const t=f/30;
 return [{key:'farmer'+Math.round(Math.sin(t*5)*5),draw:p=>T.drawFarmer(p,{tilt:Math.sin(t*5)*.05}),x:0,y:.025*(1+Math.sin(t*7)),z:0,s:1.25,roll:.025*Math.sin(t*5)}];
};
export const fxAt=()=>[];
