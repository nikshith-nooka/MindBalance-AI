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

/** How many more days with a mood log are needed before the chart is shown (0 when it can be). */
export const daysNeededForChart = (entries: LogEntry[]) => Math.max(0, MIN_DAYS_FOR_CHART - moodByDay(entries).size);

// ---- Personal insights -------------------------------------------------------------------------------------------
// What tends to go with better or worse mood, from the person's own logs. Every insight compares mood (1-5) on
// logs or days with something against those without it, and is only shown with at least MIN_EACH logs or days on
// each side, MIN_TOTAL in all, and a difference of at least MIN_GAP. They are patterns, never causes, and each one
// says how much data it rests on.
export const MIN_EACH = 3;
export const MIN_TOTAL = 8;
export const MIN_GAP = 0.5;

export type Confidence = 'early' | 'moderate' | 'clearer';
export interface Insight {
  id: string;
  kind: 'activity' | 'habit' | 'sleep' | 'feeling' | 'theme' | 'time' | 'weekday';
  text: string; // plain words, e.g. 'On days with a breathing or meditation session, your mood was 4.2 on average, against 3.1 on other days.'
  direction: 'better' | 'worse';
  withAvg: number;
  withoutAvg: number;
  withN: number;
  withoutN: number;
  unit: 'days' | 'mood logs';
  confidence: Confidence;
  sample: boolean; // sample entries were counted, so it is not only the person's own data
}

/** How sure to sound: under 14 data points is an early pattern, under 30 moderate, beyond that clearer. */
export const confidenceFor = (n: number): Confidence => (n < 14 ? 'early' : n < 30 ? 'moderate' : 'clearer');
export const CONFIDENCE_TEXT: Record<Confidence, string> = { early: 'Early pattern', moderate: 'Moderate pattern', clearer: 'Clearer pattern' };
export const basedOn = (i: Insight) => `Based on ${i.withN + i.withoutN} ${i.unit}${i.sample ? ', includes sample data' : ''}`;

/** Compares two groups of mood scores; null unless both are big enough and differ by MIN_GAP or more. */
export function compare(withS: number[], withoutS: number[]): { withAvg: number; withoutAvg: number; gap: number } | null {
  if (withS.length < MIN_EACH || withoutS.length < MIN_EACH || withS.length + withoutS.length < MIN_TOTAL) return null;
  const a = mean(withS), b = mean(withoutS);
  return Math.abs(a - b) >= MIN_GAP ? { withAvg: round1(a), withoutAvg: round1(b), gap: a - b } : null;
}

// Words in journal entries and check-in notes, grouped into themes. Simple word lists, matched as whole words.
export const THEMES: { id: string; label: string; re: RegExp }[] = [
  { id: 'work', label: 'work', re: /\b(work|job|boss|office|shift|meeting|colleague|coworker|manager)s?\b/ },
  { id: 'study', label: 'study or exams', re: /\b(exam|exams|study|studying|class|classes|school|uni|university|college|homework|assignment|revision|lecture)\b/ },
  { id: 'family', label: 'family', re: /\b(family|mum|mom|dad|mother|father|parents?|brother|sister|siblings?|grandma|grandpa|kids?|children|son|daughter)\b/ },
  { id: 'friends', label: 'friends', re: /\b(friends?|mates?|hung out|hanging out|party)\b/ },
  { id: 'partner', label: 'your partner', re: /\b(partner|boyfriend|girlfriend|husband|wife|date|dating)\b/ },
  { id: 'exercise', label: 'exercise', re: /\b(gym|run|ran|running|walk|walked|walking|yoga|swim|swam|workout|exercise|exercised|cycling|bike|hike|hiked)\b/ },
  { id: 'outdoors', label: 'time outdoors', re: /\b(outside|outdoors|park|nature|sun|sunshine|garden|beach|fresh air)\b/ },
  { id: 'sleep', label: 'sleep', re: /\b(sleep|slept|tired|insomnia|nap|exhausted|awake)\b/ },
  { id: 'health', label: 'health', re: /\b(sick|ill|pain|headache|doctor|hospital|cold|flu)\b/ },
  { id: 'money', label: 'money', re: /\b(money|rent|bills?|debt|pay|paid|broke|budget)\b/ },
];

