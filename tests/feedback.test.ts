import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { db, exportCorrections, getCorrections, recordMoodCorrection, rekeyCorrections } from '../services/feedback';

describe('mood feedback', () => {
  it('stores one correction per entry, drops it when set back, and exports JSON', async () => {
    const base = { entryId: 'e1', user: 'Alex', text: 'Long day but okay.', predictedMood: 'Negative' as const, predictedEmotions: ['sad'] };
    await recordMoodCorrection({ ...base, correctedMood: 'Neutral' });
    await recordMoodCorrection({ ...base, correctedMood: 'Positive' });
    expect((await getCorrections('Alex')).map(c => c.correctedMood)).toEqual(['Positive']);
    const exported = JSON.parse(await exportCorrections('Alex'));
    expect(exported[0]).toMatchObject({ text: 'Long day but okay.', correctedMood: 'Positive' });
    await recordMoodCorrection({ ...base, correctedMood: 'Negative' });
    expect(await getCorrections('Alex')).toHaveLength(0);
  });
});

describe('mood corrections with the passcode lock', () => {
  const base = { entryId: 'e2', user: 'Rae', text: 'A secret about my sister.', predictedMood: 'Neutral' as const, predictedEmotions: [], correctedMood: 'Negative' as const };
  const lock = { passcode: 'correct horse' };

  it('stores the text encrypted, opens it only with the passcode, and re-keys when the passcode changes or is removed', async () => {
    await recordMoodCorrection(base, lock);
    const [stored] = await db.corrections.where('user').equals('Rae').toArray();
    expect(stored.text).toBe('');
    expect(JSON.stringify(stored)).not.toContain('secret');
    expect((await getCorrections('Rae'))[0].text).toBe(''); // without the passcode
    expect((await getCorrections('Rae', lock))[0]).toMatchObject({ text: base.text, correctedMood: 'Negative' });
    expect(JSON.parse(await exportCorrections('Rae', lock))[0].sealed).toBeUndefined();

    const next = { passcode: 'new passcode' };
    await rekeyCorrections('Rae', lock, next);
    await expect(getCorrections('Rae', lock)).rejects.toThrow();
    expect((await getCorrections('Rae', next))[0].text).toBe(base.text);

    await rekeyCorrections('Rae', next, null);
    const [plain] = await db.corrections.where('user').equals('Rae').toArray();
    expect(plain).toMatchObject({ text: base.text });
    expect(plain.sealed).toBeUndefined();
  });

  it('encrypts existing plain corrections when the lock is turned on', async () => {
    await recordMoodCorrection({ ...base, entryId: 'e3', user: 'Kim' });
    await rekeyCorrections('Kim', null, lock);
    const [stored] = await db.corrections.where('user').equals('Kim').toArray();
    expect(JSON.stringify(stored)).not.toContain('secret');
    expect((await getCorrections('Kim', lock))[0].text).toBe(base.text);
  });
});
