// Numbers shown on /about. tests/about.test.ts fails if any differs from the report it comes from.
export const MOOD_MODEL = {
  testComments: 5349, accuracy: 0.7029, macroF1: 0.6801, // ml/reports/metrics.json
  naiveBayes: { accuracy: 0.6704, macroF1: 0.6485 },
  majority: { accuracy: 0.3999, macroF1: 0.1904 },
};
export const CRISIS_SET = { messages: 45, firstRunCaught: 29, caught: 45, everyday: 50, falseAlarms: 2 }; // ml/reports/crisis_set.json
export const COMPANION = { counselChatQuestions: 364, top1: 0.418, top3: 0.712 }; // ml/reports/chat_routing.json, test_at_app_threshold
