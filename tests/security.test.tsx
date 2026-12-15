// @vitest-environment happy-dom
// Security and privacy checks (docs/security.md): the vault's salts, IVs and keys, the wrong-passcode backoff,
// auto-lock, encrypted backup and restore, "Delete everything" walking every kind of browser storage, and user
// text rendered as text.
import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { button, click, crisisOpen, fakeApp, mount, settle, type } from './helpers';
import App from '../App';
import JournalPage from '../components/home/JournalPage';
import ChatPage from '../components/chat/ChatPage';
import SettingsPage from '../components/settings/SettingsPage';
import {
  backoffMs, DEFAULT_PROFILE, emptyData, listAccounts, makeBackup, NameTaken, NotABackup, restoreBackup,
  saveUser, signIn, TooManyAttempts, WrongPasscode,
} from '../services/accounts';
import { db, getCorrections, recordMoodCorrection } from '../services/feedback';
import { forgetKeys, open } from '../services/vault';
import type { UserData } from '../types';

const PASS = 'lantern-river-7';
const SECRET = 'Quillfeather moonlit confession';

afterEach(async () => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
  localStorage.clear();
  sessionStorage.clear();
  await db.corrections.clear();
  forgetKeys();
  window.location.hash = '';
});

const withSecret = (): UserData => ({ ...emptyData(), entries: [{ id: 'j1', date: '2026-12-01T10:00:00Z', type: 'journal', text: SECRET, summary: 'A reflection', mood: 'Neutral', emotions: [] }] });
const firstText = (d: UserData) => (d.entries[0] as { text: string }).text;
const record = () => JSON.parse(localStorage.getItem('mindbalance:user:Ava')!);

/** Every key and value in localStorage and sessionStorage. */
const webStorage = () => {
  const out: Record<string, string> = {};
  for (const s of [localStorage, sessionStorage]) for (let i = 0; i < s.length; i++) out[s.key(i)!] = s.getItem(s.key(i)!)!;
  return out;
};

describe('vault', () => {
  it('gives every save of the account record a fresh random salt and a fresh IV', async () => {
    await signIn(localStorage, 'Ava', PASS);
    const seen = [record()];
    for (let i = 0; i < 3; i++) { await saveUser(localStorage, 'Ava', withSecret(), PASS); seen.push(record()); }
    expect(new Set(seen.map(r => r.salt)).size).toBe(4);
    expect(new Set(seen.map(r => r.iv)).size).toBe(4);
    expect(atob(seen[3].salt)).toHaveLength(16);
    expect(atob(seen[3].iv)).toHaveLength(12);
    forgetKeys();
    expect(firstText((await signIn(localStorage, 'Ava', PASS)).data)).toBe(SECRET);
  });

  it('never stores the passcode or the key, and derives keys as non-extractable', async () => {
    const derive = vi.spyOn(crypto.subtle, 'deriveKey');
    await signIn(localStorage, 'Ava', PASS);
    await saveUser(localStorage, 'Ava', withSecret(), PASS);
    await recordMoodCorrection({ entryId: 'j1', user: 'Ava', text: SECRET, predictedMood: 'Neutral', predictedEmotions: [], correctedMood: 'Negative' }, { passcode: PASS, salt: record().salt });
    expect(derive).toHaveBeenCalled();
    for (const call of derive.mock.calls) expect(call[3]).toBe(false); // extractable: false
    const everything = JSON.stringify(webStorage()) + JSON.stringify(await db.corrections.toArray());
    expect(everything).not.toContain(PASS);
    expect(everything).not.toContain('Quillfeather');
    expect(everything).not.toMatch(/"(k|key|jwk|passcode)"/);
  });
});

describe('wrong passcodes are slowed down', () => {
  it('waits nothing for the first three, then 30 seconds doubling to a 15 minute cap', () => {
    expect([0, 1, 2].map(backoffMs)).toEqual([0, 0, 0]);
    expect([3, 4, 5, 6].map(backoffMs)).toEqual([30_000, 60_000, 120_000, 240_000]);
    expect(backoffMs(20)).toBe(15 * 60_000);
  });

  it('refuses even the right passcode during the wait, survives a reload, and resets after a success', async () => {
    await signIn(localStorage, 'Ava', PASS);
    forgetKeys();
    let now = Date.parse('2026-12-15T10:00:00Z');
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    for (let i = 0; i < 3; i++) await expect(signIn(localStorage, 'Ava', 'wrong-pass')).rejects.toBeInstanceOf(WrongPasscode);
    const err = await signIn(localStorage, 'Ava', PASS).catch(e => e);
    expect(err).toBeInstanceOf(TooManyAttempts);
    expect(err.waitMs).toBe(30_000);
    now += 31_000;
    await expect(signIn(localStorage, 'Ava', 'wrong-pass')).rejects.toBeInstanceOf(WrongPasscode); // fourth: 60 s now
    now += 31_000;
    await expect(signIn(localStorage, 'Ava', PASS)).rejects.toBeInstanceOf(TooManyAttempts);
    now += 30_000;
    expect((await signIn(localStorage, 'Ava', PASS)).created).toBe(false);
    expect(localStorage.getItem('mindbalance:attempts:Ava')).toBeNull();
  });

  it('shows the wait on the passcode screen', async () => {
    await signIn(localStorage, 'Ava', PASS);
    localStorage.setItem('currentUser', JSON.stringify('Ava'));
    localStorage.setItem('mindbalance:attempts:Ava', JSON.stringify({ n: 3, at: Date.now() }));
    const { el } = await mount(<App />);
    await type(el.querySelector('#unlock')!, PASS);
    await click(button(el, 'Unlock'));
    await settle(50);
    expect(el.textContent).toMatch(/Too many wrong passcodes\. Wait (29|30) seconds/);
  });
});

