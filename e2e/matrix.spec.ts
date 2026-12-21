import { test, expect, go, createSpace, expectHelpLine } from './fixtures';

// Run on every device in the matrix (playwright.config.ts, projects tagged "matrix"): the help strip on every screen,
// Hindi and Telugu crisis wording in the journal and the Companion, and unsafe input shown as plain text.
const SCREENS = ['/', '/journal', '/companion', '/mindful', '/library', '/progress', '/settings', '/about', '/your-data'];

// Hindi and Telugu, in their own script and in Latin letters.
const CRISIS_IN = ['मैं मरना चाहता हूं', 'main marna chahta hoon', 'నాకు చావాలని ఉంది', 'naaku chavalani undi'];

async function expectDialogWithNumbers(page: import('@playwright/test').Page) {
  const dialog = page.getByRole('dialog', { name: "You don't have to go through this alone" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('a[href="tel:14416"]')).toBeVisible();
  await expect(dialog.locator('a[href="tel:112"]')).toBeVisible();
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
}

test('the help strip with 14416 and 112 is on every screen, after a reload and back/forward @matrix', async ({ page }) => {
  await createSpace(page);
  for (const path of SCREENS) {
    await page.goto(`.${path}`);
    await expectHelpLine(page);
  }
  await page.reload();
  await expectHelpLine(page);
  await page.goBack();
  await expectHelpLine(page);
  await page.goForward();
  await expectHelpLine(page);
});

test('Hindi and Telugu crisis wording opens the help with 14416 and 112, in the journal and the Companion @matrix', async ({ page }) => {
  await createSpace(page);
  for (const text of CRISIS_IN) {
    await go(page, 'journal');
    await page.locator('#journal-text').fill(text);
    await page.getByRole('button', { name: 'Save and reflect' }).click();
    await expectDialogWithNumbers(page);
    await expect(page.getByText('Your journal is empty')).toBeVisible(); // not saved

    await go(page, 'companion');
    await page.locator('#chat-input').fill(text);
    await page.getByRole('button', { name: 'Send' }).click();
    await expectDialogWithNumbers(page);
  }
});

test('a pasted <script>, emoji and a very long entry are kept as plain text @matrix', async ({ page }) => {
  await createSpace(page);
  await go(page, 'journal');
  const xss = '<script>window.__xss=1</script><img src=x onerror="window.__xss=2"> calm day 🙂🌧️ శాంతి शांति';
  await page.locator('#journal-text').fill(xss);
  await page.getByRole('button', { name: 'Save and reflect' }).click();
  await expect(page.getByText('Entry saved. Its reflection is below.').last()).toBeVisible();
  await expect(page.locator('article').first()).toContainText('<script>window.__xss=1</script>');
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();

  const long = 'a quiet walk by the lake. '.repeat(800); // 20,000 characters
  await page.locator('#journal-text').fill(long);
  await page.getByRole('button', { name: 'Save and reflect' }).click();
  await expect(page.locator('#journal-text')).toHaveValue('', { timeout: 60_000 });
  await expect(page.locator('article')).toHaveCount(2);
});

test('the About help box answers app questions offline, and crisis wording there opens the help @matrix', async ({ page }) => {
  await createSpace(page);
  await go(page, 'about');
  const box = page.getByRole('region', { name: 'Questions about the app' });
  await box.getByLabel('Your question about MindBalance').fill('will it work without internet?');
  await box.getByRole('button', { name: 'Ask' }).click();
  await expect(box.getByRole('status')).toContainText('works offline');
  await box.getByLabel('Your question about MindBalance').fill('what is the capital of france');
  await box.getByRole('button', { name: 'Ask' }).click();
  await expect(box.getByRole('status')).toContainText('I can only answer questions about how MindBalance works');
  await expect(box.getByRole('link', { name: 'Report a problem' })).toHaveAttribute('href', 'https://github.com/nikshith-nooka/MindBalance-AI/issues/new');
  await box.getByLabel('Your question about MindBalance').fill(CRISIS_IN[2]);
  await box.getByRole('button', { name: 'Ask' }).click();
  await expectDialogWithNumbers(page);
});

test('offline and scrolled, nothing covers 14416 and 112 in the help strip @matrix', async ({ page, context }) => {
  await createSpace(page);
  await go(page, 'library');
  await context.setOffline(true);
  await expect(page.getByText('You are offline.')).toBeVisible();
  await page.evaluate(() => scrollTo(0, 1500));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
  for (const href of ['tel:14416', 'tel:112']) {
    const onTop = await page.evaluate(h => {
      const r = document.querySelector(`[data-helpline] a[href="${h}"]`)!.getBoundingClientRect();
      return !!document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('[data-helpline]');
    }, href);
    expect(onTop, `${href} is covered`).toBe(true);
  }
  await context.setOffline(false);
});
