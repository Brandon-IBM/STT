import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  use: { baseURL: 'http://127.0.0.1:42873/STT/', browserName: 'chromium' },
  webServer: {
    command: 'npm run build && npm run preview -- --port 42873 --strictPort --base=/STT/',
    url: 'http://127.0.0.1:42873/STT/',
    reuseExistingServer: false,
  },
});
