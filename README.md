<div align="center">
  <img src="https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/globe.svg" width="120" height="120" alt="Aethra Logo" />
  <h1>Aethra</h1>
  <p><strong>Live weather and atmospheric data visualization in interactive 3D</strong></p>
  <p><a href="https://aarman1206.github.io/aethra/">Live demo</a> · <a href="CONTRIBUTING.md">Contribute</a> · <a href="https://github.com/aarman1206/aethra/issues">Report an issue</a></p>
  
  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green.svg?style=flat-square" alt="MIT license" /></a>
    <a href="https://reactjs.org/"><img src="https://img.shields.io/badge/React-19-blue.svg?style=flat-square&logo=react" alt="React" /></a>
    <a href="https://threejs.org/"><img src="https://img.shields.io/badge/Three.js-r184-black.svg?style=flat-square&logo=three.js" alt="Three.js" /></a>
    <a href="https://docs.pmnd.rs/react-three-fiber"><img src="https://img.shields.io/badge/R3F-v9.6-purple.svg?style=flat-square" alt="React Three Fiber" /></a>
    <a href="https://vitejs.dev/"><img src="https://img.shields.io/badge/Vite-v8.0-646CFF.svg?style=flat-square&logo=vite" alt="Vite" /></a>
    <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.7-3178C6.svg?style=flat-square&logo=typescript" alt="TypeScript" /></a>
  </p>
</div>

<br />

**Aethra** is an interactive, real-time 3D weather visualization dashboard. Unlike standard 2D weather apps, Aethra combines browser-based 3D graphics, meteorological data, and simplified physics to visualize atmospheric conditions. 

Search any city globally to experience an immersive vertical atmosphere "sounding," localized real-time precipitation particles, and a comprehensive data dashboard backed by top-tier meteorological sources.

---

## ✨ Key Features

- **🌍 3D Interactive Globe:** A seamless `Three.js` globe featuring a static Level of Detail (LoD) view that dynamically transitions into localized weather effects based on your search.
- **⛈️ Authentic Weather Phenomena:** Real-time rendering of rain, snow, fog, storms, and cloud coverage directly driven by the official WMO weather codes. No heuristics—just data.
- **🛰️ NASA Satellite Integration:** Explore NASA POWER meteorological data alongside NASA GIBS satellite imagery.
- **📊 Vertical Atmospheric Profiling:** Live readings of temperature, wind, and humidity plotted across 5 distinct pressure altitudes (1000 to 300 hPa).
- **⚡ High-Performance Physics:** Powered by WebAssembly (`@react-three/rapier`) to calculate rigid-body physics like wind-shear forces and bouncing hail.

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Build Tool** | Vite 8 |
| **Language** | TypeScript 5.7 (strict) |
| **UI Framework** | React 19 |
| **3D Rendering** | Three.js + `@react-three/fiber` |
| **3D Helpers** | `@react-three/drei` (OrbitControls, Text, Line, Stars) |
| **Physics** | `@react-three/rapier` (WebAssembly physics engine) |
| **Post-Processing** | `@react-three/postprocessing` (Bloom) |
| **Icons** | `lucide-react` |

Aethra is a purely client-side static Single Page Application (SPA). It requires zero backend infrastructure, seamlessly fetching from three distinct external public APIs.

---

## 🏗️ Architecture & Data Flow

`src/api.ts` acts as the single source of truth for all external data. Calls are made in parallel via `Promise.allSettled` to:
1. **Open-Meteo Current & Daily Forecast** (Weather codes, temps, humidity).
2. **Open-Meteo Pressure Levels** (NWP model data).
3. **NASA POWER** (Cross-checking validation).
4. **Open-Meteo Geocoding** (City names to coordinates).

### Core Interaction Diagram

