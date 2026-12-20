// Mood corrections, stored on this device (IndexedDB via Dexie). When someone changes the mood the app gave a
// journal entry, the entry text, what the app said and what the person chose are kept here. Settings can export
// them as readable JSON (after a warning that the file is not encrypted) for retraining: ml/train.py --feedback <file>.
// With a passcode, the entry text is stored encrypted (`sealed`, same AES-GCM lock as the rest of the data) and
// `text` is left empty; it is only decrypted for the person's own export.
import Dexie, { type Table } from 'dexie';
import type { Mood } from '../types';
import { open, seal, type Sealed } from './vault';

/** The passcode, and the salt of the person's record so the key derived at sign-in is reused. */
export interface Lock { passcode: string; salt?: string }

export interface Correction {
  id?: number;
  entryId: string;
  user: string;
  text: string;
  predictedMood: Mood;
  predictedEmotions: string[];
  correctedMood: Mood;
  at: string;
  sealed?: Sealed; // { text } encrypted, when the passcode lock is on
}

class FeedbackDB extends Dexie {
  corrections!: Table<Correction, number>;
  constructor() {
    super('mindbalance');
    this.version(1).stores({ corrections: '++id, entryId, user' });
  }
}

export const db = new FeedbackDB();

/** Saves (or replaces) the correction for an entry. Choosing the app's own answer again removes it. */
export async function recordMoodCorrection(c: Omit<Correction, 'id' | 'at' | 'sealed'>, lock?: Lock | null): Promise<void> {
  const row: Omit<Correction, 'id'> = lock
    ? { ...c, text: '', sealed: await seal({ text: c.text }, lock.passcode, lock.salt), at: new Date().toISOString() }
    : { ...c, at: new Date().toISOString() };
  await db.transaction('rw', db.corrections, async () => {
    await db.corrections.where('entryId').equals(c.entryId).delete();
    if (c.correctedMood !== c.predictedMood) await db.corrections.add(row);
  });
}

/** A person's corrections. With their passcode, encrypted text is opened; without it, it stays empty. */
export async function getCorrections(user?: string, lock?: Lock | null): Promise<Correction[]> {
  const rows = user ? await db.corrections.where('user').equals(user).toArray() : await db.corrections.toArray();
  return Promise.all(rows.map(async ({ sealed, ...r }) => (sealed && lock ? { ...r, text: (await open<{ text: string }>(sealed, lock.passcode)).text } : r)));
}

export async function exportCorrections(user?: string, lock?: Lock | null): Promise<string> {
  return JSON.stringify(await getCorrections(user, lock), null, 1);
}

/**
 * Re-encrypts a person's correction text when the passcode is turned on, changed or turned off (`from` and `to`
 * are the old and new lock, null for none). With `toUser`, they also move to that space (older named spaces -> guest).
 */
export async function rekeyCorrections(user: string, from: Lock | null, to: Lock | null, toUser = user): Promise<void> {
  const rows = await db.corrections.where('user').equals(user).toArray();
  for (const r of rows) {
    const text = r.sealed ? (from ? (await open<{ text: string }>(r.sealed, from.passcode)).text : '') : r.text;
    const next = to ? { text: '', sealed: await seal({ text }, to.passcode, to.salt) } : { text, sealed: undefined };
    await db.corrections.update(r.id!, { ...next, user: toUser });
  }
}

/** Deletes every correction for a person (used by "Delete my account"). */
export async function deleteCorrections(user: string): Promise<void> {
  await db.corrections.where('user').equals(user).delete();
}
