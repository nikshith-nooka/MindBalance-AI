import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { exportCorrections, getCorrections, recordMoodCorrection } from '../services/feedback';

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
