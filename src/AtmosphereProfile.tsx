import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import SceneLabel from './SceneLabel';
import * as THREE from 'three';
import type { WeatherData } from './api';
import { atmosphereValue, SCALES } from './atmosphereScale';
import type { AtmosphereVariable } from './atmosphereScale';
export type { AtmosphereVariable } from './atmosphereScale';

const ALTITUDE_SCALE=400, PLANE_SIZE=44;
function levelColor(value:number,variable:AtmosphereVariable) {
  const stops=SCALES[variable].stops;
  if(value<=stops[0].value)return new THREE.Color(stops[0].color);
  for(let i=1;i<stops.length;i++)if(value<=stops[i].value){
    const a=stops[i-1],b=stops[i];
    return new THREE.Color(a.color).lerp(new THREE.Color(b.color),(value-a.value)/(b.value-a.value));
  }
  return new THREE.Color(stops.at(-1)!.color);
}
export default function AtmosphereProfile({weatherData,variable='temperature'}:{weatherData:WeatherData;variable?:AtmosphereVariable}) {
  const levels=useMemo(()=>weatherData.atmosphere.map(level=>{
    const y=Math.max(.3,(level.altitudeMeters-(weatherData.modelElevationMeters??0))/ALTITUDE_SCALE);
    const value=atmosphereValue(level,variable,weatherData.current);
    const color=levelColor(value,variable);
    const angle=level.windDirectionDeg*Math.PI/180,length=Math.min(level.windSpeedKmh/15,8);
    const start=new THREE.Vector3(0,y,0),end=new THREE.Vector3(-Math.sin(angle)*length,y,Math.cos(angle)*length);
    const direction=end.clone().sub(start);
    const quaternion=length>0?new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize()):new THREE.Quaternion();
    return {level,y,value,color,start,end,quaternion,length};
  }),[weatherData,variable]);
  return <group>
    {levels.map(({level,y,value,color,start,end,quaternion,length},index)=><group key={level.pressureHPa}>
      <mesh position={[0,y,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[PLANE_SIZE,PLANE_SIZE]}/><meshBasicMaterial color={color} transparent opacity={Math.max(.07,.22-index*.025)} side={THREE.DoubleSide} depthWrite={false}/></mesh>
      {length>0&&<><Line points={[start,end]} color="#e0f2fe" lineWidth={1.5}/><mesh position={end} quaternion={quaternion}><coneGeometry args={[.25,.7,10]}/><meshBasicMaterial color="#e0f2fe"/></mesh></>}
      <SceneLabel position={[-PLANE_SIZE/2+1,y+.3,-PLANE_SIZE/2+1]} fontSize={.55} color="#b9e6ff" anchorX="left" anchorY="bottom">
        {`${level.pressureHPa} hPa · ${(level.altitudeMeters/1000).toFixed(1)} km ASL · ${value.toFixed(1)} ${SCALES[variable].unit}`}
      </SceneLabel>
    </group>)}
  </group>;
}
