// Library filtering and ranking. Items rise when the person's own before-and-after ratings say they seemed to help
// (at least MIN_RATED rated sessions), then when they fit a goal picked in onboarding. Each lifted item carries the
// reason and where it comes from, with the same labels as "Things that seemed to help you".
import type { Goal, LogEntry, Need, Profile } from '../types';
import { LENGTHS, NEEDS, TYPES, type ItemType, type LibraryItem } from '../data/library';
import { MIN_RATED, practiceChanges } from './suggest';
import { matches } from './search';
import { GOALS } from './profile';

export type Basis = 'yours' | 'sample' | 'goals';
export interface Ranked { item: LibraryItem; reason?: string; basis?: Basis }

const GOAL_NEEDS: Record<Goal, Need[]> = {
  stress: ['stress', 'anxiety'], 'low-mood': ['low-mood', 'self-kindness'], sleep: ['sleep'], relationships: ['self-kindness'], focus: ['focus'], reflect: [],
};

const signed = (x: number) => `${x > 0 ? '+' : ''}${x.toFixed(1)}`;
const needLabel = (n: Need) => NEEDS.find(x => x.id === n)!.label.toLowerCase();

export function rankLibrary(items: LibraryItem[], entries: LogEntry[], profile: Profile): Ranked[] {
  const changes = new Map(practiceChanges(entries).map(c => [c.title, c]));
  const sample = entries.some(e => e.sample); // any sample entry means the ratings are not only the person's own
  const goalFor = (item: LibraryItem) => profile.goals.find(g => GOAL_NEEDS[g].some(n => item.needs.includes(n)));
  const scored = items.map((item, i) => {
    const c = item.practice ? changes.get(item.practice) : undefined;
    const fav = profile.favourites.includes(item.id) ? 1 : 0;
    if (c && c.n >= MIN_RATED) {
      const why = `Your mood went ${signed(c.change)} on average from before to after, over ${c.n} sessions you rated.`;
      return { item, i, score: (c.change > 0 ? 100 + c.change * 10 : -10) + fav, reason: c.change > 0 ? why : `${why} Something else may suit you better.`, basis: (sample ? 'sample' : 'yours') as Basis };
    }
    const goal = goalFor(item);
    if (goal) return { item, i, score: 10 + fav, reason: `Suits your goal: ${GOALS.find(g => g.id === goal)!.label.toLowerCase()}.`, basis: 'goals' as Basis };
    return { item, i, score: fav };
  });
  return scored.sort((a, b) => b.score - a.score || a.i - b.i).map(({ item, reason, basis }) => ({ item, reason, basis }));
}

export interface Filters { query: string; need: Need | null; length: (typeof LENGTHS)[number]['id'] | null; type: ItemType | null; only: 'favourites' | 'recent' | null }

export function filterLibrary(items: LibraryItem[], f: Filters, profile: Profile): LibraryItem[] {
  const length = LENGTHS.find(l => l.id === f.length);
  let out = items.filter(i =>
    (!f.need || i.needs.includes(f.need)) && (!length || length.test(i.minutes)) && (!f.type || i.type === f.type)
    && (!f.query.trim() || matches([i.title, i.about, i.prompt ?? '', TYPES.find(t => t.id === i.type)!.label, ...i.needs.map(needLabel)].join(' '), f.query)));
  if (f.only === 'favourites') out = out.filter(i => profile.favourites.includes(i.id));
  if (f.only === 'recent') out = profile.recent.map(id => out.find(i => i.id === id)).filter((i): i is LibraryItem => !!i);
  return out;
}

/** The Library item ids opened most recently, newest first, at most 8. */
export const pushRecent = (recent: string[], id: string) => [id, ...recent.filter(r => r !== id)].slice(0, 8);
