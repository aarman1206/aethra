import {useMemo} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';

// Position-based dynamics with fixed-length links, gravity and wind drag.
export default function Windsock({wind, bearing, still}:{wind:number;bearing:number;still:boolean}){
  const model=useMemo(()=>{
    const links=9, sides=12;
    const points=Array.from({length:links},(_,i)=>new T.Vector3(i*.32,-i*.12,0));
    const previous=points.map(p=>p.clone());
    const geometry=new T.BufferGeometry(), indices:number[]=[], colors:number[]=[];
    for(let i=0;i<links;i++){
      const color=new T.Color(i%4<2?'#e16f3e':'#ebe4c9');
      for(let j=0;j<sides;j++){
        colors.push(color.r,color.g,color.b);
        if(i===links-1)continue;
        const a=i*sides+j,b=i*sides+(j+1)%sides;
        indices.push(a,b,a+sides,b,b+sides,a+sides);
      }
    }
    geometry.setIndex(indices);
    geometry.setAttribute('position',new T.Float32BufferAttribute(links*sides*3,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    return {geometry,points,previous,sides,accumulator:0,elapsed:0};
  },[]);
  useFrame((_,delta)=>{
    const dt=1/60;
    model.accumulator+=still?dt:Math.min(delta,.065);
    const {points,previous,geometry,sides}=model;
    while(model.accumulator>=dt){
      model.accumulator-=dt;model.elapsed+=dt;
      const flow=Math.min(60,wind)*1.5*(1+.18*Math.sin(model.elapsed*2));
      for(let i=1;i<points.length;i++){
        const p=points[i],prev=previous[i],x=p.x,y=p.y,z=p.z;
        p.set(x+(x-prev.x)*.94-flow*Math.sin(bearing)*dt*dt,
          y+(y-prev.y)*.94-9.81*dt*dt,z+(z-prev.z)*.94+flow*Math.cos(bearing)*dt*dt);
        prev.set(x,y,z);
      }
      for(let pass=0;pass<5;pass++)for(let i=1;i<points.length;i++){
        const first=points[i-1],last=points[i],axis=new T.Vector3().subVectors(last,first);
        const length=axis.length();axis.multiplyScalar((length-.39)/Math.max(length,.001));
        if(i===1)last.sub(axis);else{first.addScaledVector(axis,.5);last.addScaledVector(axis,-.5);}
      }
    }
    for(let i=0;i<points.length;i++){
      const tangent=new T.Vector3().subVectors(points[Math.min(points.length-1,i+1)],points[Math.max(i-1,0)]).normalize();
      const side=new T.Vector3().crossVectors(tangent,Math.abs(tangent.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize();
      const up=new T.Vector3().crossVectors(side,tangent),radius=.47-i*.037;
      for(let j=0;j<sides;j++){
        const angle=j*2*Math.PI/sides;
        const v=points[i].clone().addScaledVector(side,radius*Math.cos(angle)).addScaledVector(up,radius*Math.sin(angle));
        geometry.attributes.position.setXYZ(i*sides+j,v.x,v.y,v.z);
      }
    }
    geometry.attributes.position.needsUpdate=true;geometry.computeVertexNormals();
  });
  return <group position={[7,6,3]}><mesh position={[0,3,0]}><cylinderGeometry args={[.065,.095,6,8]}/><meshStandardMaterial color="#afb9b3" metalness={.6} roughness={.4}/></mesh>
    <mesh geometry={model.geometry} position={[0,6,0]} frustumCulled={false}><meshStandardMaterial vertexColors side={T.DoubleSide}/></mesh></group>;
}
