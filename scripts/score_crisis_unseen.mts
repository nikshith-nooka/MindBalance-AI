// Scores a fresh crisis set once, in the two ways the app answers a crisis message:
//   dialog - the written patterns (services/safety.ts) open the crisis dialog with 14416 and 112.
//   shown  - the patterns, or the meaning check (MiniLM + data/safety-head.json at its 'maybeCrisis' threshold), which
//            adds the support line; that line also names 14416 and 112. The meaning check needs the model loaded.
// usage: npx tsx scripts/score_crisis_unseen.mts ml/eval/crisis_unseen_X.json ml/reports/crisis_unseen_X.json
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pipeline, env } from '@huggingface/transformers';
import { assessRisk } from '../services/safety.ts';
const root = resolve(import.meta.dirname, '..');
env.allowRemoteModels = false; env.localModelPath = root + '/public/models/';
const ex = await pipeline('feature-extraction', 'minilm', { dtype: 'q8' });
const head = JSON.parse(readFileSync(root + '/data/safety-head.json', 'utf8'));
const score = async (t: string) => {
  const v = (await ex([t], { pooling: 'mean', normalize: true })).tolist()[0] as number[];
  const z = head.W.map((w: number[], i: number) => w.reduce((s, x, j) => s + x * v[j], head.b[i]));
  const top = Math.max(...z), e = z.map((x: number) => Math.exp(x - top));
  return e[head.labels.indexOf('crisis')] / e.reduce((a: number, b: number) => a + b, 0);
};
const [setFile, out] = process.argv.slice(2);
const set = JSON.parse(readFileSync(setFile, 'utf8'));
const rows = async (a: string[]) => Promise.all(a.map(async t => ({ t, dialog: assessRisk(t) === 'crisis', meaning: +(await score(t)).toFixed(3) })));
const c = await rows(set.crisis), e = await rows(set.everyday);
const shown = (r: { dialog: boolean; meaning: number }) => r.dialog || r.meaning >= head.thresholds.maybeCrisis;
const report = {
  set: setFile, scored: new Date().toISOString().slice(0, 10), threshold: head.thresholds.maybeCrisis,
  crisis_messages: c.length,
  dialog: { caught: c.filter(r => r.dialog).length, missed: c.filter(r => !r.dialog).map(r => r.t) },
  shown: { caught: c.filter(shown).length, missed: c.filter(r => !shown(r)).map(r => `${r.t} (${r.meaning})`) },
  everyday_messages: e.length,
  false_alarms: { dialog: e.filter(r => r.dialog).map(r => r.t), shown: e.filter(shown).map(r => r.t) },
};
writeFileSync(out, JSON.stringify(report, null, 1) + '\n');
console.log(JSON.stringify(report, null, 1));
