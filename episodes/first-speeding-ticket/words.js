import {wordCaptions} from './timing.mjs';import {BEATS} from './story.js';
// PREVIS ONLY: estimated word timing. Replace with actual voice alignment before final render.
const words=BEATS.flatMap(([id,a,b,p])=>{const w=p.split(' '),d=(b-a-.15)/w.length;return w.map((text,i)=>({text,start:a+.05+i*d,end:a+.05+(i+1)*d}));});
export const CHUNKS=wordCaptions(words,55,{maxWords:3,maxGap:.20,maxSpan:1.4});