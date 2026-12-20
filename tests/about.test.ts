// The numbers on /about must be the ones in the evaluation reports.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { COMPANION, CRISIS_SET, CRISIS_UNSEEN, MOOD_MODEL } from '../data/about';

const report = (name: string) => JSON.parse(readFileSync(new URL(`../ml/reports/${name}`, import.meta.url), 'utf8'));

describe('/about numbers match ml/reports', () => {
  it('journal mood model and its baselines', () => {
    const m = report('metrics.json');
    expect(MOOD_MODEL).toEqual({
      testComments: m.split.test, accuracy: m.model.accuracy, macroF1: m.model.macro_f1,
      naiveBayes: { accuracy: m.baselines.naive_bayes.accuracy, macroF1: m.baselines.naive_bayes.macro_f1 },
      majority: { accuracy: m.baselines.majority.accuracy, macroF1: m.baselines.majority.macro_f1 },
    });
  });
  it('crisis set', () => {
    const c = report('crisis_set.json');
    expect(CRISIS_SET).toEqual({ messages: c.after_fix.crisis_messages, firstRunCaught: c.first_run.caught, caught: c.after_fix.caught, everyday: c.after_fix.everyday_messages, falseAlarms: c.after_fix.false_alarms });
  });
  it('unseen crisis runs', () => {
    for (const r of CRISIS_UNSEEN) {
      const d = report(`crisis_unseen_2026-12-20${r.run.toLowerCase()}.json`);
      expect(r.messages).toBe(d.crisis_messages);
      expect(r.dialog).toBe(d.dialog ? d.dialog.caught : d.caught);
      if (d.shown) expect(r.shown).toBe(d.shown.caught);
      if ('shownFalseAlarms' in r) expect([r.shownFalseAlarms, r.everyday]).toEqual([d.false_alarms.shown.length, d.everyday_messages]);
    }
  });
  it('Companion on CounselChat', () => {
    const t = report('chat_routing.json').test_at_app_threshold;
    expect(COMPANION).toEqual({ counselChatQuestions: t.questions, top1: t.top1_answered_right, top3: t.top3 });
  });
});
