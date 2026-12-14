import { describe, expect, it } from 'vitest';
import { practiceChanges, suggestions } from '../services/suggest';
import { DEFAULT_PROFILE } from '../services/accounts';
import { dayKey } from '../services/insights';
import type { LogEntry, MoodLevel, Profile } from '../types';

const TODAY = new Date(2026, 11, 14, 18, 0);
const at = (daysAgo: number, hour = 12) => { const d = new Date(TODAY); d.setDate(d.getDate() - daysAgo); d.setHours(hour); return d.toISOString(); };
let n = 0;
const session = (kind: 'breathing' | 'meditation', before?: MoodLevel, after?: MoodLevel, title?: string): LogEntry =>
  ({ id: `p${n++}`, date: at(0), type: 'practice', kind, minutes: 3, session: title, before, after });
const check = (daysAgo: number, level: MoodLevel): LogEntry =>
  ({ id: `m${n++}`, date: at(daysAgo), type: 'mood', mood: level >= 4 ? 'Positive' : level === 3 ? 'Neutral' : 'Negative', moodIcon: '', level });
const profile = (p: Partial<Profile> = {}): Profile => ({ ...DEFAULT_PROFILE, ...p });

describe('things that seemed to help you', () => {
  it('averages before-to-after change per practice, from sessions rated both times', () => {
    const changes = practiceChanges([session('breathing', 2, 4), session('breathing', 3, 3), session('breathing', 3), session('meditation', 2, 3, 'Body scan')]);
    expect(changes).toEqual([
      { key: 'breathing', kind: 'breathing', title: 'Guided breathing', change: 1, n: 2 },
      { key: 'meditation:Body scan', kind: 'meditation', title: 'Body scan', change: 1, n: 1 },
    ]);
  });

  it('ranks by the person\'s own results once a practice has 2 rated sessions, and says why', () => {
    const es = [session('breathing', 2, 3), session('breathing', 2, 3), session('meditation', 2, 5, 'Body scan'), session('meditation', 2, 4, 'Body scan')];
    const s = suggestions(es, [], profile({ goals: ['focus'] }));
    expect(s.source).toBe('yours');
    expect(s.items.map(i => i.id)).toEqual(['meditation:body-scan', 'breathing']);
    expect(s.items[0].why).toBe('Your mood went +2.5 on average from before to after, over 2 sessions you rated.');
    expect(s.note).toMatch(/does not prove/);
  });

  it('includes habits that went with better days', () => {
    const k = (d: number) => dayKey(at(d));
    const es = [0, 1, 2, 3, 4, 5, 6, 7].map(d => check(d, d % 2 ? 5 : 2));
    const s = suggestions(es, [{ id: 'w', name: 'Walk', days: [k(1), k(3), k(5), k(7)] }], profile());
    expect(s.items[0]).toMatchObject({ kind: 'habit', title: 'Walk', why: 'Mood 5 on days you did it, against 2 on other days (8 days).' });
  });

  it('falls back to the onboarding goals, and says so', () => {
    const s = suggestions([session('breathing', 2, 4)], [], profile({ goals: ['sleep', 'stress'] })); // one rated session is not enough
    expect(s.source).toBe('goals');
    expect(s.items.map(i => i.title)).toEqual(['Body scan', 'Guided breathing']);
    expect(s.note).toMatch(/^Based on the goals you picked \(sleep, stress or worry\)/);
    expect(suggestions([], [], profile()).source).toBe('start');
  });

  it('never suggests something that went with feeling worse', () => {
    const s = suggestions([session('breathing', 4, 2), session('breathing', 4, 3)], [], profile());
    expect(s.source).toBe('start');
  });
});

describe('sample data is never shown as the person\'s own results', () => {
  it('labels suggestions "sample" when any sample entry is present', () => {
    const mine = [session('breathing', 2, 4), session('breathing', 2, 4)];
    expect(suggestions(mine, [], profile()).source).toBe('yours');
    const s = suggestions([...mine, { ...check(3, 4), sample: true }], [], profile());
    expect(s.source).toBe('sample');
    expect(s.note).toMatch(/Turn off sample data/);
  });
});
