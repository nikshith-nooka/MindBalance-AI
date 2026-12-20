// Scores a fresh crisis set once, in the two ways the app answers a crisis message:
//   dialog - the written patterns (services/safety.ts) open the crisis dialog with 14416 and 112.
//   shown  - the patterns, the word net (soundsWorrying) or the meaning check (MiniLM + data/safety-head.json at its
//            'maybeCrisis' threshold, on the whole text and on each sentence, as services/safetyModel.ts does), which add
//            the support line; that line also names 14416 and 112. The meaning check needs the model loaded.
// usage: npx tsx scripts/score_crisis_unseen.mts ml/eval/crisis_unseen_X.json ml/reports/crisis_unseen_X.json
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pipeline, env } from '@huggingface/transformers';
import { assessRisk, soundsWorrying } from '../services/safety.ts';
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
// The highest score over the whole text and its sentences, one text at a time (as the app does).
const meaningOf = async (t: string) => {
  const whole = t.trim().replace(/\s+/g, ' ');
  const parts = [...new Set([whole, ...whole.split(/(?<=[.!?])\s+/).filter(s => s.length > 3)])].slice(0, 12);
  let top = 0;
  for (const p of parts) top = Math.max(top, await score(p));
  return +top.toFixed(3);
};
const rows = async (a: string[]) => {
  const out = [];
  for (const t of a) out.push({ t, dialog: assessRisk(t) === 'crisis', words: soundsWorrying(t), meaning: await meaningOf(t) });
  return out;
};
const c = await rows(set.crisis), e = await rows(set.everyday);
const shown = (r: { dialog: boolean; words: boolean; meaning: number }) => r.dialog || r.words || r.meaning >= head.thresholds.maybeCrisis;
const report = {
  set: setFile, scored: new Date().toISOString().slice(0, 10), head: head.version, threshold: head.thresholds.maybeCrisis,
  crisis_messages: c.length,
  dialog: { caught: c.filter(r => r.dialog).length, missed: c.filter(r => !r.dialog).map(r => r.t) },
  shown: { caught: c.filter(shown).length, missed: c.filter(r => !shown(r)).map(r => `${r.t} (${r.meaning})`) },
  shown_by: { patterns: c.filter(r => r.dialog).length, word_net: c.filter(r => r.words).length, meaning: c.filter(r => r.meaning >= head.thresholds.maybeCrisis).length },
  everyday_messages: e.length,
  false_alarms: { dialog: e.filter(r => r.dialog).map(r => r.t), shown: e.filter(shown).map(r => r.t) },
};
writeFileSync(out, JSON.stringify(report, null, 1) + '\n');
console.log(JSON.stringify(report, null, 1));
