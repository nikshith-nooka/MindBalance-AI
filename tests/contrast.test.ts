import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// WCAG 2.x contrast of the text and fill pairs the screens use, in both modes (AA: 4.5 for text), read from the
// tokens in index.css; and the accent and error colours are the Ledger ones (scripts/ledger_contrast.py).
const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8');
const block = (selector: string) => css.slice(css.indexOf(selector), css.indexOf('}', css.indexOf(selector)));
const tokens = (selector: string) => Object.fromEntries([...block(selector).matchAll(/--([\w-]+): (\d+) (\d+) (\d+);/g)].map(m => [m[1], [+m[2], +m[3], +m[4]]]));
const MODES = { light: tokens(':root {'), dark: tokens("[data-theme='dark'] {") };

const lum = ([r, g, b]: number[]) => {
  const [R, G, B] = [r, g, b].map(c => c / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
};
const ratio = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const hex = (c: number[]) => `#${c.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;

// [text, background] as used by the screens (text-ink on bg-canvas, the selected nav item text-accent on bg-accent-soft, ...).
const PAIRS: [string, string][] = [
  ...['ink', 'ink-2'].flatMap(t => ['canvas', 'surface', 'sunken', 'accent-soft'].map(b => [t, b] as [string, string])),
  ['accent', 'canvas'], ['accent', 'surface'], ['accent', 'accent-soft'], ['on-accent', 'accent'],
  ['danger', 'canvas'], ['danger', 'surface'], ['sage', 'sage-soft'],
];

describe('Ledger colours meet WCAG AA in both modes', () => {
  for (const [mode, t] of Object.entries(MODES)) {
    it(`${mode}: every text pair is at least 4.5:1`, () => {
      const failing = PAIRS.map(([a, b]) => `${a} on ${b} ${ratio(t[a], t[b]).toFixed(2)}`).filter(s => Number(s.split(' ').pop()) < 4.5);
      expect(failing).toEqual([]);
    });
  }
  it('uses the MindBalance accent, the shared error red and the Ledger page and card colours', () => {
    expect([hex(MODES.light.accent), hex(MODES.dark.accent)]).toEqual(['#6B4FB3', '#AD9DD5']);
    expect([hex(MODES.light.danger), hex(MODES.dark.danger)]).toEqual(['#B42318', '#FF8A7A']);
    expect([hex(MODES.light.canvas), hex(MODES.light.surface), hex(MODES.light.ink)]).toEqual(['#F7F7F5', '#FFFFFF', '#16181D']);
    expect([hex(MODES.dark.canvas), hex(MODES.dark.surface)]).toEqual(['#111317', '#181B20']);
  });
});
