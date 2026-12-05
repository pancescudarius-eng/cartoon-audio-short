// Original deterministic helpers; no external dependencies. Units: metres, seconds, radians.
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=x=>{x=clamp(x);return x*x*x*(x*(6*x-15)+10)};
export function twoBoneIK(root,target,a,b,bend=1){
 if(!(a>0&&b>0)||![...root,...target].every(Number.isFinite))throw Error('invalid IK');
 const dx=target[0]-root[0],dy=target[1]-root[1],raw=Math.hypot(dx,dy),eps=Math.min(a,b)*1e-6,d=clamp(raw,Math.abs(a-b)+eps,a+b-eps);
 const ux=raw>eps?dx/raw:1,uy=raw>eps?dy/raw:0;
 const along=(a*a-b*b+d*d)/(2*d),height=Math.sqrt(Math.max(0,a*a-along*along))*(bend<0?-1:1);
 return {joint:[root[0]+ux*along-uy*height,root[1]+uy*along+ux*height],end:[root[0]+ux*d,root[1]+uy*d],reachable:Math.abs(raw-d)<eps*2};
}
// Constant-speed world-space walking, with no foot drift during stance.
// cycleDistance = travel during a full cycle of one foot.
export function footAt(t,{speed=1.2,cycleDistance=1.2,stance=.62,lift=.12,offset=0}={}){
 if(!(speed>0&&cycleDistance>0&&stance>0&&stance<1&&lift>=0))throw Error('invalid gait');
 const cycle=t*speed/cycleDistance+offset,index=Math.floor(cycle),phase=cycle-index;
 const start=(index-offset)*cycleDistance+stance*cycleDistance*.5;
 if(phase<stance)return {x:start,y:0,planted:true};
 const u=(phase-stance)/(1-stance);
 return {x:start+cycleDistance*smooth(u),y:lift*Math.sin(Math.PI*u)**2,planted:false};
}
export function gaitAt(t,options={}){
 const left=footAt(t,{...options,offset:0}),right=footAt(t,{...options,offset:.5});
 const speed=options.speed??1.2,dist=options.cycleDistance??1.2,p=t*speed/dist*2*Math.PI;
 return {left,right,hipX:t*speed,hipBob:.035*(1-Math.cos(2*p))/2,shoulderRoll:.07*Math.sin(p),headSway:.025*Math.sin(p-.35)};
}
export function wheelAngle(distance,radius){if(!(radius>0))throw Error('radius');return -distance/radius}
export function ballistic(t,{origin=[0,0,0],velocity=[0,0,0],g=9.81}={}){t=Math.max(0,t);return [origin[0]+velocity[0]*t,origin[1]+velocity[1]*t-.5*g*t*t,origin[2]+velocity[2]*t]}
export function damped(t,{amplitude=1,hz=3,decay=6}={}){return t<0?0:amplitude*Math.exp(-decay*t)*Math.sin(2*Math.PI*hz*t)}
export function seeded01(seed){let n=seed|0;n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296}
export function windAt(x,z,t,seed=1){return .65*Math.sin(x*.31+z*.22+t*1.35+seeded01(seed)*6.28)+.25*Math.sin(x*.81-z*.58+t*2.7)}
