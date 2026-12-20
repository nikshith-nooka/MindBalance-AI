import React from 'react';
import Icon, { type IconName } from '../ui/Icon';
import { HelpButton } from '../ui/Safety';
import type { Tab } from '../../hooks/useApp';
import { linkTo } from '../../services/pages';
import { usePrefs, type ThemePref } from '../../hooks/usePrefs';

const NEXT: Record<ThemePref, ThemePref> = { system: 'light', light: 'dark', dark: 'system' };
const THEME: Record<ThemePref, [string, IconName]> = { system: ['Auto', 'monitor'], light: ['Light', 'sun'], dark: ['Dark', 'moon'] };

/** Light, dark or auto (follows the device), one tap each; the same choice as in Settings. */
const ThemeButton: React.FC = () => {
  const { prefs, setPrefs } = usePrefs();
  const [label, icon] = THEME[prefs.theme];
  return (
    <button type="button" className="icon-btn" onClick={() => setPrefs({ theme: NEXT[prefs.theme] })}
      aria-label={`Theme: ${label}. Change to ${THEME[NEXT[prefs.theme]][0]}`} title={`Theme: ${label}`}>
      <Icon name={icon} />
    </button>
  );
};

const NAV: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'today', label: 'Today', icon: 'today' },
  { id: 'journal', label: 'Journal', icon: 'journal' },
  { id: 'companion', label: 'Companion', icon: 'chat' },
  { id: 'mindful', label: 'Mindful', icon: 'mindful' },
  { id: 'library', label: 'Library', icon: 'library' },
  { id: 'progress', label: 'Progress', icon: 'progress' },
];

export const Wordmark: React.FC = () => (
  <span className="flex items-center gap-2 text-ink">
    <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
      <defs>
        <linearGradient id="mb-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="rgb(var(--accent))" /><stop offset="1" stopColor="rgb(var(--accent-2))" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="15" fill="url(#mb-mark)" opacity="0.18" />
      <path d="M6 19c3.3-4 6.7-4 10 0s6.7 4 10 0" fill="none" stroke="url(#mb-mark)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M9 13.5c2.3-2.6 4.7-2.6 7 0s4.7 2.6 7 0" fill="none" stroke="url(#mb-mark)" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
    </svg>
    <span className="font-serif text-[1.2rem] font-semibold tracking-[-0.01em]">MindBalance</span>
  </span>
);

const AppShell: React.FC<{ tab: Tab | null; children: React.ReactNode }> = ({ tab, children }) => {
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 btn-secondary">Skip to content</a>

      {/* Sticky header on a near-solid backdrop (plus blur where supported), so scrolled content never shows through it. */}
      <header className="sticky top-0 z-30 px-4 md:px-6 pt-[max(env(safe-area-inset-top),0.75rem)] pb-3 bg-canvas/95 backdrop-blur-md border-b border-line/40">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <a {...linkTo('today')} className="rounded-md" aria-label="MindBalance, go to Today"><Wordmark /></a>

          {/* Desktop: a pill navigation at the top. */}
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="glass rounded-lg p-1.5 flex gap-1">
              {NAV.map(n => (
                <li key={n.id}>
                  <a {...linkTo(n.id)} aria-current={tab === n.id ? 'page' : undefined}
                    className={`flex items-center gap-2 rounded-md px-3.5 h-10 text-sm font-medium whitespace-nowrap transition-colors
                      ${tab === n.id ? 'bg-accent text-on-accent' : 'text-ink-2 hover:text-ink hover:bg-sunken'}`}>
                    <Icon name={n.icon} className="w-[18px] h-[18px]" />{n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <span className="hidden lg:inline"><HelpButton /></span>
            <span className="lg:hidden"><HelpButton compact /></span>
            <ThemeButton />
            <a {...linkTo('settings')} className={`icon-btn ${tab === 'settings' ? 'bg-accent-soft text-accent' : ''}`} aria-label="Settings"
              aria-current={tab === 'settings' ? 'page' : undefined}>
              <Icon name="settings" />
            </a>
          </div>
        </div>
      </header>

      <main id="main" className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pb-8 pt-2">{children}</main>

      <footer className="w-full max-w-5xl mx-auto px-4 md:px-6 pb-36 lg:pb-10 pt-4 border-t border-line hint flex flex-wrap gap-x-5 gap-y-2">
        <a {...linkTo('about')} className="underline underline-offset-2 hover:text-ink" aria-current={tab === 'about' ? 'page' : undefined}>About and how it works</a>
        <a {...linkTo('data')} className="underline underline-offset-2 hover:text-ink" aria-current={tab === 'data' ? 'page' : undefined}>Your data</a>
        <span>Not a diagnosis and not a substitute for professional help.</span>
      </footer>

      {/* Phones and tablets: a floating pill navigation at the bottom, clear of the home indicator. */}
      <nav aria-label="Main" className="lg:hidden fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)]">
        <ul className="glass rounded-lg p-1.5 flex justify-between max-w-md mx-auto" style={{ background: 'rgb(var(--surface) / 0.97)' }}>
          {NAV.map(n => (
            <li key={n.id} className="flex-1">
              <a {...linkTo(n.id)} aria-current={tab === n.id ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 h-14 rounded-md text-[0.7rem] font-medium transition-colors
                  ${tab === n.id ? 'bg-accent-soft text-accent' : 'text-ink-2'}`}>
                <Icon name={n.icon} className="w-[22px] h-[22px]" />{n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default AppShell;
