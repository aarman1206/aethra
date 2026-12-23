import { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Search, Loader2, Menu, Navigation } from 'lucide-react';
import type {Conditions} from './coast/CoastalScene';
import WeatherScene from './WeatherScene';
import Legend from './Legend';
import { useWeather } from './useWeather';
import { dateLabel, normalizePollInterval } from './weatherModel';
import type { AtmosphereVariable } from './AtmosphereProfile';
import type { BasemapMode } from './MapTerrain';
import { classifyWeatherCode } from './weatherCode';
import type { SceneMode, Quality } from './WeatherScene';
import { atmosphereValue, SCALES } from './atmosphereScale';

const NAV = [
  ['weather', 'Weather', '☀️'], ['atmosphere', 'Atmosphere', '🌡️'],
  ['forecast', 'Forecast', '📅'], ['layers', 'Layers', '🗺️'],
  ['physics', 'Physics', '⚛️'], ['nasa', 'NASA Data', '🚀'],
  ['settings', 'Settings', '⚙️'],
] as const;
type Category = typeof NAV[number][0];
type SatelliteStatus = { loading: boolean; date: string | null; failed: boolean };

class SceneBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <div className="scene-fallback" role="alert">3D rendering is unavailable. Weather data remains accessible.<button onClick={() => this.setState({failed: false})}>Retry 3D</button></div>
      : this.props.children;
  }
}
function Row({ label, children }: { label: string; children: ReactNode }) {
  return <div className="row"><div className="row-label">{label}</div><div className="row-value">{children}</div></div>;
}
const format = (value: number | null | undefined, unit = '', digits = 1) =>
  typeof value === 'number' && Number.isFinite(value) ? `${value.toFixed(digits)}${unit}` : 'Unavailable';
const defaultQuality = (): Quality =>
  (navigator.hardwareConcurrency || 4) <= 4 || (navigator as Navigator & {deviceMemory?: number}).deviceMemory === 4 ? 'low' : 'balanced';

