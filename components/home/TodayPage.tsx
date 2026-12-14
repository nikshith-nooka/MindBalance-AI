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
import { greetingFor, habitReminderDue, reminderDue } from '../../services/profile';
import HelpedCard from '../wellness/HelpedCard';
import { TODAY_SECTIONS } from '../../services/accounts';
import { newId } from '../../utils/id';
import { hasSample } from '../../services/sample';
import type { LifestyleLog, TodaySection } from '../../types';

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

const SECTION_NAMES: Record<TodaySection, string> = {
  checkin: 'Mood check-in', week: 'Your week and today so far', suggestions: 'Things that seemed to help you', actions: 'Shortcuts',
  habits: 'Habits', lifestyle: 'Sleep and activity', recent: 'Recent activity',
};
const HALF: TodaySection[] = ['habits', 'lifestyle'];

/** The saved order, with any section added in a later version placed at the end. */
export const sectionOrder = (layout: { order: TodaySection[]; hidden: TodaySection[] } | undefined): TodaySection[] => {
  const saved = (layout?.order ?? []).filter(s => TODAY_SECTIONS.includes(s));
  return [...saved, ...TODAY_SECTIONS.filter(s => !saved.includes(s))];
};

/** Move sections up or down and show or hide them. Saved to this account (encrypted with the passcode). */
const Customise: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { data, setProfile } = useApp();
  const order = sectionOrder(data.profile.layout);
  const hidden = data.profile.layout?.hidden ?? [];
  const save = (o: TodaySection[], h: TodaySection[]) => setProfile({ layout: { order: o, hidden: h } });
  const move = (i: number, d: -1 | 1) => { const o = [...order]; [o[i], o[i + d]] = [o[i + d], o[i]]; save(o, hidden); };
  return (
    <Card title="Customise Today" description="Reorder the sections or hide the ones you don't use. This is saved to your account."
      action={<button type="button" className="btn-primary" onClick={onDone}>Done</button>}>
      <ol className="grid gap-2">
        {order.map((sec, i) => (
          <li key={sec} className="row flex items-center gap-2 pl-4 pr-1 py-1.5">
            <span className={`flex-1 ${hidden.includes(sec) ? 'text-ink-2 line-through decoration-ink-2/40' : 'text-ink'}`}>{SECTION_NAMES[sec]}</span>
            <label className="flex items-center gap-2 text-sm text-ink-2 mr-1">
              <input type="checkbox" className="w-4 h-4" checked={!hidden.includes(sec)}
                onChange={e => save(order, e.target.checked ? hidden.filter(h => h !== sec) : [...hidden, sec])} />
              Show<span className="sr-only"> {SECTION_NAMES[sec]}</span>
            </label>
            <button type="button" className="icon-btn w-9 h-9" disabled={i === 0} aria-label={`Move ${SECTION_NAMES[sec]} up`} onClick={() => move(i, -1)}><Icon name="up" className="w-4 h-4" /></button>
            <button type="button" className="icon-btn w-9 h-9" disabled={i === order.length - 1} aria-label={`Move ${SECTION_NAMES[sec]} down`} onClick={() => move(i, 1)}><Icon name="down" className="w-4 h-4" /></button>
          </li>
        ))}
      </ol>
      <button type="button" className="btn-quiet mt-3 -ml-3" onClick={() => save(TODAY_SECTIONS, [])}>Reset to the usual layout</button>
    </Card>
  );
};

