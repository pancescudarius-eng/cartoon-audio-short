import {twoBoneIK,clamp} from './motion.mjs';
// Original articulated bean-head crew. 600x1000 design coordinates, soles at 975.
export function drawWorker(p,o={}){const g=p.g,ink='#23212b',skin='#fffdf6',shirt=o.shirt||'#c79743',pose=o.pose||'idle',mood=o.mood||'focus';
const hatShade=(x,y,w,base)=>{const a=g.createLinearGradient(x-w,y-w*.6,x+w,y+w*.25);a.addColorStop(0,'#657787');a.addColorStop(.35,base);a.addColorStop(1,'#171c23');return a;};
const line=(pts,w=14,c=ink)=>{g.beginPath();g.moveTo(...pts[0]);for(const x of pts.slice(1))g.lineTo(...x);g.lineWidth=w;g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';g.stroke()};
const ell=(x,y,rx,ry,c,sw=7)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill();if(sw){g.lineWidth=sw;g.strokeStyle=ink;g.stroke()}};
const path=(c,w,fn)=>{g.beginPath();fn(g);g.closePath();g.fillStyle=c;g.fill();if(w){g.lineWidth=w;g.lineJoin='round';g.strokeStyle=ink;g.stroke()}};
// Side-on seated poses share the exact world-space saddle and crank geometry.
if(pose==='cycle'||pose==='drive'){
 const cycle=pose==='cycle', hip=[300,690], shoulder=[cycle?353:325,515], head=[cycle?370:339,389],phase=o.phase||0;
 for(const i of [1,0]){
 const a=phase+i*Math.PI,foot=cycle?[300+(.17+.14*Math.cos(a))/.00225,1000-(.39+.14*Math.sin(a)-.1625)/.00225]:[460+i*14,918];
 const k=twoBoneIK(hip,foot,142,145,1);line([hip,k.joint,k.end],22,i?'#34383d':ink);line([hip,k.joint,k.end],12,i?'#4a5058':'#3b4954');ell(k.end[0]+12,k.end[1],31,12,'#42382e',5);
 }
 const coat=g.createLinearGradient(shoulder[0]-55,0,shoulder[0]+55,0);coat.addColorStop(0,'#343c42');coat.addColorStop(.23,shirt);coat.addColorStop(.54,shirt);coat.addColorStop(.86,'#303a43');coat.addColorStop(1,'#30363b');
 path(coat,8,g=>{g.moveTo(shoulder[0]-53,shoulder[1]-13);g.quadraticCurveTo(shoulder[0]+35,shoulder[1]-25,shoulder[0]+47,shoulder[1]+21);g.lineTo(hip[0]+45,hip[1]+15);g.lineTo(hip[0]-42,hip[1]+9);});
 line([[shoulder[0]+5,535],[hip[0]+18,685]],5,'#4e4841');
 const grip=cycle?[300+.63/.00225,1000-(1.02-.1625)/.00225]:[478,1000-(1.58-.5375)/.00225];
 for(const i of [1,0]){const a=[shoulder[0]-i*12,535+i*8],k=twoBoneIK(a,[grip[0]-i*13,grip[1]+i*9],125,125,1);line([a,k.joint,k.end],19);line([a,k.joint],12,shirt);ell(k.end[0],k.end[1],15,16,skin,5);}
 g.save();g.translate(...head);g.rotate(o.head||0);const faceShade=g.createRadialGradient(-48,-65,8,9,12,146);faceShade.addColorStop(0,'#fffef9');faceShade.addColorStop(.40,'#f8f4e9');faceShade.addColorStop(.72,'#e3dbca');faceShade.addColorStop(.91,'#b8b1a3');faceShade.addColorStop(1,'#8e887f');ell(0,0,117,118,faceShade,4);ell(-82,13,16,22,skin,6);ell(52,-4,9,o.blink>.5?2:17,ink,0);line([[37,-35],[72,-31]],6);line([[80,49],[98,45]],7);if(cycle){path(hatShade(0,-95,120,'#26394c'),5,g=>{g.moveTo(-117,-42);g.bezierCurveTo(-115,-159,115,-159,116,-42);});ell(16,-43,136,18,'#25323d',7);ell(37,-94,12,16,'#b4a267',5);}else{path(hatShade(0,-95,100,'#34332e'),5,g=>{g.moveTo(-95,-58);g.bezierCurveTo(-100,-166,100,-166,95,-58);});ell(0,-59,132,17,'#292927',7);}g.restore();return;
}
let lean=pose==='brace'?.08:pose==='walk'?.05:0;
g.save();g.translate(300,975);g.rotate(lean);g.translate(-300,-975);
for(const [i,s] of [-1,1].entries()){const root=[300+s*35,739],step=o.legs?o.legs.slice(i*2,i*2+2):[0,0],target=[300+s*45+step[0]*220,949-step[1]*390];if(pose==='brace')target[0]+=s*32; if(pose==='drive'){target[0]+=s*85;target[1]=855;} if(pose==='cycle'){target[0]+=Math.cos((o.phase||0)+i*Math.PI)*67;target[1]=900+Math.sin((o.phase||0)+i*Math.PI)*62;}const k=twoBoneIK(root,target,115,116,s);line([root,k.joint,k.end],20);line([root,k.joint,k.end],11,'#3b4954');ell(k.end[0]+s*10,k.end[1]+8,36,13,'#433c35',6);}
const jacket=g.createLinearGradient(235,510,370,590);jacket.addColorStop(0,'#2c3032');jacket.addColorStop(.24,shirt);jacket.addColorStop(.52,shirt);jacket.addColorStop(1,'#22282e');path(jacket,7,c=>{c.moveTo(238,521);c.quadraticCurveTo(300,493,362,521);c.lineTo(350,745);c.quadraticCurveTo(300,762,250,745)});
path('#e5d3a7',4,c=>{c.moveTo(264,524);c.lineTo(300,562);c.lineTo(336,524);c.lineTo(300,512)});
line([[300,566],[300,738]],5,'#665740');
for(const s of [-1,1]){g.fillStyle='#efe2b4';g.fillRect(300+s*36-8,566,16,101);}
for(const s of [-1,1]){let root=[300+s*60,540],target=[300+s*105,721];if(pose==='drive'||pose==='cycle')target=[300+s*52,580];if(pose==='grip')target=[300+s*45,615];if(pose==='brace')target=[300+s*155,614];if(pose==='point'&&s===1)target=[490,508];if(pose==='wave'&&s===-1)target=[155,437+10*o.gesture];if(pose==='relief')target=[300+s*90,652];if(pose==='walk')target=[300+s*62+110*(o.shoulder||0)*s,625+85*(o.shoulder||0)*s];const k=twoBoneIK(root,target,105,112,s);line([root,k.joint,k.end],19);line([root,k.joint],12,shirt);ell(k.end[0],k.end[1],16,19,skin,6);}
g.save();g.translate(300,383);g.rotate(o.head||0);g.translate(-300,-383);
const face=g.createRadialGradient(248,324,9,307,397,153);face.addColorStop(0,'#fffef9');face.addColorStop(.40,'#f8f4e9');face.addColorStop(.72,'#e3dbca');face.addColorStop(.91,'#b8b1a3');face.addColorStop(1,'#8e887f');ell(300,390,125,124,face,4);ell(174,401,12,21,skin,6);ell(426,401,12,21,skin,6);
if(o.helmet){path('#d6a53f',8,c=>{c.moveTo(174,352);c.bezierCurveTo(172,268,221,231,300,231);c.bezierCurveTo(379,231,429,272,426,352);});path('#eac361',6,c=>{c.moveTo(263,245);c.lineTo(337,245);c.lineTo(349,351);c.lineTo(251,351)});ell(300,351,150,18,'#c38b2d',7);}
else if(o.hat==='bowler'){ell(300,326,136,18,'#292927',7);path(hatShade(300,270,100,'#34332e'),5,c=>{c.moveTo(204,327);c.bezierCurveTo(200,218,400,218,396,327);});}else if(o.hat==='police'){path(hatShade(300,270,120,'#26394c'),5,c=>{c.moveTo(180,344);c.bezierCurveTo(174,209,426,209,420,344);});ell(300,343,135,18,'#25323d',7);ell(300,286,13,16,'#b4a267',5);}else path('#433a34',7,c=>{c.moveTo(177,339);c.quadraticCurveTo(172,258,300,254);c.quadraticCurveTo(420,264,423,339);c.lineTo(380,310);c.lineTo(337,333);c.lineTo(281,305);c.lineTo(235,334)});
for(const s of [-1,1]){let x=300+s*45,ey=390;let angle=mood==='fear'?s*12:mood==='shock'?-s*7:0;line([[x-18,ey-36-angle],[x+18,ey-36+angle]],7);if(o.blink>.5||mood==='happy')line([[x-14,ey+4],[x,ey-8],[x+14,ey+4]],7);else ell(x+12*(o.gaze||0),ey,9,mood==='fear'||mood==='shock'?23:16,ink,0);}
if(mood==='fear'||mood==='shock')ell(300,450,21,27,'#63343b',6);else if(mood==='happy')path('#63343b',6,c=>{c.moveTo(262,440);c.quadraticCurveTo(300,458,338,440);c.quadraticCurveTo(300,502,262,440)});else line([[281,451],[300,446],[319,451]],7);
g.restore();g.restore();}
