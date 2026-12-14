import React, { useMemo, useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import { useToast } from '../ui/Toast';
import MoodChart from './MoodChart';
import { useApp } from '../../hooks/useApp';
import { basedOn, CONFIDENCE_TEXT, daysNeededForChart, lastDays, logsNeededForInsights, personalInsights, practiceMinutesThisWeek, streaks } from '../../services/insights';
import { hasSample } from '../../services/sample';
import SampleDataButton from './SampleDataButton';
import { generateWellnessReport } from '../../services/wellnessService';

const download = (name: string, text: string) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
};

const InsightsPage: React.FC = () => {
  const { data, exportCorrections } = useApp();
  const toast = useToast();
  const entries = data.entries;
  const [range, setRange] = useState(30);
  const [report, setReport] = useState('');

  const days = useMemo(() => lastDays(entries, range), [entries, range]);
  const needed = daysNeededForChart(entries);
  const found = useMemo(() => personalInsights(entries, data.habits), [entries, data.habits]);
  const logsNeeded = logsNeededForInsights(entries);
  const streak = useMemo(() => streaks(entries, data.habits), [entries, data.habits]);
  const feelings = useMemo(() => {
    const n = new Map<string, number>();
    entries.forEach(e => (e.type === 'journal' ? e.emotions : e.type === 'mood' ? e.feelings ?? [] : []).forEach(f => n.set(f.toLowerCase(), (n.get(f.toLowerCase()) ?? 0) + 1)));
    return [...n].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [entries]);

  const checkins30 = lastDays(entries, 30).reduce((s, d) => s + d.count, 0);
  const stats: [string, string][] = [
    [String(streak.current), `days in a row (longest ${streak.longest})`],
    [String(practiceMinutesThisWeek(entries)), 'mindful minutes, last 7 days'],
    [String(checkins30), 'moods logged, last 30 days'],
    [String(entries.filter(e => e.type === 'journal').length), 'journal entries'],
  ];

  return (
    <div className="grid gap-5 md:gap-6">
      <header className="pt-4 md:pt-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[2rem] md:text-[2.6rem] font-light text-ink leading-tight">Progress</h1>
          <p className="text-ink-2 mt-1">Everything here is worked out from what you log, in this browser.</p>
        </div>
      </header>

      {hasSample(entries) && (
        <div className="glass rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3" role="status">
          <p className="text-ink"><span className="font-semibold">You're looking at sample data.</span> It is mixed with anything you logged yourself.</p>
          <SampleDataButton />
        </div>
      )}

      <Card title="Mood over time" description="Average of your check-ins and journal entries each day, from very low (1) to great (5)."
        action={needed === 0 && (
          <div role="radiogroup" aria-label="Range" className="flex gap-1">
            {[14, 30].map(r => <button key={r} type="button" role="radio" aria-checked={range === r} className="chip min-h-[36px] px-3" onClick={() => setRange(r)}>{r} days</button>)}
          </div>
        )}>
        {needed > 0 ? (
          <div className="rounded-2xl bg-sunken/60 px-6 py-10 text-center">
            <svg viewBox="0 0 200 60" className="w-48 mx-auto mb-4" aria-hidden="true">
              <path d="M0 45 C30 40 40 20 70 25 S120 50 140 30 S180 10 200 18" fill="none" stroke="rgb(var(--line))" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 8" />
            </svg>
            <p className="text-ink font-medium">Your chart starts after {needed} more {needed === 1 ? 'day' : 'days'} of check-ins</p>
            <p className="hint mt-1 mb-5">Log your mood on Today, or write in your journal, on different days.</p>
            <SampleDataButton />
          </div>
        ) : (
          <div className="h-64 md:h-72"><MoodChart days={days} /></div>
        )}
      </Card>

      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map(([value, label]) => (
          <div key={label} className="glass rounded-2xl px-4 py-4">
            <dt className="sr-only">{label}</dt>
            <dd><span className="block text-3xl font-light text-ink tabular">{value}</span><span className="text-sm text-ink-2">{label}</span></dd>
          </div>
        ))}
      </dl>

      <div className="grid md:grid-cols-2 gap-5 md:gap-6 items-start">
        <Card title="Your patterns" description="What has gone with your better and harder days. These go together in your logs; that does not mean one causes the other.">
          {logsNeeded > 0 ? (
            <p className="hint">Patterns start after {logsNeeded} more mood {logsNeeded === 1 ? 'log' : 'logs'} (a check-in or journal entry). Until then there is too little to say anything fair.</p>
          ) : found.length === 0 ? (
            <p className="hint">Nothing clear yet. A pattern shows when something goes with a mood at least half a point higher or lower, with at least 3 days or logs on each side.</p>
          ) : (
            <ul className="grid gap-3">
              {found.slice(0, 8).map(f => (
                <li key={f.id} className="row px-4 py-3 flex gap-3">
                  <span className={`w-8 h-8 rounded-full grid place-items-center shrink-0 ${f.direction === 'better' ? 'bg-sage-soft text-sage' : 'bg-peach text-ink'}`}>
                    <Icon name={f.direction === 'better' ? 'up' : 'down'} className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-ink">{f.text}</p>
                    <p className="hint mt-0.5">{CONFIDENCE_TEXT[f.confidence]}. {basedOn(f)}.</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {(streak.checkIn > 1 || streak.bestHabit) && (
            <p className="text-sm text-ink-2 mt-4">
              {streak.checkIn > 1 && `You've logged your mood ${streak.checkIn} days in a row. `}
              {streak.bestHabit && `"${streak.bestHabit.name}" is on a ${streak.bestHabit.days}-day run.`}
            </p>
          )}
        </Card>

        <Card title="Feelings that came up most" description="From your journal reflections and check-in words.">
          {feelings.length === 0
            ? <p className="hint">These appear once you journal or add words to a check-in.</p>
            : <ul className="flex flex-wrap gap-2">{feelings.map(([f, n]) => <li key={f} className="rounded-full bg-accent-soft text-ink px-3 py-1 capitalize">{f} <span className="text-ink-2 tabular">{n}</span></li>)}</ul>}
        </Card>
      </div>

      <Card title="Your wellness snapshot" description="A short summary of your last 30 logs, with one gentle suggestion.">
        <div className="flex flex-wrap gap-2">
          <Button onClick={async () => setReport(await generateWellnessReport(entries))}>{report ? 'Refresh snapshot' : 'Make my snapshot'}</Button>
          <Button variant="quiet" onClick={async () => { download('mindbalance-mood-feedback.json', await exportCorrections()); toast('Downloaded your mood corrections.'); }}>
            <Icon name="download" className="w-4 h-4" />Download mood corrections
          </Button>
        </div>
        {report && <p className="whitespace-pre-line text-ink leading-relaxed rounded-2xl bg-sunken/60 px-5 py-4 mt-4 enter" role="status">{report}</p>}
      </Card>
    </div>
  );
};

export default InsightsPage;