```mermaid
flowchart TD
    App["App.tsx\n(State + UI Panels)"]
    API["api.ts\n(Fetch Engine)"]
    Scene["Globe.tsx / WeatherScene.tsx\n(3D Canvas)"]
    Code["weatherCode.ts\n(WMO Classifier)"]

    App -->|Requests Data| API
    API -->|Returns WeatherData| App
    App -->|Props & Toggles| Scene

    Scene --> Terrain["MapTerrain (OSM/NASA GIBS)"]
    Scene --> Atmosphere["AtmosphereProfile (Altitudes)"]
    Scene --> Physics["Rapier Physics / Particles"]
    
    Scene -.-> Code
```

> **Design Pattern Note:** 
> Components in Aethra are **self-gating**. Instead of massive conditional trees, the scene mounts every phenomenon layer. Each layer internally evaluates the `classifyWeatherCode()` result and returns `null` if its condition isn't met (e.g., `SnowLayer` only renders for snow codes).

---

## 📂 Repository Structure

| File | Role |
|---|---|
| `main.tsx` | React initialization and StrictMode wrapper. |
| `App.tsx` | Global state, API orchestration, and dashboard UI layout. |
| `Globe.tsx` | The central 3D globe, containing localized dynamic weather effects and texture loaders. |
| `api.ts` | External API handlers and strict TypeScript interfaces (`WeatherData`, `AtmosphericLevel`). |
| `weatherCode.ts` | WMO numerical code to `PhenomenonCategory` mapper. |
| `MapTerrain.tsx` | Handles basemap texturing (OpenStreetMap or NASA GIBS) with date-fallback logic. |
| `AtmosphereProfile.tsx` | Renders the 5 real pressure-level planes, complete with wind arrows and readouts. |
| `Physics & Layers` | Files like `RainLayer.tsx`, `SnowLayer.tsx`, and `HailLayer.tsx` that drive the visual phenomena. |
| `index.css` | The complete design system for panels, the toolbar, and the dynamic drawer. |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 26 (the version used by the GitHub Pages deployment workflow)
- npm (the repository includes a committed `package-lock.json`)
- If you use nvm, run `nvm install && nvm use` inside the cloned repository before installing dependencies.
- A browser with WebGL support and an internet connection for external weather data and imagery

### Installation
```bash
# Clone the repository
git clone https://github.com/aarman1206/aethra.git

# Navigate into the project
cd aethra

# Install locked dependencies
npm ci

# Start the development server
npm run dev
```

### Building for Production
```bash
# Check the code
npm run lint

# Build the optimized static bundle
npm run build

# Preview the production build locally
npm run preview
```

Open the URL printed by Vite. The project uses `/aethra/` as its deployment base for GitHub Pages. For deployment at another path, adjust `base` in `vite.config.ts` accordingly.

---

## ⚖️ Scientific Constraints & Transparency

Aethra is an educational visualization, not an operational forecast or emergency-warning service. Its rendering operates within browser and data-source limitations:
- **Simplified Simulation**: It utilizes 5 standard pressure levels instead of a full continuous reanalysis grid, applying rigid-body physics in place of full computational fluid dynamics (CFD).
- **Satellite Data**: NASA GIBS satellite imagery uses a daily composite, with intelligent fallback logic to the most recent viable date.
- **Data Segregation**: NASA POWER data is strictly presented in its own cross-check panel, separate from the primary Open-Meteo pipeline.

## Contributing

Bug reports, documentation improvements, accessibility work, performance measurements, and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for local setup and review guidelines, and [ROADMAP.md](ROADMAP.md) for possible areas of future work.

## License and attribution

Aethra’s original project code is available under the [MIT License](LICENSE). Third-party libraries, imagery, map tiles, icons, and external datasets retain their own licenses and service terms.

- [Open-Meteo](https://open-meteo.com/) — weather forecasts, pressure levels, and geocoding.
- [NASA POWER](https://power.larc.nasa.gov/) — meteorological cross-check data.
- [NASA GIBS](https://www.earthdata.nasa.gov/data/tools/gibs) — satellite imagery.
- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) — map data and tiles, subject to the applicable attribution and usage requirements.
- [Three.js](https://github.com/mrdoob/three.js) — rendering library and externally loaded example Earth textures.
- [Lucide](https://lucide.dev/) — icons; other included dependencies retain their respective licenses.

Check each provider’s terms before redistributing their assets or data.
