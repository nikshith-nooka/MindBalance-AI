import path from 'path';
import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Content-Security-Policy for the production build (see README, "Security"). Everything is served from this origin:
// 'wasm-unsafe-eval' lets the on-device model's WebAssembly compile, the hash allows the one inline script in
// index.html (it applies the saved theme before the first paint). The dev server is left without it, because Vite's
// hot reload injects inline code.
const themeScript = readFileSync(path.resolve(__dirname, 'index.html'), 'utf8').match(/<script>([\s\S]*?)<\/script>/)![1];
const themeHash = `'sha256-${createHash('sha256').update(themeScript).digest('base64')}'`;
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'wasm-unsafe-eval' ${themeHash}`,
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const csp: Plugin = {
  name: 'mindbalance-csp',
  apply: 'build',
  transformIndexHtml: html => html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
};

// Everything the app needs offline is precached on the first visit, including the companion model (23 MB) and the
// ONNX runtime (27 MB). No single file may pass 30 MB and the whole cache 60 MB, so a much larger model added later
// fails the build instead of silently making every first visit heavier. scripts/check-size.ts checks dist against
// the same limits in CI.
export const MAX_FILE = 30 * 1024 * 1024;
export const MAX_TOTAL = 60 * 1024 * 1024;

// Where the site is served from: `/` by default, `/MindBalance-AI/` on GitHub Pages (docs/deploy.md). Every URL the
// app uses (assets, models, service worker, manifest) is relative to it.
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  base,
  server: { port: 3000, host: '0.0.0.0' },
  // `vite preview` serves the built app with the same policy as a header, plus the parts a meta tag cannot carry.
  preview: { headers: { 'Content-Security-Policy': `${CSP}; frame-ancestors 'none'`, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' } },
  plugins: [
    react(),
    csp,
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        id: '.',
        name: 'MindBalance AI',
        short_name: 'MindBalance',
        description: 'A private mental wellness companion: journaling, mood tracking, a supportive chat and calming tools, all on your own device.',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        background_color: '#f7f7f5',
        theme_color: '#f7f7f5',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,mjs,css,html,svg,png,woff2,wasm,json,onnx}'],
        maximumFileSizeToCacheInBytes: MAX_FILE,
        cleanupOutdatedCaches: true,
        // The first visit's page is served by the worker as soon as it is ready, so going offline before any reload
        // still works (the offline banner says it does). Updates still wait for the "new version" prompt.
        clientsClaim: true,
        manifestTransforms: [async entries => {
          const total = entries.reduce((s, e) => s + e.size, 0);
          if (total > MAX_TOTAL) throw new Error(`Offline cache is ${(total / 1048576).toFixed(1)} MB, over the ${MAX_TOTAL / 1048576} MB limit.`);
          return { manifest: entries, warnings: [] };
        }],
      },
    }),
  ],
  optimizeDeps: { exclude: ['@huggingface/transformers'] },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    // Line coverage of the logic (services, hooks, utils); `npm test -- --coverage`.
    coverage: { include: ['services/**', 'hooks/**', 'utils/**'], reporter: ['text-summary', 'json-summary'] },
  },
});
