import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCoordinates, nearestUtcHourIndex, localTimestampToUtc, normalizePollInterval, dateLabel } from '../src/weatherModel.ts';
import { parsePressureProfile, fetchWeather } from '../src/api.ts';
import { classifyWeatherCode, isClear, isRainy } from '../src/weatherCode.ts';
import { fractionalTile, wrapTileX, clampTileY } from '../src/tileMath.ts';

test('coordinate parsing accepts spaces and integer values, rejects invalid latitude', () => {
  assert.deepEqual(parseCoordinates(' 22.57, 88.36 '), {lat:22.57,lon:88.36,label:'22.5700, 88.3600'});
  assert.equal(parseCoordinates('Kolkata'),null);
  assert.equal(parseCoordinates('0, 0')?.lat,0);
  assert.throws(()=>parseCoordinates('91, 90'));
  assert.throws(()=>parseCoordinates('0, 181'));
});
test('UTC hour selection is independent of browser timezone', () => {
  assert.equal(nearestUtcHourIndex(['2026-12-23T11:00','2026-12-23T12:00'],Date.parse('2026-12-23T12:10:00Z')),1);
  assert.equal(nearestUtcHourIndex(['invalid']),-1);
  assert.equal(localTimestampToUtc('2026-12-23T17:30',19800),'2026-12-23T12:00:00.000Z');
  assert.equal(localTimestampToUtc('invalid',0),null);
  assert.equal(normalizePollInterval(0),30);
  assert.equal(normalizePollInterval(NaN),60);
  assert.ok(dateLabel('2026-12-23').length>0);
});
test('weather classification never turns unknown into clear and distinguishes hail', () => {
  assert.equal(classifyWeatherCode(99).category,'thunderstorm-hail');
  assert.equal(isRainy(classifyWeatherCode(56).category),true);
  assert.equal(isClear(classifyWeatherCode(999).category),false);
});
test('partial and invalid atmospheric readings are unavailable rather than zero', () => {
  const payload={hourly:{time:['2026-12-23T12:00'],temperature_850hPa:[-3],wind_speed_850hPa:[0],wind_direction_850hPa:[0],relative_humidity_850hPa:[0],geopotential_height_850hPa:[1500],temperature_1000hPa:[null]}};
  const levels=parsePressureProfile(payload,Date.parse('2026-12-23T12:00Z'));
  assert.equal(levels.length,1);
  assert.equal(levels[0].pressureHPa,850);
  assert.equal(levels[0].windSpeedKmh,0);
  assert.deepEqual(parsePressureProfile({}),[]);
});
test('Mercator coordinates wrap and clamp at the antimeridian and poles', () => {
  assert.equal(wrapTileX(-1,3),7);
  assert.equal(wrapTileX(8,3),0);
  assert.equal(clampTileY(-1,3),0);
  assert.equal(clampTileY(10,3),7);
  const tile=fractionalTile(90,180,3);
  assert.equal(tile.x,0); assert.ok(tile.y>=0&&tile.y<8);
});
const current={temperature_2m:20,wind_speed_10m:5,wind_direction_10m:90,relative_humidity_2m:60,precipitation:0,surface_pressure:1000,cloud_cover:25,weather_code:1,is_day:1,time:'2026-12-23T12:00'};
test('optional provider failures do not invalidate primary forecast', async (t)=>{
  t.mock.method(globalThis,'fetch',async (input: string|URL|Request)=>{
    const url=String(input);
    if(url.includes('current='))return new Response(JSON.stringify({current,daily:{time:['2026-12-23'],temperature_2m_max:[null]},utc_offset_seconds:0,timezone:'GMT',elevation:50}),{status:200});
    return new Response(null,{status:503});
  });
  const result=await fetchWeather(22,88);
  assert.equal(result.current.temperature_2m,20);
  assert.deepEqual(result.atmosphere,[]);
  assert.equal(result.nasa,undefined);
  assert.equal(result.daily.temperature_2m_max[0],null);
});
test('invalid primary responses fail explicitly', async (t)=>{
  t.mock.method(globalThis,'fetch',async ()=>new Response(JSON.stringify({current:{temperature_2m:null}}),{status:200}));
  await assert.rejects(fetchWeather(22,88),/did not provide/);
});
