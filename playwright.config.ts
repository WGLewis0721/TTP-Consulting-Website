import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir:'./tests',
  testMatch:'**/*.spec.ts',
  fullyParallel:true,
  workers:3,
  use:{baseURL:'http://localhost:5173', browserName:'chromium', reducedMotion:'reduce'},
  webServer:{command:'npm run dev',url:'http://localhost:5173',reuseExistingServer:true},
});
