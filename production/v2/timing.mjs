// Consume provider/ASR word records with true time stamps, not a guessed transcript.
export function wordCaptions(words,duration,{maxWords=2,maxGap=.22,maxSpan=1.15}={}){
 if(!(duration>0&&Number.isInteger(maxWords)&&maxWords>0&&maxGap>=0&&maxSpan>0))throw Error('invalid duration/options');
 const clean=words.filter(w=>typeof w.text==='string'&&w.text.trim()&&!/^\[.*\]$/.test(w.text.trim())).map(w=>{
 if(!Number.isFinite(w.start)||!Number.isFinite(w.end)||w.end<w.start)throw Error('invalid word timestamp');
 return {text:w.text.trim(),s:Math.max(0,w.start),e:Math.min(duration,w.end)};
 }).filter(w=>w.s<duration&&w.e>w.s);
 for(let i=1;i<clean.length;i++)if(clean[i].s<clean[i-1].s)throw Error('unordered timestamps');
 const chunks=[];let group=[];
 const flush=()=>{if(group.length){chunks.push({s:group[0].s,e:Math.max(...group.map(w=>w.e)),text:group.map(w=>w.text).join(' ').toUpperCase()});group=[]}};
 for(const w of clean){const p=group.at(-1);if(p&&(group.length>=maxWords||w.s-p.e>maxGap||w.e-group[0].s>maxSpan||/[.!?]$/.test(p.text)))flush();group.push(w)}flush();
 for(let i=0;i<chunks.length-1;i++)chunks[i].e=Math.min(chunks[i].e,chunks[i+1].s);
 return chunks.filter(c=>c.e>c.s);
}
export function frameCue(seconds,fps=30,lead=0){if(!Number.isFinite(seconds)||!(fps>0))throw Error('invalid cue');return Math.max(0,Math.round(seconds*fps)-Math.min(3,Math.max(0,Math.round(lead))))}
