import React, { useEffect, useRef, useState } from 'react';
import Icon from '../ui/Icon';
import { usePrefs } from '../../hooks/usePrefs';

// In for 4, hold for 2, out for 6: a longer out-breath helps the body slow down (the same pattern as the tips).
export const PHASES = [
  { label: 'Breathe in', ms: 4000, scale: 1 },
  { label: 'Hold', ms: 2000, scale: 1 },
  { label: 'Breathe out', ms: 6000, scale: 0.6 },
] as const;
const CYCLE = PHASES.reduce((s, p) => s + p.ms, 0);

/** Which phase is running after `elapsed` ms, and how long it has left. */
export function breathPhase(elapsed: number): { index: number; left: number } {
  let t = elapsed % CYCLE;
  for (let index = 0; index < PHASES.length; index++) {
    if (t < PHASES[index].ms) return { index, left: PHASES[index].ms - t };
    t -= PHASES[index].ms;
  }
  return { index: 0, left: PHASES[0].ms };
}

const LENGTHS = [1, 2, 5];

/** The pacer: a circle that grows while breathing in, rests on the hold and shrinks while breathing out. */
const BreathingExercise: React.FC<{ onFinish: (minutes: number) => void }> = ({ onFinish }) => {
  const { reduceMotion } = usePrefs();
  const [minutes, setMinutes] = useState(2);
  const [running, setRunning] = useState(false);
  const [index, setIndex] = useState(-1); // -1: resting, before the first breath
  const [elapsed, setElapsed] = useState(0);
  const [left, setLeft] = useState(0);
  const finish = useRef(onFinish);
  finish.current = onFinish;

  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const t = performance.now() - start;
      if (t >= minutes * 60000) { setRunning(false); setIndex(-1); setElapsed(0); finish.current(minutes); return; }
      const p = breathPhase(t);
      setIndex(p.index);
      setElapsed(t);
      setLeft(Math.ceil(p.left / 1000));
      timer = setTimeout(tick, Math.min(p.left, 1000) + 10);
    };
    tick();
    return () => clearTimeout(timer);
  }, [running, minutes]);

  const stop = () => {
    setRunning(false);
    setIndex(-1);
    const done = Math.floor(elapsed / 60000);
    if (done >= 1) onFinish(done); // a whole minute or more still counts
    setElapsed(0);
  };

  const phase = index >= 0 ? PHASES[index] : null;
  const scale = phase ? phase.scale : 0.6;
  // With reduced motion the circle stays still; the words and a seconds count do the guiding.
  const style = reduceMotion ? undefined : { transform: `scale(${scale})`, transition: `transform ${phase ? phase.ms : 600}ms cubic-bezier(0.37, 0, 0.63, 1)` };
  const remaining = Math.max(0, Math.ceil((minutes * 60000 - elapsed) / 1000));

  return (
    <div className="grid md:grid-cols-[auto_1fr] gap-6 md:gap-10 items-center">
      <div className="relative w-56 h-56 sm:w-64 sm:h-64 mx-auto grid place-items-center">
        <div className="absolute inset-0 rounded-full border border-accent/25" aria-hidden="true" />
        <div className="absolute inset-0 rounded-full" style={{ ...style, background: 'radial-gradient(circle at 35% 30%, rgb(var(--sky-soft)), rgb(var(--accent-soft)) 60%, rgb(var(--accent) / 0.35))' }} aria-hidden="true" />
        <div className="relative text-center" aria-live="polite">
          <p className="text-xl font-semibold text-ink">{phase ? phase.label : running ? '' : 'Ready when you are'}</p>
          {phase && <p className="text-sm text-ink-2 tabular mt-1">{left}</p>}
        </div>
      </div>
      <div className="grid gap-4">
        <p className="text-ink-2">Breathe in for 4, hold for 2, and breathe out for 6. Follow the circle and the words. If you feel light-headed, return to normal breathing.</p>
        {!running ? (
          <div className="flex flex-wrap items-center gap-3">
            <div role="radiogroup" aria-label="Length" className="flex gap-2">
              {LENGTHS.map(m => (
                <button key={m} type="button" role="radio" aria-checked={minutes === m} className="chip" onClick={() => setMinutes(m)}>{m} min</button>
              ))}
            </div>
            <button type="button" className="btn-primary" onClick={() => setRunning(true)}><Icon name="play" className="w-4 h-4" filled />Start</button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <button type="button" className="btn-secondary" onClick={stop}><Icon name="stop" className="w-4 h-4" />Stop</button>
            <span className="hint tabular" role="timer">{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')} left</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default BreathingExercise;
