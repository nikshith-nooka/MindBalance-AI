// Accounts on this device. Each person's data (entries, habits, answers) is one record in localStorage, stored as
// plain JSON or, with a passcode, as AES-GCM ciphertext (services/vault.ts). There is no server: an account is a
// name on this browser, and clearing the browser's site data deletes it.
//
// Storage format, version 2:
//   mindbalance:accounts      [{ name, locked }]
//   mindbalance:user:<name>   UserData, or a sealed UserData when locked
// Version 1 (before this file) kept only `logEntries_<name>`; signIn() moves it into version 2 and removes it.
import type { Profile, TodaySection, UserData } from '../types';
import { isSealed, open, seal, WrongPasscode } from './vault';

export { WrongPasscode };

export interface Account { name: string; locked: boolean }
export type AccountStatus = 'new' | 'open' | 'locked' | 'legacy';

const INDEX = 'mindbalance:accounts';
const userKey = (name: string) => `mindbalance:user:${name}`;
const legacyKey = (name: string) => `logEntries_${name}`;

export const TODAY_SECTIONS: TodaySection[] = ['checkin', 'week', 'suggestions', 'actions', 'habits', 'lifestyle', 'recent'];
export const DEFAULT_PROFILE: Profile = {
  goals: [], companion: 'Listener', reminder: null, journalStyle: 'prompt', onboarding: null, favourites: [], recent: [],
  topicVotes: {}, layout: { order: TODAY_SECTIONS, hidden: [] },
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
 * starts locked. `created` is true for a brand-new account (it then gets the welcome questions).
 */
export async function signIn(s: Storage, name: string, passcode?: string): Promise<{ data: UserData; created: boolean }> {
  const status = accountStatus(s, name);
  if (status === 'locked') {
    const stored = parse<unknown>(s.getItem(userKey(name)), null);
    if (!passcode || !isSealed(stored)) throw new WrongPasscode();
    return { data: upgrade(await open<UserData>(stored, passcode)), created: false };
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
    const old = parse<unknown>(s.getItem(userKey(name)), null);
    s.setItem(userKey(name), JSON.stringify(await seal(data, passcode, isSealed(old) ? old.salt : undefined)));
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
  s.setItem(INDEX, JSON.stringify(listAccounts(s).filter(a => a.name !== name)));
}

/** The salt of a locked record, so other encrypted items (mood corrections) reuse the key derived at sign-in. */
export function userSalt(s: Storage, name: string): string | undefined {
  const stored = parse<unknown>(s.getItem(userKey(name)), null);
  return isSealed(stored) ? stored.salt : undefined;
}

/** The person's data as a readable JSON file (never the passcode). */
export const exportData = (name: string, data: UserData) =>
  JSON.stringify({ app: 'MindBalance', exported: new Date().toISOString(), name, ...data }, null, 1);
