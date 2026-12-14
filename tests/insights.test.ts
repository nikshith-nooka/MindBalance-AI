import { describe, expect, it } from 'vitest';
import {
  activeStreak, bestWeekday, dayKey, daysNeededForChart, habitStreak, impacts, lastDays, moodScore, practiceMinutesThisWeek, todayOverview,
} from '../services/insights';
import { hasSample, sampleEntries, withoutSample } from '../services/sample';
import type { LogEntry, MoodLevel } from '../types';

const TODAY = new Date(2026, 11, 14, 18, 0); // Monday 14 December 2026, local time
const at = (daysAgo: number, hour = 12) => { const d = new Date(TODAY); d.setDate(d.getDate() - daysAgo); d.setHours(hour); return d.toISOString(); };
let n = 0;
const check = (daysAgo: number, level: MoodLevel, hour = 12): LogEntry =>
  ({ id: `m${n++}`, date: at(daysAgo, hour), type: 'mood', mood: level >= 4 ? 'Positive' : level === 3 ? 'Neutral' : 'Negative', moodIcon: '', level });
const practice = (daysAgo: number, minutes = 5): LogEntry => ({ id: `p${n++}`, date: at(daysAgo), type: 'practice', kind: 'breathing', minutes });
const life = (daysAgo: number, sleep: number, activity = 3): LogEntry => ({ id: `l${n++}`, date: at(daysAgo, 8), type: 'lifestyle', sleep, activity, stress: 3 });

describe('mood numbers', () => {
  it('uses the check-in level, or 2/3/4 for older check-ins and journal entries', () => {
    expect(moodScore(check(0, 5))).toBe(5);
    expect(moodScore({ id: 'x', date: at(0), type: 'mood', mood: 'Negative', moodIcon: '😢' })).toBe(2);
    expect(moodScore({ id: 'j', date: at(0), type: 'journal', text: '', summary: '', mood: 'Neutral', emotions: [] })).toBe(3);
    expect(moodScore(practice(0))).toBeNull();
  });

  it('averages each day and leaves days without logs empty', () => {
    const days = lastDays([check(0, 4), check(0, 5, 9), check(2, 1)], 7, TODAY);
    expect(days.map(d => d.score)).toEqual([null, null, null, null, 1, null, 4.5]);
    expect(days[6]).toMatchObject({ date: dayKey(TODAY), label: 'Mon', count: 2 });
    expect(days[4].label).toBe('Sat');
  });

  it('needs moods on 3 different days before the chart shows', () => {
    expect(daysNeededForChart([])).toBe(3);
    expect(daysNeededForChart([check(0, 3), check(0, 4)])).toBe(2);
    expect(daysNeededForChart([check(0, 3), check(1, 4), check(5, 2)])).toBe(0);
  });
});

describe('streaks and today', () => {
  it('counts days in a row up to today, allowing today to be empty', () => {
    expect(activeStreak([check(0, 3), practice(1), life(2, 7), check(4, 3)], TODAY)).toBe(3);
    expect(activeStreak([check(1, 3), check(2, 3)], TODAY)).toBe(2);
    expect(activeStreak([check(2, 3)], TODAY)).toBe(0);
  });

  it('counts habit streaks the same way', () => {
    const k = (d: number) => dayKey(at(d));
    expect(habitStreak({ id: 'h', name: 'Walk', days: [k(0), k(1), k(2), k(4)] }, TODAY)).toBe(3);
    expect(habitStreak({ id: 'h', name: 'Walk', days: [k(1)] }, TODAY)).toBe(1);
  });

  it('sums today', () => {
    const habits = [{ id: 'a', name: 'A', days: [dayKey(TODAY)] }, { id: 'b', name: 'B', days: [] }];
    expect(todayOverview([check(0, 3), practice(0, 4), practice(0, 2), practice(1, 9)], habits, TODAY))
      .toEqual({ moods: 1, journal: 0, practiceMinutes: 6, habitsDone: 1, habitsTotal: 2 });
    expect(practiceMinutesThisWeek([practice(0, 4), practice(6, 3), practice(7, 10)], TODAY)).toBe(7);
  });
});

describe('patterns', () => {
  it('says how many more logs the weekday insight needs', () => {
    expect(bestWeekday([check(0, 3), check(1, 3)])).toEqual({ needed: 8 });
  });

  it('finds the best weekday only when it clearly stands out', () => {
    // Sundays (1 and 8 days ago) at 5, every other day at 3.
    const es = [check(1, 5), check(8, 5), ...[0, 2, 3, 4, 5, 6, 7, 9, 10].map(d => check(d, 3))];
    expect(bestWeekday(es)).toEqual({ weekday: 'Sunday', average: 5, overall: 3.4, logs: 2 });
    expect(bestWeekday(Array.from({ length: 12 }, (_, d) => check(d, 3)))).toEqual({ needed: 0 });
  });

  it('reports what goes with better days, with the numbers behind it', () => {
    // Practice on 3 days with mood 4.5; no practice on 3 days with mood 3.
    const es = [practice(0), practice(1), practice(2), check(0, 4), check(0, 5), check(1, 5), check(1, 4), check(2, 4), check(2, 5), check(3, 3), check(4, 3), check(5, 3)];
    expect(impacts(es, [])).toEqual([{ label: 'a breathing or meditation session', withAvg: 4.5, withoutAvg: 3, withDays: 3, withoutDays: 3 }]);
  });

  it('ignores small differences and too few days, and only compares days that have a sleep log', () => {
    expect(impacts([practice(0), check(0, 4), check(1, 4), check(2, 3)], [])).toEqual([]); // 1 day with practice
    const sleepy = [life(0, 8), life(1, 8), life(2, 5), life(3, 5), check(0, 5), check(1, 5), check(2, 2), check(3, 2), check(4, 1), check(5, 1)];
    const [sleep] = impacts(sleepy, []);
    expect(sleep).toMatchObject({ label: '7 or more hours of sleep', withAvg: 5, withoutAvg: 2, withDays: 2, withoutDays: 2 });
  });
});

describe('sample data', () => {
  it('is labelled, the same every time, and removable', () => {
    const a = sampleEntries(TODAY), b = sampleEntries(TODAY);
    expect(a).toEqual(b);
    expect(a.length).toBeGreaterThan(40);
    expect(a.every(e => e.sample)).toBe(true);
    expect(daysNeededForChart(a)).toBe(0);
    const mine = check(0, 3);
    expect(withoutSample([mine, ...a])).toEqual([mine]);
    expect(hasSample([mine])).toBe(false);
  });
});
