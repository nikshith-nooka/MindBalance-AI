// Which retrieval should the Companion use to find the right support note? Compares, on real questions people
// asked counsellors (CounselChat, MIT), whether the closest note's topic matches the question's topic:
//   tfidf    word TF-IDF over the notes' example messages, best cosine
//   minilm   all-MiniLM-L6-v2 int8 embeddings (same as the app would load), topics ordered by the mean of their two best examples
// Method and "not sure" threshold are chosen on the val half; the test half is scored once with that choice.
// The off-topic questions are hand-written (no public set), so the off-topic numbers are a sanity check.
// Writes ml/reports/chat_routing.json.  Usage: node scripts/eval_chat_routing.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { env, pipeline } from '@huggingface/transformers';
import { NOTES } from '../data/notes.ts';
import { buildIndex, rankTopics, search } from '../services/retrieval.ts';

const root = resolve(import.meta.dirname, '..');
env.allowRemoteModels = false;
env.localModelPath = resolve(root, 'public/models') + '/';

// CounselChat topic -> note topic. Topics with no matching note (intimacy, lgbtq, legal, spirituality, ...) are left out.
const MAP: Record<string, string> = {
  anxiety: 'anxiety', depression: 'low-mood', relationships: 'relationship', marriage: 'relationship',
  'family-conflict': 'family', parenting: 'parenting', 'self-esteem': 'self-esteem', 'relationship-dissolution': 'breakup',
  'anger-management': 'anger', trauma: 'trauma', 'domestic-violence': 'abuse', 'grief-and-loss': 'grief',
  'social-relationships': 'loneliness', 'workplace-relationships': 'work', 'substance-abuse': 'substances',
  addiction: 'substances', 'eating-disorders': 'eating', 'sleep-improvement': 'sleep', stress: 'stress',
};
const OFF_TOPIC = [
  'what is the capital of France', 'help me fix my python code', 'who won the football game yesterday',
  'recommend a good pasta recipe', 'what will the weather be tomorrow', 'explain quantum computing',
  'how do I invest in index funds', 'write me a poem about cats', 'what time is it in Tokyo', 'book a taxi to the airport',
  'how many legs does a spider have', 'convert 10 miles to kilometres', 'what is the best phone to buy', 'translate hello into Spanish',
  'how do I change a car tyre',
];

type Q = { id: string; title: string; text: string; topic: string; split: string };
const all: Q[] = JSON.parse(readFileSync(resolve(root, 'ml/data/counselchat.json'), 'utf8'));
const qs = all.filter(q => MAP[q.topic]).map(q => ({ ...q, want: MAP[q.topic], msg: `${q.title}. ${q.text}`.slice(0, 600) }));

const docs = NOTES.flatMap(n => n.examples.map(e => ({ topic: n.topic, text: e })));
const extractor = await pipeline('feature-extraction', 'minilm', { dtype: 'q8' });
const embedAll = async (t: string[]) => {
  const out: number[][] = [];
  for (let i = 0; i < t.length; i += 32) out.push(...((await extractor(t.slice(i, i + 32), { pooling: 'mean', normalize: true })).tolist() as number[][]));
  return out;
};
const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

const tf = buildIndex(docs.map(d => d.text));
const docVecs = await embedAll(docs.map(d => d.text));
const t0 = performance.now();
const qVecs = await embedAll([...qs.map(q => q.msg), ...OFF_TOPIC]);
const embedMs = (performance.now() - t0) / (qs.length + OFF_TOPIC.length);

function ranked(method: string, i: number, text: string) {
  const scores = method === 'tfidf' ? search(tf, text) : docVecs.map(d => dot(qVecs[i], d));
  // Same ordering as the app: by the mean of the two best examples; the threshold uses the best one.
  return rankTopics(scores.map((s, j) => ({ topic: docs[j].topic, score: s }))).map(r => [r.topic, r.score] as const);
}

function evaluate(method: string, split: string, threshold: number) {
  const set = qs.map((q, i) => ({ q, i })).filter(x => x.q.split === split);
  let top1 = 0, top3 = 0, refused = 0;
  for (const { q, i } of set) {
    const r = ranked(method, i, q.msg);
    if (r[0][1] < threshold) refused++;
    else if (r[0][0] === q.want) top1++;
    if (r.slice(0, 3).some(([t]) => t === q.want)) top3++;
  }
  let offRefused = 0;
  OFF_TOPIC.forEach((t, k) => { if (ranked(method, qs.length + k, t)[0][1] < threshold) offRefused++; });
  return { questions: set.length, top1_answered_right: +(top1 / set.length).toFixed(3), top3: +(top3 / set.length).toFixed(3),
           refused: +(refused / set.length).toFixed(3), off_topic_refused: `${offRefused}/${OFF_TOPIC.length}` };
}

// Threshold per method on val: the highest value that refuses at most 5% of real questions.
const report: any = { date: new Date().toISOString().slice(0, 10), val: {}, minilm_ms_per_message_node: +embedMs.toFixed(1) };
for (const method of ['tfidf', 'minilm']) {
  const vals = qs.map((q, i) => ({ q, i })).filter(x => x.q.split === 'val').map(({ q, i }) => ranked(method, i, q.msg)[0][1]).sort((a, b) => a - b);
  const threshold = +vals[Math.floor(vals.length * 0.05)].toFixed(3);
  report.val[method] = { threshold, ...evaluate(method, 'val', threshold) };
}
const chosen = report.val.minilm.top1_answered_right >= report.val.tfidf.top1_answered_right ? 'minilm' : 'tfidf';
report.chosen = chosen;
report.test = { method: chosen, threshold: report.val[chosen].threshold, ...evaluate(chosen, 'test', report.val[chosen].threshold) };
// The app keeps its own threshold (services/chat.ts NOTE_THRESHOLD), so the test half is also scored with it.
report.test_at_app_threshold = { method: 'minilm', threshold: 0.29, ...evaluate('minilm', 'test', 0.29) };
report.topics = NOTES.length;
console.log(JSON.stringify(report, null, 1));
writeFileSync(resolve(root, 'ml/reports/chat_routing.json'), JSON.stringify(report, null, 1) + '\n');
