// Numbers for the Today and Progress screens, all computed from the person's own logs. Nothing here is estimated or
// filled in: a day without a log has no value, and a pattern is only shown when there is enough data behind it.
import type { Habit, LogEntry, Mood } from '../types';

/** Local calendar date, YYYY-MM-DD. */
export const dayKey = (d: Date | string) => {
  const x = typeof d === 'string' ? new Date(d) : d;
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

const FROM_MOOD: Record<Mood, number> = { Positive: 4, Neutral: 3, Negative: 2 };
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Mood on a 1-5 scale: the check-in level, or the mood of a journal entry or older check-in (low 2, okay 3, good 4). */
export function moodScore(e: LogEntry): number | null {
  if (e.type === 'mood') return e.level ?? FROM_MOOD[e.mood];
  if (e.type === 'journal') return FROM_MOOD[e.mood];
  return null;
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const round1 = (x: number) => Math.round(x * 10) / 10;

/** Average mood per local day. */
export function moodByDay(entries: LogEntry[]): Map<string, number> {
  const days = new Map<string, number[]>();
  for (const e of entries) {
    const s = moodScore(e);
    if (s !== null) days.set(dayKey(e.date), [...(days.get(dayKey(e.date)) ?? []), s]);
  }
  return new Map([...days].map(([d, xs]) => [d, mean(xs)]));
}

export interface DayPoint { date: string; label: string; score: number | null; count: number }

/** The last `n` days ending today, oldest first; days without a mood log have score null. */
export function lastDays(entries: LogEntry[], n: number, today = new Date()): DayPoint[] {
  const byDay = moodByDay(entries);
  const counts = new Map<string, number>();
  entries.forEach(e => { if (moodScore(e) !== null) counts.set(dayKey(e.date), (counts.get(dayKey(e.date)) ?? 0) + 1); });
  return Array.from({ length: n }, (_, i) => {
    const d = addDays(today, i - n + 1);
    const k = dayKey(d);
    return { date: k, label: WEEKDAYS[d.getDay()].slice(0, 3), score: byDay.has(k) ? round1(byDay.get(k)!) : null, count: counts.get(k) ?? 0 };
  });
}

/** Days in a row, up to today, with any check-in, journal entry, lifestyle log or practice. Today may still be empty. */
export function activeStreak(entries: LogEntry[], today = new Date()): number {
  const days = new Set(entries.map(e => dayKey(e.date)));
  let d = days.has(dayKey(today)) ? today : addDays(today, -1);
  let n = 0;
  while (days.has(dayKey(d))) { n++; d = addDays(d, -1); }
  return n;
}

/** Days in a row a habit was done, up to today (today may still be open). */
export function habitStreak(habit: Habit, today = new Date()): number {
  const days = new Set(habit.days);
  let d = days.has(dayKey(today)) ? today : addDays(today, -1);
  let n = 0;
  while (days.has(dayKey(d))) { n++; d = addDays(d, -1); }
  return n;
}

export interface Overview { moods: number; journal: number; practiceMinutes: number; habitsDone: number; habitsTotal: number }

export function todayOverview(entries: LogEntry[], habits: Habit[], today = new Date()): Overview {
  const k = dayKey(today);
  const todays = entries.filter(e => dayKey(e.date) === k);
  return {
    moods: todays.filter(e => e.type === 'mood').length,
    journal: todays.filter(e => e.type === 'journal').length,
    practiceMinutes: todays.reduce((s, e) => s + (e.type === 'practice' ? e.minutes : 0), 0),
    habitsDone: habits.filter(h => h.days.includes(k)).length,
    habitsTotal: habits.length,
  };
}

// Patterns need enough data to mean anything.
export const MIN_DAYS_FOR_CHART = 3;
export const MIN_LOGS_FOR_WEEKDAY = 10;
const MIN_PER_WEEKDAY = 2;
const MIN_DAYS_EACH_SIDE = 2;
const MIN_GAP = 0.5;

/** How many more days with a mood log are needed before the chart is shown (0 when it can be). */
export const daysNeededForChart = (entries: LogEntry[]) => Math.max(0, MIN_DAYS_FOR_CHART - moodByDay(entries).size);

export type WeekdayInsight = { weekday: string; average: number; overall: number; logs: number } | { needed: number };

/**
 * The weekday when mood is highest, from at least 10 mood logs, with at least 2 on that weekday and an average
 * at least 0.3 above the overall average. Otherwise how many more logs are needed (0 when there is simply no
 * standout day).
 */
export function bestWeekday(entries: LogEntry[]): WeekdayInsight {
  const scored = entries.map(e => ({ e, s: moodScore(e) })).filter((x): x is { e: LogEntry; s: number } => x.s !== null);
  if (scored.length < MIN_LOGS_FOR_WEEKDAY) return { needed: MIN_LOGS_FOR_WEEKDAY - scored.length };
  const overall = mean(scored.map(x => x.s));
  const byDay = new Map<number, number[]>();
  scored.forEach(({ e, s }) => { const w = new Date(e.date).getDay(); byDay.set(w, [...(byDay.get(w) ?? []), s]); });
  const best = [...byDay].filter(([, xs]) => xs.length >= MIN_PER_WEEKDAY).map(([w, xs]) => ({ w, avg: mean(xs), n: xs.length }))
    .sort((a, b) => b.avg - a.avg)[0];
  if (!best || best.avg - overall < 0.3) return { needed: 0 };
  return { weekday: WEEKDAYS[best.w], average: round1(best.avg), overall: round1(overall), logs: best.n };
}

export interface Impact { label: string; withAvg: number; withoutAvg: number; withDays: number; withoutDays: number }

/**
 * What goes with better days: mood on days with a practice, a habit, 7+ hours of sleep or an active day, against
 * days without, among days that have a mood log. Only differences of at least 0.5 (on the 1-5 scale) with at least
 * 2 days on each side are returned, largest first. These are patterns in the logs, not causes.
 */
export function impacts(entries: LogEntry[], habits: Habit[]): Impact[] {
  const moods = moodByDay(entries);
  const daysWhere = (pred: (e: LogEntry) => boolean) => new Set(entries.filter(pred).map(e => dayKey(e.date)));
  const sleepDays = entries.filter(e => e.type === 'lifestyle');
  const factors: { label: string; days: Set<string>; known?: Set<string> }[] = [
    { label: 'a breathing or meditation session', days: daysWhere(e => e.type === 'practice') },
    // Lifestyle factors only compare days that have a lifestyle log, so a missing log never counts as "no".
    { label: '7 or more hours of sleep', days: daysWhere(e => e.type === 'lifestyle' && e.sleep >= 7), known: new Set(sleepDays.map(e => dayKey(e.date))) },
    { label: 'an active day (4 or 5 out of 5)', days: daysWhere(e => e.type === 'lifestyle' && e.activity >= 4), known: new Set(sleepDays.map(e => dayKey(e.date))) },
    ...habits.map(h => ({ label: `"${h.name}"`, days: new Set(h.days) })),
  ];
  const out: Impact[] = [];
  for (const f of factors) {
    const pool = [...moods.keys()].filter(d => !f.known || f.known.has(d));
    const withD = pool.filter(d => f.days.has(d)), withoutD = pool.filter(d => !f.days.has(d));
    if (withD.length < MIN_DAYS_EACH_SIDE || withoutD.length < MIN_DAYS_EACH_SIDE) continue;
    const a = mean(withD.map(d => moods.get(d)!)), b = mean(withoutD.map(d => moods.get(d)!));
    if (a - b >= MIN_GAP) out.push({ label: f.label, withAvg: round1(a), withoutAvg: round1(b), withDays: withD.length, withoutDays: withoutD.length });
  }
  return out.sort((x, y) => (y.withAvg - y.withoutAvg) - (x.withAvg - x.withoutAvg));
}

/** Minutes of breathing and meditation in the last 7 days. */
export const practiceMinutesThisWeek = (entries: LogEntry[], today = new Date()) => {
  const from = dayKey(addDays(today, -6));
  return entries.reduce((s, e) => s + (e.type === 'practice' && dayKey(e.date) >= from ? e.minutes : 0), 0);
};
