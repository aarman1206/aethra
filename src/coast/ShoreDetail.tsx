import {useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {elevation} from './landscape';
import type {Quality} from '../WeatherScene';

function seededRandom(seed:number){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
export default function ShoreDetail({quality,wind,still,snow}:{quality:Quality;wind:number;still:boolean;snow:boolean}){
  const rocks=useRef<T.InstancedMesh>(null);
  const clock=useMemo(()=>({value:0}),[]);
  const gust=useMemo(()=>({value:0}),[]);
  useLayoutEffect(()=>{gust.value=Math.min(1,wind/50);},[wind,gust]);
  const grass=useMemo(()=>{
    const random=seededRandom(391),vertices:number[]=[],colors:number[]=[],weights:number[]=[];
    const clusters={low:1400,balanced:3400,high:6500}[quality];
    for(let i=0;i<clusters;i++){
      const x=random()*93-72,z=random()*41-21,y=elevation(x,z);
      if(y<3.7||Math.hypot(x,z)<3.4||(x>-9.6&&x<-2.4&&z>-1.8&&z<3.8))continue;
      if(Math.abs(z-(3.6+Math.sin(x*.22)*1.45))<1.2)continue;
      const blade=new T.Color().setHSL(.17+random()*.055,.19+random()*.18,.23+random()*.22);
      for(let j=0;j<7;j++){
        const dx=random()-.5,dz=random()-.5,px=x+dx*.33,pz=z+dz*.33;
        vertices.push(px-.038,y-.06,pz,px+.038,y-.06,pz+.03,px+dx*.55,y+.18+random()*.52,pz+dz*.55);
        colors.push(blade.r*.47,blade.g*.47,blade.b*.47,blade.r*.6,blade.g*.6,blade.b*.6,blade.r*1.3,blade.g*1.3,blade.b*1.2);
        weights.push(0,0,1);
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('tip',new T.Float32BufferAttribute(weights,1));return g;
  },[quality]);
  const grassMaterial=useMemo(()=>{
    const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
    m.onBeforeCompile=shader=>{
      shader.uniforms.uTime=clock;shader.uniforms.uWind=gust;
      shader.vertexShader='attribute float tip; uniform float uTime,uWind;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x += tip*(.035+.23*uWind)*sin(position.x*.8+position.z*.4+uTime*2.);');
    };return m;
  },[clock,gust]);
  useFrame((_,dt)=>{if(!still)clock.value+=Math.min(dt,.06);});
  useLayoutEffect(()=>{
    if(!rocks.current)return;
    const random=seededRandom(98),o=new T.Object3D();
    let n=0;
    for(let i=0;i<3000&&n<rocks.current.instanceMatrix.count;i++){
      const x=random()*106-78,z=random()*59-30,y=elevation(x,z);
      if(y>4.5||y< -3.2||Math.hypot(x,z)<11)continue;
      const s=.22+random()**2*2.8;
      o.position.set(x,y+.16,z);o.rotation.set(random()*.4,random()*6.28,random()*.35);o.scale.set(s*1.6,s*.82,s);
      o.updateMatrix();rocks.current.setMatrixAt(n,o.matrix);rocks.current.setColorAt(n,new T.Color().setHSL(.10,.07,.29+random()*.27));n++;
    }
    rocks.current.count=n;rocks.current.instanceMatrix.needsUpdate=true;rocks.current.computeBoundingSphere();
  },[quality]);
  return <>{!snow&&<mesh geometry={grass} material={grassMaterial}/>}
    <instancedMesh ref={rocks} args={[undefined,undefined,quality==='low'?90:230]} receiveShadow>
      <icosahedronGeometry args={[1,1]}/><meshStandardMaterial roughness={.78} flatShading/>
    </instancedMesh></>;
}
