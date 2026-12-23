import { lazy, Suspense } from 'react';
import Globe from './Globe';
import type { WeatherData } from './api';
import type { AtmosphereVariable } from './AtmosphereProfile';
import type { BasemapMode } from './MapTerrain';

import type {Conditions} from './coast/CoastalScene';
const CoastalScene = lazy(() => import('./coast/CoastalScene'));
const LocalScene = lazy(() => import('./LocalScene'));
export type SceneMode = 'globe' | 'local' | 'coast';
export type Quality = 'low' | 'balanced' | 'high';
export interface SceneProps {
  conditions: Conditions;
  onReady: () => void;
  weatherData: WeatherData | null;
  mapCenter: {lat:number;lon:number} | null;
  mode: SceneMode;
  quality: Quality;
  reducedMotion: boolean;
  atmosphereVariable: AtmosphereVariable;
  showAtmosphere: boolean;
  showPhysics: boolean;
  mapZoom: number;
  basemap: BasemapMode;
  recenter: number;
  onSatelliteStatusChange?: (status: { loading:boolean; date:string|null; failed:boolean }) => void;
}

export default function WeatherScene(props: SceneProps) {
  return <>
    <color attach="background" args={['#000011']}/>
    <Suspense fallback={null}>
      {props.mode === 'coast' ? <CoastalScene {...props}/> : props.mode === 'local' && props.weatherData
        ? <LocalScene {...props} weatherData={props.weatherData}/>
        : <Globe weatherData={props.weatherData} mapCenter={props.mapCenter} quality={props.quality} reducedMotion={props.reducedMotion} recenter={props.recenter}/>}
    </Suspense>
  </>;
}
