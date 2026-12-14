// "Try with sample data": three weeks of made-up logs so someone can see what Progress looks like before they have
// their own. Never added automatically. Every sample entry has `sample: true`; screens that show it say so, and
// "Remove sample data" deletes exactly those entries.
import type { LogEntry, Mood, MoodLevel } from '../types';

const JOURNAL = [
  { text: 'Sample entry: a slow morning, then a good walk at lunch.', mood: 'Positive' as Mood, emotions: ['calm', 'grateful'] },
  { text: 'Sample entry: a busy day and I felt stretched thin by the evening.', mood: 'Negative' as Mood, emotions: ['stressed', 'tired'] },
  { text: 'Sample entry: nothing special happened. I cooked and read for a while.', mood: 'Neutral' as Mood, emotions: ['reflective'] },
];

const toMood = (l: MoodLevel): Mood => (l >= 4 ? 'Positive' : l === 3 ? 'Neutral' : 'Negative');

export function sampleEntries(today = new Date(), days = 21): LogEntry[] {
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // fixed sequence: the same sample every time
  const out: LogEntry[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    d.setHours(20, 0, 0, 0);
    const sleep = Math.round((5.5 + rand() * 3) * 2) / 2;
    const practiced = rand() < 0.45;
    const level = Math.min(5, Math.max(1, Math.round(2 + rand() * 1.5 + (sleep >= 7 ? 0.8 : 0) + (practiced ? 0.6 : 0)))) as MoodLevel;
    const iso = (h: number) => { const x = new Date(d); x.setHours(h); return x.toISOString(); };
    out.push({ id: `sample-l-${i}`, date: iso(8), type: 'lifestyle', sleep, activity: 1 + Math.floor(rand() * 5), stress: 1 + Math.floor(rand() * 5), sample: true });
    if (practiced) {
      const breathing = rand() < 0.5;
      const before = Math.min(4, Math.max(1, level - 1)) as MoodLevel; // made-up before and after ratings, so the suggestions have something to show
      out.push({ id: `sample-p-${i}`, date: iso(12), type: 'practice', kind: breathing ? 'breathing' : 'meditation', session: breathing ? undefined : 'Body scan',
        minutes: 3 + Math.floor(rand() * 6), before, after: Math.min(5, before + (rand() < 0.7 ? 1 : 0)) as MoodLevel, sample: true });
    }
    out.push({ id: `sample-m-${i}`, date: iso(19), type: 'mood', mood: toMood(level), moodIcon: '', level, sample: true });
    if (i % 3 === 0) {
      const j = JOURNAL[i % JOURNAL.length];
      out.push({ id: `sample-j-${i}`, date: iso(21), type: 'journal', text: j.text, summary: 'This is a sample entry made by "Try with sample data".', mood: j.mood, emotions: j.emotions, sample: true });
    }
  }
  return out.reverse(); // newest first, like real entries
}

export const withoutSample = (entries: LogEntry[]) => entries.filter(e => !e.sample);
export const hasSample = (entries: LogEntry[]) => entries.some(e => e.sample);
