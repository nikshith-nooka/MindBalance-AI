// Embed every GoEmotions comment with the same library, model file and pooling the app uses in the browser
// (services/textModel.ts), so the trained heads see exactly what the app sees.
// Output: ml/data/features.f32 (rows x 384 float32, goemotions.csv order) and ml/data/features.json (rows, dim).
// Usage: node scripts/extract_features.ts
import { readFileSync, writeFileSync, openSync, writeSync, closeSync } from 'node:fs';
import { resolve } from 'node:path';
import { env, pipeline } from '@huggingface/transformers';

const root = resolve(import.meta.dirname, '..');
env.allowRemoteModels = false;
env.localModelPath = resolve(root, 'public/models') + '/';

const texts: string[] = JSON.parse(readFileSync(resolve(root, 'ml/data/texts.json'), 'utf8'));
const extractor = await pipeline('feature-extraction', 'minilm', { dtype: 'q8' });
const fd = openSync(resolve(root, 'ml/data/features.f32'), 'w');
const t0 = Date.now();
let dim = 0;
for (let i = 0; i < texts.length; i += 64) {
  const out = await extractor(texts.slice(i, i + 64), { pooling: 'mean', normalize: true });
  dim = out.dims[1];
  writeSync(fd, Buffer.from((out.data as Float32Array).buffer));
  if (i % 6400 === 0) console.log(`${i}/${texts.length}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
closeSync(fd);
writeFileSync(resolve(root, 'ml/data/features.json'), JSON.stringify({ rows: texts.length, dim }) + '\n');
console.log(`done: ${texts.length} texts, ${dim} dims, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
