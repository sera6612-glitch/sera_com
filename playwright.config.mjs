import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'./e2e',workers:1,reporter:'list',outputDir:'.playwright-results',
  webServer:{command:'node server.mjs',url:'http://127.0.0.1:4190',env:{PORT:'4190'},reuseExistingServer:!process.env.CI},
  use:{baseURL:'http://127.0.0.1:4190',headless:true,channel:process.env.PLAYWRIGHT_CHANNEL || 'msedge'},
});
