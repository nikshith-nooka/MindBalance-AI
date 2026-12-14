import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Icon, { type IconName } from '../ui/Icon';
import { useToast } from '../ui/Toast';
import MoodLogger from './MoodLogger';
import WeekMood from './WeekMood';
import HabitsCard from './HabitsCard';
import { EntryRow } from './LogList';
import { useApp, type Tab } from '../../hooks/useApp';
import { activeStreak, todayOverview } from '../../services/insights';
import { greetingFor, reminderDue } from '../../services/profile';
import { newId } from '../../utils/id';
import { hasSample } from '../../services/sample';
import type { LifestyleLog } from '../../types';

const LifestyleForm: React.FC<{ onLog: (l: LifestyleLog) => void }> = ({ onLog }) => {
  const [sleep, setSleep] = useState(7);
  const [activity, setActivity] = useState(3);
  const [stress, setStress] = useState(3);
  const sliders = [
    { id: 'sleep', label: 'Sleep last night', value: sleep, set: setSleep, min: 0, max: 12, step: 0.5, show: `${sleep} hours` },
    { id: 'activity', label: 'Activity today', value: activity, set: setActivity, min: 1, max: 5, step: 1, show: `${activity} of 5` },
    { id: 'stress', label: 'Stress today', value: stress, set: setStress, min: 1, max: 5, step: 1, show: `${stress} of 5` },
  ];
  return (
    <div className="grid gap-5">
      {sliders.map(s => (
        <div key={s.id}>
          <div className="flex justify-between text-sm mb-2">
            <label htmlFor={`life-${s.id}`} className="font-semibold text-ink">{s.label}</label>
            <span className="text-ink-2 tabular" aria-hidden="true">{s.show}</span>
          </div>
          <input id={`life-${s.id}`} type="range" className="w-full" min={s.min} max={s.max} step={s.step} value={s.value}
            onChange={e => s.set(Number(e.target.value))} aria-valuetext={s.show} />
        </div>
      ))}
      <div className="flex justify-end">
        <Button variant="secondary" onClick={() => onLog({ id: newId(), date: new Date().toISOString(), type: 'lifestyle', sleep, activity, stress })}>Save sleep and activity</Button>
      </div>
    </div>
  );
};

const ACTIONS: { tab: Tab; icon: IconName; title: string; text: string }[] = [
  { tab: 'journal', icon: 'journal', title: 'Write', text: 'Put today into words' },
  { tab: 'mindful', icon: 'mindful', title: 'Breathe', text: 'A slow minute or two' },
  { tab: 'companion', icon: 'chat', title: 'Talk it through', text: 'With your companion' },
  { tab: 'progress', icon: 'progress', title: 'Your progress', text: 'Patterns over time' },
];

const TodayPage: React.FC = () => {
  const { name, data, addEntry, go } = useApp();
  const toast = useToast();
  const { entries, habits, profile } = data;
  const o = todayOverview(entries, habits);
  const streak = activeStreak(entries);
  const due = reminderDue(profile, entries);

  const overview: [string, string][] = [
    [String(o.moods), o.moods === 1 ? 'check-in' : 'check-ins'],
    [String(o.journal), o.journal === 1 ? 'journal entry' : 'journal entries'],
    [String(o.practiceMinutes), 'mindful minutes'],
    [habits.length ? `${o.habitsDone}/${o.habitsTotal}` : '0', 'habits done'],
  ];

  return (
    <div className="grid gap-5 md:gap-6">
      <section aria-labelledby="greeting" className="pt-4 md:pt-8 pb-2">
        <h1 id="greeting" className="text-[2.1rem] md:text-[3rem] leading-[1.1] font-light text-ink">
          {greetingFor()}, <span className="font-semibold">{name}</span>
        </h1>
        <p className="text-xl md:text-2xl font-light text-ink-2 mt-1">How are you feeling today?</p>
      </section>

      {due && (
        <div className="glass rounded-2xl px-5 py-4 flex items-center gap-3" role="status">
          <span className="w-9 h-9 rounded-full bg-peach text-ink grid place-items-center shrink-0"><Icon name="bell" /></span>
          <p className="text-ink">It's past your reminder time. A one-tap check-in below is plenty.</p>
        </div>
      )}

      <Card className="md:p-7">
        <h2 className="sr-only">Check in</h2>
        <MoodLogger onSave={addEntry} />
      </Card>

      <div className="grid md:grid-cols-[1.4fr_1fr] gap-5 md:gap-6">
        <Card title="Your week" description={streak > 1 ? `You've logged something ${streak} days in a row.` : 'One bar per day, from your check-ins and journal.'}>
          <WeekMood entries={entries} />
          {hasSample(entries) && <p className="text-sm text-accent mt-3">Includes sample data. Remove it on Progress or in Settings.</p>}
        </Card>
        <Card title="Today so far">
          <dl className="grid grid-cols-2 gap-3">
            {overview.map(([value, label]) => (
              <div key={label} className="rounded-2xl bg-sunken/60 px-4 py-3">
                <dt className="sr-only">{label}</dt>
                <dd><span className="block text-2xl font-semibold text-ink tabular">{value}</span><span className="text-sm text-ink-2">{label}</span></dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      <nav aria-label="Things to do" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {ACTIONS.map(a => (
          <button key={a.tab} type="button" onClick={() => go(a.tab)}
            className="glass rounded-2xl p-4 text-left flex flex-col gap-3 transition-transform duration-150 ease-out active:scale-[0.98] hover:bg-surface">
            <span className="w-10 h-10 rounded-full bg-accent-soft text-accent grid place-items-center"><Icon name={a.icon} /></span>
            <span><span className="block font-semibold text-ink">{a.title}</span><span className="text-sm text-ink-2">{a.text}</span></span>
          </button>
        ))}
      </nav>

      <div className="grid md:grid-cols-2 gap-5 md:gap-6 items-start">
        <HabitsCard />
        <Card title="Sleep and activity" description="Helps Progress spot what goes with your better days.">
          <LifestyleForm onLog={l => { addEntry(l); toast(`Saved: ${l.sleep} hours of sleep, activity ${l.activity} of 5, stress ${l.stress} of 5.`); }} />
        </Card>
      </div>

      <Card title="Recent activity" action={entries.length > 0 && <button type="button" className="btn-quiet" onClick={() => go('journal')}>See all</button>}>
        {entries.length === 0
          ? <p className="hint">Nothing yet. Your check-ins, journal entries and sessions will appear here.</p>
          : <ul className="grid gap-2">{entries.slice(0, 5).map(e => <li key={e.id}><EntryRow entry={e} /></li>)}</ul>}
      </Card>
    </div>
  );
};

export default TodayPage;
