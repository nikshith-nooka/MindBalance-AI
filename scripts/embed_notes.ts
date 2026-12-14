// Works out the vectors of the Companion's example messages ahead of time, with the same model the browser uses,
// so the first reply only embeds the message. Rerun after editing data/notes.ts (tests/chat.test.ts checks the key).
// Usage: npx vite-node scripts/embed_notes.ts
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { env, pipeline } from '@huggingface/transformers';
import { NOTES } from '../data/notes';
import { notesKey } from '../services/chat';

const root = resolve(import.meta.dirname, '..');
env.allowRemoteModels = false;
env.localModelPath = resolve(root, 'public/models') + '/';
const extractor = await pipeline('feature-extraction', 'minilm', { dtype: 'q8' });
const texts = NOTES.flatMap(n => n.examples);
const vecs: number[][] = [];
for (let i = 0; i < texts.length; i += 32) vecs.push(...((await extractor(texts.slice(i, i + 32), { pooling: 'mean', normalize: true })).tolist() as number[][]));
const flat = new Float32Array(vecs.flat());
writeFileSync(resolve(root, 'public/models/note-vectors.json'),
  JSON.stringify({ key: notesKey(), dim: vecs[0].length, count: vecs.length, data: Buffer.from(flat.buffer).toString('base64') }) + '\n');
console.log(`${vecs.length} vectors, key ${notesKey()}`);
