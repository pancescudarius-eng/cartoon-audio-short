import assert from 'node:assert/strict';
import {twoBoneIK,footAt,gaitAt,wheelAngle,ballistic,windAt} from './motion.mjs';
import {portraitDistance,shadowBounds,focusDistance} from './look.mjs';
import {wordCaptions,frameCue} from './timing.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} != ${b}`);
for(const target of [[1,1],[4,2],[0,0],[.1,0]]){const s=twoBoneIK([0,0],target,1,1);near(Math.hypot(...s.joint),1);near(Math.hypot(s.end[0]-s.joint[0],s.end[1]-s.joint[1]),1);}
assert.equal(footAt(.1).planted,true);near(footAt(.1).x,footAt(.4).x);near(footAt(1-1e-7).x,footAt(1).x);assert.ok(footAt(.8).y>0);assert.deepEqual(gaitAt(.6),gaitAt(.6));
near(wheelAngle(Math.PI*2,.5),-Math.PI*4);near(ballistic(1)[1],-4.905);near(windAt(2,3,4),windAt(2,3,4));
const d=portraitDistance({width:3,height:2,depth:.5,vfov:42,occupancy:.8});near(2*(d-.25)*Math.tan(42*Math.PI/360)*9/16*.8,3);assert.equal(shadowBounds(8).worldUnitsPerTexel,16/2048);near(focusDistance([0,0,0],[3,4,0]),5);
const c=wordCaptions([{text:'[excited]',start:0,end:.1},{text:'This',start:.1,end:.3},{text:'works.',start:.35,end:.6},{text:'Yes',start:1.5,end:2.1}],2);assert.deepEqual(c,[{s:.1,e:.6,text:'THIS WORKS.'},{s:1.5,e:2,text:'YES'}]);assert.equal(frameCue(2,30,3),57);assert.throws(()=>wordCaptions([{text:'bad',start:1,end:0}],2));
console.log('PASS: IK, planted gait, deterministic motion, portrait framing, shadow math, timestamp grouping and cue bounds');
