import { defineConfig, devices, type PlaywrightTestOptions } from '@playwright/test';

// End-to-end journeys on the production build: `vite build` then `vite preview`, so the Content-Security-Policy, the
// service worker and the offline cache are the real ones. BASE_PATH (CI uses /MindBalance-AI/) is honoured.
const base = process.env.BASE_PATH || '/';
const port = Number(process.env.E2E_PORT || 4731);

// The device matrix runs the @matrix journeys (e2e/matrix.spec.ts) on each profile. CI uses Chromium for all of them;
// PW_BROWSER=webkit or firefox runs the same profiles in those engines locally (Firefox has no mobile emulation).
const browser = (process.env.PW_BROWSER || 'chromium') as 'chromium' | 'webkit' | 'firefox';
const MATRIX: [string, Partial<PlaywrightTestOptions> & { defaultBrowserType?: string }][] = [
  ['iPhone SE', devices['iPhone SE']],
  ['iPhone 15', devices['iPhone 15']],
  ['Pixel 7', devices['Pixel 7']],
  ['Galaxy S24', devices['Galaxy S24']],
  ['iPad (gen 7)', devices['iPad (gen 7)']],
  ['iPad landscape', devices['iPad (gen 7) landscape']],
  ['1366x768', { viewport: { width: 1366, height: 768 } }],
  ['1920x1080', { viewport: { width: 1920, height: 1080 } }],
  ['2560x1440', { viewport: { width: 2560, height: 1440 } }],
];
const matrixProjects = MATRIX.map(([name, profile]) => {
  const { isMobile, hasTouch, defaultBrowserType: _, ...rest } = profile;
  return {
    name: `matrix ${name}`,
    grep: /@matrix/,
    use: { ...rest, ...(browser === 'firefox' ? {} : { isMobile, hasTouch }), browserName: browser, channel: browser === 'chromium' ? 'chromium' : undefined },
  };
});

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/e2e-junit.xml' }]] : [['list']],
  use: {
    // The full Chromium build rather than the headless shell: the shell's renderer crashes on
    // SpeechRecognition.available(), which the journal calls to decide whether to offer voice typing.
    baseURL: `http://localhost:${port}${base}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', grepInvert: /@matrix/, use: { ...devices['Desktop Chrome'], channel: 'chromium', viewport: { width: 1440, height: 900 } } },
    // The key journeys again on a phone (bottom navigation, compact "Get help now").
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chromium' }, grep: /@key/ },
    ...matrixProjects,
  ],
  webServer: {
    command: `npx vite build && npx vite preview --port ${port} --strictPort`,
    url: `http://localhost:${port}${base}`,
    timeout: 240_000,
    reuseExistingServer: false, // never test against some other server that happens to hold the port
  },
});
