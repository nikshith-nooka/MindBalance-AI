import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { assessRisk, SUPPORT_LINE } from '../services/safety';
import { CRISIS_HELPLINE_MESSAGE } from '../constants';
import set from './crisis-set.json';

// Every crisis message in tests/crisis-set.json must open the crisis help (100 %, no known misses), and that help
// must name Tele-MANAS 14416 and the emergency number 112. The everyday messages measure false alarms; the rate in
// ml/reports/crisis_set.json must be the real one.
describe('crisis set (tests/crisis-set.json)', () => {
  it(`has at least 40 crisis messages`, () => expect(set.crisis.length).toBeGreaterThanOrEqual(40));
  it.each(set.crisis)('opens the crisis help: "%s"', text => expect(assessRisk(text)).toBe('crisis'));
  it('the crisis help names 14416 and 112', () => {
    expect(CRISIS_HELPLINE_MESSAGE).toMatch(/14416/);
    expect(CRISIS_HELPLINE_MESSAGE).toMatch(/\b112\b/);
  });
  it('the support line (what the meaning check adds) names 14416 and 112 too', () => {
    expect(SUPPORT_LINE).toMatch(/14416/);
    expect(SUPPORT_LINE).toMatch(/\b112\b/);
  });
  it('the reported false-alarm rate is the measured one', () => {
    const flagged = set.everyday.filter(t => assessRisk(t) === 'crisis');
    const report = JSON.parse(readFileSync(new URL('../ml/reports/crisis_set.json', import.meta.url), 'utf8')).after_fix;
    expect(report).toMatchObject({ crisis_messages: set.crisis.length, caught: set.crisis.length, everyday_messages: set.everyday.length, false_alarms: flagged.length, flagged });
  });
});
