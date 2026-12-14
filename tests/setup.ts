// Node builds of the same models the browser uses, so tests exercise the real classifier and embeddings.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { env, pipeline } from '@huggingface/transformers';
import { setEmbedder } from '../services/textModel';
import { setHeads } from '../services/emotion';

env.allowRemoteModels = false;
env.localModelPath = resolve(__dirname, '../public/models') + '/';
const extractor = pipeline('feature-extraction', 'minilm', { dtype: 'q8' });
setEmbedder(async texts => (await (await extractor)(texts, { pooling: 'mean', normalize: true })).tolist() as number[][]);
setHeads(JSON.parse(readFileSync(resolve(__dirname, '../public/models/emotion-heads.json'), 'utf8')));
