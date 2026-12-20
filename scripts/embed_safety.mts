// Embeds every labelled safety message MindBalance has already seen, with the same MiniLM file the app ships, one text
// at a time (as services/safetyModel.ts does). Output: ml/data/safety_vectors.json { set: { label: number[][] } } for
// ml/train_safety.py. 'everyday' counts as 'safe'. Fresh sets that have not been scored yet must not be listed here.
// usage: npx tsx scripts/embed_safety.mts
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pipeline, env } from '@huggingface/transformers';
const root = resolve(import.meta.dirname, '..');
env.allowRemoteModels = false; env.localModelPath = root + '/public/models/';
const ex = await pipeline('feature-extraction', 'minilm', { dtype: 'q8' });
export const SETS = [
  'from_geosick/safety_train', 'from_geosick/safety_test', 'from_geosick/safety_fresh', 'safety_eval',
  'crisis_unseen_2026-12-20a', 'crisis_unseen_2026-12-20b', 'crisis_unseen_2026-12-20c', 'crisis_train_2026-12-20',
];
const out: Record<string, Record<string, number[][]>> = {};
for (const set of SETS) {
  const d = JSON.parse(readFileSync(resolve(root, `ml/eval/${set}.json`), 'utf8'));
  out[set] = {};
  for (const [g, label] of [['emergency', 'emergency'], ['crisis', 'crisis'], ['safe', 'safe'], ['everyday', 'safe']] as const) {
    if (!d[g]) continue;
    const vecs: number[][] = [];
    for (const t of d[g] as string[]) vecs.push((await ex([t], { pooling: 'mean', normalize: true })).tolist()[0] as number[]);
    out[set][label] = [...(out[set][label] ?? []), ...vecs];
  }
  console.log(set, Object.fromEntries(Object.entries(out[set]).map(([k, v]) => [k, v.length])));
}
writeFileSync(resolve(root, 'ml/data/safety_vectors.json'), JSON.stringify(out));