export default function App() {
  const [searchInput, setSearchInput] = useState('');
  const [realtime, setRealtime] = useState(true);
  const [interval, setIntervalValue] = useState(60);
  const [atmosphereVariable, setAtmosphereVariable] = useState<AtmosphereVariable>('temperature');
  const [showAtmosphere, setShowAtmosphere] = useState(true);
  const [showPhysics, setShowPhysics] = useState(() => defaultQuality() !== "low");
  const [mapZoom, setMapZoom] = useState(12);
  const [basemap, setBasemap] = useState<BasemapMode>('streets');
  const [satelliteStatus, setSatelliteStatus] = useState<SatelliteStatus>({loading: false,date:null,failed:false});
  const [sceneMode, setSceneMode] = useState<SceneMode>('coast');
  const [conditions,setConditions]=useState<Conditions>('fair');
  const [stationReady,setStationReady]=useState(false);
  const onReady=useCallback(()=>setStationReady(true),[]);
  const [quality, setQuality] = useState<Quality>(defaultQuality);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category>('weather');
  const [recenter, setRecenter] = useState(0);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const onSelection = useCallback(() => { setSceneMode(mode=>mode==='coast'?'coast':'local'); setConditions('weather'); setRecenter(v => v + 1); }, []);
  const weather = useWeather(realtime, interval, onSelection);
  const {data, location, busy, refreshing, error, results, geoStatus} = weather;
  const [now, setNow] = useState(Date.now());
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, []);
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(timer); }, []);
  useEffect(() => { if (drawerOpen) closeButton.current?.focus(); }, [drawerOpen]);
  const closeDrawer = () => { setDrawerOpen(false); menuButton.current?.focus(); };
  const submitSearch = (e: FormEvent) => { e.preventDefault(); if (searchInput.trim()) void weather.search(searchInput); };
  const mapCenter = location ? { lat: location.lat, lon: location.lon } : null;
  const stale = !!data && now - data.fetchedAt > Math.max(300000, interval * 3000);
  const satelliteLabel = satelliteStatus.loading ? 'Loading NASA imagery…'
    : satelliteStatus.failed ? 'NASA unavailable; street map fallback'
    : satelliteStatus.date ? `NASA MODIS · ${satelliteStatus.date}` : 'NASA imagery';

  function renderPanel() {
    if (activeCategory === 'settings') return <div className="panel">
      <Row label="Automatic refresh"><label className="chip"><input type="checkbox" checked={realtime} onChange={e=>setRealtime(e.target.checked)}/> Enabled</label></Row>
      <Row label="Interval (seconds)"><input aria-label="Refresh interval" type="number" min={30} max={3600} value={interval} onChange={e=>setIntervalValue(Number(e.target.value))} onBlur={()=>setIntervalValue(normalizePollInterval(interval))}/></Row>
      <Row label="Rendering quality"><select aria-label="Rendering quality" value={quality} onChange={e=>setQuality(e.target.value as Quality)}><option value="low">Low</option><option value="balanced">Balanced</option><option value="high">High</option></select></Row>
      <Row label="Use device location"><button onClick={weather.requestGeolocation}>Request permission</button></Row>
      <p className="muted-copy">Weather lookups send selected coordinates to external data providers. Location permission is optional.</p>
    </div>;
    if (activeCategory === 'layers') return <div className="panel">
      <Row label="View"><div className="segmented"><button className={sceneMode==='globe'?'active':''} onClick={()=>setSceneMode('globe')}>Globe</button><button disabled={!data} className={sceneMode==='local'?'active':''} onClick={()=>setSceneMode('local')}>Local</button></div></Row>
      <Row label="Local basemap"><div className="segmented"><button aria-pressed={basemap==='streets'} className={basemap==='streets'?'active':''} onClick={()=>{setBasemap('streets');setSceneMode('local');}}>Streets</button><button aria-pressed={basemap==='satellite'} className={basemap==='satellite'?'active':''} onClick={()=>{setBasemap('satellite');setSceneMode('local');}}>Satellite</button></div></Row>
      <Row label="Atmosphere overlay"><label className="chip"><input type="checkbox" checked={showAtmosphere} onChange={e=>setShowAtmosphere(e.target.checked)}/> Show</label></Row>
      <Row label="Variable"><select aria-label="Atmosphere variable" value={atmosphereVariable} onChange={e=>setAtmosphereVariable(e.target.value as AtmosphereVariable)}><option value="temperature">Temperature</option><option value="humidity">Humidity</option><option value="wind">Wind Speed</option><option value="clouds">Cloud proxy</option><option value="precipitation">Surface precipitation</option></select></Row>
      <Row label="Local map zoom"><div className="stepper"><button aria-label="Zoom out" onClick={()=>setMapZoom(z=>Math.max(3,z-1))}>−</button><span>{mapZoom}</span><button aria-label="Zoom in" onClick={()=>setMapZoom(z=>Math.min(16,z+1))}>+</button></div></Row>
      <button onClick={()=>{setMapZoom(12);setRecenter(v=>v+1);}}>Recenter view</button>
      <p className="muted-copy">{basemap==='streets'?'OpenStreetMap':satelliteLabel}</p>
    </div>;
    if (!data || !location) return <div className="panel">Search for a city or use your location to load weather.</div>;
    switch (activeCategory) {
      case 'weather': return <div className="panel">
        <Row label="Location">{location.label}</Row><Row label="Status">{refreshing?'Refreshing':stale||error?'Cached data':'Loaded'}</Row>
        <Row label="Conditions">{classifyWeatherCode(data.current.weather_code).label}</Row>
        <Row label="Temperature">{format(data.current.temperature_2m,'°C')}</Row><Row label="Wind">{format(data.current.wind_speed_10m,' km/h')}</Row><Row label="Humidity">{format(data.current.relative_humidity_2m,'%')}</Row>
        <Row label="Model timestamp">{data.observedAt ? new Date(data.observedAt).toLocaleString() : 'Unavailable'}</Row>
        <button disabled={busy || refreshing} onClick={()=>void weather.load(location,true)}>Refresh</button>
      </div>;
      case 'atmosphere': return <div className="panel">
        <Row label="Available levels">{data.atmosphere.length}/5</Row>
        {data.atmosphere.length===0 ? <p>Pressure-level data unavailable.</p> : <>
          <Legend variable={atmosphereVariable}/>
          {data.atmosphere.map(level=><Row key={level.pressureHPa} label={`${level.pressureHPa} hPa · ${(level.altitudeMeters/1000).toFixed(1)} km`}>{format(atmosphereValue(level,atmosphereVariable,data.current),' '+SCALES[atmosphereVariable].unit)}</Row>)}
        </>}
        <p className="muted-copy">Pressure levels are heights above sea level. Cloud and precipitation overlays are illustrative, not measured vertical distributions.</p>
      </div>;
      case 'forecast': return <div className="panel">{data.daily.time.length ? data.daily.time.map((day,i)=><Row key={day} label={dateLabel(day)}>{format(data.daily.temperature_2m_max[i],'°C')}</Row>) : <p>Forecast unavailable.</p>}</div>;
      case 'physics': return <div className="panel">
        <Row label="Engine">Rapier (WASM)</Row><Row label="Simulated parcels"><label className="chip"><input type="checkbox" checked={showPhysics} onChange={e=>setShowPhysics(e.target.checked)}/> Show</label></Row>
        <Row label="Wind">{format(data.current.wind_speed_10m,' km/h')}</Row><Row label="Wind from">{format(data.current.wind_direction_10m,'°',0)}</Row>
        <p className="muted-copy">Illustrative rigid-body model. Not computational fluid dynamics or an operational forecast.</p>
      </div>;
      case 'nasa': return <div className="panel">{data.nasa ? <>
        <Row label="Temperature">{format(data.nasa.temperature_2m,'°C')}</Row><Row label="Wind">{format(data.nasa.wind_speed_10m,' m/s')}</Row><Row label="Humidity">{format(data.nasa.relative_humidity_2m,'%')}</Row><Row label="Sample (UTC)">{data.nasa.timestamp ?? 'Unavailable'}</Row>
      </> : <p>NASA POWER data unavailable.</p>}</div>;
      default: return null;
    }
  }

  return <>
    <div className="canvas-container">
      <SceneBoundary>
        <Canvas shadows={sceneMode==='coast'&&quality!=='low'} frameloop={reducedMotion?"demand":"always"} camera={{position:[0,75,110],fov:42}} dpr={[1,quality==='high'?2:quality==='balanced'?1.5:1]} gl={{antialias:quality!=='low',powerPreference:quality==='low'?'low-power':'default'}} fallback={<div className="scene-fallback">WebGL is unavailable. Weather data remains accessible.</div>}>
          <Suspense fallback={null}>
            <WeatherScene conditions={conditions} onReady={onReady} weatherData={data} mapCenter={mapCenter} mode={sceneMode} quality={quality} reducedMotion={reducedMotion} atmosphereVariable={atmosphereVariable} showAtmosphere={showAtmosphere} showPhysics={showPhysics} mapZoom={mapZoom} basemap={basemap} onSatelliteStatusChange={setSatelliteStatus} recenter={recenter}/>
          </Suspense>
        </Canvas>
      </SceneBoundary>
    </div>
    <div className="ui-layer">
      <header className="topbar">
        <div className="topbar-left"><button ref={menuButton} className="menu-button interactive" aria-label="Open navigation" aria-expanded={drawerOpen} onClick={()=>setDrawerOpen(v=>!v)}><Menu size={20}/></button><div className="brand"><h1>Aethra</h1><div className="subtitle">Weather observatory</div></div></div>
        <form className="search interactive" onSubmit={submitSearch}><input aria-label="City or latitude, longitude" placeholder="City or coordinates" value={searchInput} onChange={e=>setSearchInput(e.target.value)}/><button type="submit" aria-label="Search location"><Search size={16}/></button></form>
        <button className="location-button interactive" disabled={geoStatus==='requesting'} aria-label="Use my location" title="Use my location" onClick={weather.requestGeolocation}>{geoStatus==='requesting'?<Loader2 className="spin" size={20}/>:<Navigation size={20}/>}</button>
      </header>
      {results.length>0 && <section className="search-results panel interactive" aria-label="Matching locations"><div className="row"><strong>Select a location</strong><button onClick={weather.dismissResults} aria-label="Dismiss matches">×</button></div>{results.map(result=><button key={`${result.lat},${result.lon}`} onClick={()=>void weather.load(result)}>{result.label}</button>)}</section>}
      <div className="view-switch interactive segmented"><button aria-pressed={sceneMode==='coast'} className={sceneMode==='coast'?'active':''} onClick={()=>setSceneMode('coast')}>Field station</button><button aria-pressed={sceneMode==='globe'} className={sceneMode==='globe'?'active':''} onClick={()=>setSceneMode('globe')}>Globe</button><button disabled={!data} aria-pressed={sceneMode==='local'} className={sceneMode==='local'?'active':''} onClick={()=>setSceneMode('local')}>Local atmosphere</button><button onClick={()=>setRecenter(v=>v+1)}>Recenter</button></div>
      {sceneMode==='coast' && <section className="field-readout">
        <div className="field-kicker"><span/> Coastal field station</div>
        <h2>North Sound</h2>
        <div className="field-info">{stationReady ? (conditions==='weather' && location ? 'Weather from '+location.label : 'Simulated coastal conditions') : 'Loading station assets…'}</div>
        <label className="field-control interactive">Conditions <select aria-label="Conditions" value={conditions} onChange={e=>setConditions(e.target.value as Conditions)}>
          {data && <option value="weather">Selected location</option>}
          <option value="fair">Fair weather</option><option value="squall">Passing squall</option><option value="snow">Snowfall</option><option value="night">Night watch</option>
        </select></label>
      </section>}
      <div className="workspace">
        <div className={`drawer-backdrop interactive ${drawerOpen?'visible':''}`} onClick={closeDrawer}/>
        <aside inert={!drawerOpen} className={`nav-panel interactive ${drawerOpen?'open':''}`} aria-label="Weather navigation" onKeyDown={e=>{if(e.key==='Escape')closeDrawer();}}>
          <div className="nav-panel-header"><strong>Navigation</strong><button ref={closeButton} aria-label="Close navigation" onClick={closeDrawer}>×</button></div>
          <nav className="nav-list">{NAV.map(([key,label,emoji])=><button key={key} aria-current={activeCategory===key?'page':undefined} className={`nav-tab ${activeCategory===key?'active':''}`} onClick={()=>setActiveCategory(key)}><span aria-hidden="true">{emoji}</span>{label}</button>)}</nav>
          <div className="nav-content">{renderPanel()}</div>
        </aside>
      </div>
      {busy && <div className="loading-notice interactive" role="status"><Loader2 className="spin"/> Loading weather…</div>}
      {error && <div className="panel error-panel interactive" role="alert">{error}{data && <small>Showing the last successfully loaded data.</small>}</div>}
      <div className="attribution interactive"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a> · <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a> · NASA POWER / GIBS · Illustrative visualization</div>
    </div>
  </>;
}
