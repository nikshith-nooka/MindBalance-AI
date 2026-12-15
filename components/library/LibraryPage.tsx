import React, { useEffect, useMemo, useRef, useState } from 'react';
import Card from '../ui/Card';
import Icon from '../ui/Icon';
import { useSafety } from '../ui/Safety';
import { SOURCE } from '../wellness/HelpedCard';
import { useApp, useIntent } from '../../hooks/useApp';
import { LENGTHS, LIBRARY, NEEDS, TYPES, type ItemType } from '../../data/library';
import { NOTES } from '../../data/notes';
import { SOURCES, sourceOf } from '../../data/sources';
import { filterLibrary, pushRecent, rankLibrary, type Filters, type Ranked } from '../../services/library';

const ACTION: Record<ItemType, string> = { breathing: 'Start', meditation: 'Begin', exercise: 'Begin', prompt: 'Write about this', guide: 'Read' };

function Chips<T extends string>({ label, options, value, onChange }: { label: string; options: readonly { id: T; label: string }[]; value: T | null; onChange: (v: T | null) => void }) {
  // One row per group at every width. When it does not fit, it scrolls sideways (swipe, trackpad, or Tab through
  // the chips; the browser scrolls each focused chip into view) and the cut edge fades, so there is always a visible sign of more.
  const row = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ start: false, end: false });
  const measure = () => {
    const el = row.current;
    if (el) setMore({ start: el.scrollLeft > 1, end: el.scrollLeft + el.clientWidth < el.scrollWidth - 1 });
  };
  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  const fade = more.start && more.end ? 'both' : more.end ? 'end' : more.start ? 'start' : undefined;
  const id = `chips-${label.toLowerCase()}`;
  return (
    <div role="group" aria-labelledby={id} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-2">
      <span id={id} className="text-sm font-medium text-ink-2">{label}</span>
      <div ref={row} onScroll={measure} data-fade={fade}
        className="flex flex-nowrap gap-2 overflow-x-auto overscroll-x-contain py-0.5 scroll-px-6
          data-[fade=end]:[mask-image:linear-gradient(to_right,#000_calc(100%-2.5rem),transparent)]
          data-[fade=start]:[mask-image:linear-gradient(to_left,#000_calc(100%-2.5rem),transparent)]
          data-[fade=both]:[mask-image:linear-gradient(to_right,transparent,#000_2.5rem,#000_calc(100%-2.5rem),transparent)]">
        {options.map(o => (
          <button key={o.id} type="button" className="chip min-h-[36px] px-3 shrink-0" aria-pressed={value === o.id}
            onClick={() => onChange(value === o.id ? null : o.id)}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}

const Guide: React.FC<{ topic: string }> = ({ topic }) => {
  const { go } = useApp();
  const note = NOTES.find(n => n.topic === topic)!;
  return (
    <div className="grid gap-3 border-t border-line pt-3">
      <p className="text-sm font-semibold text-ink">Small things you could try</p>
      <ul className="grid gap-2 list-disc pl-5 text-sm text-ink">{note.step.map(s => <li key={s}>{s}</li>)}</ul>
      <p className="text-sm text-ink-2">{note.question[0]}</p>
      <button type="button" className="btn-quiet self-start -ml-3" onClick={() => go('companion')}><Icon name="chat" className="w-4 h-4" />Talk it through with the Companion</button>
    </div>
  );
};

const Item: React.FC<{ r: Ranked }> = ({ r: { item, reason, basis } }) => {
  const { data, setProfile, start } = useApp();
  const [open, setOpen] = useState(false);
  const fav = data.profile.favourites.includes(item.id);
  const type = TYPES.find(t => t.id === item.type)!;
  const source = item.source && sourceOf(item.source);

  const act = () => {
    setProfile({ recent: pushRecent(data.profile.recent, item.id) });
    if (item.type === 'guide') { setOpen(o => !o); return; }
    if (item.type === 'prompt') start('journal', `prompt:${item.prompt}`);
    else if (item.type === 'breathing') start('mindful', `breathe:${item.id.slice('breathing:'.length)}`);
    else if (item.id.startsWith('tool:')) start('mindful', item.id);
    else start('mindful', `play:${item.id}`);
  };

  return (
    <li className="row p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-2">{type.one} · {item.minutes} min</p>
          <h3 className={`text-ink mt-1 ${item.type === 'prompt' ? 'font-serif italic text-lg leading-snug' : 'font-semibold'}`}>{item.title}</h3>
        </div>
        <button type="button" className={`icon-btn w-9 h-9 shrink-0 ${fav ? 'text-accent' : ''}`} aria-pressed={fav} aria-label={`Favourite ${item.title}`}
          onClick={() => setProfile({ favourites: fav ? data.profile.favourites.filter(f => f !== item.id) : [...data.profile.favourites, item.id] })}>
          <Icon name="star" className="w-4 h-4" filled={fav} />
        </button>
      </div>
      <p className="text-sm text-ink-2">{item.about}</p>
      {reason && basis && (
        <p className="text-sm text-ink">
          <span className="inline-block rounded-full bg-accent-soft text-ink text-xs font-semibold px-2.5 py-0.5 mr-2 align-middle">{SOURCE[basis]}</span>{reason}
        </p>
      )}
      {open && item.type === 'guide' && <Guide topic={item.id.slice('guide:'.length)} />}
      <p className="hint mt-auto">{source ? `Based on ${source.org}: ${source.title}` : 'Written for MindBalance'}</p>
      <button type="button" className="btn-secondary self-start" onClick={act} aria-expanded={item.type === 'guide' ? open : undefined}>
        {item.type === 'guide' && open ? 'Close' : ACTION[item.type]}
      </button>
    </li>
  );
};

const EMPTY: Filters = { query: '', need: null, length: null, type: null, only: null };

/** Everything the app offers in one place, filtered by need, length and type, ranked for the person. */
const LibraryPage: React.FC = () => {
  const { data } = useApp();
  const { guard } = useSafety();
  const [f, setF] = useState<Filters>(EMPTY);
  const set = (p: Partial<Filters>) => setF(x => ({ ...x, ...p }));

  useIntent('library', 'type:', t => setF({ ...EMPTY, type: t as ItemType }));

  // The search box is checked like every other place you can type, once typing pauses.
  useEffect(() => {
    if (!f.query.trim()) return;
    const t = setTimeout(() => { if (guard(f.query) === 'crisis') set({ query: '' }); }, 500);
    return () => clearTimeout(t);
  }, [f.query, guard]);

  const results = useMemo(() => {
    const shown = filterLibrary(LIBRARY, f, data.profile);
    if (f.only === 'recent') return shown.map(item => ({ item })); // in the order they were used
    return rankLibrary(shown, data.entries, data.profile);
  }, [f, data.entries, data.profile]);

  const filtered = f.query || f.need || f.length || f.type || f.only;

  return (
    <div className="grid gap-5 md:gap-6">
      <header className="pt-4 md:pt-8">
        <h1 className="text-[2rem] md:text-[2.6rem] font-light text-ink leading-tight">Library</h1>
        <p className="text-ink-2 mt-1">Breathing, meditations, exercises, journal prompts and topic guides, in one place. What seemed to help you comes first.</p>
      </header>

      <Card>
        <div className="grid gap-4">
          <div className="relative">
            <label htmlFor="library-search" className="sr-only">Search the Library</label>
            <Icon name="search" className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-ink-2" />
            <input id="library-search" type="search" className="field pl-12" placeholder="Search: sleep, worry, kindness…" value={f.query}
              onChange={e => set({ query: e.target.value })} autoComplete="off" />
          </div>
          <Chips label="Need" options={NEEDS} value={f.need} onChange={need => set({ need })} />
          <Chips label="Length" options={LENGTHS} value={f.length} onChange={length => set({ length })} />
          <Chips label="Type" options={TYPES} value={f.type} onChange={type => set({ type })} />
          <Chips label="Show" options={[{ id: 'favourites' as const, label: 'Favourites' }, { id: 'recent' as const, label: 'Recently used' }]} value={f.only} onChange={only => set({ only })} />
        </div>
      </Card>

      <section aria-labelledby="results-title" className="grid gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="results-title" className="text-lg font-semibold text-ink">{filtered ? 'Results' : 'Everything'}</h2>
          <p className="hint" role="status">{results.length} {results.length === 1 ? 'item' : 'items'}
            {filtered && <button type="button" className="btn-quiet text-sm ml-2" onClick={() => setF(EMPTY)}>Clear filters</button>}
          </p>
        </div>
        {results.length === 0 ? (
          <div className="card text-center py-10">
            <p className="text-ink font-medium">{f.only === 'favourites' ? 'No favourites here yet' : f.only === 'recent' ? 'Nothing used yet' : 'Nothing matches'}</p>
            <p className="hint mt-1">{f.only === 'favourites' ? 'Tap the star on anything to keep it here.' : f.only === 'recent' ? 'What you open from the Library shows up here.' : 'Try fewer filters or another word.'}</p>
          </div>
        ) : (
          <ul className="grid sm:grid-cols-2 gap-3">{results.map(r => <Item key={r.item.id} r={r} />)}</ul>
        )}
      </section>

      <Card title="Sources" description="The exercises and meditations are written for MindBalance and follow this public guidance. They are general wellbeing practices, not treatment or medical advice.">
        <ul className="grid gap-3">
          {SOURCES.map(s => (
            <li key={s.id} className="text-sm">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline underline-offset-2">{s.org}: {s.title}</a>
              <span className="block text-ink-2">{s.note}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
};

export default LibraryPage;
