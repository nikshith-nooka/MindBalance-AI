import { test, expect, createSpace, go } from './fixtures';

// Visual regression on five key screens (desktop project only). The clock is fixed so greetings and dates do not move.
// Baselines are Linux only (fonts render differently elsewhere), made in the Playwright image that matches CI:
// the "visual" job in .github/workflows/ci.yml runs them there with VISUAL=1. To make new baselines:
//   docker run --rm -v "$PWD:/src" mcr.microsoft.com/playwright:v1.66.0-noble sh -c 'mkdir /w && cd /src &&
//     git ls-files | tar -cT - | tar -xC /w && cd /w && npm ci && VISUAL=1 npx playwright test e2e/visual.spec.ts
//     --project=desktop --update-snapshots; cp -r e2e/visual.spec.ts-snapshots /src/e2e/'
test.use({ timezoneId: 'Asia/Kolkata', locale: 'en-IN' });
test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop' || !process.env.VISUAL, 'baselines are kept for desktop in the Playwright image only');
  await page.clock.setFixedTime(new Date('2026-12-21T10:00:00+05:30'));
});

const shot = { fullPage: false, maxDiffPixelRatio: 0.01 };

test('visual: welcome', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Welcome to MindBalance' })).toBeVisible();
  await expect(page).toHaveScreenshot('welcome.png', shot);
});

test('visual: today, journal, about and the crisis dialog', async ({ page }) => {
  await createSpace(page);
  await expect(page).toHaveScreenshot('today.png', shot);
  await go(page, 'journal');
  await expect(page.getByText('Your journal is empty')).toBeVisible();
  await expect(page).toHaveScreenshot('journal.png', shot);
  await go(page, 'about');
  await expect(page.getByRole('heading', { level: 1, name: 'About MindBalance' })).toBeVisible();
  await expect(page).toHaveScreenshot('about.png', shot);
  await page.getByRole('button', { name: 'Get help now' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page).toHaveScreenshot('crisis-dialog.png', shot);
});
