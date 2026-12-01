import { defineConfig } from '@playwright/test';

// Uses the locally installed Google Chrome (Playwright's bundled Chromium does not support macOS 13).
// Prerequisites: `npm run build` (dist/) and the live-test build:
//   PUBLIC_ENQUIRY_ENDPOINT=http://localhost:4399/enquiry PUBLIC_DATA_HANDLING_APPROVED=true npx astro build --outDir dist-live
export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4321', channel: 'chrome', headless: true, trace: 'off' },
  webServer: [
    { command: 'node scripts/mock-enquiry-server.mjs', url: 'http://localhost:4399/__received', reuseExistingServer: true },
    { command: 'npx astro preview --port 4321', url: 'http://localhost:4321/', reuseExistingServer: true },
    { command: 'npx astro preview --port 4322 --outDir dist-live', url: 'http://localhost:4322/', reuseExistingServer: true },
  ],
});
