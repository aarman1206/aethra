import { useEffect, Suspense, lazy } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import MapTerrain from './MapTerrain';
import AtmosphereProfile from './AtmosphereProfile';
import CloudLayer from './CloudLayer';
import RainLayer from './RainLayer';
import SnowLayer from './SnowLayer';
import FogLayer from './FogLayer';
import ClearSky from './ClearSky';
import WindVectors from './WindVectors';
import StormCell from './StormCell';
import ScientificBoundingBox from './ScientificBoundingBox';
import type { SceneProps } from './WeatherScene';
import type { WeatherData } from './api';

const PhysicsLayers = lazy(() => import('./PhysicsLayers'));

export default function LocalScene(props: SceneProps & {weatherData: WeatherData}) {
  const { weatherData, quality, reducedMotion, recenter, mapCenter, mapZoom, basemap,
    showAtmosphere, showPhysics, atmosphereVariable, onSatelliteStatusChange } = props;
  const camera = useThree(state=>state.camera);
  useEffect(() => {
    camera.position.set(34,34,50);
    camera.lookAt(0,8,0);
    camera.updateProjectionMatrix();
  }, [camera, recenter, mapCenter?.lat, mapCenter?.lon]);

  return <>
    <ambientLight intensity={0.85}/>
    <directionalLight position={[20,50,30]} intensity={1.8}/>
    <FogLayer weatherData={weatherData}/>
    <group>
      <MapTerrain weatherData={weatherData} mapCenter={mapCenter} mapZoom={mapZoom} basemap={basemap} onSatelliteStatusChange={onSatelliteStatusChange}/>
      {showAtmosphere && <>
        <AtmosphereProfile weatherData={weatherData} variable={atmosphereVariable}/>
        <ScientificBoundingBox/>
      </>}
      <ClearSky weatherData={weatherData}/>
      {(!reducedMotion || quality !== 'low') && <CloudLayer weatherData={weatherData}/>}
      {!reducedMotion && <>
        <RainLayer weatherData={weatherData} quality={quality}/>
        <SnowLayer weatherData={weatherData} quality={quality}/>
        {quality !== 'low' && <WindVectors weatherData={weatherData}/>}
        {quality !== 'low' && <StormCell weatherData={weatherData}/>}
        {showPhysics && <Suspense fallback={null}>
          <PhysicsLayers weatherData={weatherData}/>
        </Suspense>}
      </>}
    </group>
    <OrbitControls makeDefault target={[0,8,0]} minDistance={18} maxDistance={150} enableDamping={!reducedMotion}/>
  </>;
}
