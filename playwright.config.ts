import { defineConfig, devices } from '@playwright/test';

// End-to-end journeys on the production build: `vite build` then `vite preview`, so the Content-Security-Policy, the
// service worker and the offline cache are the real ones. BASE_PATH (CI uses /MindBalance-AI/) is honoured.
const base = process.env.BASE_PATH || '/';
const port = Number(process.env.E2E_PORT || 4731);

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    // The full Chromium build rather than the headless shell: the shell's renderer crashes on
    // SpeechRecognition.available(), which the journal calls to decide whether to offer voice typing.
    channel: 'chromium',
    baseURL: `http://localhost:${port}${base}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    // The key journeys again on a phone (bottom navigation, compact "Get help now").
    { name: 'mobile', use: { ...devices['Pixel 7'] }, grep: /@key/ },
  ],
  webServer: {
    command: `npx vite build && npx vite preview --port ${port} --strictPort`,
    url: `http://localhost:${port}${base}`,
    timeout: 240_000,
    reuseExistingServer: false, // never test against some other server that happens to hold the port
  },
});
