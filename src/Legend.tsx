import { SCALES } from './atmosphereScale';
import type { AtmosphereVariable } from './atmosphereScale';
export default function Legend({variable}:{variable:AtmosphereVariable}) {
  const scale=SCALES[variable];
  return <div className="legend-card">
    <div className="legend-title">{scale.title}</div>
    <div className="legend-stops">{scale.stops.map(stop=><div className="legend-stop" key={stop.value}><div className="legend-swatch" style={{background:stop.color}}/><span>{stop.value}</span></div>)}</div>
    <div className="legend-unit">{scale.unit}</div>
  </div>;
}
