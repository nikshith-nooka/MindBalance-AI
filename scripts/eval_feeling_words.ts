// Does nudging a Neutral mood by named feeling words (services/emotion.ts) help or hurt on GoEmotions val?
// Val only: the test split was scored once for the classifier and is not used again.
// Usage: npx vite-node scripts/eval_feeling_words.ts   (writes ml/reports/feeling_words.json)
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { adjustMood, feelingWords, score, setHeads } from '../services/emotion.ts';

const root = resolve(import.meta.dirname, '..');
setHeads(JSON.parse(readFileSync(resolve(root, 'public/models/emotion-heads.json'), 'utf8')));
const texts: string[] = JSON.parse(readFileSync(resolve(root, 'ml/data/texts.json'), 'utf8'));
const rows: [string, string][] = JSON.parse(readFileSync(resolve(root, 'ml/data/moods.json'), 'utf8'));
const MOODS = ['Positive', 'Neutral', 'Negative'] as const;

const f1 = (pairs: [string, string][]) => {
  const per = MOODS.map(m => {
    const tp = pairs.filter(([y, p]) => y === m && p === m).length, fp = pairs.filter(([y, p]) => y !== m && p === m).length, fn = pairs.filter(([y, p]) => y === m && p !== m).length;
    return tp ? (2 * tp) / (2 * tp + fp + fn) : 0;
  });
  return { macro_f1: +(per.reduce((a, b) => a + b, 0) / 3).toFixed(4), accuracy: +(pairs.filter(([y, p]) => y === p).length / pairs.length).toFixed(4),
           f1: Object.fromEntries(MOODS.map((m, i) => [m, +per[i].toFixed(3)])) };
};

const base: [string, string][] = [], adjusted: [string, string][] = [];
let changed = 0;
for (let i = 0; i < texts.length; i++) {
  const [split, mood] = rows[i];
  if (split !== 'val' || !mood) continue;
  const s = await score(texts[i]);
  const p = MOODS[s.moodLogits.indexOf(Math.max(...s.moodLogits))];
  const a = adjustMood(p, feelingWords(texts[i]));
  if (a !== p) changed++;
  base.push([mood, p]); adjusted.push([mood, a]);
}
const report = { date: new Date().toISOString().slice(0, 10), split: 'val', comments: base.length, changed, classifier: f1(base), with_feeling_words: f1(adjusted) };
console.log(report);
writeFileSync(resolve(root, 'ml/reports/feeling_words.json'), JSON.stringify(report, null, 1) + '\n');
