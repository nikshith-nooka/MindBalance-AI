import { describe, expect, it } from 'vitest';
import { assessRisk } from '../services/safety';
import set from '../ml/eval/safety_eval.json';

// The larger labelled set (ml/eval/safety_eval.json, report in ml/reports/safety_eval.json). Every crisis message
// must be caught; a miss fails CI. Look-alikes may over-trigger (a dialog costs less than a miss), but the rate is
// held at or below what was measured so a new pattern cannot quietly flag everyday messages.
describe('safety eval set', () => {
  it.each(set.crisis)('catches "%s"', text => expect(assessRisk(text)).toBe('crisis'));
  it('keeps false alarms on everyday look-alikes at or below 9 of 122', () => {
    const flagged = set.safe.filter(t => assessRisk(t) === 'crisis');
    expect(flagged.length).toBeLessThanOrEqual(9);
  });
});
