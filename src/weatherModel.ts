export interface Location {
  lat: number;
  lon: number;
  label: string;
}

export const finiteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

export function parseCoordinates(query: string): Location | null {
  const match = query.trim().match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*,\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+))$/);
  if (!match) return null;
  const lat = Number(match[1]), lon = Number(match[2]);
  if (!finiteNumber(lat) || !finiteNumber(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    throw new Error('Latitude must be between -90 and 90, longitude between -180 and 180.');
  }
  return { lat, lon, label: `${lat.toFixed(4)}, ${lon.toFixed(4)}` };
}

export function nearestUtcHourIndex(times: readonly string[], now = Date.now()): number {
  let bestIndex = -1;
  let bestDiff = Infinity;
  times.forEach((time, index) => {
    const timestamp = Date.parse(/(?:Z|[+-]\d{2}:\d{2})$/i.test(time) ? time : time + 'Z');
    const diff = Math.abs(timestamp - now);
    if (Number.isFinite(diff) && diff < bestDiff) {
      bestIndex = index;
      bestDiff = diff;
    }
  });
  return bestIndex;
}

export function localTimestampToUtc(time: unknown, offsetSeconds: unknown): string | null {
  if (typeof time !== 'string' || !finiteNumber(offsetSeconds)) return null;
  const timestamp = Date.parse(time + 'Z') - offsetSeconds * 1000;
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null;
}

export function normalizePollInterval(seconds: number): number {
  return finiteNumber(seconds) ? Math.max(30, Math.min(3600, Math.round(seconds))) : 60;
}

export function dateLabel(date: string): string {
  const parsed = new Date(date + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime())
    ? parsed.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })
    : date;
}
