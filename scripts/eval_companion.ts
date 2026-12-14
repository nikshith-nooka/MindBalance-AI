// Does the Companion pick the right topic for everyday messages? Scores the written notes against
// ml/eval/companion_eval.json with the same MiniLM model and matching as the app (topics ordered by the mean of
// their two best examples, threshold on the best):
//   top1   the right topic came first and cleared the "not sure" threshold
//   top3   the right topic was among the first three
// "old topics" are the 22 topics from before 2.2, so the before/after comparison on them is like for like.
// Usage: npx vite-node scripts/eval_companion.ts -- [notes module] [label] [--write]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { env, pipeline } from '@huggingface/transformers';
import { rankTopics } from '../services/retrieval';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const { NOTES } = await import(pathToFileURL(resolve(root, args[0] ?? 'data/notes.ts')).href);
const label = args[1] ?? 'current';
const THRESHOLD = 0.29; // services/chat.ts NOTE_THRESHOLD
const OLD = ['anxiety', 'panic', 'low-mood', 'stress', 'work', 'study', 'sleep', 'loneliness', 'relationship', 'breakup', 'grief', 'family',
  'parenting', 'self-esteem', 'anger', 'motivation', 'overthinking', 'trauma', 'substances', 'eating', 'abuse', 'good-news'];

env.allowRemoteModels = false;
env.localModelPath = resolve(root, 'public/models') + '/';
const extractor = await pipeline('feature-extraction', 'minilm', { dtype: 'q8' });
const embedAll = async (t: string[]) => {
  const out: number[][] = [];
  for (let i = 0; i < t.length; i += 32) out.push(...((await extractor(t.slice(i, i + 32), { pooling: 'mean', normalize: true })).tolist() as number[][]));
  return out;
};
const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

const set: { messages: { topic: string; text: string }[]; off_topic: string[] } = JSON.parse(readFileSync(resolve(root, 'ml/eval/companion_eval.json'), 'utf8'));
const docs = (NOTES as { topic: string; examples: string[] }[]).flatMap(n => n.examples.map(e => ({ topic: n.topic, text: e })));
const docVecs = await embedAll(docs.map(d => d.text));
const ranked = (q: number[]) => {
  // Same ordering as the app (services/retrieval.ts rankTopics); the threshold uses the best example.
  return rankTopics(docVecs.map((d, j) => ({ topic: docs[j].topic, score: dot(q, d) }))).map(r => [r.topic, r.score] as const);
};

const qVecs = await embedAll(set.messages.map(m => m.text));
const rows = set.messages.map((m, i) => {
  const r = ranked(qVecs[i]);
  return { ...m, top1: r[0][0] === m.topic && r[0][1] >= THRESHOLD, top3: r.slice(0, 3).some(([t]) => t === m.topic), got: r[0][0], score: +r[0][1].toFixed(3) };
});
const score = (rs: typeof rows) => ({ messages: rs.length, top1: +(rs.filter(r => r.top1).length / rs.length).toFixed(3), top3: +(rs.filter(r => r.top3).length / rs.length).toFixed(3) });
const perTopic = Object.fromEntries([...new Set(rows.map(r => r.topic))].map(t => [t, score(rows.filter(r => r.topic === t))]));
const offVecs = await embedAll(set.off_topic);
const offRefused = offVecs.filter(v => ranked(v)[0][1] < THRESHOLD).length;

const result = {
  topics_in_notes: NOTES.length, examples: docs.length, threshold: THRESHOLD,
  all: score(rows), old_topics: score(rows.filter(r => OLD.includes(r.topic))), new_topics: score(rows.filter(r => !OLD.includes(r.topic))),
  off_topic_turned_away: `${offRefused}/${set.off_topic.length}`,
  per_topic: perTopic,
  misses: rows.filter(r => !r.top1).map(r => `${r.topic} -> ${r.got} (${r.score}): ${r.text}`),
};
console.log(JSON.stringify({ [label]: { ...result, per_topic: undefined } }, null, 1));
if (process.argv.includes('--write')) {
  const out = resolve(root, 'ml/reports/companion_eval.json');
  const report = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {};
  report.date = new Date().toISOString().slice(0, 10);
  report[label] = result;
  writeFileSync(out, JSON.stringify(report, null, 1) + '\n');
}
