// Accounts on this device. Each person's data (entries, habits, answers) is one record in localStorage, stored as
// plain JSON or, with a passcode, as AES-GCM ciphertext (services/vault.ts). There is no server: an account is a
// name on this browser, and clearing the browser's site data deletes it.
//
// Storage format, version 2:
//   mindbalance:accounts      [{ name, locked }]
//   mindbalance:user:<name>   UserData, or a sealed UserData when locked
// Version 1 (before this file) kept only `logEntries_<name>`; signIn() moves it into version 2 and removes it.
import type { Profile, TodaySection, UserData } from '../types';
import { isSealed, nextSalt, open, seal, WrongPasscode, type Sealed } from './vault';
import { db, type Correction } from './feedback';

export { WrongPasscode };

/** Too many wrong passcodes in a row: the next try has to wait `waitMs`. */
export class TooManyAttempts extends Error {
  constructor(public waitMs: number) { super(`Too many tries. Wait ${Math.ceil(waitMs / 1000)} seconds.`); }
}

/**
 * The wait before the next try after `failures` wrong passcodes in a row: none for the first 3, then 30 seconds,
 * doubling up to 15 minutes. This slows guessing through the app only. Someone who copies the stored record can
 * try passcodes offline, where only PBKDF2's cost slows them (see docs/security.md).
 */
export const backoffMs = (failures: number) => (failures < 3 ? 0 : Math.min(30_000 * 2 ** (failures - 3), 15 * 60_000));

export interface Account { name: string; locked: boolean }

/**
 * MindBalance is guest-only: one space per browser, stored under this name. Earlier versions let people make named
 * spaces on the same browser; App moves any unlocked ones into the guest space on start (mergeData), and the Your
 * data page asks for the passcode of a locked one to move it too.
 */
export const GUEST = 'guest';

/** Named spaces from earlier versions still on this browser (version 1 `logEntries_<name>` keys included). */
export function oldSpaces(s: Storage): Account[] {
  const legacy = Array.from({ length: s.length }, (_, i) => s.key(i)!).filter(k => k.startsWith('logEntries_')).map(k => ({ name: k.slice(11), locked: false }));
  return [...listAccounts(s), ...legacy].filter((a, i, all) => a.name !== GUEST && all.findIndex(b => b.name === a.name) === i);
}

/** `from`'s entries and habits added to `into` (same id kept once, newest first). `into`'s answers win, unless it has none yet. */
export function mergeData(into: UserData, from: UserData): UserData {
  const ids = new Set(into.entries.map(e => e.id));
  const habitIds = new Set(into.habits.map(h => h.id));
  return {
    ...into,
    entries: [...into.entries, ...from.entries.filter(e => !ids.has(e.id))].sort((a, b) => b.date.localeCompare(a.date)),
    habits: [...into.habits, ...from.habits.filter(h => !habitIds.has(h.id))],
    profile: into.profile.onboarding === null && from.profile.onboarding !== null ? from.profile : into.profile,
  };
}
export type AccountStatus = 'new' | 'open' | 'locked' | 'legacy';

const INDEX = 'mindbalance:accounts';
const userKey = (name: string) => `mindbalance:user:${name}`;
const legacyKey = (name: string) => `logEntries_${name}`;
const attemptsKey = (name: string) => `mindbalance:attempts:${name}`;

export const TODAY_SECTIONS: TodaySection[] = ['checkin', 'week', 'suggestions', 'actions', 'habits', 'lifestyle', 'recent'];
export const DEFAULT_PROFILE: Profile = {
  goals: [], companion: 'Listener', reminder: null, journalStyle: 'prompt', onboarding: null, favourites: [], recent: [],
  topicVotes: {}, layout: { order: TODAY_SECTIONS, hidden: [] }, autoLock: 15, lockOnHide: false,
};
export const emptyData = (): UserData => ({ version: 2, entries: [], habits: [], profile: { ...DEFAULT_PROFILE } });

const parse = <T,>(raw: string | null, fallback: T): T => {
  try { return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; }
};

