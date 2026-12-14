import React from 'react';
import JournalEntryCard from './JournalEntryCard';
import Icon from '../ui/Icon';
import { LEGACY_MOODS, MOOD_SCALE } from '../../constants';
import type { LogEntry } from '../../types';

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

const checkInLabel = (e: Extract<LogEntry, { type: 'mood' }>) =>
  (e.level ? MOOD_SCALE[e.level - 1].label : LEGACY_MOODS[e.moodIcon] ?? e.mood);
const checkInIcon = (e: Extract<LogEntry, { type: 'mood' }>) => (e.level ? MOOD_SCALE[e.level - 1].icon : e.moodIcon || '•');

/** One line for any entry: used in Recent activity and for everything but journal entries in the list. */
export const EntryRow: React.FC<{ entry: LogEntry }> = ({ entry: e }) => {
  let icon: React.ReactNode, title: string, detail: string | undefined;
  switch (e.type) {
    case 'mood': icon = checkInIcon(e); title = `Checked in: ${checkInLabel(e)}`; detail = [e.feelings?.join(', '), e.note].filter(Boolean).join('. ') || undefined; break;
    case 'lifestyle': icon = <Icon name="moon" />; title = `${e.sleep} hours of sleep`; detail = `Activity ${e.activity} of 5, stress ${e.stress} of 5`; break;
    case 'practice': icon = <Icon name="mindful" />; title = `${e.minutes} ${e.minutes === 1 ? 'minute' : 'minutes'} of ${e.kind}`; detail = e.session; break;
    case 'journal': icon = <Icon name="journal" />; title = 'Journal entry'; detail = e.summary; break;
  }
  return (
    <div className="row flex items-start gap-3 px-4 py-3">
      <span className="w-9 h-9 shrink-0 rounded-full bg-sunken grid place-items-center text-lg text-ink-2" aria-hidden="true">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-ink flex flex-wrap items-baseline gap-x-2">
          {title}
          {e.sample && <span className="text-xs font-medium text-accent">Sample</span>}
        </p>
        {detail && <p className="text-sm text-ink-2 line-clamp-2">{detail}</p>}
      </div>
      <time dateTime={e.date} className="text-xs text-ink-2 whitespace-nowrap pt-1">{when(e.date)}</time>
    </div>
  );
};

const LogList: React.FC<{ entries: LogEntry[] }> = ({ entries }) => (
  <ul className="grid gap-3">
    {entries.map(e => <li key={e.id}>{e.type === 'journal' ? <JournalEntryCard entry={e} /> : <EntryRow entry={e} />}</li>)}
  </ul>
);

export default LogList;
