import { describe, expect, it } from 'vitest';
import {
  activeStreak, basedOn, compare, confidenceFor, dayKey, daysNeededForChart, habitStreak, lastDays, logsNeededForInsights, longestRun, moodScore,
  personalInsights, practiceMinutesThisWeek, streaks, todayOverview,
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

describe('insight maths', () => {
  it('compares two groups only with enough data on each side and a clear gap', () => {
    expect(compare([5, 5, 4], [3, 3, 3, 3, 3])).toEqual({ withAvg: 4.7, withoutAvg: 3, gap: expect.closeTo(1.667, 3) });
    expect(compare([5, 5], [3, 3, 3, 3, 3, 3])).toBeNull(); // only 2 on one side
    expect(compare([5, 5, 5], [3, 3, 3])).toBeNull(); // 6 in all, under 8
    expect(compare([4, 4, 4, 4], [3.8, 3.8, 3.8, 3.8])).toBeNull(); // gap 0.2
    expect(compare([2, 2, 2, 2], [4, 4, 4, 4])).toMatchObject({ gap: -2 }); // worse is reported too
  });

  it('labels confidence by how much data there is', () => {
    expect([8, 13, 14, 29, 30].map(confidenceFor)).toEqual(['early', 'early', 'moderate', 'moderate', 'clearer']);
  });

  it('counts the longest run of days', () => {
    expect(longestRun(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05', '2026-12-06'])).toBe(3);
    expect(longestRun(['2026-12-31', '2027-01-01', '2026-12-31'])).toBe(2);
    expect(longestRun([])).toBe(0);
  });
});

describe('personal insights', () => {
  it('shows nothing before 8 mood logs, and says how many more are needed', () => {
    const es = [practice(0), practice(1), practice(2), check(0, 5), check(1, 5), check(2, 5), check(3, 2), check(4, 2)];
    expect(personalInsights(es, [])).toEqual([]);
    expect(logsNeededForInsights(es)).toBe(3);
  });

  it('finds what goes with better days, with the numbers and how much data it rests on', () => {
    // Practice on 4 days with mood 5; 4 days without at mood 3.
    const es = [0, 1, 2, 3].flatMap(d => [practice(d), check(d, 5)]).concat([4, 5, 6, 7].map(d => check(d, 3)));
    const [top] = personalInsights(es, []);
    expect(top).toMatchObject({ id: 'practice', direction: 'better', withAvg: 5, withoutAvg: 3, withN: 4, withoutN: 4, unit: 'days', confidence: 'early' });
    expect(top.text).toBe('On days with a breathing or meditation session, your mood was 5 on average, against 3 on other days.');
    expect(basedOn(top)).toBe('Based on 8 days');
    // Every session was breathing, so the same comparison is not repeated under "guided breathing".
    expect(personalInsights(es, []).filter(i => i.kind === 'activity')).toHaveLength(1);
  });

  it('reports what goes with worse mood: little sleep, a feeling and a journal theme', () => {
    const es: LogEntry[] = [];
    for (let d = 0; d < 8; d++) {
      const low = d % 2 === 0;
      es.push(life(d, low ? 5 : 8));
      es.push({ ...check(d, low ? 2 : 4), feelings: low ? ['Anxious'] : ['Calm'], note: low ? 'stressful day at work' : 'quiet evening' } as LogEntry);
    }
    const found = personalInsights(es, []);
    const byId = (id: string) => found.find(i => i.id === id);
    expect(byId('sleep-6')).toMatchObject({ direction: 'worse', withAvg: 2, withoutAvg: 4 });
    expect(byId('sleep-7')).toMatchObject({ direction: 'better', withAvg: 4, withoutAvg: 2 });
    expect(byId('feeling:anxious')).toMatchObject({ direction: 'worse', unit: 'mood logs', withN: 4, withoutN: 4 });
    expect(byId('theme:work')!.text).toBe('When you wrote about work, your mood was 2 on average, against 4 otherwise.');
  });

  it('only compares habit days from the day the habit started, and finds time-of-day patterns', () => {
    const k = (d: number) => dayKey(at(d));
    const habit = { id: 'w', name: 'Walk', days: [k(1), k(3), k(5), k(7)] };
    // Mornings (9:00) at 5, evenings (20:00) at 2, plus older days before the habit existed.
    const es = [0, 1, 2, 3, 4, 5, 6, 7].map(d => check(d, d % 2 === 0 ? 5 : 2, d % 2 === 0 ? 9 : 20)).concat([20, 21, 22].map(d => check(d, 5, 9)));
    const found = personalInsights(es, [habit]);
    expect(found.find(i => i.id === 'habit:w')).toMatchObject({ withN: 4, withoutN: 4, withAvg: 2, withoutAvg: 5, direction: 'worse' });
    expect(found.find(i => i.id === 'time:morning')).toMatchObject({ direction: 'better', withN: 7, withoutN: 4 });
  });

  it('says when sample entries were counted', () => {
    const es = [0, 1, 2, 3].flatMap(d => [practice(d), check(d, 5)]).concat([4, 5, 6, 7].map(d => check(d, 3)));
    expect(basedOn(personalInsights(es, [])[0])).toBe('Based on 8 days');
    const withSample = [...es, { ...check(20, 3), sample: true }];
    const [top] = personalInsights(withSample, []);
    expect(top.sample).toBe(true);
    expect(basedOn(top)).toBe('Based on 9 days, includes sample data');
  });

  it('ignores small differences', () => {
    const es = Array.from({ length: 12 }, (_, d) => check(d, 3)).concat([practice(0), practice(1), practice(2)]);
    expect(personalInsights(es, [])).toEqual([]);
  });

  it('works out streaks', () => {
    const k = (d: number) => dayKey(at(d));
    const s = streaks([check(0, 3), practice(1), check(2, 3), check(5, 3), check(6, 3), check(7, 3), check(8, 3)], [{ id: 'h', name: 'Read', days: [k(0), k(1)] }], TODAY);
    expect(s).toEqual({ current: 3, longest: 4, checkIn: 1, bestHabit: { name: 'Read', days: 2 } });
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
