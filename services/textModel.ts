// Sentence embeddings with all-MiniLM-L6-v2 (public/models/minilm), run on the device.
// Used to read emotions in journal entries and to match chat messages to the written support notes.

type Embedder = (texts: string[]) => Promise<number[][]>;
let loaded: Promise<Embedder> | null = null;

/**
 * On the first visit the service worker is already downloading this model for offline use. Asking for it a second time
 * at that moment makes Chrome drop one of the two downloads (ERR_CACHE_WRITE_FAILURE), so wait for the first to finish.
 */
async function offlineCopyDone(maxMs = 30_000): Promise<void> {
  const sw = typeof navigator === 'undefined' ? undefined : navigator.serviceWorker;
  if (!(await sw?.getRegistration().catch(() => undefined))?.installing) return;
  await Promise.race([sw!.ready, new Promise(done => setTimeout(done, maxMs))]);
}

function load(): Promise<Embedder> {
  loaded ??= (async () => {
    await import('./runtime');
    await offlineCopyDone();
    const { pipeline } = await import('@huggingface/transformers');
    const extractor = await pipeline('feature-extraction', 'minilm', { dtype: 'q8', device: 'wasm' });
    return async (texts: string[]) => {
      const out = await extractor(texts, { pooling: 'mean', normalize: true });
      return out.tolist() as number[][];
    };
  })();
  loaded.catch(() => { loaded = null; });
  return loaded;
}

/** Starts loading the model in the background (the Companion calls this when it opens), so the first reply is quicker. */
export const preload = () => load().then(() => undefined, () => undefined);

/** For tests and Node scripts: use a different embedder (e.g. the Node build of the same model). */
export function setEmbedder(e: Embedder) {
  loaded = Promise.resolve(e);
}

const cache = new Map<string, number[]>();

export async function embed(texts: string[]): Promise<number[][]> {
  const missing = [...new Set(texts.filter(t => !cache.has(t)))];
  if (missing.length) {
    const e = await load();
    for (let i = 0; i < missing.length; i += 32) {
      const vecs = await e(missing.slice(i, i + 32));
      vecs.forEach((v, j) => cache.set(missing[i + j], v));
    }
  }
  return texts.map(t => cache.get(t)!);
}

/** Cosine similarity of two normalised vectors. */
export const cosine = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
