// Mood corrections, stored on this device (IndexedDB via Dexie). When someone changes the mood the app gave a
// journal entry, the entry text, what the app said and what the person chose are kept here. "Download my
// feedback" on the Insights page exports them as JSON for retraining: ml/train.py --feedback <file>.
import Dexie, { type Table } from 'dexie';
import type { Mood } from '../types';

export interface Correction {
  id?: number;
  entryId: string;
  user: string;
  text: string;
  predictedMood: Mood;
  predictedEmotions: string[];
  correctedMood: Mood;
  at: string;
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
export async function recordMoodCorrection(c: Omit<Correction, 'id' | 'at'>): Promise<void> {
  await db.transaction('rw', db.corrections, async () => {
    await db.corrections.where('entryId').equals(c.entryId).delete();
    if (c.correctedMood !== c.predictedMood) await db.corrections.add({ ...c, at: new Date().toISOString() });
  });
}

export async function getCorrections(user?: string): Promise<Correction[]> {
  return user ? db.corrections.where('user').equals(user).toArray() : db.corrections.toArray();
}

export async function exportCorrections(user?: string): Promise<string> {
  return JSON.stringify(await getCorrections(user), null, 1);
}

/** Deletes every correction for a person (used by "Delete my account"). */
export async function deleteCorrections(user: string): Promise<void> {
  await db.corrections.where('user').equals(user).delete();
}

/**
 * Removes the entry text from a person's corrections. Used when they turn on the passcode lock: corrections live
 * in IndexedDB outside the encrypted record, so a locked account keeps only the moods, never the words.
 */
export async function stripCorrectionText(user: string): Promise<void> {
  await db.corrections.where('user').equals(user).modify({ text: '' });
}