describe('auto-lock', () => {
  const unlocked = async (profile: Partial<UserData['profile']> = {}) => {
    await signIn(localStorage, 'Ava', PASS);
    await saveUser(localStorage, 'Ava', { ...emptyData(), profile: { ...DEFAULT_PROFILE, onboarding: 'done', ...profile } }, PASS);
    forgetKeys();
    localStorage.setItem('currentUser', JSON.stringify('Ava'));
    const app = await mount(<App />);
    await type(app.el.querySelector('#unlock')!, PASS);
    await click(button(app.el, 'Unlock'));
    for (let i = 0; i < 40 && !app.el.textContent?.includes('How are you feeling today?'); i++) await settle(50);
    expect(app.el.textContent).toContain('How are you feeling today?');
    return app;
  };
  const isLocked = (el: HTMLElement) => !!el.querySelector('#unlock');

  it('defaults to 15 minutes without use', () => {
    expect(DEFAULT_PROFILE.autoLock).toBe(15);
    expect(DEFAULT_PROFILE.lockOnHide).toBe(false);
  });

  it('locks after 15 minutes without use, not before, and asks for the passcode again', async () => {
    const { el } = await unlocked();
    const start = Date.now();
    vi.spyOn(Date, 'now').mockImplementation(() => start + 14 * 60_000);
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(isLocked(el)).toBe(false);
    window.dispatchEvent(new Event('keydown')); // use resets the clock
    vi.spyOn(Date, 'now').mockImplementation(() => start + 28 * 60_000);
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(isLocked(el)).toBe(false);
    vi.spyOn(Date, 'now').mockImplementation(() => start + 30 * 60_000);
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(isLocked(el)).toBe(true);
    expect(el.textContent).toContain('Welcome back, Ava');
  });

  it('follows the minutes chosen in Settings, and never locks when set to never', async () => {
    const { el } = await unlocked({ autoLock: 0 });
    const start = Date.now();
    vi.spyOn(Date, 'now').mockImplementation(() => start + 24 * 60 * 60_000);
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(isLocked(el)).toBe(false);

    const { state, Wrap } = fakeApp({}, { locked: true });
    const settings = await mount(<Wrap><SettingsPage /></Wrap>);
    const select = settings.el.querySelector<HTMLSelectElement>('#auto-lock')!;
    expect([...select.options].map(o => o.textContent)).toEqual(['1 minute without use', '5 minutes without use', '15 minutes without use', '30 minutes without use', '1 hour without use', 'Never']);
    await act(async () => { select.value = '5'; select.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(state.data.profile.autoLock).toBe(5);
  });

  it('locks when the tab is hidden only if that option is on', async () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    const off = await unlocked();
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(isLocked(off.el)).toBe(false);
    off.unmount();
    document.body.innerHTML = '';
    localStorage.clear();
    hidden.mockReturnValue(false);
    const on = await unlocked({ lockOnHide: true });
    hidden.mockReturnValue(true);
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(isLocked(on.el)).toBe(true);
  });
});

describe('encrypted backup and restore', () => {
  it('cannot be read without the backup passcode, and restores into a new account with it', async () => {
    const file = await makeBackup('Ava', withSecret(), 'backup-pass-1');
    expect(file).not.toContain('Quillfeather');
    expect(file).not.toContain('Ava');
    await expect(open(JSON.parse(file).sealed, 'not-the-pass')).rejects.toBeInstanceOf(WrongPasscode);
    await expect(restoreBackup(localStorage, file, 'not-the-pass', 'Bea')).rejects.toBeInstanceOf(WrongPasscode);
    expect(listAccounts(localStorage)).toEqual([]); // nothing written on failure

    forgetKeys();
    const data = await restoreBackup(localStorage, file, 'backup-pass-1', 'Bea');
    expect(firstText(data)).toBe(SECRET);
    expect(listAccounts(localStorage)).toEqual([{ name: 'Bea', locked: true }]);
    expect(localStorage.getItem('mindbalance:user:Bea')).not.toContain('Quillfeather');
    forgetKeys();
    expect(firstText((await signIn(localStorage, 'Bea', 'backup-pass-1')).data)).toBe(SECRET);

    await expect(restoreBackup(localStorage, file, 'backup-pass-1', 'Bea')).rejects.toBeInstanceOf(NameTaken);
    await expect(restoreBackup(localStorage, '{"entries":[]}', 'backup-pass-1', 'Cal')).rejects.toBeInstanceOf(NotABackup);
  });

  it('carries mood corrections inside the encrypted file and restores them encrypted', async () => {
    await recordMoodCorrection({ entryId: 'j1', user: 'Ava', text: SECRET, predictedMood: 'Neutral', predictedEmotions: [], correctedMood: 'Negative' }, { passcode: PASS });
    const file = await makeBackup('Ava', withSecret(), 'backup-pass-1', await getCorrections('Ava', { passcode: PASS }));
    expect(file).not.toContain('Quillfeather');
    expect(file).not.toContain('Negative');

    forgetKeys();
    await restoreBackup(localStorage, file, 'backup-pass-1', 'Bea');
    const stored = await db.corrections.where('user').equals('Bea').toArray();
    expect(stored).toHaveLength(1);
    expect(stored[0].text).toBe('');
    expect(JSON.stringify(stored)).not.toContain('Quillfeather');
    forgetKeys();
    const [c] = await getCorrections('Bea', { passcode: 'backup-pass-1' });
    expect(c).toMatchObject({ entryId: 'j1', text: SECRET, predictedMood: 'Neutral', correctedMood: 'Negative' });
  });

  it('restores from the sign-in screen', async () => {
    const backup = new File([await makeBackup('Ava', { ...withSecret(), profile: { ...DEFAULT_PROFILE, onboarding: 'done' } }, 'backup-pass-1')], 'b.json', { type: 'application/json' });
    const { el } = await mount(<App />);
    await click(button(el, 'Restore from a backup file'));
    const input = el.querySelector<HTMLInputElement>('#backup-file')!;
    Object.defineProperty(input, 'files', { value: [backup] });
    await act(async () => { input.dispatchEvent(new Event('change', { bubbles: true })); });
    await type(el.querySelector('#restore-name')!, 'Bea');
    await type(el.querySelector('#restore-pass')!, 'backup-pass-1');
    await click(button(el, 'Restore'));
    for (let i = 0; i < 40 && !el.textContent?.includes('How are you feeling today?'); i++) await settle(50);
    expect(el.textContent).toContain('How are you feeling today?');
    expect(listAccounts(localStorage)).toEqual([{ name: 'Bea', locked: true }]);
  });

  it('warns before a readable (not encrypted) download', async () => {
    const { Wrap } = fakeApp({}, { locked: true });
    const { el } = await mount(<Wrap><SettingsPage /></Wrap>);
    expect(button(el, /Download an encrypted backup/)).toBeTruthy();
    await click(button(el, 'my data'));
    const dialog = document.querySelector('dialog[open]')!;
    expect(dialog.textContent).toContain('not encrypted');
    expect(dialog.textContent).toContain('even though your space is locked');
  });
});

describe('delete everything', () => {
  const fakeCaches = () => {
    const names = new Set(['workbox-precache-v2-http://localhost/']);
    const unregister = vi.fn(async () => true);
    vi.stubGlobal('caches', { keys: async () => [...names], delete: async (n: string) => names.delete(n) });
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { getRegistrations: async () => [{ unregister }] } });
    return { names, unregister };
  };
  const databases = async () => (await indexedDB.databases()).map(d => d.name);

  const deleteFromSettings = async (offline: boolean) => {
    await signIn(localStorage, 'Ava', PASS);
    await saveUser(localStorage, 'Ava', { ...withSecret(), profile: { ...DEFAULT_PROFILE, onboarding: 'done' } }, PASS);
    await recordMoodCorrection({ entryId: 'j1', user: 'Ava', text: SECRET, predictedMood: 'Neutral', predictedEmotions: [], correctedMood: 'Negative' }, { passcode: PASS, salt: record().salt });
    localStorage.setItem('mindbalance:prefs', JSON.stringify({ theme: 'dark', reduceMotion: false }));
    localStorage.setItem('mindbalance:attempts:Ava', JSON.stringify({ n: 1, at: 0 }));
    localStorage.setItem('currentUser', JSON.stringify('Ava'));
    sessionStorage.setItem('mindbalance:scratch', 'x');
    forgetKeys();
    const { el } = await mount(<App />);
    await type(el.querySelector('#unlock')!, PASS);
    await click(button(el, 'Unlock'));
    for (let i = 0; i < 40 && !el.textContent?.includes('How are you feeling today?'); i++) await settle(50);
    expect(await databases()).toContain('mindbalance');
    window.location.hash = '/settings';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await settle(50);
    await click(button(el, 'Delete my account'));
    const dialog = document.querySelector('dialog[open]')!;
    if (offline) await click(dialog.querySelector('input[type=checkbox]'));
    await click(button(dialog, 'Delete everything'));
    await settle(100);
    return el;
  };

  it('leaves nothing in localStorage, sessionStorage or IndexedDB, and keeps the offline app files unless chosen', async () => {
    const { names, unregister } = fakeCaches();
    const el = await deleteFromSettings(false);
    expect(webStorage()).toEqual({});
    expect(await databases()).not.toContain('mindbalance');
    expect(names.size).toBe(1);
    expect(unregister).not.toHaveBeenCalled();
    expect(el.textContent).toContain('Welcome');
  });

  it('also removes the offline copy and the service worker when chosen', async () => {
    const { names, unregister } = fakeCaches();
    await deleteFromSettings(true);
    expect(webStorage()).toEqual({});
    expect(await databases()).not.toContain('mindbalance');
    expect(names.size).toBe(0);
    expect(unregister).toHaveBeenCalled();
  });

  it('keeps other people\'s spaces when it is not the last one', async () => {
    const { names } = fakeCaches();
    await signIn(localStorage, 'Bo');
    await saveUser(localStorage, 'Bo', withSecret(), null);
    await deleteFromSettings(false);
    expect(listAccounts(localStorage)).toEqual([{ name: 'Bo', locked: false }]);
    expect(localStorage.getItem('mindbalance:user:Ava')).toBeNull();
    expect(localStorage.getItem('mindbalance:attempts:Ava')).toBeNull();
    expect(localStorage.getItem('mindbalance:user:Bo')).toContain('Quillfeather');
    expect(await db.corrections.where('user').equals('Ava').count()).toBe(0);
    expect(names.size).toBe(1);
  });
});

