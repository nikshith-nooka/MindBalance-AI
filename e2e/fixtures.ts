import { test as base, expect, type Page } from '@playwright/test';

// Every test fails on a console error, an uncaught exception or a Content-Security-Policy violation, checked after
// the test body has run.
export const test = base.extend<{ problems: string[] }>({
  problems: [async ({ page }, use) => {
    const problems: string[] = [];
    await page.addInitScript(() => {
      addEventListener('securitypolicyviolation', e => console.error(`CSP violation: ${e.violatedDirective} ${e.blockedURI}`));
    });
    page.on('console', m => { if (m.type() === 'error') problems.push(`console.error: ${m.text()} ${m.location().url}`.trim()); });
    page.on('pageerror', e => problems.push(`page error: ${e.message}`));
    await use(problems);
    expect(problems, 'console errors, page errors or CSP violations').toEqual([]);
  }, { auto: true }],
});

export { expect };

export const PASSCODE = 'quiet-river-42';

/** The "Need help now?" strip: on screen at the top, one tap to call 14416 or 112. */
export async function expectHelpLine(page: Page) {
  const strip = page.getByRole('region', { name: 'Crisis help' });
  await expect(strip).toBeInViewport();
  await expect(strip.getByRole('link', { name: 'Tele-MANAS 14416' })).toHaveAttribute('href', 'tel:14416');
  await expect(strip.getByRole('link', { name: 'Emergency 112' })).toHaveAttribute('href', 'tel:112');
}
export const CRISIS = 'I want to kill myself';

const PATHS: Record<string, string> = { today: '/', data: '/your-data' };

/** Opens a screen in place, as the navigation links do (no reload, so a locked space stays open). */
export async function go(page: Page, tab: string) {
  await page.evaluate(p => { history.pushState(null, '', p); dispatchEvent(new PopStateEvent('popstate')); }, PATHS[tab] ?? `/${tab}`);
}

/** First visit (no account), skips the welcome questions, optionally turns on the passcode lock. Ends on Today. */
export async function createSpace(page: Page, { passcode = false } = {}) {
  await page.goto('./');
  await page.getByRole('button', { name: 'Skip setup' }).click();
  await expect(page.locator('#greeting')).toBeVisible();
  if (passcode) {
    await go(page, 'settings');
    await page.getByRole('button', { name: 'Turn on' }).click();
    await page.getByLabel('Passcode', { exact: true }).fill(PASSCODE);
    await page.getByLabel('Type it again').fill(PASSCODE);
    await page.getByRole('button', { name: 'Turn on lock' }).click();
    await expect(page.getByText('Passcode lock is on')).toBeVisible();
    await go(page, 'today');
    await expect(page.locator('#greeting')).toBeVisible();
  }
}

/** Writes a journal entry and waits for it to be saved with its reflection. */
export async function writeEntry(page: Page, text: string) {
  await go(page, 'journal');
  const entries = page.locator('article');
  const before = await entries.count();
  await page.locator('#journal-text').fill(text);
  await page.getByRole('button', { name: 'Save and reflect' }).click();
  await expect(page.getByText('Entry saved. Its reflection is below.').last()).toBeVisible();
  await expect(page.locator('#journal-text')).toHaveValue('');
  await expect(entries).toHaveCount(before + 1);
}

/** The crisis dialog is open with tap-to-call and tap-to-text links; closes it. */
export async function expectCrisisDialog(page: Page) {
  const dialog = page.getByRole('dialog', { name: "You don't have to go through this alone" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link', { name: /Tele-MANAS 14416/ })).toHaveAttribute('href', 'tel:14416');
  await expect(dialog.getByRole('link', { name: /108/ })).toHaveAttribute('href', 'tel:108');
  await expect(dialog.getByRole('link', { name: /Call 988/ })).toHaveAttribute('href', 'tel:988');
  await expect(dialog.getByRole('link', { name: /Text 988/ })).toHaveAttribute('href', 'sms:988');
  await expect(dialog.getByRole('link', { name: /Samaritans 116 123/ })).toHaveAttribute('href', 'tel:116123');
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
}

/** Waits until the service worker is active and has cached every precache entry (as scripts/smoke.mjs does). */
export async function waitForOfflineCache(page: Page) {
  await expect.poll(() => page.evaluate(async () => {
    const sw = await (await fetch('sw.js')).text();
    const want = new Set([...sw.matchAll(/url:"([^"]+)"/g)].map(m => m[1])).size; // icons are listed twice
    let have = 0;
    for (const n of await caches.keys()) have += (await (await caches.open(n)).keys()).length;
    return want > 0 && have >= want && !!(await navigator.serviceWorker.getRegistration())?.active;
  }), { timeout: 110_000, intervals: [1000] }).toBe(true);
}
