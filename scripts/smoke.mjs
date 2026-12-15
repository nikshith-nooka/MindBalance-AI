// Smoke test of the built app in headless Chrome: serves dist/ with `vite preview` (under BASE_PATH, default /),
// waits for the offline cache, makes a space, gets a Companion reply and saves a journal entry (both on-device
// models, so the runtime's WebAssembly compiles under the CSP), then goes offline and reloads. Fails on any
// console error, uncaught exception, failed load or Content-Security-Policy violation.
// No extra dependency: it talks to Chrome over the DevTools protocol with Node's built-in WebSocket (Node 22+).
// Usage: npm run build && npm run smoke        CHROME_PATH=/path/to/chrome to pick the browser,
//        SMOKE_URL=http://localhost:8080/ npm run smoke   to check a running server (the container).
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const base = process.env.BASE_PATH || '/';
const port = Number(process.env.SMOKE_PORT || 4627);
// SMOKE_URL checks a server that is already running (such as the container) instead of starting `vite preview`.
const url = process.env.SMOKE_URL || `http://localhost:${port}${base}`;
const problems = [];
const children = [];
const profile = mkdtempSync(join(tmpdir(), 'mb-smoke-'));

function cleanup() {
  for (const c of children) c.kill('SIGTERM');
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* Chrome still closing; it is a temp dir */ }
}
const fail = msg => { console.error(`Smoke test failed: ${msg}`); cleanup(); process.exit(1); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (existsSync(mac)) return mac;
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    try { return execFileSync('which', [name]).toString().trim(); } catch { /* try the next one */ }
  }
  fail('no Chrome found; set CHROME_PATH');
}

// 1. Serve the build.
if (!process.env.SMOKE_URL) children.push(spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], { env: process.env, stdio: 'ignore' }));
for (let i = 0; ; i++) {
  try { if ((await fetch(url)).ok) break; } catch { /* not up yet */ }
  if (i > 60) fail(`nothing answered at ${url}`);
  await sleep(500);
}

// 2. Start Chrome and connect to it. CI runners (Ubuntu 24.04) block Chrome's sandbox, so it is off there only.
const chrome = spawn(findChrome(), [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
  '--no-default-browser-check', ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
children.push(chrome);
const wsUrl = await new Promise((res, rej) => {
  let err = '';
  chrome.stderr.on('data', d => { err += d; const m = err.match(/DevTools listening on (ws:\S+)/); if (m) res(m[1]); });
  chrome.on('exit', code => rej(new Error(`Chrome exited (${code}): ${err}`)));
}).catch(e => fail(e.message));

const ws = new WebSocket(wsUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let nextId = 0;
const pending = new Map();
let session;
ws.addEventListener('message', ({ data }) => {
  const msg = JSON.parse(data);
  if (msg.id) {
    const p = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) p.rej(new Error(msg.error.message)); else p.res(msg.result);
    return;
  }
  const { method, params } = msg;
  if (method === 'Runtime.exceptionThrown') problems.push(`exception: ${params.exceptionDetails.exception?.description ?? params.exceptionDetails.text}`);
  if (method === 'Runtime.consoleAPICalled' && params.type === 'error') problems.push(`console.error: ${params.args.map(a => a.value ?? a.description).join(' ')}`);
  if (method === 'Log.entryAdded' && params.entry.level === 'error') problems.push(`${params.entry.source}: ${params.entry.text} ${params.entry.url ?? ''}`);
});
const send = (method, params = {}) => new Promise((res, rej) => {
  const id = ++nextId;
  pending.set(id, { res, rej });
  ws.send(JSON.stringify({ id, method, params, ...(session && { sessionId: session }) }));
});

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
({ sessionId: session } = await send('Target.attachToTarget', { targetId, flatten: true }));
await Promise.all(['Runtime.enable', 'Log.enable', 'Page.enable', 'Network.enable'].map(m => send(m)));
// CSP violations also show up as Log errors; this listener records the directive too.
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: "addEventListener('securitypolicyviolation', e => console.error('CSP violation:', e.violatedDirective, e.blockedURI));",
});

/** Runs `fn` (source of an async function) in the page and returns its result. */
async function run(fn, timeout = 60_000) {
  const r = await send('Runtime.evaluate', { expression: `(${fn})()`, awaitPromise: true, returnByValue: true, timeout });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
}
// In-page helpers: wait for something, type into a React-controlled field, click a button by its text.
const helpers = `
  const until = async (f, ms = 60000) => { const t = Date.now(); for (;;) { const v = f(); if (v) return v; if (Date.now() - t > ms) throw new Error('Timed out: ' + f); await new Promise(r => setTimeout(r, 200)); } };
  const type = (el, v) => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
  const button = text => [...document.querySelectorAll('button')].find(b => (b.textContent.trim() || b.getAttribute('aria-label')) === text && !b.disabled);
`;
const step = async (name, body) => {
  try { await run(`async () => { ${helpers} ${body} }`, 120_000); console.log(`ok  ${name}`); } catch (e) { fail(`${name}: ${e.message}`); }
};
const navigate = async to => { await send('Page.navigate', { url: to }); await sleep(1500); };

// 3. First visit: the service worker installs with the whole offline cache (it controls the page from the next load).
await navigate(url);
await step('offline cache complete', `
  const sw = await (await fetch('sw.js')).text();
  const want = new Set([...sw.matchAll(/url:"([^"]+)"/g)].map(m => m[1])).size; // icons are listed twice
  for (const t = Date.now(); ; ) {
    const names = await caches.keys();
    let have = 0;
    for (const n of names) have += (await (await caches.open(n)).keys()).length;
    if (want && have >= want && (await navigator.serviceWorker.getRegistration())?.active) return;
    if (Date.now() - t > 110000) throw new Error('cached ' + have + ' of ' + want);
    await new Promise(r => setTimeout(r, 500));
  }`);
await step('make a space', `
  type(await until(() => document.querySelector('#name')), 'Smoke');
  (await until(() => button('Continue'))).click();
  (await until(() => button('Create my space'))).click();
  (await until(() => button('Skip setup'))).click();`);
await step('Companion reply (on-device model)', `
  location.hash = '/companion';
  const box = await until(() => document.querySelector('#chat-input'));
  type(box, 'I cannot sleep because work keeps me worried');
  (await until(() => button('Send'))).click();
  await until(() => (document.querySelector('[role=log]')?.innerText.match(/Companion:/g) ?? []).length >= 2, 90000);`);
await step('journal entry with a reflection (emotion model)', `
  location.hash = '/journal';
  type(await until(() => document.querySelector('#journal-text')), 'A long day, but a walk with a friend left me calmer.');
  (await until(() => button('Save and reflect'))).click();
  await until(() => document.querySelector('#journal-text').value === '' && !document.body.innerText.includes('Your journal is empty'));`);

// 4. Offline reload: the app shell, models and runtime come from the service worker under BASE_PATH.
await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
await navigate(`${url}#/journal`);
await step('offline reload', `
  await until(() => document.querySelector('#journal-text') && !document.body.innerText.includes('Your journal is empty'), 30000);`);

const csp = (await send('Runtime.evaluate', { expression: "document.querySelector('meta[http-equiv=Content-Security-Policy]')?.content ?? ''", returnByValue: true })).result.value;
if (!csp.includes("default-src 'self'")) problems.push('the built page has no Content-Security-Policy meta tag');

cleanup();
if (problems.length) {
  console.error(`Smoke test found ${problems.length} problem(s):\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(`Smoke test passed at ${url}: no console errors, exceptions, failed loads or CSP violations.`);
process.exit(0);
