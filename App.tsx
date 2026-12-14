import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Habit, LogEntry, Profile, UserData } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import { AppContext, TABS, type AppValue, type Tab } from './hooks/useApp';
import { accountStatus, deleteAccount as removeAccount, saveUser, signIn } from './services/accounts';
import { deleteCorrections, stripCorrectionText } from './services/feedback';
import { forgetKeys } from './services/vault';
import { msUntil, reminderDue } from './services/profile';
import { useToast } from './components/ui/Toast';
import AuthPage from './components/auth/AuthPage';
import Onboarding from './components/onboarding/Onboarding';
import AppShell from './components/layout/AppShell';
import TodayPage from './components/home/TodayPage';
import JournalPage from './components/home/JournalPage';
import ChatPage from './components/chat/ChatPage';
import MindfulPage from './components/wellness/MindfulPage';
import SettingsPage from './components/settings/SettingsPage';

// Progress carries the chart library; it loads the first time someone opens it.
const InsightsPage = lazy(() => import('./components/insights/InsightsPage'));

interface Session { name: string; data: UserData; passcode: string | null; created: boolean }

const tabFromHash = (): Tab => {
  const t = window.location.hash.replace(/^#\/?/, '') as Tab;
  return TABS.includes(t) ? t : 'today';
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useLocalStorage<string | null>('currentUser', null);
  const [session, setSession] = useState<Session | null>(null);
  const [tab, setTab] = useState<Tab>(tabFromHash);
  const [visited, setVisited] = useState<Set<Tab>>(() => new Set([tabFromHash()]));
  const toast = useToast();

  // Remembered and not locked: open straight away (this also moves version 1 entries into the new format).
  useEffect(() => {
    if (!currentUser || session || accountStatus(localStorage, currentUser) === 'locked') return;
    signIn(localStorage, currentUser).then(r => setSession({ name: currentUser, passcode: null, ...r }));
  }, [currentUser, session]);

  useEffect(() => {
    const onHash = () => { const t = tabFromHash(); setTab(t); setVisited(v => new Set(v).add(t)); window.scrollTo?.({ top: 0 }); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((t: Tab) => {
    window.location.hash = `/${t}`;
  }, []);

  // Every change to the data is saved (encrypted when there is a passcode). The first render after sign-in is
  // skipped: that data was just read.
  const loaded = useRef<UserData | null>(null);
  useEffect(() => {
    if (!session) { loaded.current = null; return; }
    if (loaded.current === null) { loaded.current = session.data; return; }
    if (loaded.current === session.data) return;
    loaded.current = session.data;
    saveUser(localStorage, session.name, session.data, session.passcode)
      .catch(() => toast('Could not save. Check that this browser allows site storage.', 'error'));
  }, [session, toast]);

  const update = useCallback((f: (d: UserData) => UserData) => setSession(s => s && { ...s, data: f(s.data) }), []);

  // Reminder: a note on Today, and a notification (if allowed) when the time comes while the app is open.
  const reminder = session?.data.profile.reminder;
  useEffect(() => {
    if (!reminder || !session) return;
    const timer = setTimeout(() => {
      if (!reminderDue(session.data.profile, session.data.entries)) return;
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('MindBalance', { body: 'A gentle reminder to check in with yourself.', tag: 'mindbalance-reminder' });
      }
      toast('A gentle reminder to check in with yourself.');
    }, msUntil(reminder));
    return () => clearTimeout(timer);
  }, [reminder, session, toast]);

  const value = useMemo<AppValue | null>(() => session && {
    name: session.name,
    data: session.data,
    locked: !!session.passcode,
    addEntry: (e: LogEntry) => update(d => (d.entries.some(x => x.id === e.id) ? d : { ...d, entries: [e, ...d.entries] })),
    updateEntry: (e: LogEntry) => update(d => ({ ...d, entries: d.entries.map(x => (x.id === e.id ? e : x)) })),
    removeEntry: (id: string) => update(d => ({ ...d, entries: d.entries.filter(x => x.id !== id) })),
    setEntries: (f: (es: LogEntry[]) => LogEntry[]) => update(d => ({ ...d, entries: f(d.entries) })),
    setProfile: (p: Partial<Profile>) => update(d => ({ ...d, profile: { ...d.profile, ...p } })),
    setHabits: (f: (hs: Habit[]) => Habit[]) => update(d => ({ ...d, habits: f(d.habits) })),
    setPasscode: async (passcode: string | null) => {
      await saveUser(localStorage, session.name, session.data, passcode);
      if (passcode) await stripCorrectionText(session.name);
      setSession(s => s && { ...s, passcode });
    },
    go,
    signOut: () => { forgetKeys(); setSession(null); setCurrentUser(null); go('today'); },
    deleteAccount: async () => {
      await removeAccount(localStorage, session.name);
      await deleteCorrections(session.name);
      forgetKeys(); setSession(null); setCurrentUser(null); go('today');
    },
  }, [session, update, go, setCurrentUser]);

  if (!value || !session) {
    const remembered = currentUser && accountStatus(localStorage, currentUser) === 'locked' ? currentUser : null;
    // A remembered, unlocked account is opening: show nothing rather than flashing the sign-in screen.
    if (currentUser && !remembered) return null;
    return (
      <AuthPage
        lockedName={remembered}
        onSignedIn={(name, r, passcode) => { setCurrentUser(name); setSession({ name, passcode, ...r }); go('today'); }}
        onForget={() => setCurrentUser(null)}
      />
    );
  }

  if (session.created || value.data.profile.onboarding === null) {
    return (
      <AppContext.Provider value={value}>
        <Onboarding onDone={() => setSession(s => s && { ...s, created: false })} />
      </AppContext.Provider>
    );
  }

  const page = (t: Tab, node: React.ReactNode) => (visited.has(t) || tab === t) && <div hidden={tab !== t}>{node}</div>;

  return (
    <AppContext.Provider value={value}>
      <AppShell tab={tab}>
        {page('today', <TodayPage />)}
        {page('journal', <JournalPage />)}
        {page('companion', <ChatPage />)}
        {page('mindful', <MindfulPage />)}
        {/* Progress is only mounted while open: its chart cannot measure a hidden container. */}
        {tab === 'progress' && <Suspense fallback={<div className="card"><div className="skeleton h-64" /></div>}><InsightsPage /></Suspense>}
        {page('settings', <SettingsPage />)}
      </AppShell>
    </AppContext.Provider>
  );
};

export default App;
