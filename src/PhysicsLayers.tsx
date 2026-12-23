import HailLayer from './HailLayer';
import WeatherPhysicsField from './WeatherPhysicsField';
import type { WeatherData } from './api';

export default function PhysicsLayers({weatherData}:{weatherData:WeatherData}) {
  return <><HailLayer weatherData={weatherData}/><WeatherPhysicsField weatherData={weatherData}/></>;
}
