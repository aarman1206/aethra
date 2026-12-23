// Original North Sound station. Run with Node from the project root.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import {writeFile} from 'node:fs/promises';
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) { this.result = await blob.arrayBuffer(); this.onloadend?.(); }
};
const groups = new Map();
function part(material, geo, x,y,z, rx=0,ry=0,rz=0) {
  geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
  const triangles=geo.index ? geo.toNonIndexed() : geo;
  triangles.deleteAttribute('uv');
  if(!groups.has(material)) groups.set(material,[]);
  groups.get(material).push(triangles);
}
const plaster='#d6d0b8', iron='#303e40', vermilion='#a44230', glass='#546f75', trim='#948b73';
function box(m,x,y,z,w,h,d,rx=0,ry=0,rz=0) {part(m,new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);}
function drum(m,y,r1,r2,h,n=48){part(m,new T.CylinderGeometry(r1,r2,h,n),0,y,0);}
drum(trim,.35,3.15,3.35,.7);
drum(plaster,5.2,2.05,2.85,9);
drum(vermilion,11.6,1.75,2.05,3.8);
drum(plaster,14,1.65,1.75,1);
for(const [y,r] of [[.85,2.95],[9.65,2.1],[13.52,1.83],[14.6,2.4],[14.85,2.56]]) drum(trim,y,r,r+.06,.22);
for(let i=0;i<32;i++){const a=i*Math.PI/16;part(iron,new T.CylinderGeometry(.036,.04,1.03,6),2.42*Math.cos(a),15.42,2.42*Math.sin(a));}
for(const y of [15.45,15.94])part(iron,new T.TorusGeometry(2.42,.047,6,64),0,y,0,Math.PI/2);
drum(iron,15.2,1.72,1.8,.64,12);drum(glass,16.4,1.62,1.62,1.85,12);
for(let i=0;i<12;i++){const a=i*Math.PI/6;part(iron,new T.CylinderGeometry(.07,.07,1.9,6),1.66*Math.sin(a),16.4,1.66*Math.cos(a));}
drum(iron,17.42,1.99,1.99,.22,12);drum(vermilion,18,.2,2.04,1.05,12);drum(iron,18.86,.035,.12,.7);
for(const y of [3.8,7.4,11.4]){const z=2.85-y*.077;box(trim,0,y,z,.87,1.5,.22);box(glass,0,y,z+.13,.63,1.22,.07);box(plaster,0,y,z+.18,.65,.06,.06);}
box(iron,0,1.65,2.78,1.02,1.85,.21);
box(trim,-6,.25,1,6,.5,4.7);box(plaster,-6,1.6,1,5.7,2.7,4.3);
for(const sign of [-1,1])box(iron,-6,3.56,1+sign*1.17,6.3,.19,2.75,sign*.48);
for(const x of [-8,-4.3]){box(trim,x,1.72,3.18,1.29,1.35,.15);box(glass,x,1.72,3.29,1.08,1.1,.12);box(plaster,x,1.72,3.38,.08,1.1,.05);}
box(vermilion,-6,1.36,3.24,.96,2.18,.16);box(trim,-7.6,3.95,.6,.58,2,.58);
const scene=new T.Scene();
for(const [color,parts] of groups){
  const material=new T.MeshStandardMaterial({color,roughness:color===glass?.22:.79,metalness:color===iron||color===glass?.38:0});
  const mesh=new T.Mesh(mergeGeometries(parts),material);mesh.name='Station_'+color.slice(1);scene.add(mesh);
}
const binary=await new GLTFExporter().parseAsync(scene,{binary:true});
await writeFile('src/coast/north-sound.glb',new Uint8Array(binary));
