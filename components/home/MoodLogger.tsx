import React, { useState } from 'react';
import Button from '../ui/Button';
import { useSafety } from '../ui/Safety';
import { useToast } from '../ui/Toast';
import { FEELINGS, MOOD_SCALE } from '../../constants';
import { SUPPORT_LINE } from '../../services/safety';
import { newId } from '../../utils/id';
import type { MoodCheckIn, MoodLevel } from '../../types';

/** Check-in: pick a face, then optionally feeling words and a note (the note goes through the safety check). */
const MoodLogger: React.FC<{ onSave: (e: MoodCheckIn) => void }> = ({ onSave }) => {
  const { guard } = useSafety();
  const toast = useToast();
  const [level, setLevel] = useState<MoodLevel | null>(null);
  const [feelings, setFeelings] = useState<string[]>([]);
  const [note, setNote] = useState('');

  const save = () => {
    if (!level) return;
    const risk = note.trim() ? guard(note) : 'none';
    if (risk === 'crisis') return; // the help window is open; nothing is saved
    const m = MOOD_SCALE.find(x => x.level === level)!;
    onSave({ id: newId(), date: new Date().toISOString(), type: 'mood', mood: m.mood, moodIcon: m.icon, level, feelings, note: note.trim() || undefined });
    toast(risk === 'concern' ? `Check-in saved. ${SUPPORT_LINE}` : 'Check-in saved.');
    setLevel(null); setFeelings([]); setNote('');
  };

  return (
    <div>
      <div className="grid grid-cols-5 gap-2 sm:gap-3" role="group" aria-label="How are you feeling?">
        {MOOD_SCALE.map(m => (
          <button key={m.level} type="button" aria-pressed={level === m.level} onClick={() => setLevel(level === m.level ? null : m.level)}
            className={`group flex flex-col items-center gap-1.5 rounded-2xl py-3 sm:py-4 border transition-[background-color,border-color,transform] duration-200 ease-out active:scale-[0.97]
              ${level === m.level ? 'bg-accent-soft border-accent/60' : 'bg-surface/60 border-line/70 hover:bg-surface'}`}>
            <span className={`text-[2rem] sm:text-[2.4rem] leading-none transition-transform duration-200 ease-out ${level === m.level ? 'scale-110' : ''}`} aria-hidden="true">{m.icon}</span>
            <span className="text-xs sm:text-sm font-medium text-ink">{m.label}</span>
          </button>
        ))}
      </div>

      {level && (
        <div className="mt-5 grid gap-4 enter">
          <fieldset>
            <legend className="label">Any words for it? <span className="font-normal text-ink-2">(optional)</span></legend>
            <div className="flex flex-wrap gap-2">
              {FEELINGS.map(f => (
                <button key={f} type="button" className="chip" aria-pressed={feelings.includes(f)}
                  onClick={() => setFeelings(fs => (fs.includes(f) ? fs.filter(x => x !== f) : [...fs, f]))}>{f}</button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="checkin-note" className="label">Add a note <span className="font-normal text-ink-2">(optional)</span></label>
            <textarea id="checkin-note" className="field writing min-h-[80px]" value={note} onChange={e => setNote(e.target.value)} maxLength={500}
              placeholder="What's behind it?" />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => { setLevel(null); setFeelings([]); setNote(''); }}>Cancel</Button>
            <Button onClick={save}>Save check-in</Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MoodLogger;