const TIMES = [
  { id: 'morning', label: 'in the morning', from: 5, to: 12 },
  { id: 'afternoon', label: 'in the afternoon', from: 12, to: 17 },
  { id: 'evening', label: 'in the evening', from: 17, to: 22 },
  { id: 'night', label: 'late at night', from: 22, to: 29 }, // 22:00 to 05:00
];
const timeOf = (iso: string) => { const h = new Date(iso).getHours(); return TIMES.find(t => (h >= t.from && h < t.to) || (h + 24 >= t.from && h + 24 < t.to))!; };

const words = (e: LogEntry) => (e.type === 'journal' ? e.text : e.type === 'mood' ? e.note ?? '' : '').toLowerCase();
const feelingsOf = (e: LogEntry) => (e.type === 'journal' ? e.emotions : e.type === 'mood' ? e.feelings ?? [] : []).map(f => f.toLowerCase());

/**
 * All insights that clear the thresholds, the biggest differences first. Day-level factors (sessions, habits,
 * sleep, activity, stress, weekdays) compare days; log-level ones (feelings, journal themes, time of day) compare
 * individual check-ins and journal entries.
 */
export function personalInsights(entries: LogEntry[], habits: Habit[]): Insight[] {
  const out: (Insight & { gap: number })[] = [];
  const sample = entries.some(e => e.sample); // every comparison draws on all logs, so any sample entry is counted
  const push = (id: string, kind: Insight['kind'], unit: Insight['unit'], withS: number[], withoutS: number[], phrase: (better: boolean, a: number, b: number) => string) => {
    const c = compare(withS, withoutS);
    if (!c) return;
    // The same comparison under another name (e.g. every session was a breathing one) is shown once.
    if (out.some(o => o.kind === kind && o.withN === withS.length && o.withAvg === c.withAvg && o.withoutAvg === c.withoutAvg)) return;
    const better = c.gap > 0;
    out.push({ id, kind, unit, text: phrase(better, c.withAvg, c.withoutAvg), direction: better ? 'better' : 'worse', withAvg: c.withAvg, withoutAvg: c.withoutAvg,
      withN: withS.length, withoutN: withoutS.length, confidence: confidenceFor(withS.length + withoutS.length), sample, gap: c.gap });
  };
  const dayPhrase = (what: string) => (_: boolean, a: number, b: number) => `On days with ${what}, your mood was ${a} on average, against ${b} on other days.`;

  // Day-level
  const moods = moodByDay(entries);
  const moodDays = [...moods.keys()];
  const daysWhere = (pred: (e: LogEntry) => boolean) => new Set(entries.filter(pred).map(e => dayKey(e.date)));
  const split = (days: Set<string>, pool = moodDays) => [pool.filter(d => days.has(d)).map(d => moods.get(d)!), pool.filter(d => !days.has(d)).map(d => moods.get(d)!)] as const;

  push('practice', 'activity', 'days', ...split(daysWhere(e => e.type === 'practice')), dayPhrase('a breathing or meditation session'));
  push('breathing', 'activity', 'days', ...split(daysWhere(e => e.type === 'practice' && e.kind === 'breathing')), dayPhrase('guided breathing'));
  push('meditation', 'activity', 'days', ...split(daysWhere(e => e.type === 'practice' && e.kind === 'meditation')), dayPhrase('a meditation'));
  push('journal-day', 'activity', 'days', ...split(daysWhere(e => e.type === 'journal')), dayPhrase('a journal entry'));
  for (const h of habits) {
    // Only days since the habit was first ticked count, so days before it existed are not "without".
    const first = [...h.days].sort()[0];
    if (!first) continue;
    push(`habit:${h.id}`, 'habit', 'days', ...split(new Set(h.days), moodDays.filter(d => d >= first)), dayPhrase(`"${h.name}" done`));
  }
  // Lifestyle factors only compare days that have a sleep and activity log, so a missing log never counts as "no".
  const life = entries.filter((e): e is Extract<LogEntry, { type: 'lifestyle' }> => e.type === 'lifestyle');
  const logged = moodDays.filter(d => life.some(l => dayKey(l.date) === d));
  const lifeDays = (pred: (l: (typeof life)[number]) => boolean) => new Set(life.filter(pred).map(l => dayKey(l.date)));
  push('sleep-7', 'sleep', 'days', ...split(lifeDays(l => l.sleep >= 7), logged), dayPhrase('7 or more hours of sleep'));
  push('sleep-6', 'sleep', 'days', ...split(lifeDays(l => l.sleep < 6), logged), dayPhrase('less than 6 hours of sleep'));
  push('active', 'activity', 'days', ...split(lifeDays(l => l.activity >= 4), logged), dayPhrase('an active day (4 or 5 out of 5)'));
  push('stress', 'activity', 'days', ...split(lifeDays(l => l.stress >= 4), logged), dayPhrase('high stress (4 or 5 out of 5)'));

  // Log-level
  const scored = entries.map(e => ({ e, s: moodScore(e) })).filter((x): x is { e: LogEntry; s: number } => x.s !== null);
  const splitLogs = (pred: (e: LogEntry) => boolean) => [scored.filter(x => pred(x.e)).map(x => x.s), scored.filter(x => !pred(x.e)).map(x => x.s)] as const;
  for (const f of new Set(scored.flatMap(x => feelingsOf(x.e)))) {
    push(`feeling:${f}`, 'feeling', 'mood logs', ...splitLogs(e => feelingsOf(e).includes(f)),
      (_, a, b) => `When "${f}" came up, your mood was ${a} on average, against ${b} otherwise.`);
  }
  for (const t of THEMES) {
    push(`theme:${t.id}`, 'theme', 'mood logs', ...splitLogs(e => t.re.test(words(e))),
      (_, a, b) => `When you wrote about ${t.label}, your mood was ${a} on average, against ${b} otherwise.`);
  }
  for (const t of TIMES) {
    push(`time:${t.id}`, 'time', 'mood logs', ...splitLogs(e => timeOf(e.date).id === t.id),
      (_, a, b) => `Moods you logged ${t.label} averaged ${a}, against ${b} at other times.`);
  }
  // Weekdays: each weekday against the rest, at least MIN_EACH days on that weekday.
  for (let w = 0; w < 7; w++) {
    push(`weekday:${w}`, 'weekday', 'days', ...split(new Set(moodDays.filter(d => new Date(`${d}T12:00`).getDay() === w))),
      (_, a, b) => `${WEEKDAYS[w]}s averaged ${a}, against ${b} on other days.`);
  }
  return out.sort((x, y) => Math.abs(y.gap) - Math.abs(x.gap)).map(({ gap: _, ...i }) => i);
}

