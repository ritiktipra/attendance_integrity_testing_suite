import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    baseURL: process.env.API_BASE_URL || 'http://127.0.0.1:8000',
    extraHTTPHeaders: { Accept: 'application/json' },
    trace: 'retain-on-failure'
  },
  timeout: 30_000
});
