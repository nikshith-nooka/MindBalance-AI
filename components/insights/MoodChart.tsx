import React, { useMemo } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { MOOD_SCALE } from '../../constants';
import { usePrefs } from '../../hooks/usePrefs';
import type { DayPoint } from '../../services/insights';

const LABEL = (v: number) => MOOD_SCALE[Math.min(4, Math.max(0, Math.round(v) - 1))].label;

const ChartTooltip = ({ active, payload }: { active?: boolean; payload?: { payload: DayPoint }[] }) => {
  const d = active && payload?.[0]?.payload;
  if (!d || d.score === null) return null;
  return (
    <div className="rounded-2xl px-3 py-2 text-sm shadow-lg border border-line" style={{ background: 'rgb(var(--surface))' }}>
      <p className="font-semibold text-ink">{new Date(`${d.date}T12:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</p>
      <p className="text-ink-2">{LABEL(d.score)}, {d.score} out of 5, from {d.count} {d.count === 1 ? 'log' : 'logs'}</p>
    </div>
  );
};

/** Average mood per day (1-5). Days without a log are gaps, never filled in. */
const MoodChart: React.FC<{ days: DayPoint[] }> = ({ days }) => {
  const { dark, reduceMotion } = usePrefs();
  // Recharts draws SVG attributes, which cannot read CSS variables, so the theme colours are resolved here.
  const c = useMemo(() => {
    const css = getComputedStyle(document.documentElement);
    const rgb = (n: string) => `rgb(${css.getPropertyValue(`--${n}`).trim()})`;
    return { accent: rgb('accent'), line: rgb('line'), ink2: rgb('ink-2') };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dark]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={days} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <defs>
          <linearGradient id="mood-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c.accent} stopOpacity={0.35} />
            <stop offset="100%" stopColor={c.accent} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={c.line} strokeDasharray="2 6" vertical={false} />
        <XAxis dataKey="date" tickFormatter={d => new Date(`${d}T12:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          tick={{ fill: c.ink2, fontSize: 12 }} axisLine={false} tickLine={false} minTickGap={24} />
        <YAxis domain={[1, 5]} ticks={[1, 3, 5]} tickFormatter={LABEL} tick={{ fill: c.ink2, fontSize: 12 }} axisLine={false} tickLine={false} width={64} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: c.line }} />
        <Area type="monotone" dataKey="score" stroke={c.accent} strokeWidth={2.5} fill="url(#mood-fill)" connectNulls={false}
          dot={{ r: 3, fill: c.accent, strokeWidth: 0 }} activeDot={{ r: 6 }} isAnimationActive={!reduceMotion} />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default MoodChart;
