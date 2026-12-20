import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { PATHS, pageOf, titleOf } from '../services/pages';
import { APP_ROUTES } from '../cloudflare/routes.js';

const paths = Object.values(PATHS).sort();

describe('routes', () => {
  it('the Worker serves exactly the screens the app has', () => {
    for (const path of paths) expect(APP_ROUTES.test(path), path).toBe(true);
    const workerPaths = String(APP_ROUTES.source).match(/\^\\\/\((.*)\)\\\/\?\$/)![1].split('|').map(p => `/${p}`);
    expect(workerPaths.sort()).toEqual(paths);
  });
  it('the sitemap lists the same screens', () => {
    const xml = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
    const locs = [...xml.matchAll(/<loc>https:\/\/mindbalance\.nikshith\.cv(\/[^<]*)<\/loc>/g)].map(m => m[1]).sort();
    expect(locs).toEqual(paths);
    expect(readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8')).toContain('Sitemap: https://mindbalance.nikshith.cv/sitemap.xml');
  });
  it('anything else is not a screen: no admin, no sign-in', () => {
    for (const path of ['/admin', '/login', '/signup', '/no-such-page', '/about/x', '/api/x', '/today']) {
      expect(APP_ROUTES.test(path), path).toBe(false);
      expect(pageOf(path)).toBeNull();
    }
  });
  it('a trailing slash opens the same screen', () => {
    expect(pageOf('/journal/')).toBe('journal');
    expect(pageOf('/')).toBe('today');
  });
  it('every screen has its own title', () => {
    expect(new Set(paths.map(titleOf)).size).toBe(paths.length);
    expect(titleOf('/companion')).toBe('Companion · MindBalance');
    expect(titleOf('/admin')).toBe('Page not found · MindBalance');
  });
});
