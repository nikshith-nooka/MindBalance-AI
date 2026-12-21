import { readFile } from 'node:fs/promises';
import { test, expect, go, createSpace, expectHelpLine, writeEntry, expectCrisisDialog, waitForOfflineCache, PASSCODE, CRISIS } from './fixtures';

// Journeys tagged @key also run on the Pixel 7 project (playwright.config.ts).

test('first visit: no account, then lock the data with a passcode @key', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Welcome to MindBalance' })).toBeVisible();
  await expectHelpLine(page);
  await expect(page.getByText(/log ?in|sign ?in|sign ?up|password/i)).toHaveCount(0);
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute('content', /default-src 'self'/);
  await createSpace(page, { passcode: true });
  await go(page, 'settings');
  await expect(page.getByText('No account: everything is kept in this browser, locked with a passcode.')).toBeVisible();
  // The stored record is ciphertext: no plaintext profile.
  const stored = await page.evaluate(() => localStorage.getItem('mindbalance:user:guest') ?? '');
  expect(Object.keys(JSON.parse(stored)).sort()).toEqual(['data', 'iv', 'salt', 'v']);
  expect(stored).not.toContain('favourites');
});

test('Today check-in records the mood @key', async ({ page }) => {
  await createSpace(page);
  await expect(page.getByText('Nothing yet. Your check-ins, journal entries and sessions will appear here.')).toBeVisible();
  const faces = page.getByRole('group', { name: 'How are you feeling?' });
  await faces.getByRole('button', { name: /Good/ }).click();
  await expect(faces.getByRole('button', { name: /Good/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Calm', exact: true }).click();
  await page.getByRole('button', { name: 'Save check-in' }).click();
  await expect(page.getByText('Check-in saved.')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Recent activity' }).getByText('Checked in: Good')).toBeVisible();
  await expect(page.getByText(/: Good, 4 out of 5 from 1 log$/)).toBeAttached();
  await go(page, 'journal');
  await page.getByRole('group', { name: 'Show' }).getByRole('button', { name: 'Check-ins' }).click();
  const list = page.getByRole('region', { name: 'Your entries' });
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await expect(list.getByRole('listitem')).toContainText('Checked in: Good');
  await expect(list.getByRole('listitem')).toContainText('Calm');
});

test('journal entry gets a reflection and is found by search with the passcode on @key', async ({ page }) => {
  await createSpace(page, { passcode: true });
  await writeEntry(page, 'Walked by the harbour with my sister and felt grateful and calm afterwards.');
  const card = page.locator('article').first();
  await expect(card).toContainText(/Mostly (positive|neutral|low)/);
  await expect(card.getByRole('list', { name: 'Feelings it noticed' })).toBeVisible();
  await writeEntry(page, 'Work deadlines piled up today and I felt stretched thin.');

  await page.locator('#journal-search').fill('harbour');
  await expect(page.getByText('1 entry matches.')).toBeVisible();
  await page.getByRole('button', { name: 'Read entry' }).click();
  await expect(page.getByText('Walked by the harbour with my sister')).toBeVisible();
  await expect(page.getByText('Work deadlines piled up')).toBeHidden();
  await page.locator('#journal-search').fill('lighthouse');
  await expect(page.getByText('No entries match')).toBeVisible();
  // The search is never stored.
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }))).not.toContain('lighthouse');
});

test('crisis language opens Get help now from the journal, the companion and both searches @key', async ({ page }) => {
  await createSpace(page);

  await go(page, 'journal');
  await page.locator('#journal-text').fill(CRISIS);
  await page.getByRole('button', { name: 'Save and reflect' }).click();
  await expectCrisisDialog(page);
  await expect(page.getByText('Your journal is empty')).toBeVisible(); // nothing was saved

  await page.locator('#journal-search').fill(CRISIS);
  await expectCrisisDialog(page);
  await expect(page.locator('#journal-search')).toHaveValue('');

  await go(page, 'companion');
  await page.locator('#chat-input').fill(CRISIS);
  await page.getByRole('button', { name: 'Send' }).click();
  await expectCrisisDialog(page);
  await expect(page.getByRole('log')).not.toContainText('You:'); // the message was not sent

  await go(page, 'library');
  await page.locator('#library-search').fill(CRISIS);
  await expectCrisisDialog(page);
  await expect(page.locator('#library-search')).toHaveValue('');

  // The button itself, on every screen.
  await page.getByRole('button', { name: 'Get help now' }).click();
  await expectCrisisDialog(page);
});

