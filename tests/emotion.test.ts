import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import './setup';
import { analyzeJournalEntry, FEELING, score } from '../services/emotion';

const fixture: { text: string; emotion: number[]; moodLogits: number[] }[] =
  JSON.parse(readFileSync(resolve(__dirname, 'fixtures/emotion-parity.json'), 'utf8'));

describe('emotion classifier', () => {
  it('matches the training script (scikit-learn) on 25 val comments', async () => {
    for (const f of fixture) {
      const s = await score(f.text);
      Object.values(s.emotion).forEach((p, i) => expect(p).toBeCloseTo(f.emotion[i], 3));
      s.moodLogits.forEach((z, i) => expect(z).toBeCloseTo(f.moodLogits[i], 3));
    }
  });
  it('reads clear journal entries the right way', async () => {
    const good = await analyzeJournalEntry('Today was amazing. I finally got the job and I am so grateful to everyone who helped me.');
    expect(good.mood).toBe('Positive');
    expect(good.emotions).toContain('grateful');
    const bad = await analyzeJournalEntry('I feel so sad and lonely. I miss my friends and I keep crying at night.');
    expect(bad.mood).toBe('Negative');
    expect(bad.emotions).toContain('sad');
    const scared = await analyzeJournalEntry('I am really scared about the surgery next week. I am nervous and cannot stop worrying.');
    expect(scared.emotions.some(e => ['afraid', 'nervous'].includes(e))).toBe(true);
  });
  it('does not close a reflection that names a hard feeling with "It is lovely to see"', async () => {
    const r = await analyzeJournalEntry('Work was stressful today but a walk with my sister helped me feel calmer.');
    if (r.mood === 'Positive' && r.emotions.some(e => ['disappointed', 'stressed', 'sad', 'nervous', 'afraid'].includes(e))) {
      expect(r.summary).not.toContain('It is lovely to see');
    }
    expect(r.summary).not.toMatch(/disappointed.*It is lovely to see/);
  });
  it('returns the shape the journal shows', async () => {
    const r = await analyzeJournalEntry('Work was fine. I went for a walk after dinner. Tomorrow I have a meeting.');
    expect(Object.keys(r).sort()).toEqual(['emotions', 'mood', 'summary']);
    expect(['Positive', 'Neutral', 'Negative']).toContain(r.mood);
    expect(r.emotions.length).toBeLessThanOrEqual(5);
    r.emotions.forEach(e => expect(Object.values(FEELING)).toContain(e));
    expect(r.summary.length).toBeGreaterThan(20);
    expect(r.summary).toMatch(/What stood out most: "/);
  });
});

describe('feeling words', () => {
  it('shows the words people use about themselves, unless negated', async () => {
    const { feelingWords, adjustMood } = await import('../services/emotion');
    expect(feelingWords('I feel so overwhelmed and exhausted, but grateful for my sister.')).toEqual(['overwhelmed', 'exhausted', 'grateful']);
    expect(feelingWords("I'm not anxious anymore")).toEqual([]);
    expect(adjustMood('Neutral', ['stressed', 'tired'])).toBe('Negative');
    expect(adjustMood('Positive', ['stressed'])).toBe('Positive');
  });
});