export const listAccounts = (s: Storage): Account[] => parse<Account[]>(s.getItem(INDEX), []);

function setAccount(s: Storage, account: Account) {
  s.setItem(INDEX, JSON.stringify([...listAccounts(s).filter(a => a.name !== account.name), account]));
}

export function accountStatus(s: Storage, name: string): AccountStatus {
  const account = listAccounts(s).find(a => a.name === name);
  if (account) return account.locked ? 'locked' : 'open';
  return s.getItem(legacyKey(name)) !== null ? 'legacy' : 'new';
}

/** Fills in fields added after a record was written, so older records keep working. */
const upgrade = (d: Partial<UserData>): UserData => ({
  version: 2,
  entries: Array.isArray(d.entries) ? d.entries : [],
  habits: Array.isArray(d.habits) ? d.habits : [],
  profile: { ...DEFAULT_PROFILE, ...d.profile },
});

/**
 * Opens (or creates) an account. A locked account needs its passcode (WrongPasscode otherwise). A version 1 name
 * is migrated: its entries move into the new record and the old key is removed. A new account with a passcode
 * starts locked. `created` is true for a brand-new account (it then gets the welcome questions). Wrong passcodes
 * are counted per account; after three in a row each try waits longer (backoffMs, TooManyAttempts).
 */
export async function signIn(s: Storage, name: string, passcode?: string): Promise<{ data: UserData; created: boolean }> {
  const status = accountStatus(s, name);
  if (status === 'locked') {
    const stored = parse<unknown>(s.getItem(userKey(name)), null);
    if (!passcode || !isSealed(stored)) throw new WrongPasscode();
    const tries = parse<{ n: number; at: number }>(s.getItem(attemptsKey(name)), { n: 0, at: 0 });
    const wait = tries.at + backoffMs(tries.n) - Date.now();
    if (wait > 0) throw new TooManyAttempts(wait);
    let data: UserData;
    try {
      data = upgrade(await open<UserData>(stored, passcode));
    } catch (e) {
      s.setItem(attemptsKey(name), JSON.stringify({ n: tries.n + 1, at: Date.now() }));
      throw e;
    }
    s.removeItem(attemptsKey(name));
    return { data, created: false };
  }
  if (status === 'open') return { data: upgrade(parse<Partial<UserData>>(s.getItem(userKey(name)), {})), created: false };

  const data = emptyData();
  if (status === 'legacy') {
    data.entries = parse(s.getItem(legacyKey(name)), []);
    data.profile.onboarding = 'skipped'; // existing people go straight to their journal; the questions stay in Settings
  }
  await writeUser(s, name, data, passcode || null);
  s.removeItem(legacyKey(name));
  return { data, created: status === 'new' };
}

async function writeUser(s: Storage, name: string, data: UserData, passcode: string | null) {
  if (passcode) {
    s.setItem(userKey(name), JSON.stringify(await seal(data, passcode, nextSalt(passcode)))); // fresh salt and IV
  } else {
    s.setItem(userKey(name), JSON.stringify(data));
  }
  setAccount(s, { name, locked: !!passcode });
}

// Saves run one after another per account, so a slow encrypted save never lands after a newer one.
const queue = new Map<string, Promise<void>>();

/** Saves the record (encrypted when a passcode is given). Also used to set, change or remove the passcode. */
export function saveUser(s: Storage, name: string, data: UserData, passcode: string | null): Promise<void> {
  const next = (queue.get(name) ?? Promise.resolve()).catch(() => {}).then(() => writeUser(s, name, data, passcode));
  queue.set(name, next);
  return next;
}

/** Removes the account and everything stored for it in localStorage. */
export async function deleteAccount(s: Storage, name: string): Promise<void> {
  await (queue.get(name) ?? Promise.resolve()).catch(() => {});
  s.removeItem(userKey(name));
  s.removeItem(legacyKey(name));
  s.removeItem(attemptsKey(name));
  s.setItem(INDEX, JSON.stringify(listAccounts(s).filter(a => a.name !== name)));
}