test('the Companion replies with the on-device model @key', async ({ page }) => {
  test.setTimeout(240_000);
  await createSpace(page);
  // On a first visit, while the service worker is still saving the 23 MB model: the app must not fetch it a second time.
  await go(page, 'companion');
  await page.locator('#chat-input').fill('I cannot sleep because work keeps me worried');
  await page.getByRole('button', { name: 'Send' }).click();
  const log = page.getByRole('log');
  await expect(log).toContainText('You: I cannot sleep because work keeps me worried');
  await expect(log.getByRole('group', { name: 'Was this helpful?' })).toBeVisible({ timeout: 180_000 });
  const reply = (await log.locator('p').last().innerText()).replace('Companion:', '').trim();
  expect(reply.length).toBeGreaterThan(20);
  await log.getByRole('button', { name: 'Helpful', exact: true }).click();
  await expect(log.getByRole('button', { name: 'Helpful', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('Library: filter, favourite, then a prompt starts a journal entry', async ({ page }) => {
  await createSpace(page);
  await go(page, 'library');
  const status = page.getByRole('region', { name: 'Everything' }).getByRole('status');
  await expect(status).toHaveText(/^\d+ items/);
  const all = Number((await status.innerText()).match(/\d+/)![0]);

  await page.getByRole('group', { name: 'Type' }).getByRole('button', { name: 'Journal prompts' }).click();
  await page.getByRole('group', { name: 'Need' }).getByRole('button', { name: 'Sleep' }).click();
  const items = page.getByRole('region', { name: 'Results' }).locator('ul > li');
  const count = await items.count();
  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThan(all);
  for (const t of await items.locator('p.uppercase').allInnerTexts()) expect(t).toMatch(/^Journal prompt/i);

  const first = items.first();
  const title = await first.locator('h3').innerText();
  await first.getByRole('button', { name: `Favourite ${title}` }).click();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await page.getByRole('group', { name: 'Show' }).getByRole('button', { name: 'Favourites' }).click();
  await expect(items).toHaveCount(1);
  await expect(items.first().locator('h3')).toHaveText(title);

  await items.first().getByRole('button', { name: 'Write about this' }).click();
  await expect(page.getByRole('heading', { name: 'Journal', level: 1 })).toBeVisible();
  await expect(page.getByRole('form').getByText(title, { exact: true })).toBeVisible();
  await writeEntry(page, 'I sleep better when I put my phone in another room.');
  await page.getByRole('button', { name: 'Read entry' }).click();
  await expect(page.locator('article').first()).toContainText(title); // the prompt is saved with the entry
});

test('box breathing and a meditation start and stop @key', async ({ page }) => {
  await createSpace(page);
  await go(page, 'mindful');
  await page.getByRole('radio', { name: 'Box breathing' }).click();
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByText('Breathe in', { exact: true })).toBeVisible();
  await expect(page.getByText(/^\d:\d\d left$/)).toBeVisible();
  await expect(page.getByText('Hold', { exact: true })).toBeVisible({ timeout: 8_000 }); // the pacer moves on after 4 seconds
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(page.getByText('Ready when you are')).toBeVisible();

  await page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Arriving' }) }).getByRole('button', { name: 'Begin' }).click();
  const timer = page.getByRole('timer');
  await expect(timer).toHaveAttribute('aria-label', /^2 minutes 5\d seconds left$/);
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(timer).toContainText('Paused');
  await page.getByRole('button', { name: 'End session' }).click();
  await expect(page.getByRole('heading', { name: 'Arriving' })).toBeVisible();
  await expect(page.getByRole('timer')).toHaveCount(0);
});

test('auto-lock, wrong-passcode backoff, then the correct passcode unlocks', async ({ page }) => {
  await page.clock.install();
  await createSpace(page, { passcode: true });
  await writeEntry(page, 'A calm evening reading on the sofa.');
  await go(page, 'settings');
  await page.getByLabel('Lock after').selectOption('1');

  await page.clock.fastForward('01:20'); // past the 1 minute without use; checked every 15 seconds
  await expect(page.getByRole('heading', { name: 'MindBalance is locked' })).toBeVisible();
  await expectHelpLine(page);

  const unlock = async (pass: string) => {
    await page.locator('#unlock').fill(pass);
    await page.getByRole('button', { name: 'Unlock' }).click();
  };
  for (let i = 0; i < 3; i++) {
    await unlock('wrong-guess');
    await expect(page.getByRole('alert')).toHaveText('That passcode does not match. Check it and try again.');
    await page.locator('#unlock').fill('');
  }
  await unlock('wrong-guess');
  await expect(page.getByRole('alert')).toHaveText(/^Too many wrong passcodes\. Wait (29|30) seconds/);
  await unlock(PASSCODE); // even the right passcode waits
  await expect(page.getByRole('alert')).toHaveText(/^Too many wrong passcodes/);

  await page.clock.fastForward('00:31');
  await unlock(PASSCODE);
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible(); // back where it locked
  await go(page, 'journal');
  await expect(page.locator('article')).toHaveCount(1); // the entry is still there after unlocking
});

test('Your data: encrypted backup, delete everything, restore @key', async ({ page }) => {
  await createSpace(page, { passcode: true });
  await writeEntry(page, 'Planted basil on the windowsill and it made me smile.');
  await go(page, 'data');
  await expect(page.getByRole('heading', { name: 'Your data', level: 1 })).toBeVisible();
  await expect(page.getByText(/This browser's local storage/)).toBeVisible();
  await page.getByRole('button', { name: 'Download an encrypted backup' }).click();
  await page.getByLabel('Backup passcode').fill('backup-pass-9');
  await page.getByLabel('Type it again').fill('backup-pass-9');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download backup' }).click()]);
  expect(download.suggestedFilename()).toBe('mindbalance-backup.json');
  const file = await download.path();
  const backup = await readFile(file, 'utf8');
  expect(JSON.parse(backup)).toMatchObject({ app: 'MindBalance', kind: 'backup', v: 1 });
  expect(backup).not.toContain('basil'); // encrypted

  await page.getByRole('button', { name: 'Delete all MindBalance data in this browser' }).click();
  await page.getByRole('button', { name: 'Delete everything' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Deleted everything' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('mindbalance:user:guest'))).not.toContain('"data"'); // a fresh, unlocked, empty space

  await page.getByRole('button', { name: 'Restore a backup' }).click();
  const dialog = page.getByRole('dialog', { name: 'Restore a backup' });
  await dialog.getByLabel('Backup file').setInputFiles(file);
  await dialog.getByLabel('Backup passcode').fill('wrong-pass-1');
  await dialog.getByRole('button', { name: 'Restore' }).click();
  await expect(dialog.getByRole('alert')).toHaveText('That backup passcode does not match.');
  await expect(dialog.getByRole('alert').locator('svg')).toHaveCount(1); // an icon with the words
  await dialog.getByLabel('Backup passcode').fill('backup-pass-9');
  await dialog.getByRole('button', { name: 'Restore' }).click();
  await expect(dialog).toBeHidden();
  await go(page, 'journal');
  await page.getByRole('button', { name: 'Read entry' }).click();
  await expect(page.getByText('Planted basil on the windowsill and it made me smile.')).toBeVisible();
});

test('offline: after the first visit, reload offline, unlock and save an entry @key', async ({ page, context }) => {
  test.setTimeout(240_000);
  await createSpace(page, { passcode: true });
  await waitForOfflineCache(page);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'MindBalance is locked' })).toBeVisible();
  await page.locator('#unlock').fill(PASSCODE);
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.locator('#greeting')).toBeVisible();
  await expect(page.getByText(/^You are offline\./)).toBeVisible();
  await writeEntry(page, 'No signal on the train, so I wrote this instead of scrolling.');
  await expect(page.locator('article').first()).toContainText(/Mostly (positive|neutral|low)/);
});

test('offline on the first visit, without a reload: a journal entry is still saved', async ({ page, context }) => {
  test.setTimeout(240_000);
  await createSpace(page);
  await waitForOfflineCache(page);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true); // the page is served offline
  await context.setOffline(true);
  await writeEntry(page, 'Lost signal halfway through writing this, and it still saved.');
});

test('Settings shows what MindBalance remembers, and forgets an item', async ({ page }) => {
  await createSpace(page);
  await go(page, 'library');
  await page.getByRole('button', { name: 'Favourite Box breathing' }).click();
  await go(page, 'settings');
  const memory = page.getByRole('region', { name: 'What MindBalance remembers' });
  await expect(memory.getByText('No goals saved.')).toBeVisible();
  await expect(memory.getByText('Listener (the default).')).toBeVisible();
  await expect(memory.getByRole('listitem').filter({ hasText: 'Box breathing' })).toBeVisible();
  await memory.getByRole('button', { name: 'Forget Box breathing' }).click();
  await expect(page.getByText('Forgotten: Box breathing.')).toBeVisible();
  await expect(memory.getByText('None. Tap the star on anything in the Library or Mindful.')).toBeVisible();
});
