import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import SourceNote from '../ui/SourceNote';
import Icon from '../ui/Icon';
import { useToast } from '../ui/Toast';
import { useApp } from '../../hooks/useApp';
import type { FullJournalEntry, Mood } from '../../types';

const MOOD_TEXT: Record<Mood, string> = { Positive: 'Mostly positive', Neutral: 'Mostly neutral', Negative: 'Mostly low' };
const MOOD_DOT: Record<Mood, string> = { Positive: 'bg-mood-4', Neutral: 'bg-mood-3', Negative: 'bg-mood-1' };

const JournalEntryCard: React.FC<{ entry: FullJournalEntry }> = ({ entry }) => {
  const { name, updateEntry, removeEntry, correctMood } = useApp();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const bodyId = React.useId();

  const changeMood = (mood: Mood) => {
    if (mood === entry.mood) return;
    const predictedMood = entry.predictedMood ?? entry.mood;
    updateEntry({ ...entry, mood, predictedMood });
    // With a passcode, the correction's text is stored encrypted like the rest of the data.
    correctMood({ entryId: entry.id, user: name, text: entry.text, predictedMood, predictedEmotions: entry.emotions, correctedMood: mood })
      .catch(() => toast('Could not save that correction.', 'error'));
    toast('Thanks. The mood for this entry is updated.');
  };

  return (
    <article className="card">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-ink">
            {new Date(entry.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
            {entry.sample && <span className="ml-2 text-xs font-medium text-accent">Sample</span>}
          </h3>
          <p className="text-sm text-ink-2 flex items-center gap-2 mt-0.5">
            <span className={`w-2.5 h-2.5 rounded-full ${MOOD_DOT[entry.mood]}`} aria-hidden="true" />{MOOD_TEXT[entry.mood]}
            <span aria-hidden="true">·</span>
            {new Date(entry.date).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
          </p>
        </div>
        <button type="button" className="btn-quiet text-sm" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(!open)}>
          {open ? 'Show less' : 'Read entry'}
        </button>
      </header>

      <p className="writing text-ink mt-4">{entry.summary}</p>

      {entry.emotions.length > 0 && (
        <ul className="flex flex-wrap gap-1.5 mt-3" aria-label="Feelings it noticed">
          {entry.emotions.slice(0, 5).map(e => <li key={e} className="rounded-md bg-accent-soft text-ink text-sm px-3 py-0.5 capitalize">{e}</li>)}
        </ul>
      )}
      <SourceNote source="model" className="mt-3" />

      <div id={bodyId} hidden={!open} className="mt-5 pt-5 border-t border-line/70">
        {entry.prompt && <p className="font-serif italic text-ink-2 mb-3">{entry.prompt}</p>}
        <h4 className="text-sm font-semibold text-ink mb-1">What you wrote</h4>
        <p className="writing text-ink whitespace-pre-wrap">{entry.text}</p>
        <div className="flex flex-wrap items-center gap-2 mt-5">
          <span className="text-sm text-ink-2">Not quite right? This entry felt:</span>
          {(['Positive', 'Neutral', 'Negative'] as Mood[]).map(m => (
            <button key={m} type="button" className="chip" aria-pressed={entry.mood === m} onClick={() => changeMood(m)}>
              <span className={`w-2.5 h-2.5 rounded-full ${MOOD_DOT[m]}`} aria-hidden="true" />{m === 'Negative' ? 'Low' : m}
            </button>
          ))}
        </div>
        <div className="flex justify-end mt-4">
          <button type="button" className="btn-quiet text-danger hover:bg-danger/10" onClick={() => setConfirm(true)}>
            <Icon name="trash" className="w-4 h-4" />Delete entry
          </button>
        </div>
      </div>

      <Modal isOpen={confirm} onClose={() => setConfirm(false)} title="Delete this entry?"
        footer={<>
          <Button variant="secondary" onClick={() => setConfirm(false)}>Keep it</Button>
          <Button variant="danger" onClick={() => { removeEntry(entry.id); setConfirm(false); toast('Entry deleted.'); }}>Delete entry</Button>
        </>}>
        <p>The entry and its reflection are removed from this browser. This can't be undone.</p>
      </Modal>
    </article>
  );
};

export default JournalEntryCard;
