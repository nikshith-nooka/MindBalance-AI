// "Things that seemed to help you": the Mindful exercises, meditations and habits ranked by the person's own
// before-and-after ratings and habit-day moods when there are enough of them, otherwise picked from their goals.
// The result always says which of the two it is.
import type { Goal, Habit, LogEntry, Profile } from '../types';
import { SESSIONS } from '../data/meditations';
import { GOALS } from './profile';
import { personalInsights } from './insights';

export const MIN_RATED = 2; // sessions with a before and after rating needed before a practice is ranked

export interface Suggestion { id: string; kind: 'breathing' | 'meditation' | 'habit'; title: string; why: string }
export interface Suggestions { source: 'yours' | 'sample' | 'goals' | 'start'; items: Suggestion[]; note: string }

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const signed = (x: number) => `${x > 0 ? '+' : ''}${x.toFixed(1)}`;

/** Average change in mood (after minus before, 1-5 scale) per practice, from sessions rated both times. */
export function practiceChanges(entries: LogEntry[]): { key: string; kind: 'breathing' | 'meditation'; title: string; change: number; n: number }[] {
  const groups = new Map<string, { kind: 'breathing' | 'meditation'; title: string; diffs: number[] }>();
  for (const e of entries) {
    if (e.type !== 'practice' || e.before == null || e.after == null) continue;
    // Calm breathing is logged without a session name (as before box breathing existed); other patterns carry one.
    const key = e.kind === 'breathing' && !e.session ? 'breathing' : `${e.kind}:${e.session ?? ''}`;
    const title = e.session ?? (e.kind === 'breathing' ? 'Guided breathing' : 'Meditation');
    const g = groups.get(key) ?? { kind: e.kind, title, diffs: [] };
    g.diffs.push(e.after - e.before);
    groups.set(key, g);
  }
  return [...groups].map(([key, g]) => ({ key, kind: g.kind, title: g.title, change: g.diffs.reduce((a, b) => a + b, 0) / g.diffs.length, n: g.diffs.length }));
}

const BY_GOAL: Record<Goal, Suggestion> = {
  stress: { id: 'breathing', kind: 'breathing', title: 'Guided breathing', why: 'A longer out-breath helps the body slow down when stress builds.' },
  'low-mood': { id: 'meditation:kindness', kind: 'meditation', title: 'A kind word', why: 'A few minutes of kindness towards yourself, for low days.' },
  sleep: { id: 'meditation:body-scan', kind: 'meditation', title: 'Body scan', why: 'A slow, quiet session that many people use before sleep.' },
  relationships: { id: 'meditation:kindness', kind: 'meditation', title: 'A kind word', why: 'Practises warmth towards yourself and the people around you.' },
  focus: { id: 'meditation:counting', kind: 'meditation', title: 'Counting breaths', why: 'Trains attention by gently returning to the count.' },
  reflect: { id: 'meditation:arrive', kind: 'meditation', title: 'Arriving', why: 'Three minutes to notice how you are before you write.' },
};

/** Ranked suggestions with the reason for each. */
export function suggestions(entries: LogEntry[], habits: Habit[], profile: Profile): Suggestions {
  const items: (Suggestion & { score: number })[] = [];
  for (const p of practiceChanges(entries)) {
    if (p.n < MIN_RATED || p.change <= 0) continue;
    const id = p.kind === 'breathing' ? p.key : `meditation:${SESSIONS.find(s => s.title === p.title)?.id ?? p.title}`;
    items.push({ id, kind: p.kind, title: p.title, score: p.change,
      why: `Your mood went ${signed(p.change)} on average from before to after, over ${plural(p.n, 'session')} you rated.` });
  }
  for (const i of personalInsights(entries, habits)) {
    if (i.kind !== 'habit' || i.direction !== 'better') continue;
    const habit = habits.find(h => `habit:${h.id}` === i.id);
    if (!habit) continue;
    items.push({ id: i.id, kind: 'habit', title: habit.name, score: i.withAvg - i.withoutAvg,
      why: `Mood ${i.withAvg} on days you did it, against ${i.withoutAvg} on other days (${plural(i.withN + i.withoutN, 'day')}).` });
  }
  if (items.length) {
    // Habit comparisons use every mood log and ratings may come from sample sessions: any sample entry means this is not only yours.
    if (entries.some(e => e.sample)) {
      return { source: 'sample', note: 'Worked out from sample data mixed with anything you logged. Turn off sample data to see your own.',
        items: items.sort((a, b) => b.score - a.score).slice(0, 4).map(({ score: _, ...s }) => s) };
    }
    return { source: 'yours', note: 'From your own ratings and logs. They went together for you; that does not prove one caused the other.',
      items: items.sort((a, b) => b.score - a.score).slice(0, 4).map(({ score: _, ...s }) => s) };
  }
  const picked = [...new Map(profile.goals.map(g => [BY_GOAL[g].id, BY_GOAL[g]])).values()].slice(0, 3);
  if (picked.length) {
    const names = profile.goals.map(g => GOALS.find(x => x.id === g)!.label.toLowerCase()).join(', ');
    return { source: 'goals', items: picked,
      note: `Based on the goals you picked (${names}). Rate how you feel before and after a session, and this will start to use your own results.` };
  }
  return { source: 'start', items: [BY_GOAL.stress, BY_GOAL.reflect],
    note: 'A starting point. Rate how you feel before and after a session, and this will start to use your own results.' };
}
