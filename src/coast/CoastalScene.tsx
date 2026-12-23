import {useEffect,useMemo,useRef} from 'react';
import {useFrame,useThree,useLoader} from '@react-three/fiber';
import {OrbitControls,useGLTF} from '@react-three/drei';
import {Water} from 'three/addons/objects/Water.js';
import * as T from 'three';
import type {SceneProps} from '../WeatherScene';
import {buildTerrain,elevation} from './landscape';
import {skyFragment,skyVertex} from './sky';
import ShoreDetail from './ShoreDetail';
import Windsock from './Windsock';
import stationUrl from './north-sound.glb?url';
import swellUrl from './swell.png';
import groundUrl from './basalt.jpg';

export type Conditions='weather'|'fair'|'squall'|'snow'|'night';
function Sea({sun,wind,night,quality,still}:{sun:T.Vector3;wind:number;night:boolean;quality:SceneProps['quality'];still:boolean}){
  const normals=useLoader(T.TextureLoader,swellUrl);
  const ocean=useMemo(()=>{
    normals.wrapS=normals.wrapT=T.RepeatWrapping;
    const size={low:128,balanced:384,high:768}[quality];
    const water=new Water(new T.PlaneGeometry(1350,1350),{textureWidth:size,textureHeight:size,waterNormals:normals,
      sunDirection:sun,sunColor:night?0x788bb2:0xffe4bc,waterColor:night?0x071622:0x1b5152,
      distortionScale:.85+Math.min(50,wind)*.035,alpha:1,fog:true});
    water.material.uniforms.size.value=4;
    water.rotation.x=-Math.PI/2;
    return water;
  },[quality,normals,sun,wind,night]);
  useEffect(()=>()=>{ocean.material.uniforms.mirrorSampler.value?.renderTarget?.dispose();ocean.geometry.dispose();ocean.material.dispose();},[ocean]);
  useFrame((_,delta)=>{if(!still)ocean.material.uniforms.time.value+=Math.min(delta,.06)*(.27+Math.min(50,wind)*.016);});
  return <primitive object={ocean}/>;
}
function Precipitation({rate,snow,wind,bearing,still,quality}:{rate:number;snow:boolean;wind:number;bearing:number;still:boolean;quality:SceneProps['quality']}){
  const count=Math.ceil(Math.min(1,rate/4)*({low:320,balanced:900,high:1800}[quality]));
  const geometry=useMemo(()=>{
    const geometry=new T.BufferGeometry(),positions=new Float32Array(count*6);
    for(let i=0;i<count;i++){positions[i*6]=Math.random()*90-35;positions[i*6+1]=Math.random()*55;positions[i*6+2]=Math.random()*80-25;}
    geometry.setAttribute('position',new T.BufferAttribute(positions,3));return geometry;
  },[count]);
  useFrame((_,delta)=>{
    const p=geometry.attributes.position,dt=still?0:Math.min(delta,.06);
    const vx=-Math.sin(bearing)*wind/3.6,vz=Math.cos(bearing)*wind/3.6,vy=snow?-1.6:-13;
    for(let i=0;i<count*2;i+=2){
      const x=((p.getX(i)+35+vx*dt+90)%90)-35,z=((p.getZ(i)+25+vz*dt+80)%80)-25,y=(p.getY(i)+vy*dt+55)%55;
      p.setXYZ(i,x,y,z);p.setXYZ(i+1,x+vx*.025,y+vy*.045,z+vz*.025);
    }p.needsUpdate=true;
  });
  return <lineSegments geometry={geometry} frustumCulled={false}><lineBasicMaterial color={snow?'#ffffff':'#a0bed0'} transparent opacity={snow?.85:.48} depthWrite={false}/></lineSegments>;
}
export default function CoastalScene(props:SceneProps & {conditions:Conditions;onReady:()=>void}){
  const {quality,reducedMotion,recenter,weatherData,conditions,onReady}=props;
  const station=useGLTF(stationUrl).scene;
  const surface=useLoader(T.TextureLoader,groundUrl);
  const current=conditions==='weather'?weatherData?.current:null;
  const snow=current?([71,73,75,77,85,86].includes(current.weather_code)):conditions==='snow';
  const night=current?current.is_day===0:conditions==='night';
  const wind=current?.wind_speed_10m??(conditions==='squall'?46:14);
  const rate=current?.precipitation??(conditions==='squall'?5:snow?2:0);
  const cover=current?current.cloud_cover/100:conditions==='squall'||snow?.95:.34;
  const bearing=(current?.wind_direction_10m??240)*Math.PI/180;
  const sun=useMemo(()=>new T.Vector3(-.48,.23,-.68).normalize(),[]);
  const sky=useMemo(()=>({sun:{value:sun},cloud:{value:cover},time:{value:0},daylight:{value:night?0:1}}),[sun,cover,night]);
  const terrain=useMemo(()=>buildTerrain({low:136,balanced:244,high:370}[quality]),[quality]);
  const {camera}=useThree();
  const beacon=useRef<T.Mesh>(null);
  useEffect(()=>{
    camera.position.set(22,16,61);camera.lookAt(-7,14,0);
    camera.updateProjectionMatrix();
  },[camera,recenter]);
  useEffect(()=>{
    surface.colorSpace=T.SRGBColorSpace;surface.wrapS=surface.wrapT=T.RepeatWrapping;surface.repeat.set(75,50);
    station.traverse(object=>{if(object instanceof T.Mesh){object.castShadow=true;object.receiveShadow=true;}});
    onReady();
  },[station,surface,onReady]);
  useFrame(({clock},dt)=>{
    if(!reducedMotion)sky.time.value+=Math.min(dt,.08)*(wind/12+.3);
    if(beacon.current)beacon.current.scale.setScalar(reducedMotion?1:.72+.28*Math.cos(clock.elapsedTime*1.1));
  });
  return <>
    <fogExp2 attach="fog" args={[night?'#172335':cover>.8?'#879395':'#b0c4c7',night?.009:cover>.8?.013:.0045]}/>
    <mesh><sphereGeometry args={[450,40,20]}/><shaderMaterial side={T.BackSide} depthWrite={false} uniforms={sky} vertexShader={skyVertex} fragmentShader={skyFragment}/></mesh>
    <hemisphereLight args={[night?'#93a7cc':'#d9ecff',night?'#16202a':'#938878',night?.42:1.25]}/>
    <directionalLight position={sun.clone().multiplyScalar(65)} intensity={night?.23:2.5-cover*1.7} color={night?'#adceff':'#ffe0b0'} castShadow={quality!=='low'} shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-32} shadow-camera-right={32} shadow-camera-top={32} shadow-camera-bottom={-32} shadow-normalBias={.06}/>
    <mesh geometry={terrain} receiveShadow><meshStandardMaterial map={surface} bumpMap={surface} bumpScale={.27} vertexColors={!snow} color={snow?'#e7edf0':'#ffffff'} roughness={rate>0?.55:.89}/></mesh>
    <directionalLight position={[15,24,32]} intensity={night?.1:.82} color="#eae4d3"/>
    <ShoreDetail quality={quality} wind={wind} still={reducedMotion} snow={snow}/>
    <Sea sun={sun} wind={wind} night={night} quality={quality} still={reducedMotion}/>
    <primitive object={station} position={[0,elevation(0,0),0]}/>
    <mesh ref={beacon} position={[.77,22.4,1.47]}><sphereGeometry args={[.24,12,8]}/><meshBasicMaterial color="#fff0bc" toneMapped={false}/></mesh>
    <Windsock wind={wind} bearing={bearing} still={reducedMotion}/>
    {rate>0&&<Precipitation rate={rate} snow={snow} wind={wind} bearing={bearing} still={reducedMotion} quality={quality}/>}
    <OrbitControls key={recenter} target={[-7,14,0]} minDistance={26} maxDistance={96} minPolarAngle={.38} maxPolarAngle={1.56} enablePan={false} enableDamping={!reducedMotion}/>
  </>;
}
