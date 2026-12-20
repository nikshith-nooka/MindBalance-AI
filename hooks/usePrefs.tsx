import React, { createContext, useContext, useEffect, useState } from 'react';
import useLocalStorage from './useLocalStorage';

// Look and feel for this device (they apply before anyone signs in, so they are not part of an account).
export type ThemePref = 'system' | 'light' | 'dark';
export interface Prefs { theme: ThemePref; reduceMotion: boolean }

interface PrefsValue {
  prefs: Prefs;
  setPrefs: (p: Partial<Prefs>) => void;
  dark: boolean; // the theme in use
  reduceMotion: boolean; // the app setting or the system setting
}

const Ctx = createContext<PrefsValue | null>(null);

const media = (q: string) => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(q) : null);
function useMedia(q: string) {
  const [match, setMatch] = useState(() => media(q)?.matches ?? false);
  useEffect(() => {
    const m = media(q);
    if (!m) return;
    const on = () => setMatch(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [q]);
  return match;
}

export const PrefsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stored, setStored] = useLocalStorage<Prefs>('mindbalance:prefs', { theme: 'system', reduceMotion: false });
  const prefs: Prefs = { theme: 'system', reduceMotion: false, ...stored };
  const systemDark = useMedia('(prefers-color-scheme: dark)');
  const systemReduce = useMedia('(prefers-reduced-motion: reduce)');
  const dark = prefs.theme === 'dark' || (prefs.theme === 'system' && systemDark);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.dataset.motion = prefs.reduceMotion ? 'reduce' : 'full';
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', dark ? '#111317' : '#f7f7f5'));
  }, [dark, prefs.reduceMotion]);

  const value: PrefsValue = {
    prefs, dark, reduceMotion: prefs.reduceMotion || systemReduce,
    setPrefs: p => setStored(prev => ({ ...prev, ...p })),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export function usePrefs(): PrefsValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePrefs needs PrefsProvider');
  return v;
}