/**
 * After the last account on this device is deleted: removes every key the app keeps in localStorage and
 * sessionStorage, and the IndexedDB database. With `offlineFiles`, also the offline copy of the app and models
 * (Cache Storage) and the service worker. Those caches hold only the app's own files, never anyone's data.
 */
export async function eraseDevice(s: Storage, offlineFiles: boolean): Promise<void> {
  const owned = Array.from({ length: s.length }, (_, i) => s.key(i)!).filter(k => k === 'currentUser' || k.startsWith('mindbalance:') || k.startsWith('logEntries_'));
  owned.forEach(k => s.removeItem(k));
  if (typeof sessionStorage !== 'undefined') sessionStorage.clear();
  await db.delete({ disableAutoOpen: false }); // the next account made on this device opens it afresh
  if (offlineFiles) {
    if (typeof caches !== 'undefined') await Promise.all((await caches.keys()).map(k => caches.delete(k)));
    if (navigator.serviceWorker) await Promise.all((await navigator.serviceWorker.getRegistrations()).map(r => r.unregister()));
  }
}

/** The salt of a locked record, so other encrypted items (mood corrections) reuse the key derived at sign-in. */
export function userSalt(s: Storage, name: string): string | undefined {
  const stored = parse<unknown>(s.getItem(userKey(name)), null);
  return isSealed(stored) ? stored.salt : undefined;
}

interface BackupFile { app: 'MindBalance'; kind: 'backup'; v: 1; exported: string; sealed: Sealed }

/** A mood correction as it travels in a backup: its text readable, but only inside the sealed file. */
type BackupCorrection = Omit<Correction, 'id' | 'user' | 'sealed'>;

/**
 * An encrypted backup file: the person's data (and name) and their mood corrections (opened, from getCorrections)
 * sealed together with the backup passcode.
 */
export async function makeBackup(name: string, data: UserData, passcode: string, corrections: Correction[] = []): Promise<string> {
  const moodCorrections: BackupCorrection[] = corrections.map(({ id: _i, user: _u, sealed: _s, ...c }) => c);
  const file: BackupFile = { app: 'MindBalance', kind: 'backup', v: 1, exported: new Date().toISOString(), sealed: await seal({ name, ...data, moodCorrections }, passcode) };
  return JSON.stringify(file);
}

export class NotABackup extends Error { constructor() { super('This is not a MindBalance backup file.'); } }

/**
 * Restores a backup into the space `name` (replacing it), locked with the backup passcode (the data stays encrypted
 * at rest). Throws NotABackup or WrongPasscode; nothing is written unless the backup opens.
 */
export async function restoreBackup(s: Storage, file: string, passcode: string, name: string): Promise<UserData> {
  const b = parse<Partial<BackupFile>>(file, {});
  if (b.app !== 'MindBalance' || b.kind !== 'backup' || !isSealed(b.sealed)) throw new NotABackup();
  const { name: _old, moodCorrections = [], ...rest } = await open<UserData & { name?: string; moodCorrections?: BackupCorrection[] }>(b.sealed, passcode);
  const data = upgrade(rest);
  // It replaces what is in the space now (the Your data page asks first).
  await db.corrections.where('user').equals(name).delete();
  await saveUser(s, name, data, passcode);
  // The corrections go back encrypted with the same passcode and the new record's salt, like ones made in the app.
  const salt = userSalt(s, name);
  const list = Array.isArray(moodCorrections) ? moodCorrections.filter(c => typeof c?.entryId === 'string' && typeof c.text === 'string') : [];
  const rows = await Promise.all(list.map(async c => ({ ...c, user: name, text: '', sealed: await seal({ text: c.text }, passcode, salt) })));
  if (rows.length) await db.corrections.bulkAdd(rows);
  return data;
}

/** The person's data as a readable JSON file (never the passcode). Not encrypted: the app warns before this. */
export const exportData = (name: string, data: UserData) =>
  JSON.stringify({ app: 'MindBalance', exported: new Date().toISOString(), name, ...data }, null, 1);
