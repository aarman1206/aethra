# Aethra

**Interactive 3D weather and atmospheric data visualization.**

[Live demo](https://aarman1206.github.io/aethra/) · [Contribute](CONTRIBUTING.md) · [Report an issue](https://github.com/aarman1206/aethra/issues) · [MIT License](LICENSE)

Aethra is a browser-based educational weather explorer built with React, TypeScript, Three.js and WebAssembly. Search a city or coordinates, or choose to share your approximate device location, then explore the globe, local atmospheric layers, or the North Sound coastal field station.

## Features

- Interactive, textured Earth globe with a marker and camera focus for the selected location.
- Local street (OpenStreetMap) or satellite (NASA GIBS) basemap, zoom, and recenter controls.
- Pressure-level overlays, altitude labels, wind vectors, and a matching color legend.
- Weather-code-driven rain, snow, fog, clouds and storms, with optional Rapier parcel and hail demonstrations.
- Current conditions, daily maximum-temperature forecast, and separate NASA POWER readings.
- Configurable automatic refresh, adaptive rendering quality, reduced-motion support and a data-only fallback.
- Explicit geolocation permission, location disambiguation, stale-data messaging and resilient optional-provider requests.

## North Sound field station

The opening scene streams an original lighthouse and keeper’s cottage in glTF binary format, a basalt texture and a water normal map from the same deployment. Orbit the headland and switch between fair weather, a squall, snow and night. Searching a location applies its current weather to the fictional coastline. The atmospheric view and globe remain available through the view selector.

Water reflects the surrounding scene. Wind drives a constrained windsock, grass movement and precipitation drift. The quality control changes terrain resolution, vegetation density, reflections and precipitation budget. The scene illustrates weather conditions on an authored landscape. The GLB can be regenerated with `node scripts/build-station.mjs`.

## Getting started

Use Node.js 26 (the repository version and CI target), or supported Node.js 22.12+.

```bash
git clone https://github.com/aarman1206/aethra.git
cd aethra
npm ci
npm run dev
```

If using nvm, run `nvm install && nvm use` before `npm ci`. Open the URL printed by Vite. WebGL and internet connectivity are required for full visualization; the dashboard can still display data if 3D rendering fails.

## Verification

```bash
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:browser
npm run preview
```

The browser tests mock external data sources to remain reproducible. Use `CHROMIUM_EXECUTABLE_PATH` if using an existing Chromium installation. GitHub Actions runs lint, tests, build and dependency checks; pull requests additionally run browser smoke tests.

Vite uses a relative deployment base so the generated bundle works under GitHub Pages, a root deployment, or the optional local Python preview server.

## Architecture

```mermaid
flowchart TD
    App[App: dashboard and controls] --> State[useWeather: selected location and requests]
    State --> API[Weather API validation and time handling]
    API --> OM[Open-Meteo]
    API --> NASA[NASA POWER]
    App --> Scene[WeatherScene]
    Scene --> Coast[Coastal field station]
    Scene --> Globe[Global view]
    Scene --> Local[Lazy-loaded local view]
    Local --> Map[Street or satellite basemap]
    Local --> Overlay[Pressure levels and weather effects]
    Local --> Physics[Optional lazy-loaded Rapier physics]
```

## Scientific limitations and privacy

- This is a visualization and educational project, **not an operational forecast or emergency-warning service**.
- Local atmosphere geometry is vertically exaggerated. Pressure heights are reported above sea level; below-surface and missing levels are omitted rather than fabricated.
- Cloud colors are an illustrative proxy based on surface cloud cover and level humidity. Surface precipitation is shown uniformly, not as measured precipitation at each pressure level.
- Rigid-body motions and visual weather effects are approximations, not full fluid dynamics or measured individual particles.
- Weather and model timestamps are presented separately; NASA POWER requests use UTC. Satellite imagery may be delayed or missing, so recent available dates are tried before falling back to street tiles.
- Selecting a location sends its coordinates to external meteorological and map providers. Device geolocation is optional and only requested when the location button is pressed.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [ROADMAP.md](ROADMAP.md). Contributions to data correctness, performance, accessibility and reproducible testing are welcome.

## License and attribution

Original Aethra project code is under the [MIT License](LICENSE). Third-party libraries, imagery, map tiles, icons, and external datasets retain their own licenses and service terms.

- [Open-Meteo](https://open-meteo.com/): forecasts, pressure levels and geocoding.
- [NASA POWER](https://power.larc.nasa.gov/): meteorological cross-check data.
- [NASA GIBS](https://www.earthdata.nasa.gov/data/tools/gibs): MODIS satellite imagery.
- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright): map data and tiles, subject to applicable usage requirements.
- [Three.js](https://github.com/mrdoob/three.js): rendering and externally loaded example Earth textures.
- [Lucide](https://lucide.dev/): icons.

Check provider terms before redistributing assets or data.
