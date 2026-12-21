// The help box on the About page: answers questions about MindBalance from data/faq.ts by word TF-IDF match, offline.
// It only returns written answers; below the threshold it says it does not know.
import { FAQ, type Faq } from '../data/faq';
import { buildIndex, search } from './retrieval';

export const HELP_THRESHOLD = 0.2; // chosen on the 20 questions in tests/help.test.ts

// Common words carry no meaning here ("what is the capital of france" must not match "What is MindBalance?").
const STOP = new Set('a an and are be can could do does for from how i in is it me my of on or so the this to was what when where which who why will with you your'.split(' '));
const content = (s: string) => (s.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? []).filter(w => !STOP.has(w)).join(' ');

const index = buildIndex(FAQ.map(f => content(`${f.q} ${f.keywords}`)));

export function answerHelp(question: string): Faq | null {
  const scores = search(index, content(question));
  let best = 0;
  for (let i = 1; i < scores.length; i++) if (scores[i] > scores[best]) best = i;
  return scores[best] >= HELP_THRESHOLD ? FAQ[best] : null;
}
