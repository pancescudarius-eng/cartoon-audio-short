import fs from 'node:fs';
import path from 'node:path';
import {shinkansen0} from './generator/shinkansen0.ts';
import {shinkansen500} from './generator/shinkansen.ts';
const out=process.argv[2];
for (const [name,model] of [
 ['train-0',shinkansen0({unit:'train',cars:'3',livery:'jnr'})],
 ['train-500',shinkansen500({unit:'train',cars:'3'})],
 ['train-0-car',shinkansen0({unit:'endCar',livery:'jnr'})],
 ['train-500-car',shinkansen500({unit:'endCar'})]
] as const) {
 const bytes=model.toGlb('Rail Island procedural vehicle ('+name+')','vehicle');
 fs.writeFileSync(path.join(out,name+'.glb'),bytes);
 console.log(name,bytes.length);
}
