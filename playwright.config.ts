import { defineConfig } from '@playwright/test'

// Plays the production build in the installed Edge, so no browser download is needed (see D-020).
export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.ts',
  fullyParallel: true,
  // With more browsers at once, all of them sometimes freeze together for over 30 seconds.
  workers: 4,
  timeout: 120_000,
  use: {
    baseURL: 'http://localhost:4173',
    channel: 'msedge',
    viewport: { width: 1280, height: 720 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
  },
})
