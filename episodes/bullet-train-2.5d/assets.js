import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {DRACOLoader} from './vendor/loaders/DRACOLoader.js';
import {MeshoptDecoder} from './vendor/libs/meshopt_decoder.module.js';
const loader=new GLTFLoader();
const draco=new DRACOLoader();draco.setDecoderPath('./vendor/draco/');loader.setDRACOLoader(draco);loader.setMeshoptDecoder(MeshoptDecoder);
const names=['tree-a','tree-b','tree-c','twisted','pine','bush','flowers','fern','grass','tall-grass','rock','train-0','train-500','train-0-car','train-500-car'];
export const ASSETS=Object.fromEntries(await Promise.all(names.map(async n=>{const gltf=await loader.loadAsync('./assets/'+n+'.glb');console.log('Loaded authored asset '+n);return [n,gltf.scene]})));
