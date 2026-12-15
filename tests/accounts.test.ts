import { describe, expect, it } from 'vitest';
import { accountStatus, deleteAccount, exportData, listAccounts, saveUser, signIn, WrongPasscode } from '../services/accounts';
import type { LogEntry } from '../types';

class MemoryStorage implements Storage {
  private m = new Map<string, string>();
  get length() { return this.m.size; }
  clear() { this.m.clear(); }
  getItem(k: string) { return this.m.has(k) ? this.m.get(k)! : null; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  removeItem(k: string) { this.m.delete(k); }
  setItem(k: string, v: string) { this.m.set(k, String(v)); }
}

const v1: LogEntry[] = [
  { id: '2026-12-01T10:00:00.000Z', date: '2026-12-01T10:00:00.000Z', type: 'mood', mood: 'Positive', moodIcon: '😊' },
  { id: '2026-11-30T21:00:00.000Z', date: '2026-11-30T21:00:00.000Z', type: 'journal', text: 'A long walk by the sea.', summary: 'Calm.', mood: 'Positive', emotions: ['calm'] },
];

describe('accounts and storage', () => {
  it('moves version 1 entries into the new record and removes the old key', async () => {
    const s = new MemoryStorage();
    s.setItem('logEntries_Sam', JSON.stringify(v1));
    expect(accountStatus(s, 'Sam')).toBe('legacy');
    const { data, created } = await signIn(s, 'Sam');
    expect(created).toBe(false);
    expect(data.entries).toEqual(v1);
    expect(data.profile.onboarding).toBe('skipped');
    expect(s.getItem('logEntries_Sam')).toBeNull();
    expect(JSON.parse(s.getItem('mindbalance:user:Sam')!).entries).toEqual(v1);
    expect(accountStatus(s, 'Sam')).toBe('open');
  });

  it('creates a new account and keeps changes across sign-ins (a reload)', async () => {
    const s = new MemoryStorage();
    const first = await signIn(s, 'Ana');
    expect(first.created).toBe(true);
    await saveUser(s, 'Ana', { ...first.data, entries: v1 }, null);
    const again = await signIn(s, 'Ana');
    expect(again.created).toBe(false);
    expect(again.data.entries).toEqual(v1);
  });

  it('a locked account is ciphertext at rest and needs its passcode', async () => {
    const s = new MemoryStorage();
    const { data } = await signIn(s, 'Lee', 'pass-123456');
    await saveUser(s, 'Lee', { ...data, entries: v1 }, 'pass-123456');
    const raw = s.getItem('mindbalance:user:Lee')!;
    expect(raw).not.toMatch(/"entries"|"journal"/); // quoted JSON never appears in base64 ciphertext by chance
    expect(listAccounts(s)).toEqual([{ name: 'Lee', locked: true }]);
    await expect(signIn(s, 'Lee')).rejects.toBeInstanceOf(WrongPasscode);
    await expect(signIn(s, 'Lee', 'nope-nope')).rejects.toBeInstanceOf(WrongPasscode);
    expect((await signIn(s, 'Lee', 'pass-123456')).data.entries).toEqual(v1);
  });

  it('turning the lock on and off rewrites the record', async () => {
    const s = new MemoryStorage();
    const { data } = await signIn(s, 'Kim');
    const withText = { ...data, entries: v1 };
    await saveUser(s, 'Kim', withText, 'pass-123456');
    expect(s.getItem('mindbalance:user:Kim')).not.toMatch(/sea/);
    await saveUser(s, 'Kim', withText, null);
    expect(s.getItem('mindbalance:user:Kim')).toMatch(/sea/);
    expect(accountStatus(s, 'Kim')).toBe('open');
  });

  it('saves in order, so a slow encrypted save never overwrites a newer one', async () => {
    const s = new MemoryStorage();
    const { data } = await signIn(s, 'Ord', 'pass-123456');
    const saves = [1, 2, 3].map(n => saveUser(s, 'Ord', { ...data, habits: [{ id: String(n), name: `h${n}`, days: [] }] }, 'pass-123456'));
    await Promise.all(saves);
    expect((await signIn(s, 'Ord', 'pass-123456')).data.habits[0].name).toBe('h3');
  });

  it('fills in fields that older records do not have', async () => {
    const s = new MemoryStorage();
    s.setItem('mindbalance:accounts', JSON.stringify([{ name: 'Old', locked: false }]));
    s.setItem('mindbalance:user:Old', JSON.stringify({ version: 2, entries: v1 }));
    const { data } = await signIn(s, 'Old');
    expect(data.habits).toEqual([]);
    expect(data.profile.companion).toBe('Listener');
  });

  it('deletes an account completely and exports without secrets', async () => {
    const s = new MemoryStorage();
    const { data } = await signIn(s, 'Del', 'pass-123456');
    const exported = JSON.parse(exportData('Del', { ...data, entries: v1 }));
    expect(exported.entries).toEqual(v1);
    expect(JSON.stringify(exported)).not.toMatch(/pass-123456|salt/);
    await deleteAccount(s, 'Del');
    expect(s.getItem('mindbalance:user:Del')).toBeNull();
    expect(listAccounts(s)).toEqual([]);
    expect(accountStatus(s, 'Del')).toBe('new');
  });
});
