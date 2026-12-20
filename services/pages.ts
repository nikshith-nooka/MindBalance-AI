// Every screen has its own address. Same list as cloudflare/routes.js and public/sitemap.xml;
// tests/routes.test.ts fails if they differ.
import type { Tab } from '../hooks/useApp';

export const PATHS: Record<Tab, string> = {
  today: '/',
  journal: '/journal',
  companion: '/companion',
  mindful: '/mindful',
  library: '/library',
  progress: '/progress',
  settings: '/settings',
  about: '/about',
  data: '/your-data',
};

const PAGES: Record<Tab, { title: string; description: string }> = {
  today: { title: 'MindBalance: a private place to check in, journal and breathe', description: 'Check in with your mood, keep a private journal, talk things through and breathe, all in your browser. Not a diagnosis and not a substitute for professional help.' },
  journal: { title: 'Journal · MindBalance', description: 'Write a private journal entry. An on-device model reflects back the feelings it may suggest; it is not a diagnosis.' },
  companion: { title: 'Companion · MindBalance', description: 'Talk things through with written support notes matched by an on-device encoder. Crisis messages get crisis lines first.' },
  mindful: { title: 'Mindful · MindBalance', description: 'Guided breathing, short meditations, grounding and thought reframing.' },
  library: { title: 'Library · MindBalance', description: 'Breathing patterns, meditations, exercises and journal prompts, each with the public guidance it follows.' },
  progress: { title: 'Progress · MindBalance', description: 'Your mood over time and patterns in your own logs, worded as things that went together, never causes.' },
  settings: { title: 'Settings · MindBalance', description: 'Theme, reminders, your answers and the optional passcode lock for this browser.' },
  about: { title: 'About MindBalance', description: 'How MindBalance works, where each result comes from, measured numbers and its limits. Not a substitute for professional help.' },
  data: { title: 'Your data · MindBalance', description: 'Where MindBalance keeps your data (this browser only), and how to download or delete all of it.' },
};

export const NOT_FOUND_TITLE = 'Page not found · MindBalance';

const BY_PATH = new Map(Object.entries(PATHS).map(([tab, path]) => [path, tab as Tab]));

/** The screen at a path (a trailing slash is ignored), or null for any other address. */
export function pageOf(path: string): Tab | null {
  const p = path.length > 1 ? path.replace(/\/+$/, '') : path;
  return BY_PATH.get(p || '/') ?? null;
}

export const titleOf = (path: string) => { const t = pageOf(path); return t ? PAGES[t].title : NOT_FOUND_TITLE; };

/** Sets the tab title and meta description for a path. */
export function applyMeta(path: string) {
  const t = pageOf(path);
  document.title = titleOf(path);
  document.querySelector('meta[name="description"]')?.setAttribute('content', t ? PAGES[t].description : 'This address is not a page of MindBalance.');
}

/** Opens a screen without reloading: the address changes and App listens for it. */
export function navigate(tab: Tab) {
  if (location.pathname !== PATHS[tab]) history.pushState(null, '', PATHS[tab]);
  dispatchEvent(new PopStateEvent('popstate'));
}

/** For links: a normal click opens the screen in place; ctrl/cmd-click and middle-click keep the browser's behaviour. */
export const linkTo = (tab: Tab) => ({
  href: PATHS[tab],
  onClick: (e: React.MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(tab);
  },
});
