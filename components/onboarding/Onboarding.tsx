import React, { useState } from 'react';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import { HelpButton, useSafety } from '../ui/Safety';
import { Wordmark } from '../layout/AppShell';
import { CompanionQuestion, GoalsQuestion, LookQuestion, RhythmQuestion } from './Questions';
import { useApp } from '../../hooks/useApp';
import { goalsFromNote, suggestedHabits } from '../../services/profile';
import { SUPPORT_LINE } from '../../services/safety';
import { newId } from '../../utils/id';
import type { Profile } from '../../types';

const STEPS = ['What brings you here', 'Your companion', 'Your rhythm', 'Look and feel', 'Small habits'];

/** Optional welcome questions after making a space. Every step can be skipped; every answer can be changed later. */
const Onboarding: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { name, data, setProfile, setHabits } = useApp();
  const { guard } = useSafety();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Profile>(data.profile);
  const [note, setNote] = useState(data.profile.note ?? '');
  const [noteState, setNoteState] = useState<'none' | 'crisis' | 'concern'>('none');
  const [habits, setPicked] = useState<string[]>([]);
  const patch = (p: Partial<Profile>) => setDraft(d => ({ ...d, ...p }));

  const save = (onboarding: 'done' | 'skipped') => {
    setProfile({ ...draft, onboarding });
    if (habits.length) setHabits(hs => [...hs, ...habits.filter(h => !hs.some(x => x.name === h)).map(h => ({ id: newId(), name: h, days: [] }))]);
    onDone();
  };

  const next = () => {
    if (step === 0 && note.trim()) {
      // The note is free text: it goes through the safety check before it is kept.
      const risk = guard(note);
      if (risk === 'crisis') { setNote(''); patch({ note: undefined }); setNoteState('crisis'); return; }
      patch({ note: note.trim(), goals: [...new Set([...draft.goals, ...goalsFromNote(note)])] });
      setNoteState(risk === 'concern' ? 'concern' : 'none');
      if (risk === 'concern' && noteState !== 'concern') return; // show the support line before moving on
    }
    if (step === STEPS.length - 1) save('done');
    else setStep(s => s + 1);
  };

  const ideas = suggestedHabits(draft.goals);

  return (
    <div className="min-h-[100dvh] flex flex-col px-4 md:px-8 pt-[max(env(safe-area-inset-top),1rem)] pb-6">
      <header className="max-w-2xl w-full mx-auto flex items-center justify-between py-2">
        <Wordmark />
        <HelpButton compact />
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto py-6">
        <div className="flex items-center justify-between gap-4 mb-3">
          <p className="hint tabular" id="step-label">Step {step + 1} of {STEPS.length}</p>
          <button type="button" className="btn-quiet" onClick={() => save('skipped')}>Skip setup</button>
        </div>
        <div className="h-1.5 rounded-full bg-sunken overflow-hidden mb-8" role="progressbar" aria-labelledby="step-label"
          aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
          <div className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>

        <section className="card md:p-8 enter" key={step} aria-labelledby="step-title">
          <h1 id="step-title" className="text-2xl md:text-3xl font-light text-ink mb-1">
            {step === 0 ? <>Hello, <span className="font-semibold">{name}</span>.</> : STEPS[step]}
          </h1>
          <p className="hint mb-6">
            {[
              'A few optional questions so MindBalance fits you. Nothing here is shared; it stays in this browser.',
              'The companion matches what you write to written support topics. Choose the tone you prefer.',
              'Pick what helps you keep going.',
              'Make it comfortable for your eyes.',
              'Small daily habits you can tick off on Today. Pick any, or none.',
            ][step]}
          </p>

          {step === 0 && (
            <div className="grid gap-6">
              <GoalsQuestion goals={draft.goals} onChange={goals => patch({ goals })} />
              <div>
                <label htmlFor="note" className="label">Anything else you'd like to add? <span className="font-normal text-ink-2">(optional)</span></label>
                <textarea id="note" className="field writing min-h-[96px]" value={note} maxLength={400}
                  onChange={e => { setNote(e.target.value); setNoteState('none'); }} placeholder="In your own words" />
                {noteState === 'crisis' && (
                  <p role="alert" className="text-sm text-ink mt-2">We didn't save that note. Please reach out to one of the services in the help window: you deserve support right now. You can continue setting up whenever you're ready.</p>
                )}
                {noteState === 'concern' && <p role="status" className="text-sm text-ink mt-2">Thank you for sharing that. {SUPPORT_LINE}</p>}
              </div>
            </div>
          )}
          {step === 1 && <CompanionQuestion value={draft.companion} onChange={companion => patch({ companion })} />}
          {step === 2 && <RhythmQuestion journalStyle={draft.journalStyle} reminder={draft.reminder} onChange={patch} />}
          {step === 3 && <LookQuestion />}
          {step === 4 && (
            <fieldset>
              <legend className="sr-only">Habits to add</legend>
              <div className="grid gap-2">
                {ideas.map(h => (
                  <label key={h} className="row flex items-center gap-3 p-4 cursor-pointer">
                    <input type="checkbox" className="w-5 h-5" checked={habits.includes(h)}
                      onChange={e => setPicked(p => (e.target.checked ? [...p, h] : p.filter(x => x !== h)))} />
                    <span className="text-ink">{h}</span>
                  </label>
                ))}
              </div>
              <p className="hint mt-3">You can add your own habits on Today.</p>
            </fieldset>
          )}

          <div className="flex items-center justify-between gap-2 mt-8">
            {step > 0 ? <Button variant="secondary" onClick={() => setStep(s => s - 1)}><Icon name="back" className="w-4 h-4" />Back</Button> : <span />}
            <Button onClick={next}>{step === STEPS.length - 1 ? 'Start using MindBalance' : noteState === 'concern' && step === 0 ? 'Continue anyway' : 'Continue'}</Button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Onboarding;
