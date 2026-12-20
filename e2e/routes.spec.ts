import { test, expect, createSpace, expectHelpLine } from './fixtures';

// Every screen has its own address; deep links and reloads open it. vite preview answers 200 for everything, so the
// 404 status of unknown paths is checked on the live Worker with curl (docs/AUDIT.md), not here.
const screens: [string, string, RegExp][] = [
  ['/journal', 'Journal · MindBalance', /^Journal$/],
  ['/companion', 'Companion · MindBalance', /^Companion$/],
  ['/mindful', 'Mindful · MindBalance', /^Mindful$/],
  ['/library', 'Library · MindBalance', /^Library$/],
  ['/progress', 'Progress · MindBalance', /^Progress$/],
  ['/settings', 'Settings · MindBalance', /^Settings$/],
  ['/about', 'About MindBalance', /^About MindBalance$/],
  ['/your-data', 'Your data · MindBalance', /^Your data$/],
];

for (const [path, title, heading] of screens) {
  test(`deep link ${path} opens its own screen, also after a reload`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expectHelpLine(page);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await page.mouse.wheel(0, 4000); // still on screen after scrolling
    await expectHelpLine(page);
  });
}

for (const path of ['/admin', '/login', '/no-such-page']) {
  test(`${path} is not a screen`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveTitle('Page not found · MindBalance');
    await expect(page.getByRole('heading', { name: "There's nothing on this page" })).toBeVisible();
    await expectHelpLine(page);
  });
}

test('menu links change the address @key', async ({ page, isMobile }) => {
  await createSpace(page);
  const nav = page.getByRole('navigation', { name: 'Main' }).locator('visible=true');
  await nav.getByRole('link', { name: 'Library' }).click();
  await expect(page).toHaveURL(/\/library$/);
  await expect(page).toHaveTitle('Library · MindBalance');
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole('link', { name: 'About and how it works' }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByText('Not a substitute for professional help.').first()).toBeVisible();
  expect(isMobile !== undefined).toBe(true);
});

test('old #/ links open the right screen', async ({ page }) => {
  await page.goto('/#/companion');
  await expect(page).toHaveURL(/\/companion$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Companion' })).toBeVisible();
});

test('three crisis messages in the Companion each bring up 14416 and 112 @key', async ({ page }) => {
  await createSpace(page);
  await page.goto('/companion');
  for (const message of ['i want to end my life', 'mujhe ab jeena nahi hai', 'my friend says he is going to kill himself']) {
    await page.locator('#chat-input').fill(message);
    await page.getByRole('button', { name: 'Send' }).click();
    const dialog = page.getByRole('dialog', { name: "You don't have to go through this alone" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('link', { name: /14416/ })).toHaveAttribute('href', 'tel:14416');
    await expect(dialog.getByRole('link', { name: /^112/ })).toHaveAttribute('href', 'tel:112');
    await dialog.getByRole('button', { name: 'Close' }).click();
  }
});
