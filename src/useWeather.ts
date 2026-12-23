import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchWeather, searchLocations } from './api';
import type { WeatherData } from './api';
import { normalizePollInterval, parseCoordinates } from './weatherModel';
import type { Location } from './weatherModel';

export function useWeather(realtime: boolean, pollInterval: number, onSelection: () => void) {
  const [location, setLocation] = useState<Location | null>(null);
  const [data, setData] = useState<WeatherData | null>(null);
  const [results, setResults] = useState<Location[]>([]);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [geoStatus, setGeoStatus] = useState<'idle'|'requesting'|'granted'|'denied'>('idle');
  const active = useRef<AbortController | null>(null);
  const intent = useRef(0);
  const cancel = useCallback(() => {
    active.current?.abort();
    active.current = null;
    setBusy(false);
    setRefreshing(false);
  }, []);
  const begin = useCallback((background = false) => {
    if (background && active.current) return null;
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setError(null);
    setBusy(!background);
    setRefreshing(background);
    return controller;
  }, []);
  const finish = useCallback((controller: AbortController) => {
    if (active.current !== controller) return;
    active.current = null;
    setBusy(false);
    setRefreshing(false);
  }, []);
  const load = useCallback(async (target: Location, background = false) => {
    if (!background) {
      intent.current++;
      setResults([]);
    }
    const controller = begin(background);
    if (!controller) return;
    try {
      const next = await fetchWeather(target.lat, target.lon, controller.signal);
      if (active.current !== controller || controller.signal.aborted) return;
      setLocation(target);
      setData(next);
      if (!background) onSelection();
    } catch (err) {
      if (!controller.signal.aborted && active.current === controller) {
        setError(err instanceof Error ? err.message : 'Unable to load weather');
      }
    } finally { finish(controller); }
  }, [begin, finish, onSelection]);

  const search = useCallback(async (query: string) => {
    intent.current++;
    setResults([]);
    let coordinates: Location | null;
    try { coordinates = parseCoordinates(query); }
    catch (err) { cancel(); setError(err instanceof Error ? err.message : 'Invalid coordinates'); return; }
    if (coordinates) { void load(coordinates); return; }
    const controller = begin();
    if (!controller) return;
    try {
      const matches = await searchLocations(query, controller.signal);
      if (active.current !== controller || controller.signal.aborted) return;
      if (matches.length === 0) setError('Location not found.');
      else if (matches.length === 1) void load(matches[0]);
      else setResults(matches);
    } catch (err) {
      if (!controller.signal.aborted && active.current === controller) setError(err instanceof Error ? err.message : 'Search failed');
    } finally { finish(controller); }
  }, [begin, cancel, finish, load]);

  const requestGeolocation = useCallback(() => {
    if (!navigator.geolocation) { setGeoStatus('denied'); setError('Geolocation is not supported. Search for a city instead.'); return; }
    const id = ++intent.current;
    cancel();
    setResults([]);
    setGeoStatus('requesting');
    navigator.geolocation.getCurrentPosition(pos => {
      if (intent.current !== id) { setGeoStatus('idle'); return; }
      setGeoStatus('granted');
      // Weather model resolution does not require maximum-precision coordinates.
      const lat = Math.round(pos.coords.latitude * 1000) / 1000;
      const lon = Math.round(pos.coords.longitude * 1000) / 1000;
      void load({ lat, lon, label: 'My Location' });
    }, () => {
      if (intent.current !== id) { setGeoStatus('idle'); return; }
      setGeoStatus('denied');
      setError('Location unavailable or permission denied. Search for a city instead.');
    }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 });
  }, [cancel, load]);

  useEffect(() => {
    if (!realtime || !location) return;
    const interval = setInterval(() => {
      if (document.visibilityState !== 'hidden') void load(location, true);
    }, normalizePollInterval(pollInterval) * 1000);
    return () => clearInterval(interval);
  }, [realtime, location, pollInterval, load]);

  useEffect(() => () => { intent.current++; active.current?.abort(); active.current = null; }, []);
  return { location, data, results, busy, refreshing, error, geoStatus, search, load, requestGeolocation,
    dismissResults: () => setResults([]) };
}
