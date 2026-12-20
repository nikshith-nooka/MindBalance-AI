import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Habit, LogEntry, Profile, UserData } from './types';
import { AppContext, type AppValue, type Tab } from './hooks/useApp';
import { accountStatus, deleteAccount as removeAccount, eraseDevice, GUEST, mergeData, oldSpaces, saveUser, signIn, userSalt } from './services/accounts';
import { exportCorrections, recordMoodCorrection, rekeyCorrections, type Lock } from './services/feedback';
import { applyMeta, navigate, pageOf, PATHS } from './services/pages';
import { forgetKeys } from './services/vault';
import { msUntil, reminders } from './services/profile';
import { useToast } from './components/ui/Toast';
import AuthPage from './components/auth/AuthPage';
import { AboutPage, NotFoundPage } from './components/site/SitePages';
import DataPage from './components/site/DataPage';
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

// Addresses from before screens had their own paths (#/journal) still open the right screen.
const oldHash = pageOf(`/${window.location.hash.replace(/^#\/?/, '')}`);
if (window.location.hash.startsWith('#/') && oldHash) history.replaceState(null, '', PATHS[oldHash]);

const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  // null: an address that is not a screen (the not-found page).
  const [tab, setTab] = useState<Tab | null>(() => pageOf(location.pathname));
  const [visited, setVisited] = useState<Set<Tab | null>>(() => new Set([tab]));
  const [intent, setIntent] = useState<AppValue['intent']>(null);
  const [opening, setOpening] = useState(0); // bumped to open the guest space again (after "Delete everything")
  const toast = useToast();

  // Guest-only: one space in this browser. It opens straight away unless it is locked with a passcode.
  useEffect(() => {
    if (session || accountStatus(localStorage, GUEST) === 'locked') return;
    let live = true;
    signIn(localStorage, GUEST).then(r => { if (live) setSession({ name: GUEST, passcode: null, ...r }); });
    return () => { live = false; };
  }, [session, opening]);

  // Named spaces from earlier versions: unlocked ones move into the guest space, so nothing is lost. Locked ones
  // stay until their passcode is given on the Your data page.
  const migrated = useRef(false);
  useEffect(() => {
    if (!session || migrated.current) return;
    migrated.current = true;
    localStorage.removeItem('currentUser');
    const lockOf = (): Lock | null => (session.passcode ? { passcode: session.passcode, salt: userSalt(localStorage, GUEST) } : null);
    (async () => {
      for (const old of oldSpaces(localStorage).filter(a => !a.locked)) {
        const { data } = await signIn(localStorage, old.name);
        setSession(s => s && { ...s, created: false, data: mergeData(s.data, data) });
        await rekeyCorrections(old.name, null, lockOf(), GUEST);
        await removeAccount(localStorage, old.name);
        toast(`Moved the entries from "${old.name}" into your data in this browser.`);
      }
    })().catch(() => toast('Could not move the entries from an older space. They are still in this browser.', 'error'));
  }, [session, toast]);

  useEffect(() => {
    const onPop = () => { const t = pageOf(location.pathname); setTab(t); setVisited(v => new Set(v).add(t)); window.scrollTo?.({ top: 0 }); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => applyMeta(location.pathname), [tab]);

  const go = useCallback((t: Tab) => navigate(t), []);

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
    tab: tab ?? 'today',
    intent,
    start: (t: Tab, i: string) => { setIntent({ tab: t, value: i }); go(t); },
    clearIntent: () => setIntent(null),
    lock,
    replaceData: (data: UserData, passcode: string | null) => setSession({ name: GUEST, data, passcode, created: false }),
    moveOldSpace: async (old: string, passcode: string) => {
      const salt = userSalt(localStorage, old);
      const { data } = await signIn(localStorage, old, passcode);
      update(d => mergeData(d, data));
      await rekeyCorrections(old, { passcode, salt }, session.passcode ? { passcode: session.passcode, salt: userSalt(localStorage, GUEST) } : null, GUEST);
      await removeAccount(localStorage, old);
    },
    deleteEverything: async (offlineFiles = false) => {
      await eraseDevice(localStorage, offlineFiles);
      forgetKeys(); loaded.current = null; setSession(null); setOpening(n => n + 1);
    },
  }, [session, update, go, tab, intent, lock]);

  // About and the not-found page need no data, so they open even while the space is locked.
  if (tab === null || tab === 'about') return <AppShell tab={tab}>{tab ? <AboutPage /> : <NotFoundPage />}</AppShell>;

  if (!value || !session) {
    if (accountStatus(localStorage, GUEST) !== 'locked') return null; // opening: no flash of the lock screen
    return <AuthPage onSignedIn={(r, passcode) => setSession({ name: GUEST, passcode, ...r })} onErased={() => setOpening(n => n + 1)} />;
  }

  // The welcome questions show on Today the first time; a deep link to another screen opens that screen.
  if (tab === 'today' && (session.created || value.data.profile.onboarding === null)) {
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
        {tab === 'data' && <DataPage />}
      </AppShell>
    </AppContext.Provider>
  );
};

export default App;
