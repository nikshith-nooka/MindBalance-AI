import { describe, expect, it } from 'vitest';
import { answerHelp } from '../services/help';

// 20 questions a new user might ask, worded differently from data/faq.ts, with the answer each should get. The
// threshold was set on these same questions, so this is an in-app check, not an independent score.
const CASES: [string, string][] = [
  ['is anyone able to read my journal?', 'Where is my data stored? Is it private?'],
  ['do you upload my entries to a server', 'Where is my data stored? Is it private?'],
  ['how do i create an account', 'Do I need an account or to sign up?'],
  ['can I lock the app with a pin', 'How does the passcode lock work?'],
  ['I lost my passcode, what now?', 'I forgot my passcode. Can I get it back?'],
  ['will it work without internet on a flight', 'Does it work offline?'],
  ['how can I export my journal', 'How do I back up, export or move my data?'],
  ['how do i erase everything', 'How do I delete my data?'],
  ['can I use it on my phone and laptop together', 'Does it sync between my devices?'],
  ['how does the chat bot decide what to say', 'How does the Companion chat work?'],
  ['is this using chatgpt?', 'Is this ChatGPT or a large language model?'],
  ['why did the journal say my mood was neutral, it is wrong', 'How is the journal reflection made?'],
  ['what number do I call in an emergency', 'Where do I get help in a crisis?'],
  ['can it tell me if I have depression', 'Can it diagnose me or give medication advice?'],
  ['does it understand hindi', 'Which languages does it support?'],
  ['can it send me a daily reminder', 'Can I get reminders?'],
  ['how do I switch to dark mode', 'Is there a dark mode?'],
  ['where are the breathing exercises', 'What is in the Library?'],
  ['can I dictate an entry by speaking', 'Can I type with my voice?'],
  ['I found a bug, where do I report it', 'How do I report a problem?'],
];

describe('help box', () => {
  it('answers the 20 app questions with the right written answer', () => {
    const wrong = CASES.filter(([q, want]) => answerHelp(q)?.q !== want).map(([q]) => `${q} -> ${answerHelp(q)?.q ?? 'no answer'}`);
    expect(wrong).toEqual([]);
  });

  it('does not answer questions about other things', () => {
    for (const q of ['what is the capital of france', 'write me a poem about cats', 'best pizza near me']) expect(answerHelp(q)).toBeNull();
  });
});
