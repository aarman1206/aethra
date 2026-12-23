import * as THREE from 'three';
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';

const field = new ImprovedNoise();
function noise(x: number, z: number) {
  return field.noise(x * .057, 11.3, z * .057) * 2.5
    + field.noise(x * .19, 7, z * .19) * .83
    + field.noise(x * .67, 5, z * .67) * .27;
}
// The station sits on a grassy basalt shelf above the wave line.
export function elevation(x: number, z: number) {
  const coast = 1 - ((x + 27) / 47) ** 2 - ((z + 2) / 22) ** 2;
  const cliff = THREE.MathUtils.smoothstep(coast + noise(x,z)*.066, -.14, .29);
  const shelf = 6 + noise(x,z) * .74 + Math.sin(x*.11)*.48;
  const foundation = 1 - THREE.MathUtils.smoothstep(Math.hypot(x+2,z), 10, 18);
  const island = THREE.MathUtils.lerp(-3.5, shelf*(1-foundation)+6*foundation, cliff);
  const ridge = Math.exp(-((z+95+(12*Math.sin(x*.041)))**2)/720);
  return island + ridge * (17 + 11*Math.sin(x*.064) + 17*Math.abs(field.noise(x*.031,z*.03,2))+noise(x,z)*3);
}

export function buildTerrain(resolution: number) {
  const geometry = new THREE.PlaneGeometry(300, 200, resolution, Math.floor(resolution*.72));
  geometry.rotateX(-Math.PI/2).translate(0,0,-40);
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++) p.setY(i,elevation(p.getX(i),p.getZ(i)));
  geometry.computeVertexNormals();
  const colors=new Float32Array(p.count*3);
  const rock=new THREE.Color('#625e58'), grass=new THREE.Color('#757e46');
  const distant=new THREE.Color('#59696a'), color=new THREE.Color();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
    const flat=geometry.attributes.normal.getY(i);
    const growth=THREE.MathUtils.smoothstep(flat,.64,.94)*THREE.MathUtils.smoothstep(y,2,5);
    color.copy(rock).lerp(grass,growth).lerp(distant,THREE.MathUtils.smoothstep(-z,42,90)*.72);
    color.multiplyScalar(.88+.19*noise(x*1.9,z*1.9)+.075*Math.sin(y*8+x*.19));
    color.toArray(colors,i*3);
  }
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
  return geometry;
}
