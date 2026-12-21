import AxeBuilder from '@axe-core/playwright';
import { test, expect, createSpace } from './fixtures';

// axe-core on every screen, in light and dark: no serious or critical issues (WCAG 2.x A and AA rules).
const SCREENS = ['/', '/journal', '/companion', '/mindful', '/library', '/progress', '/settings', '/about', '/your-data', '/no-such-page'];

for (const scheme of ['light', 'dark'] as const) {
  test(`axe: no serious or critical issues on any screen (${scheme}) @key`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await createSpace(page);
    const found: string[] = [];
    for (const path of SCREENS) {
      await page.goto(`.${path}`);
      await expect(page.getByRole('region', { name: 'Crisis help' })).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      for (const v of violations) if (v.impact === 'serious' || v.impact === 'critical') {
        found.push(`${path}: ${v.id} (${v.impact}) ${v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(', ')}`);
      }
    }
    expect(found).toEqual([]);
  });
}