/** How many more mood logs before any insight can appear (MIN_TOTAL), 0 once there are enough. */
export const logsNeededForInsights = (entries: LogEntry[]) => Math.max(0, MIN_TOTAL - entries.filter(e => moodScore(e) !== null).length);

export interface Streaks { current: number; longest: number; checkIn: number; bestHabit: { name: string; days: number } | null }

/** Longest run of consecutive days in a set of YYYY-MM-DD keys. */
export function longestRun(days: Iterable<string>): number {
  const sorted = [...new Set(days)].sort();
  let best = 0, run = 0, prev: Date | null = null;
  for (const k of sorted) {
    const d = new Date(`${k}T12:00`);
    run = prev && Math.round((d.getTime() - prev.getTime()) / 86_400_000) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export function streaks(entries: LogEntry[], habits: Habit[], today = new Date()): Streaks {
  const moodOnly = entries.filter(e => moodScore(e) !== null);
  const best = habits.map(h => ({ name: h.name, days: habitStreak(h, today) })).sort((a, b) => b.days - a.days)[0];
  return {
    current: activeStreak(entries, today),
    longest: longestRun(entries.map(e => dayKey(e.date))),
    checkIn: activeStreak(moodOnly, today),
    bestHabit: best && best.days > 1 ? best : null,
  };
}

/** Minutes of breathing and meditation in the last 7 days. */
export const practiceMinutesThisWeek = (entries: LogEntry[], today = new Date()) => {
  const from = dayKey(addDays(today, -6));
  return entries.reduce((s, e) => s + (e.type === 'practice' && dayKey(e.date) >= from ? e.minutes : 0), 0);
};
