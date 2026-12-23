import { finiteNumber, nearestUtcHourIndex, localTimestampToUtc } from './weatherModel.ts';
import type { Location } from './weatherModel.ts';

export interface NASAWeatherData {
  temperature_2m?: number;
  wind_speed_10m?: number;
  wind_direction_10m?: number;
  relative_humidity_2m?: number;
  precipitation?: number;
  surface_pressure?: number;
  timestamp?: string;
}
export interface AtmosphericLevel {
  pressureHPa: number;
  altitudeMeters: number;
  temperatureC: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  humidityPercent: number;
}

const CURRENT_FIELDS = [
  'temperature_2m', 'wind_speed_10m', 'wind_direction_10m', 'relative_humidity_2m',
  'precipitation', 'surface_pressure', 'cloud_cover', 'weather_code', 'is_day',
] as const;
type Current = Record<(typeof CURRENT_FIELDS)[number], number>;
export interface WeatherData {
  latitude: number;
  longitude: number;
  nasa?: NASAWeatherData;
  atmosphere: AtmosphericLevel[];
  current: Current;
  daily: { time: string[]; temperature_2m_max: (number | null)[] };
  observedAt: string | null;
  fetchedAt: number;
  timezone: string;
  modelElevationMeters: number | null;
}
const PRESSURE_LEVELS = [1000, 850, 700, 500, 300] as const;
type UnknownRecord = Record<string, unknown>;
const record = (v: unknown): UnknownRecord =>
  v && typeof v === 'object' && !Array.isArray(v) ? v as UnknownRecord : {};

export async function fetchJson(url: string, signal?: AbortSignal, timeout = 10000): Promise<unknown> {
  const controller = new AbortController();
  const stop = () => controller.abort(signal?.reason);
  if (signal?.aborted) stop();
  else signal?.addEventListener('abort', stop, { once: true });
  const timer = setTimeout(() => controller.abort(new Error('Request timed out')), timeout);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`Weather service returned HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', stop);
  }
}

function parseCurrent(value: unknown): Current {
  const source = record(value);
  const current = {} as Current;
  for (const key of CURRENT_FIELDS) {
    const value = source[key];
    if (!finiteNumber(value)) throw new Error(`Weather service did not provide ${key}`);
    current[key] = value;
  }
  return current;
}

export function parsePressureProfile(payload: unknown, now = Date.now()): AtmosphericLevel[] {
  const hourly = record(record(payload).hourly);
  if (!Array.isArray(hourly.time)) return [];
  const index = nearestUtcHourIndex(hourly.time.filter((t): t is string => typeof t === 'string'), now);
  if (index < 0 || !hourly.time.every(t => typeof t === 'string')) return [];
  const read = (key: string) => {
    const values = hourly[key];
    return Array.isArray(values) && finiteNumber(values[index]) ? values[index] as number : undefined;
  };
  return PRESSURE_LEVELS.flatMap(pressureHPa => {
    const altitudeMeters = read(`geopotential_height_${pressureHPa}hPa`);
    const temperatureC = read(`temperature_${pressureHPa}hPa`);
    const windSpeedKmh = read(`wind_speed_${pressureHPa}hPa`);
    const windDirectionDeg = read(`wind_direction_${pressureHPa}hPa`);
    const humidityPercent = read(`relative_humidity_${pressureHPa}hPa`);
    // Unavailable values (including below-ground model levels) are not zero readings.
    if (altitudeMeters === undefined || temperatureC === undefined || windSpeedKmh === undefined ||
      windDirectionDeg === undefined || humidityPercent === undefined) return [];
    return [{ pressureHPa, altitudeMeters, temperatureC, windSpeedKmh, windDirectionDeg, humidityPercent }];
  });
}

const powerDate = (date: Date) => date.toISOString().slice(0, 10).replaceAll('-', '');
async function fetchNASAWeather(lat: number, lon: number, signal?: AbortSignal): Promise<NASAWeatherData | undefined> {
  const end = new Date(), start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 3);
  const fields = ['T2M', 'RH2M', 'WS10M', 'WD10M', 'PRECTOTCORR', 'PS'];
  const url = new URL('https://power.larc.nasa.gov/api/temporal/hourly/point');
  url.search = new URLSearchParams({
    parameters: fields.join(','), community: 'RE', longitude: String(lon), latitude: String(lat),
    start: powerDate(start), end: powerDate(end), format: 'JSON', 'time-standard': 'UTC',
  }).toString();
  const payload = record(await fetchJson(url.toString(), signal, 8000));
  const parameter = record(record(payload.properties).parameter);
  const valid = (v: unknown): v is number => finiteNumber(v) && v > -900;
  const timestamps = [...new Set(fields.flatMap(k => Object.keys(record(parameter[k]))))]
    .filter(ts => /^\d{10}$/.test(ts) && fields.some(key => valid(record(parameter[key])[ts]))).sort();
  const timestamp = timestamps.at(-1);
  if (!timestamp) return undefined;
  const value = (key: string) => {
    const v = record(parameter[key])[timestamp];
    return valid(v) ? v : undefined;
  };
  return {
    temperature_2m: value('T2M'), relative_humidity_2m: value('RH2M'),
    wind_speed_10m: value('WS10M'), wind_direction_10m: value('WD10M'),
    precipitation: value('PRECTOTCORR'), surface_pressure: value('PS'),
    timestamp,
  };
}

async function fetchAtmosphere(lat: number, lon: number, signal?: AbortSignal): Promise<AtmosphericLevel[]> {
  const variables = PRESSURE_LEVELS.flatMap(level => [
    `temperature_${level}hPa`, `wind_speed_${level}hPa`, `wind_direction_${level}hPa`,
    `relative_humidity_${level}hPa`, `geopotential_height_${level}hPa`,
  ]);
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=${variables.join(',')}&forecast_days=1&timezone=GMT`;
  return parsePressureProfile(await fetchJson(url, signal, 8000));
}

