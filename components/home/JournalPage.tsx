import React, { useEffect, useState } from 'react';
import JournalEditor from './JournalEditor';
import LogList from './LogList';
import Icon from '../ui/Icon';
import { useApp } from '../../hooks/useApp';
import { generateDailyPrompt } from '../../services/wellnessService';
import type { LogEntry } from '../../types';

const FILTERS: { id: string; label: string; test: (e: LogEntry) => boolean }[] = [
  { id: 'all', label: 'Everything', test: () => true },
  { id: 'journal', label: 'Journal', test: e => e.type === 'journal' },
  { id: 'mood', label: 'Check-ins', test: e => e.type === 'mood' },
  { id: 'practice', label: 'Sessions', test: e => e.type === 'practice' },
  { id: 'lifestyle', label: 'Sleep and activity', test: e => e.type === 'lifestyle' },
];

const JournalPage: React.FC = () => {
  const { data, addEntry } = useApp();
  const [prompt, setPrompt] = useState('');
  const [filter, setFilter] = useState('all');
  const entries = data.entries;

  useEffect(() => { generateDailyPrompt(entries).then(setPrompt); }, [entries]);

  const shown = entries.filter(FILTERS.find(f => f.id === filter)!.test);

  return (
    <div className="grid gap-6">
      <header className="pt-4 md:pt-8">
        <h1 className="text-[2rem] md:text-[2.6rem] font-light text-ink leading-tight">Journal</h1>
        <p className="text-ink-2 mt-1">Write freely. Each entry gets a short reflection, made on this device.</p>
      </header>

      <JournalEditor addEntry={addEntry} dailyPrompt={prompt} style={data.profile.journalStyle} />

      <section aria-labelledby="history-title" className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="history-title" className="text-lg font-semibold text-ink">Your entries</h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
            {FILTERS.map(f => (
              <button key={f.id} type="button" className="chip min-h-[36px] px-3" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>
            ))}
          </div>
        </div>
        {shown.length === 0 ? (
          <div className="card text-center py-12">
            <span className="w-12 h-12 rounded-full bg-accent-soft text-accent grid place-items-center mx-auto mb-3"><Icon name="journal" className="w-6 h-6" /></span>
            <p className="text-ink font-medium">{entries.length === 0 ? 'Your journal is empty' : 'Nothing of this kind yet'}</p>
            <p className="hint mt-1">{entries.length === 0 ? 'Write a few lines above. Even one sentence counts.' : 'Try another filter, or add one from Today.'}</p>
          </div>
        ) : <LogList entries={shown} />}
      </section>
    </div>
  );
};

export default JournalPage;
