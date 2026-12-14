import { describe, expect, it } from 'vitest';
import { breathPhase, PHASES } from '../components/wellness/BreathingExercise';

describe('guided breathing', () => {
  it('shows each word for exactly as long as the circle moves for it', () => {
    expect(PHASES.map(p => [p.label, p.ms])).toEqual([['Breathe in', 4000], ['Hold', 2000], ['Breathe out', 6000]]);
    expect(breathPhase(0)).toEqual({ index: 0, left: 4000 });
    expect(breathPhase(3999).index).toBe(0);
    expect(breathPhase(4000)).toEqual({ index: 1, left: 2000 });
    expect(breathPhase(6500)).toEqual({ index: 2, left: 5500 });
    expect(breathPhase(12000)).toEqual({ index: 0, left: 4000 }); // next cycle
  });
});
