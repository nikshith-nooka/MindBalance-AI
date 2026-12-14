import React, { useState } from 'react';
import Card from '../ui/Card';
import Icon from '../ui/Icon';
import { useSafety } from '../ui/Safety';
import { useToast } from '../ui/Toast';
import { useApp } from '../../hooks/useApp';
import { dayKey, habitStreak } from '../../services/insights';
import { suggestedHabits } from '../../services/profile';
import { newId } from '../../utils/id';

/** Daily habits: tick today, see the run of days, add or remove. Names go through the safety check like any text. */
const HabitsCard: React.FC = () => {
  const { data, setHabits } = useApp();
  const { guard } = useSafety();
  const toast = useToast();
  const [name, setName] = useState('');
  const [adding, setAdding] = useState(false);
  const today = dayKey(new Date());
  const habits = data.habits;

  const add = (raw: string) => {
    const n = raw.trim();
    if (!n) return;
    if (guard(n) === 'crisis') return;
    if (habits.some(h => h.name.toLowerCase() === n.toLowerCase())) { toast('You already have that habit.'); return; }
    setHabits(hs => [...hs, { id: newId(), name: n, days: [] }]);
    setName('');
    setAdding(false);
    toast(`Added "${n}".`);
  };

  const toggle = (id: string) => setHabits(hs => hs.map(h => (h.id !== id ? h
    : { ...h, days: h.days.includes(today) ? h.days.filter(d => d !== today) : [...h.days, today] })));

  const done = habits.filter(h => h.days.includes(today)).length;

  return (
    <Card title="Habits" description={habits.length ? `${done} of ${habits.length} done today` : 'Small things you want to do most days.'}
      action={!adding && <button type="button" className="btn-quiet" onClick={() => setAdding(true)}><Icon name="plus" className="w-4 h-4" />Add</button>}>
      {habits.length === 0 && !adding && (
        <div className="grid gap-2">
          <p className="hint">Try one of these, or add your own:</p>
          <div className="flex flex-wrap gap-2">
            {suggestedHabits(data.profile.goals).map(h => <button key={h} type="button" className="chip" onClick={() => add(h)}><Icon name="plus" className="w-4 h-4" />{h}</button>)}
          </div>
        </div>
      )}

      {habits.length > 0 && (
        <ul className="grid gap-2">
          {habits.map(h => {
            const on = h.days.includes(today);
            const streak = habitStreak(h);
            return (
              <li key={h.id} className="row flex items-center gap-3 pl-2 pr-1 py-1.5">
                <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(h.id)}
                  className={`w-10 h-10 shrink-0 rounded-full grid place-items-center border-2 transition-colors duration-200
                    ${on ? 'bg-sage border-sage text-surface' : 'border-line text-transparent hover:border-sage'}`}
                  aria-label={`${h.name}, done today`}>
                  <Icon name="check" className="w-5 h-5" />
                </button>
                <span className={`flex-1 ${on ? 'text-ink-2 line-through decoration-ink-2/40' : 'text-ink'}`}>{h.name}</span>
                {streak > 1 && <span className="text-xs font-medium text-sage tabular whitespace-nowrap">{streak} days in a row</span>}
                <button type="button" className="icon-btn w-9 h-9" aria-label={`Remove ${h.name}`}
                  onClick={() => { setHabits(hs => hs.filter(x => x.id !== h.id)); toast(`Removed "${h.name}".`); }}>
                  <Icon name="trash" className="w-4 h-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {adding && (
        <form className="flex gap-2 mt-3" onSubmit={e => { e.preventDefault(); add(name); }}>
          <label htmlFor="habit-name" className="sr-only">New habit</label>
          <input id="habit-name" className="field" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Drink a glass of water" maxLength={60} autoFocus />
          <button type="submit" className="btn-primary" disabled={!name.trim()}>Add</button>
          <button type="button" className="btn-secondary" onClick={() => { setAdding(false); setName(''); }}>Cancel</button>
        </form>
      )}
    </Card>
  );
};

export default HabitsCard;