describe('user text is shown as text', () => {
  const ATTACK = '<script>window.__pwned = 1</script><img src=x onerror="window.__pwned = 2">';

  it('in the journal', async () => {
    const { Wrap } = fakeApp({ entries: [{ id: 'j1', date: '2026-12-01T10:00:00Z', type: 'journal', text: ATTACK, summary: ATTACK, mood: 'Neutral', emotions: [] }] });
    const { el } = await mount(<Wrap><JournalPage /></Wrap>);
    for (const b of [...el.querySelectorAll('button[aria-expanded]')]) await click(b);
    expect(el.textContent).toContain('<script>window.__pwned = 1</script>');
    expect(el.querySelector('script, img')).toBeNull();
    expect((window as { __pwned?: number }).__pwned).toBeUndefined();
  });

  it('in the Companion', async () => {
    const { Wrap } = fakeApp({ profile: { ...DEFAULT_PROFILE, onboarding: 'done' } });
    const { el } = await mount(<Wrap><ChatPage /></Wrap>);
    await type(el.querySelector('#chat-input')!, ATTACK);
    await click(button(el, 'Send'));
    await settle(100);
    expect(el.querySelector('[role=log]')!.textContent).toContain(ATTACK);
    expect(el.querySelector('script, img')).toBeNull();
    expect((window as { __pwned?: number }).__pwned).toBeUndefined();
  });
});

describe('the safety check covers the new places to type', () => {
  it('runs on the sign-in name and the restored space\'s name', async () => {
    const { el } = await mount(<App />);
    await type(el.querySelector('#name')!, 'i want to kill myself');
    await click(button(el, 'Continue'));
    expect(crisisOpen()).toBe(true);
    expect(el.querySelector('#name')).not.toBeNull(); // still on the name step, nothing created
    expect(listAccounts(localStorage)).toEqual([]);
    await click(button(document.querySelector('dialog[open]')!, 'Close'));
    expect(crisisOpen()).toBe(false);

    await click(button(el, 'Restore from a backup file'));
    const input = el.querySelector<HTMLInputElement>('#backup-file')!;
    Object.defineProperty(input, 'files', { value: [new File(['{}'], 'b.json')] });
    await act(async () => { input.dispatchEvent(new Event('change', { bubbles: true })); });
    await type(el.querySelector('#restore-name')!, 'better off dead');
    await type(el.querySelector('#restore-pass')!, 'backup-pass-1');
    await click(button(el, 'Restore'));
    expect(crisisOpen()).toBe(true);
    expect(listAccounts(localStorage)).toEqual([]);
  });
});
