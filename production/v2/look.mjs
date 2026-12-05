// Pure portrait framing and shot-light presets. Import into episode story/prepare; no kit edits.
export const PRESETS={
 day:{az:35,el:48,sky:'#d9e8f6',ground:'#93866d',hemi:.95,sun:'#fff1d9',sunI:2.1,fog:'#bfd4dc',fogNear:24,fogFar:120,skyTop:'#4485bd',skyHor:'#c8dce2',vig:.10,shadowExt:10},
 golden:{az:55,el:24,sky:'#c9d4e5',ground:'#86765c',hemi:.85,sun:'#ffd8a1',sunI:2.2,fog:'#e2c6a9',fogNear:25,fogFar:130,skyTop:'#718ab9',skyHor:'#ffdbaf',vig:.13,shadowExt:9},
 workshop:{az:65,el:34,sky:'#c4d2e0',ground:'#62594c',hemi:.65,sun:'#ffe2bd',sunI:1.9,fog:'#b0b8c0',fogNear:18,fogFar:85,skyTop:'#637b9b',skyHor:'#c6d1d6',vig:.15,shadowExt:7}
};
// Width/height are extents in camera-aligned plane; depth is full extent towards camera.
// occupancy fraction of viewport in [0,1]; conservative distance, not an occlusion solver.
export function portraitDistance({width,height,depth=0,vfov=42,aspect=9/16,occupancy=.82}){
 if(!(width>=0&&height>=0&&depth>=0&&vfov>0&&vfov<179&&aspect>0&&occupancy>0&&occupancy<=1))throw Error('invalid framing input');
 const tv=Math.tan(vfov*Math.PI/360),th=tv*aspect;
 return depth/2+Math.max(width/(2*th*occupancy),height/(2*tv*occupancy));
}
export function shadowBounds(extent,{near=.5,far=60,mapSize=2048}={}){
 if(!(extent>0&&near>0&&far>near&&mapSize>0))throw Error('invalid shadow bounds');
 return {left:-extent,right:extent,top:extent,bottom:-extent,near,far,mapSize,worldUnitsPerTexel:2*extent/mapSize}
}
export function focusDistance(camera,target){return Math.hypot(...camera.map((x,i)=>x-target[i]))}
export function applyShadowBounds(light,extent,options={}){const b=shadowBounds(extent,options);Object.assign(light.shadow.camera,{left:b.left,right:b.right,top:b.top,bottom:b.bottom,near:b.near,far:b.far});light.shadow.mapSize.set(b.mapSize,b.mapSize);light.shadow.camera.updateProjectionMatrix();return b;}