const TodayPage: React.FC = () => {
  const { name, data, addEntry, go } = useApp();
  const toast = useToast();
  const [customising, setCustomising] = useState(false);
  const { entries, habits, profile } = data;
  const o = todayOverview(entries, habits);
  const streak = activeStreak(entries);
  const due = reminderDue(profile, entries);
  const habitsDue = habits.filter(h => habitReminderDue(h));
  const hidden = profile.layout?.hidden ?? [];

  const overview: [string, string][] = [
    [String(o.moods), o.moods === 1 ? 'check-in' : 'check-ins'],
    [String(o.journal), o.journal === 1 ? 'journal entry' : 'journal entries'],
    [String(o.practiceMinutes), 'mindful minutes'],
    [habits.length ? `${o.habitsDone}/${o.habitsTotal}` : '0', 'habits done'],
  ];

  const sections: Record<TodaySection, React.ReactNode> = {
    checkin: (
      <Card className="md:p-7">
        <h2 className="sr-only">Check in</h2>
        <MoodLogger onSave={addEntry} />
      </Card>
    ),
    week: (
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
    ),
    suggestions: <HelpedCard action={<button type="button" className="btn-quiet whitespace-nowrap" onClick={() => go('mindful')}>Open Mindful</button>} />,
    actions: (
      <nav aria-label="Things to do" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {ACTIONS.map(a => (
          <button key={a.tab} type="button" onClick={() => go(a.tab)}
            className="glass rounded-2xl p-4 text-left flex flex-col gap-3 transition-transform duration-150 ease-out active:scale-[0.98] hover:bg-surface">
            <span className="w-10 h-10 rounded-full bg-accent-soft text-accent grid place-items-center"><Icon name={a.icon} /></span>
            <span><span className="block font-semibold text-ink">{a.title}</span><span className="text-sm text-ink-2">{a.text}</span></span>
          </button>
        ))}
      </nav>
    ),
    habits: <HabitsCard />,
    lifestyle: (
      <Card title="Sleep and activity" description="Helps Progress spot what goes with your better days.">
        <LifestyleForm onLog={l => { addEntry(l); toast(`Saved: ${l.sleep} hours of sleep, activity ${l.activity} of 5, stress ${l.stress} of 5.`); }} />
      </Card>
    ),
    recent: (
      <Card title="Recent activity" action={entries.length > 0 && <button type="button" className="btn-quiet" onClick={() => go('journal')}>See all</button>}>
        {entries.length === 0
          ? <p className="hint">Nothing yet. Your check-ins, journal entries and sessions will appear here.</p>
          : <ul className="grid gap-2">{entries.slice(0, 5).map(e => <li key={e.id}><EntryRow entry={e} /></li>)}</ul>}
      </Card>
    ),
  };

  return (
    <div className="grid gap-5 md:gap-6">
      <section aria-labelledby="greeting" className="pt-4 md:pt-8 pb-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="greeting" className="text-[2.1rem] md:text-[3rem] leading-[1.1] font-light text-ink">
            {greetingFor()}, <span className="font-semibold">{name}</span>
          </h1>
          <p className="text-xl md:text-2xl font-light text-ink-2 mt-1">How are you feeling today?</p>
        </div>
        {!customising && <button type="button" className="btn-quiet" onClick={() => setCustomising(true)}><Icon name="settings" className="w-4 h-4" />Customise</button>}
      </section>

      {(due || habitsDue.length > 0) && (
        <div className="glass rounded-2xl px-5 py-4 flex items-center gap-3" role="status">
          <span className="w-9 h-9 rounded-full bg-peach text-ink grid place-items-center shrink-0"><Icon name="bell" /></span>
          <p className="text-ink">
            {due && "It's past your reminder time. A one-tap check-in below is plenty. "}
            {habitsDue.length > 0 && `Still to do today: ${habitsDue.map(h => h.name).join(', ')}.`}
          </p>
        </div>
      )}

      {customising && <Customise onDone={() => setCustomising(false)} />}

      <div className="flex flex-wrap gap-5 md:gap-6">
        {sectionOrder(profile.layout).filter(sec => !hidden.includes(sec)).map(sec => (
          <div key={sec} className={`basis-full min-w-0 ${HALF.includes(sec) ? 'md:basis-[calc(50%-12px)] grow' : ''}`}>{sections[sec]}</div>
        ))}
      </div>
    </div>
  );
};

export default TodayPage;
