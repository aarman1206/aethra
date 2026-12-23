import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Stars, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import type { WeatherData } from './api';
import type { Quality } from './WeatherScene';
import { classifyWeatherCode } from './weatherCode';

const RADIUS = 50;
const TEXTURES = [
  'earth_atmos_2048.jpg','earth_lights_2048.png','earth_normal_2048.jpg','earth_specular_2048.jpg','earth_clouds_1024.png',
];
function latLonVector(lat:number, lon:number, radius=RADIUS) {
  const phi=(90-lat)*Math.PI/180, theta=(lon+180)*Math.PI/180;
  // Match Three.js sphere UV convention: longitude -180 is negative X.
  return new THREE.Vector3(-radius*Math.sin(phi)*Math.cos(theta),radius*Math.cos(phi),radius*Math.sin(phi)*Math.sin(theta));
}
function weatherColor(code: number | undefined) {
  if (code===undefined) return '#00e5ff';
  const category=classifyWeatherCode(code).category;
  return category==='snow'||category==='snow-showers'?'#ffffff':category==='thunderstorm'||category==='thunderstorm-hail'?'#ff8800':category==='cloudy'||category==='fog'?'#b6c6db':category==='clear'?'#55c7ff':'#3388ff';
}
export default function Globe({weatherData,mapCenter,quality,reducedMotion,recenter}:{
  weatherData:WeatherData|null;mapCenter:{lat:number;lon:number}|null;quality:Quality;reducedMotion:boolean;recenter:number;
}) {
  const [textures,setTextures]=useState<(THREE.Texture|null)[]>([]);
  const cloud=useRef<THREE.Mesh>(null);
  const marker=useRef<THREE.Mesh>(null);
  const camera=useThree(s=>s.camera);
  const lat=mapCenter?.lat, lon=mapCenter?.lon;
  const markerPosition=useMemo(()=>lat!==undefined&&lon!==undefined?latLonVector(lat,lon,RADIUS*1.025):null,[lat,lon]);
  useEffect(()=>{
    camera.position.copy(lat!==undefined&&lon!==undefined?latLonVector(lat,lon,RADIUS*2.6):new THREE.Vector3(0,75,110));
    camera.lookAt(0,0,0);
    camera.updateProjectionMatrix();
  },[camera,lat,lon,recenter]);
  useEffect(()=>{
    let cancelled=false;
    const loaded:THREE.Texture[]=[];
    const loader=new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    setTextures([]);
    void Promise.all(TEXTURES.map(async (file,i)=>{
      try {
        const tex=await loader.loadAsync(`https://raw.githubusercontent.com/mrdoob/three.js/r184/examples/textures/planets/${file}`);
        if(cancelled){tex.dispose();return null;}
        tex.colorSpace=i===2||i===3?THREE.NoColorSpace:THREE.SRGBColorSpace;
        tex.anisotropy=quality==='high'?8:quality==='balanced'?4:1;
        loaded.push(tex);
        return tex;
      } catch {return null;}
    })).then(next=>{if(!cancelled)setTextures(next);});
    return ()=>{cancelled=true;loaded.forEach(t=>t.dispose());};
  },[quality]);
  useFrame((state,delta)=>{
    if(reducedMotion)return;
    if(cloud.current)cloud.current.rotation.y+=delta*0.002;
    if(marker.current)marker.current.scale.setScalar(1+Math.sin(state.clock.elapsedTime*3)*0.12);
  });
  const segments=quality==='low'?48:quality==='balanced'?72:96;
  const color=weatherColor(weatherData?.current.weather_code);
  return <>
    <mesh>
      <sphereGeometry args={[RADIUS,segments,segments]}/>
      <meshStandardMaterial map={textures[0]??null} normalMap={textures[2]??null} roughnessMap={textures[3]??null} color={textures[0]?'#ffffff':'#163d5d'} roughness={0.8}/>
    </mesh>
    {textures[1]&&<mesh><sphereGeometry args={[RADIUS*1.0005,segments,segments]}/><meshBasicMaterial map={textures[1]} transparent opacity={0.45} blending={THREE.AdditiveBlending} depthWrite={false}/></mesh>}
    {textures[4]&&<mesh ref={cloud}><sphereGeometry args={[RADIUS*1.01,segments,segments]}/><meshBasicMaterial map={textures[4]} transparent opacity={0.35} depthWrite={false}/></mesh>}
    <mesh><sphereGeometry args={[RADIUS*1.025,48,48]}/><meshBasicMaterial color="#4da3ff" transparent opacity={0.09} side={THREE.BackSide} depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
    {markerPosition&&<mesh ref={marker} position={markerPosition}><sphereGeometry args={[0.7,16,16]}/><meshBasicMaterial color={color}/></mesh>}
    <ambientLight intensity={0.75}/>
    <directionalLight position={[-100,100,50]} intensity={1.5}/>
    <Stars radius={500} depth={300} count={quality==='low'?500:2000} factor={4} saturation={0}/>
    {quality==='high'&&<EffectComposer><Bloom luminanceThreshold={0.3} intensity={0.5} mipmapBlur/></EffectComposer>}
    <OrbitControls makeDefault target={[0,0,0]} minDistance={RADIUS*1.15} maxDistance={RADIUS*8} autoRotate={!weatherData&&!reducedMotion} autoRotateSpeed={0.2} enableDamping={!reducedMotion}/>
  </>;
}
