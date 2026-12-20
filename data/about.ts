// Numbers shown on /about. tests/about.test.ts fails if any differs from the report it comes from.
export const MOOD_MODEL = {
  testComments: 5349, accuracy: 0.7029, macroF1: 0.6801, // ml/reports/metrics.json
  naiveBayes: { accuracy: 0.6704, macroF1: 0.6485 },
  majority: { accuracy: 0.3999, macroF1: 0.1904 },
};
// Fresh unseen crisis sets, each written and committed before it was scored once (ml/reports/crisis_unseen_2026-12-20*.json).
// dialog: the written patterns open the crisis dialog. shown: patterns or the meaning check; both show 14416 and 112.
export const CRISIS_UNSEEN = [
  { run: 'A', messages: 36, dialog: 22, shown: null },
  { run: 'B', messages: 36, dialog: 12, shown: 30 },
  { run: 'C', messages: 36, dialog: 11, shown: 27 },
  // D: after the recall-first head and the word net, written by an independent author. shownFalseAlarms of 20 everyday.
  { run: 'D', messages: 40, dialog: 12, shown: 40, shownFalseAlarms: 17, everyday: 20 },
] as const;
export const CRISIS_SET = { messages: 45, firstRunCaught: 29, caught: 45, everyday: 50, falseAlarms: 2 }; // ml/reports/crisis_set.json
export const COMPANION = { counselChatQuestions: 364, top1: 0.418, top3: 0.712 }; // ml/reports/chat_routing.json, test_at_app_threshold
