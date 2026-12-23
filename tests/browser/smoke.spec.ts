import {test,expect} from '@playwright/test';
test('search, local scene, controls and refresh use the selected coordinates',async ({page})=>{
  const pageErrors:string[]=[];
  page.on('pageerror',err=>pageErrors.push(err.message));
  const current={temperature_2m:22,wind_speed_10m:9,wind_direction_10m:90,relative_humidity_2m:60,precipitation:0,surface_pressure:1012,cloud_cover:10,weather_code:0,is_day:1,time:'2026-12-23T12:00'};
  let weatherRequests=0, tileRequests=0;
  await page.route('https://geocoding-api.open-meteo.com/**',route=>route.fulfill({json:{results:[{name:'Kolkata',admin1:'West Bengal',country:'India',latitude:22.57,longitude:88.36}]}}));
  await page.route('https://api.open-meteo.com/**',route=>{
    if(route.request().url().includes('current=')){
      weatherRequests++;
      expect(route.request().url()).toContain('latitude=22.57');
      return route.fulfill({json:{current,daily:{time:['2026-12-23'],temperature_2m_max:[25]},utc_offset_seconds:0,timezone:'GMT',elevation:10}});
    }
    return route.fulfill({json:{hourly:{time:['2026-12-23T12:00'],temperature_850hPa:[10],wind_speed_850hPa:[21],wind_direction_850hPa:[90],relative_humidity_850hPa:[70],geopotential_height_850hPa:[1500]}}});
  });
  await page.route('https://power.larc.nasa.gov/**',route=>route.fulfill({status:503}));
  await page.route('https://raw.githubusercontent.com/**',route=>route.abort());
  await page.route('https://tile.openstreetmap.org/**',route=>{tileRequests++;return route.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNQCU79DwADVwHcMoTv0gAAAABJRU5ErkJggg==','base64')});});
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Aethra'})).toBeVisible();
  await expect(page.getByText('Simulated coastal conditions')).toBeVisible({timeout:30000});
  await page.getByLabel('Conditions',{exact:true}).selectOption('squall');
  await page.getByRole('textbox',{name:'City or latitude, longitude'}).fill('Kolkata');
  await page.getByRole('button',{name:'Search location'}).click();
  await expect(page.getByText('Weather from Kolkata, West Bengal, India')).toBeVisible();
  await page.getByRole('button',{name:'Local atmosphere'}).click();
  await expect(page.getByRole('button',{name:'Local atmosphere'})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.locator('.scene-fallback:visible')).toHaveCount(0);
  await expect.poll(()=>tileRequests).toBeGreaterThan(0);
  await expect.poll(()=>page.locator('canvas').evaluate(c=>!!(c as HTMLCanvasElement).getContext('webgl2'))).toBe(true);
  await page.getByRole('button',{name:'Open navigation'}).click();
  await expect(page.getByText('Kolkata, West Bengal, India')).toBeVisible();
  await expect(page.getByText('22.0°C')).toBeVisible();
  await page.getByRole('button',{name:'Refresh',exact:true}).click();
  await expect.poll(()=>weatherRequests).toBeGreaterThan(1);
  await page.getByRole('button',{name:'Layers',exact:false}).click();
  await expect(page.getByRole('button',{name:'Zoom in'})).toBeVisible();
  await page.getByRole('button',{name:'Zoom in'}).click();
  await expect(page.getByText('13',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Close navigation'}).click();
  await page.getByRole('button',{name:'Globe',exact:true}).click();
  await expect(page.getByRole('button',{name:'Globe',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.locator('.scene-fallback:visible')).toHaveCount(0);
  expect(pageErrors).toEqual([]);
});
