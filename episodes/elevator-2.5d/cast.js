// Original white-faced 2D cartoon engineer. Uses the kit's 600x1000 canvas painter.
export function drawEngineer(p,o={}) {
 const g=p.g, ink='#241c2a', shirt=o.shirt||'#3e777b', dark='#293947', skin='#fffdf7';
 const step=o.step||0, pose=o.pose||'idle', blink=o.blink||0, tilt=o.tilt||0, mood=o.mood||'curious';
 const line=(pts,w=12,c=ink)=>p.stroke(pts,w,c);
 const ellipse=(x,y,rx,ry,c,sw=8)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill();if(sw){g.lineWidth=sw;g.strokeStyle=ink;g.stroke()}};
 const path=(c,w,fn)=>{g.beginPath();fn(g);g.fillStyle=c;g.fill();if(w){g.lineWidth=w;g.strokeStyle=ink;g.lineJoin='round';g.stroke()}};
 g.save();g.translate(300,975);g.rotate(tilt);g.translate(-300,-975);
 for(const side of [-1,1]){
  const swing=Math.sin(step*Math.PI*2)*side*37;
  line([[300+side*35,740],[300+side*41+swing,850],[300+side*40+swing*1.7,948]],15);
  ellipse(300+side*40+swing*1.7+side*11,955,36,13,dark,6);
 }
 path(shirt,10,c=>{c.moveTo(238,500);c.quadraticCurveTo(300,473,362,500);c.quadraticCurveTo(392,605,363,750);c.quadraticCurveTo(300,772,235,747);c.quadraticCurveTo(218,605,238,500);c.closePath()});
 p.poly([[267,500],[300,535],[333,500],[300,488]],'#eef0e9',5);
 line([[300,540],[300,744]],4,'#28525b');
 // Victorian waistcoat and brass buttons; original silhouette remains unchanged.
 p.poly([[239,513],[278,536],[268,647],[235,610]],'#273b4d',4);
 p.poly([[361,513],[322,536],[332,647],[365,610]],'#273b4d',4);
 p.poly([[287,532],[313,532],[300,550]],'#7d3c3b',4);
 for(let i=0;i<4;i++)ellipse(300,567+i*36,5,5,'#d7b76c',2);
 ellipse(300,501,24,16,skin,6);
 const hand=(s)=>{let elbow=[300+s*94,621],end=[300+s*110,710];
 if(pose==='ears'){elbow=[300+s*143,555];end=[300+s*120,397]}
 if(pose==='point'&&s===1){elbow=[409,559];end=[495,511]}
 if(pose==='think'&&s===1){elbow=[390,615];end=[349,477]}
 if(pose==='watch'){elbow=[300+s*97,530];end=[300+s*47,404]}
 if(pose==='cheer'){elbow=[300+s*128,510];end=[300+s*136,386]}
 const gesture=o.gesture||0;end=[end[0]+s*gesture*7,end[1]+gesture*(pose==='idle'?13:19)];elbow=[elbow[0]+s*gesture*5,elbow[1]+gesture*7];
 line([[300+s*60,520],elbow,end],19,ink);line([[300+s*60,520],elbow],12,shirt);ellipse(end[0],end[1],16,18,skin,6);
 if(pose==='point'&&s===1)line([end,[end[0]+34,end[1]-7]],7,ink);
 };hand(-1);hand(1);
 g.save();g.translate(300,364);g.rotate((o.head||0));g.translate(-300,-364);
 ellipse(300,366,119,127,skin,10);ellipse(183,377,14,22,skin,6);ellipse(417,377,14,22,skin,6);
 path('#34303a',8,c=>{c.moveTo(184,326);c.quadraticCurveTo(178,235,260,226);c.quadraticCurveTo(333,190,403,264);c.lineTo(418,328);c.lineTo(391,304);c.lineTo(360,278);c.lineTo(323,309);c.lineTo(284,280);c.lineTo(245,310);c.lineTo(209,292);c.closePath()});
 if(o.role==='otis'){path('#42404a',7,c=>{c.moveTo(187,392);c.quadraticCurveTo(194,470,241,483);c.lineTo(259,451);c.quadraticCurveTo(222,445,219,400);c.closePath()});path('#42404a',7,c=>{c.moveTo(413,392);c.quadraticCurveTo(406,470,359,483);c.lineTo(341,451);c.quadraticCurveTo(378,445,381,400);c.closePath()});}
 if(o.role==='visitor'){path('#32323d',8,c=>{c.moveTo(202,285);c.lineTo(212,197);c.quadraticCurveTo(300,181,388,197);c.lineTo(398,285);c.closePath()});ellipse(300,285,147,19,'#30313a',7);}
 if(o.cap){path('#e5ac38',8,c=>{c.moveTo(183,296);c.quadraticCurveTo(177,223,300,215);c.quadraticCurveTo(425,219,420,297);c.closePath()});ellipse(300,296,145,21,'#bf7b2c',7);p.poly([[288,249],[312,249],[312,269],[288,269]],'#e5ba60',3)}
 for(const s of [-1,1]){const x=300+s*45;
 if(mood==='happy'){line([[x-17,364],[x,349],[x+17,364]],7)}
 else if(blink>.5)line([[x-15,367],[x+15,367]],7);
 else ellipse(x+(o.look||0)*8,367,9,mood==='shock'?22:16,ink,0);
 const y=mood==='shock'?330:337;line([[x-15,y+(s===1&&mood==='worried'?7:0)],[x+15,y-4]],6);
 }
 if(mood==='shock')ellipse(300,418,23,29,'#602d3c',6);
 else if(mood==='happy'){path('#612f3b',6,c=>{c.moveTo(267,405);c.quadraticCurveTo(300,419,333,405);c.quadraticCurveTo(300,461,267,405);c.closePath()})}
 else line([[284,419],[300,415],[316,419]],6);
 if(o.glasses!==false){g.lineWidth=5;g.strokeStyle=ink;for(const x of [255,345]){g.beginPath();g.roundRect(x-29,345,58,43,9);g.stroke()}line([[284,363],[316,363]],5)}
 if(pose==='watch'){for(const x of [257,343]){ellipse(x,372,35,29,'#273d47',7);ellipse(x,372,22,18,'#80b3c9',4)}line([[286,369],[314,369]],11)}
 g.restore();g.restore();
}
