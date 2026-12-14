import React, { useEffect, useState } from 'react';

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

const BreathingExercise: React.FC = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const start = performance.now();
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const p = breathPhase(performance.now() - start);
      setIndex(p.index);
      timer = setTimeout(tick, p.left + 10);
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  const phase = PHASES[index];
  // The circle grows while breathing in, stays during the hold and shrinks while breathing out,
  // over exactly the time the words show.
  const style = { transform: `scale(${phase.scale})`, transition: `transform ${phase.ms}ms ease-in-out` };

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-48 h-48 flex items-center justify-center">
        <div className="absolute w-full h-full bg-sky-200 rounded-full" style={style}></div>
        <span className="relative z-10 text-xl font-semibold text-text-primary" aria-live="polite">{phase.label}</span>
      </div>
    </div>
  );
};

export default BreathingExercise;
