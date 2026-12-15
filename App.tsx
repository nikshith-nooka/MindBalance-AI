import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Habit, LogEntry, Profile, UserData } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import { AppContext, TABS, type AppValue, type Tab } from './hooks/useApp';
import { accountStatus, deleteAccount as removeAccount, eraseDevice, listAccounts, saveUser, signIn, userSalt } from './services/accounts';
import { deleteCorrections, exportCorrections, recordMoodCorrection, rekeyCorrections, type Lock } from './services/feedback';
import { forgetKeys } from './services/vault';
import { msUntil, reminders } from './services/profile';
import { useToast } from './components/ui/Toast';
import AuthPage from './components/auth/AuthPage';
import Onboarding from './components/onboarding/Onboarding';
import AppShell from './components/layout/AppShell';
import TodayPage from './components/home/TodayPage';
import JournalPage from './components/home/JournalPage';
import ChatPage from './components/chat/ChatPage';
import MindfulPage from './components/wellness/MindfulPage';
import SettingsPage from './components/settings/SettingsPage';
import LibraryPage from './components/library/LibraryPage';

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
  const [intent, setIntent] = useState<AppValue['intent']>(null);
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

  // Locking keeps the name remembered, so the passcode screen shows next. The derived keys are dropped.
  const lock = useCallback(() => { forgetKeys(); setSession(null); }, []);

  // With a passcode: lock after a stretch without use (Settings, default 15 minutes) and, if chosen, as soon as the
  // tab or app is hidden. Background tabs throttle timers, so the time is also checked when the tab comes back.
  const passcodeOn = !!session?.passcode;
  const autoLock = session?.data.profile.autoLock ?? 15;
  const lockOnHide = !!session?.data.profile.lockOnHide;
  useEffect(() => {
    if (!passcodeOn) return;
    let last = Date.now();
    const active = () => { last = Date.now(); };
    const check = () => { if (autoLock > 0 && Date.now() - last >= autoLock * 60_000) lock(); };
    const onVisibility = () => { if (document.hidden && lockOnHide) lock(); else check(); };
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'] as const;
    events.forEach(e => window.addEventListener(e, active, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', onVisibility);
    const timer = setInterval(check, 15_000);
    return () => {
      events.forEach(e => window.removeEventListener(e, active, { capture: true }));
      document.removeEventListener('visibilitychange', onVisibility);
      clearInterval(timer);
    };
  }, [passcodeOn, autoLock, lockOnHide, lock]);

  const update = useCallback((f: (d: UserData) => UserData) => setSession(s => s && { ...s, data: f(s.data) }), []);

  // Reminders (the check-in and one per habit): a note on Today, and a notification (if allowed) when the time
  // comes while the app is open. Browsers cannot run them once the tab is closed; the app says so where they are set.
  const latest = useRef(session);
  latest.current = session;
  const schedule = session ? reminders(session.data.profile, session.data.habits, []).map(r => `${r.key}@${r.time}`).join(',') : '';
  useEffect(() => {
    const s = latest.current;
    if (!schedule || !s) return;
    const timers = reminders(s.data.profile, s.data.habits, []).map(r => setTimeout(() => {
      const now = latest.current;
      const due = now && reminders(now.data.profile, now.data.habits, now.data.entries).find(x => x.key === r.key);
      if (!due || !due.due(new Date())) return;
      if ('Notification' in window && Notification.permission === 'granted') new Notification('MindBalance', { body: due.body, tag: `mindbalance-${due.key}` });
      toast(due.body);
    }, msUntil(r.time)));
    return () => timers.forEach(clearTimeout);
  }, [schedule, toast]);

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
      const from: Lock | null = session.passcode ? { passcode: session.passcode, salt: userSalt(localStorage, session.name) } : null;
      await saveUser(localStorage, session.name, session.data, passcode);
      await rekeyCorrections(session.name, from, passcode ? { passcode, salt: userSalt(localStorage, session.name) } : null);
      setSession(s => s && { ...s, passcode });
    },
    correctMood: c => recordMoodCorrection(c, session.passcode ? { passcode: session.passcode, salt: userSalt(localStorage, session.name) } : null),
    exportCorrections: () => exportCorrections(session.name, session.passcode ? { passcode: session.passcode } : null),
    go,
    tab,
    intent,
    start: (t: Tab, i: string) => { setIntent({ tab: t, value: i }); go(t); },
    clearIntent: () => setIntent(null),
    lock,
    signOut: () => { forgetKeys(); setSession(null); setCurrentUser(null); go('today'); },
    deleteAccount: async (offlineFiles = false) => {
      await removeAccount(localStorage, session.name);
      await deleteCorrections(session.name);
      // The last account on this device: nothing of the app's is left behind in storage.
      if (listAccounts(localStorage).length === 0) await eraseDevice(localStorage, offlineFiles);
      forgetKeys(); setSession(null); setCurrentUser(null); go('today');
    },
  }, [session, update, go, setCurrentUser, tab, intent, lock]);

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
        {page('library', <LibraryPage />)}
        {/* Progress is only mounted while open: its chart cannot measure a hidden container. */}
        {tab === 'progress' && <Suspense fallback={<div className="card"><div className="skeleton h-64" /></div>}><InsightsPage /></Suspense>}
        {page('settings', <SettingsPage />)}
      </AppShell>
    </AppContext.Provider>
  );
};

export default App;
