import React from 'react';
import { MOOD_SCALE } from '../../constants';
import { daysNeededForChart, lastDays } from '../../services/insights';
import type { LogEntry } from '../../types';

const MOOD_BG = ['', 'bg-mood-1', 'bg-mood-2', 'bg-mood-3', 'bg-mood-4', 'bg-mood-5']; // literal names for Tailwind
const face = (score: number) => MOOD_SCALE[Math.min(4, Math.max(0, Math.round(score) - 1))];

/** The last 7 days: one bar per day, as high as that day's average mood, with its face underneath. */
const WeekMood: React.FC<{ entries: LogEntry[] }> = ({ entries }) => {
  const days = lastDays(entries, 7);
  const needed = daysNeededForChart(entries);
  const logged = days.filter(d => d.score !== null).length;

  if (needed > 0 && logged === 0) {
    return (
      <div className="rounded-2xl bg-sunken/60 px-5 py-8 text-center">
        <div className="flex justify-center gap-3 mb-3" aria-hidden="true">
          {[40, 64, 52, 76, 58, 70, 46].map((h, i) => <span key={i} className="w-3 rounded-full bg-line/80" style={{ height: h * 0.5 }} />)}
        </div>
        <p className="text-ink font-medium">Your week will show here</p>
        <p className="hint mt-1">Check in on {needed} {needed === 1 ? 'day' : 'different days'} to start seeing your pattern.</p>
      </div>
    );
  }

  return (
    <figure>
      <ol className="grid grid-cols-7 gap-2 items-end h-44" aria-label="Your mood over the last 7 days">
        {days.map((d, i) => {
          const isToday = i === 6;
          const f = d.score !== null ? face(d.score) : null;
          return (
            <li key={d.date} className="flex flex-col items-center justify-end h-full gap-2">
              <span className="sr-only">{`${d.label}: ${f ? `${f.label}, ${d.score} out of 5 from ${d.count} ${d.count === 1 ? 'log' : 'logs'}` : 'no check-in'}`}</span>
              <div className="flex-1 w-full flex items-end justify-center" aria-hidden="true" title={f ? `${d.score} out of 5` : 'No check-in'}>
                {d.score !== null
                  ? <span className={`w-full max-w-[2.6rem] rounded-2xl ${MOOD_BG[Math.round(d.score)]} transition-[height] duration-500 ease-out`} style={{ height: `${(d.score / 5) * 100}%` }} />
                  : <span className="w-full max-w-[2.6rem] h-2 rounded-full bg-line/70" />}
              </div>
              <span className="text-xl leading-none h-6" aria-hidden="true">{f?.icon ?? ''}</span>
              <span className={`text-xs ${isToday ? 'font-semibold text-ink' : 'text-ink-2'}`} aria-hidden="true">{isToday ? 'Today' : d.label}</span>
            </li>
          );
        })}
      </ol>
      {needed > 0 && <figcaption className="hint mt-3">Check in on {needed} more {needed === 1 ? 'day' : 'days'} to see patterns on Progress.</figcaption>}
    </figure>
  );
};

export default WeekMood;
