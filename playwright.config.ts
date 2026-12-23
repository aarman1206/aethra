import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir:'tests/browser', timeout:60000, use:{
    baseURL:'http://127.0.0.1:4173',
    launchOptions:{
      executablePath:process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
      args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'],
    },
  },
  webServer:{command:'npm run preview -- --host 127.0.0.1 --port 4173',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI},
});
