// Authored bean-head runners: articulated thin limbs, bibs, period caps, expressive eyes.
export function drawRunner(p,o={}){const g=p.g,ink='#252330',skin='#fffdf8',shirt=o.shirt||'#b64c42',role=o.role||'runner',pose=o.pose||'idle',mood=o.mood||'focused',step=o.step||0;
const line=(pts,w=13,c=ink)=>{g.beginPath();g.moveTo(...pts[0]);for(const pt of pts.slice(1))g.lineTo(...pt);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()};
const ell=(x,y,rx,ry,c,sw=7)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill();if(sw){g.strokeStyle=ink;g.lineWidth=sw;g.stroke()}};
const path=(c,w,fn)=>{g.beginPath();fn(g);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=ink;g.lineJoin='round';g.lineWidth=w;g.stroke()};
let seated=['sit','wave','drive'].includes(pose),tired=pose==='tired',run=pose==='run';
g.save();g.translate(300,975);g.rotate(o.tilt||0);g.translate(-300,-975);
const hip=seated?785:735,shoulder=seated?558:tired?565:520,headY=shoulder-133;
for(const side of [-1,1]){let a=run?Math.sin(step*Math.PI*2)*side:0;let knee=[300+side*37+a*70,hip+95-35*Math.max(a,0)],foot=[300+side*48+a*115,952-70*Math.max(a,0)];
if(seated){knee=[300+side*58,hip+40];foot=[300+side*75,952];}
line([[300+side*31,hip],knee,foot],18);line([[300+side*31,hip],knee],12,role==='runner'?'#f3e8d5':'#343943');ell(foot[0]+side*10,foot[1]+4,35,12,'#42392e',6);}
path(shirt,9,c=>{c.moveTo(244,shoulder-10);c.quadraticCurveTo(300,shoulder-38,356,shoulder-10);c.lineTo(351,hip-7);c.quadraticCurveTo(300,hip+9,249,hip-7);});
if(role==='runner'){path('#ddd5be',7,c=>{c.moveTo(249,hip-12);c.lineTo(351,hip-12);c.lineTo(359,hip+48);c.lineTo(308,hip+52);c.lineTo(300,hip+19);c.lineTo(291,hip+52);c.lineTo(241,hip+48)});g.fillStyle='#f8efd9';g.fillRect(264,shoulder+62,72,49);g.strokeStyle='#4b4540';g.lineWidth=3;g.strokeRect(264,shoulder+62,72,49);g.font='bold 30px sans-serif';g.textAlign='center';g.fillStyle='#332f29';g.fillText(o.bib||'31',300,shoulder+96);}
else{line([[300,shoulder],[300,hip]],5,'#c7ab7b');path('#faf1d8',5,c=>{c.moveTo(270,shoulder-2);c.lineTo(300,shoulder+45);c.lineTo(330,shoulder-2)});}
for(const side of [-1,1]){let x=300+side*57,elbow=[x+side*34,shoulder+97],hand=[x+side*43,shoulder+181];if(run){let a=Math.sin(step*Math.PI*2)*side;elbow=[x+side*(42-a*20),shoulder+91];hand=[x+side*(12+a*52),shoulder+43-a*40];}if(pose==='wave'&&side===1||pose==='cheer'){elbow=[x+side*76,shoulder-26];hand=[x+side*96,shoulder-130+10*(o.gesture||0)];}if(pose==='shrug'){elbow=[x+side*66,shoulder+90];hand=[x+side*107,shoulder+26];}if(pose==='point'&&side===-1){elbow=[x-55,shoulder+28];hand=[x-126,shoulder+12];}if(pose==='climb'||pose==='drive'){elbow=[x+side*25,shoulder+75];hand=[x+side*52,shoulder+49];}if(tired){elbow=[x+side*35,shoulder+100];hand=[x+side*2,hip+10];}line([[x,shoulder+5],elbow,hand],17);ell(hand[0],hand[1],15,18,skin,6);}
g.save();g.translate(300,headY);g.rotate(o.head||0);g.translate(-300,-headY);
ell(300,headY,112,120,skin,9);ell(189,headY+18,13,22,skin,6);ell(411,headY+18,13,22,skin,6);
if(role==='runner'){path('#39323b',6,c=>{c.moveTo(190,headY-44);c.quadraticCurveTo(187,headY-116,262,headY-119);c.quadraticCurveTo(320,headY-151,390,headY-94);c.lineTo(409,headY-39);c.lineTo(365,headY-72);c.lineTo(336,headY-50);c.lineTo(288,headY-84);c.lineTo(244,headY-52);c.lineTo(221,headY-77);});}
else{path(role==='official'?'#313744':'#645342',8,c=>{c.moveTo(198,headY-65);c.lineTo(209,headY-147);c.quadraticCurveTo(300,headY-166,391,headY-147);c.lineTo(402,headY-65)});ell(300,headY-63,142,18,'#3d3740',7);}
for(const s of [-1,1]){let x=300+s*43,ey=headY-3;if(o.blink>.5||mood==='happy'){line([[x-14,ey+3],[x,ey-8],[x+14,ey+3]],7);}else ell(x,ey,9,mood==='shock'?22:16,ink,0);line([[x-16,ey-31+(mood==='worried'?s*5:0)],[x+15,ey-34+(mood==='stern'?s*8:0)]],6);}
if(mood==='happy')path('#673b42',6,c=>{c.moveTo(267,headY+45);c.quadraticCurveTo(300,headY+64,333,headY+45);c.quadraticCurveTo(300,headY+100,267,headY+45)});
else if(mood==='shock'||mood==='tired')ell(300,headY+55,20,mood==='tired'?12:25,'#703b43',6);
else line([[282,headY+55],[300,headY+50],[318,headY+55]],6);
if(mood==='tired'){path('#8bc5e4',3,c=>{c.moveTo(392,headY+10);c.quadraticCurveTo(413,headY+37,402,headY+46);c.quadraticCurveTo(380,headY+44,392,headY+10)});}
g.restore();g.restore();}