export async function fetchWeather(lat: number, lon: number, signal?: AbortSignal): Promise<WeatherData> {
  if (!finiteNumber(lat) || !finiteNumber(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    throw new Error('Invalid coordinates');
  }
  const query = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=${CURRENT_FIELDS.join(',')}&daily=temperature_2m_max&timezone=auto`;
  const [main, nasa, atmosphere] = await Promise.allSettled([
    fetchJson(query, signal), fetchNASAWeather(lat, lon, signal), fetchAtmosphere(lat, lon, signal),
  ]);
  if (signal?.aborted) throw signal.reason;
  if (main.status === 'rejected') throw new Error('Unable to load current weather. Please try again.');
  const payload = record(main.value), current = parseCurrent(payload.current);
  const daily = record(payload.daily), times = Array.isArray(daily.time) ? daily.time : [];
  const temperatures = Array.isArray(daily.temperature_2m_max) ? daily.temperature_2m_max : [];
  const rows = times.flatMap((time, index) => typeof time === 'string'
    ? [{ time, temp: finiteNumber(temperatures[index]) ? temperatures[index] as number : null }]
    : []);
  const elevation = finiteNumber(payload.elevation) ? payload.elevation : null;
  return {
    latitude: lat, longitude: lon, current, modelElevationMeters: elevation,
    daily: { time: rows.map(row => row.time), temperature_2m_max: rows.map(row => row.temp) },
    atmosphere: atmosphere.status === 'fulfilled' ? atmosphere.value.filter(level => elevation === null || level.altitudeMeters >= elevation) : [],
    nasa: nasa.status === 'fulfilled' ? nasa.value : undefined,
    timezone: typeof payload.timezone === 'string' ? payload.timezone : 'Unknown',
    observedAt: localTimestampToUtc(record(payload.current).time, payload.utc_offset_seconds),
    fetchedAt: Date.now(),
  };
}

export async function searchLocations(name: string, signal?: AbortSignal): Promise<Location[]> {
  const query = name.trim();
  if (!query) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
  const payload = record(await fetchJson(url, signal));
  if (!Array.isArray(payload.results)) return [];
  return payload.results.flatMap(item => {
    const p = record(item);
    if (typeof p.name !== 'string' || !finiteNumber(p.latitude) || !finiteNumber(p.longitude)) return [];
    const label = [...new Set([p.name, p.admin1, p.country].filter((v): v is string => typeof v === 'string' && !!v))].join(', ');
    return [{ lat: p.latitude, lon: p.longitude, label }];
  });
}
