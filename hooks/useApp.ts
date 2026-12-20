import { createContext, useContext, useEffect, useRef } from 'react';
import type { Habit, LogEntry, Profile, UserData } from '../types';
import type { Correction } from '../services/feedback';

export type Tab = 'today' | 'journal' | 'companion' | 'mindful' | 'library' | 'progress' | 'settings' | 'about' | 'data';
export const TABS: Tab[] = ['today', 'journal', 'companion', 'mindful', 'library', 'progress', 'settings', 'about', 'data'];

/** The guest space in this browser and everything the screens can do with their data. */
export interface AppValue {
  name: string;
  data: UserData;
  locked: boolean; // has a passcode
  addEntry: (e: LogEntry) => void;
  updateEntry: (e: LogEntry) => void;
  removeEntry: (id: string) => void;
  setEntries: (f: (es: LogEntry[]) => LogEntry[]) => void;
  setProfile: (p: Partial<Profile>) => void;
  setHabits: (f: (hs: Habit[]) => Habit[]) => void;
  setPasscode: (passcode: string | null) => Promise<void>;
  /** Saves a mood correction; with the passcode on, its text is stored encrypted. */
  correctMood: (c: Omit<Correction, 'id' | 'at' | 'sealed'>) => Promise<void>;
  /** The person's mood corrections as JSON, with encrypted text opened for them. */
  exportCorrections: () => Promise<string>;
  go: (tab: Tab) => void;
  tab: Tab; // the screen on show
  /** Opens a screen with something to do there (from the Library: 'play:<session>', 'prompt:<text>', ...). Kept in memory only. */
  start: (tab: Tab, intent: string) => void;
  intent: { tab: Tab; value: string } | null;
  clearIntent: () => void;
  /** Locks a passcode space now (the passcode screen shows next). */
  lock: () => void;
  /** Replaces the data with a restored backup (already saved, locked with `passcode`). */
  replaceData: (data: UserData, passcode: string | null) => void;
  /** Moves a locked space from an earlier version (named spaces) into this one; WrongPasscode if the passcode is wrong. */
  moveOldSpace: (name: string, passcode: string) => Promise<void>;
  /** Erases everything MindBalance keeps in this browser; `offlineFiles` also removes the offline app copy. A fresh space opens. */
  deleteEverything: (offlineFiles?: boolean) => Promise<void>;
}

export const AppContext = createContext<AppValue | null>(null);

export function useApp(): AppValue {
  const v = useContext(AppContext);
  if (!v) throw new Error('useApp needs AppContext');
  return v;
}

/** Runs `run` with what follows `prefix` when a screen was opened for it, once that screen is on show. */
export function useIntent(tab: Tab, prefix: string, run: (rest: string) => void) {
  const { tab: current, intent, clearIntent } = useApp();
  const latest = useRef(run);
  latest.current = run;
  useEffect(() => {
    if (current !== tab || intent?.tab !== tab || !intent.value.startsWith(prefix)) return;
    clearIntent();
    latest.current(intent.value.slice(prefix.length));
  }, [current, tab, intent, prefix, clearIntent]);
}
