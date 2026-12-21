// Journal reflection on the device: emotions and mood from a classifier trained on GoEmotions (ml/train.py),
// and a short summary built from the entry itself.
// The classifier is word TF-IDF (1-2 grams, 10k terms) + logistic regression, stored as int8 weights in
// public/models/emotion-heads.json (600 kB). featurise() reproduces scikit-learn's TfidfVectorizer exactly;
// tests/emotion.test.ts checks it against numbers written by the training script.
import type { FullJournalEntry, Mood } from '../types';
import { assessRisk, MEDICAL_LINE, MEDICAL_REPLY, medicalRisk, SUPPORT_LINE, supportFor } from './safety';
import { crisisSignal } from './safetyModel';

interface Head { labels: string[]; q: string; scale: number[]; b: number[]; threshold?: number[] }
export interface Heads { vocab: string[]; idf: number[]; emotion: Head; mood: Head }

interface Loaded { index: Map<string, number>; idf: number[]; emotion: Head & { W: Int8Array }; mood: Head & { W: Int8Array } }
let loaded: Promise<Loaded> | null = null;

const decode = (h: Head) => ({ ...h, W: new Int8Array(Uint8Array.from(atob(h.q), c => c.charCodeAt(0)).buffer) });
const prepare = (h: Heads): Loaded => ({ index: new Map(h.vocab.map((t, i) => [t, i])), idf: h.idf, emotion: decode(h.emotion), mood: decode(h.mood) });

function load(): Promise<Loaded> {
  loaded ??= fetch(`${import.meta.env?.BASE_URL ?? '/'}models/emotion-heads.json`).then(r => r.json()).then(prepare);
  loaded.catch(() => { loaded = null; });
  return loaded;
}

/** For tests and Node scripts. */
export function setHeads(h: Heads) {
  loaded = Promise.resolve(prepare(h));
}

/** scikit-learn TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True): lowercase, \b\w\w+\b tokens, l2 norm. */
export function featurise(text: string, m: Pick<Loaded, 'index' | 'idf'>): Map<number, number> {
  const toks = text.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) ?? [];
  const grams = [...toks, ...toks.slice(1).map((t, i) => `${toks[i]} ${t}`)];
  const tf = new Map<number, number>();
  for (const g of grams) {
    const i = m.index.get(g);
    if (i !== undefined) tf.set(i, (tf.get(i) ?? 0) + 1);
  }
  let norm = 0;
  for (const [i, n] of tf) { const w = (1 + Math.log(n)) * m.idf[i]; tf.set(i, w); norm += w * w; }
  norm = Math.sqrt(norm) || 1;
  for (const [i, w] of tf) tf.set(i, w / norm);
  return tf;
}

function logits(x: Map<number, number>, h: Loaded['emotion'], dim: number): number[] {
  return h.labels.map((_, c) => {
    let z = 0;
    for (const [i, v] of x) z += v * h.W[c * dim + i];
    return z * h.scale[c] + h.b[c];
  });
}

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
const softmax = (z: number[]) => { const m = Math.max(...z); const e = z.map(v => Math.exp(v - m)); const s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); };

export interface Scores { emotion: Record<string, number>; mood: Record<Mood, number>; moodLogits: number[] }

/** Raw scores for one piece of text (a sentence or a short comment, like the training data). */
export async function score(text: string): Promise<Scores> {
  const m = await load();
  const x = featurise(text, m);
  const dim = m.idf.length;
  const el = logits(x, m.emotion, dim).map(sigmoid);
  const ml = logits(x, m.mood, dim);
  const mp = softmax(ml);
  return {
    emotion: Object.fromEntries(m.emotion.labels.map((l, i) => [l, el[i]])),
    mood: Object.fromEntries(m.mood.labels.map((l, i) => [l, mp[i]])) as Record<Mood, number>,
    moodLogits: ml,
  };
}

export async function thresholds(): Promise<Record<string, number>> {
  const m = await load();
  return Object.fromEntries(m.emotion.labels.map((l, i) => [l, m.emotion.threshold![i]]));
}

// GoEmotions labels as the feeling words the journal shows ("Emotions Detected").
export const FEELING: Record<string, string> = {
  admiration: 'admiring', amusement: 'amused', anger: 'angry', annoyance: 'annoyed', approval: 'accepting',
  caring: 'caring', confusion: 'confused', curiosity: 'curious', desire: 'longing', disappointment: 'disappointed',
  disapproval: 'disapproving', disgust: 'disgusted', embarrassment: 'embarrassed', excitement: 'excited', fear: 'afraid',
  gratitude: 'grateful', grief: 'grieving', joy: 'joyful', love: 'loving', nervousness: 'nervous', optimism: 'hopeful',
  pride: 'proud', realization: 'reflective', relief: 'relieved', remorse: 'regretful', sadness: 'sad', surprise: 'surprised',
};

const CLOSING: Record<Mood, string[]> = {
  Positive: [
    'It is lovely to see. Hold on to what helped today.',
    'Moments like this are worth coming back to on harder days.',
  ],
  Neutral: [
    'Thank you for taking a moment to check in with yourself.',
    'Even quiet days are worth noticing. Writing them down helps you see patterns over time.',
  ],
  Negative: [
    'That sounds hard, and it makes sense to feel this way. Be gentle with yourself today.',
    'Thank you for writing it down. Naming difficult feelings is a real step, and you do not have to carry them alone.',
  ],
};

// Feeling words people write about themselves in a journal. GoEmotions (Reddit comments) rarely uses many of
// them ("grateful" appears 6 times in 43k comments, "overwhelmed" 3), so the classifier alone misses them.
// When someone names a feeling, the journal shows their own word, and a Neutral mood from the classifier
// moves towards the side those words are on. Checked on GoEmotions val (scripts/eval_feeling_words.ts).
export const FEELING_WORDS: Record<string, Mood> = Object.fromEntries([
  ...'happy joyful grateful thankful excited proud hopeful calm relaxed content peaceful relieved loved confident motivated optimistic cheerful glad inspired energised energized blessed'
    .split(' ').map(w => [w, 'Positive']),
  ...'sad anxious stressed overwhelmed exhausted drained worried nervous scared afraid frightened lonely angry frustrated annoyed upset depressed miserable hurt guilty ashamed jealous irritated tense restless empty numb heartbroken disappointed insecure helpless worthless tired burnt'
    .split(' ').map(w => [w, 'Negative']),
]);

export function feelingWords(text: string): string[] {
  const toks = text.toLowerCase().replace(/[\u2018\u2019]/g, "'").match(/[\p{L}']+/gu) ?? [];
  const found: string[] = [];
  toks.forEach((t, i) => {
    const negated = toks.slice(Math.max(0, i - 3), i).some(w => /^(not|never|no|n't)$|n't$/.test(w));
    if (FEELING_WORDS[t] && !negated && !found.includes(t)) found.push(t);
  });
  return found;
}

/** Classifier mood, nudged by named feeling words when the classifier says Neutral. */
export function adjustMood(mood: Mood, words: string[]): Mood {
  if (mood !== 'Neutral') return mood;
  const pos = words.filter(w => FEELING_WORDS[w] === 'Positive').length, neg = words.length - pos;
  return neg > pos ? 'Negative' : pos > neg ? 'Positive' : mood;
}

const MIXED = [
  'It sounds like a day with ups and downs. The hard parts and the good parts both deserve to be noticed.',
  'Mixed days are normal. Holding on to the good moments can help with the heavier ones.',
];

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const sentences = (text: string) => text.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(s => /\p{L}/u.test(s)).slice(0, 40);
const list = (xs: string[]) => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`;

/** Same shape the journal screen shows: { summary, mood, emotions }. */
export async function analyzeJournalEntry(text: string): Promise<Omit<FullJournalEntry, 'id' | 'date' | 'text' | 'type'>> {
  const parts = sentences(text);
  if (!parts.length) parts.push(text);
  const th = await thresholds();
  const scored = await Promise.all(parts.map(score));

  // Mood: average the sentence-level mood probabilities (the model was trained on short comments).
  const moods: Mood[] = ['Positive', 'Neutral', 'Negative'];
  const avg = moods.map(m => scored.reduce((s, x) => s + x.mood[m], 0) / scored.length);
  const risk = assessRisk(text);
  const named = feelingWords(text);
  let mood = adjustMood(moods[avg.indexOf(Math.max(...avg))], named);
  if (risk !== 'none') mood = 'Negative';

  // Emotions: the person's own feeling words first, then any classifier emotion above its threshold in any
  // sentence, strongest first; at most 5, "neutral" left out.
  const best = new Map<string, number>();
  for (const s of scored) for (const [e, p] of Object.entries(s.emotion)) {
    if (e !== 'neutral' && p >= th[e]) best.set(e, Math.max(best.get(e) ?? 0, p / th[e]));
  }
  const predicted = [...best].sort((a, b) => b[1] - a[1]).map(([e]) => FEELING[e]);
  const emotions = [...new Set([...named, ...predicted])].slice(0, 5);

  // Summary: the feelings, the sentence that carried the most feeling (quoted as written), and a closing line.
  const lead = emotions.length
    ? `It sounds like you were feeling ${list(emotions.slice(0, 3))}.`
    : mood === 'Neutral' ? 'This reads like a calm, reflective entry.' : `This entry feels mostly ${mood.toLowerCase()}.`;
  const strength = scored.map(s => Math.max(...Object.entries(s.emotion).filter(([e]) => e !== 'neutral').map(([e, p]) => p / th[e])));
  const key = parts.length > 1 ? parts[strength.indexOf(Math.max(...strength))] : '';
  const quote = key ? ` What stood out most: "${key.length > 160 ? `${key.slice(0, 157).trimEnd()}...` : key}"` : '';
  const sides = new Set(emotions.map(e => FEELING_WORDS[e]).filter(Boolean));
  // A feeling on the other side of the mood ("disappointed" in a mostly positive entry) gets the mixed closing, not
  // "It is lovely to see".
  const clash = (mood === 'Positive' && sides.has('Negative')) || (mood === 'Negative' && sides.has('Positive'));
  const closing = (mood === 'Neutral' && sides.size === 2) || clash ? MIXED : CLOSING[mood];
  const signal = risk !== 'none' ? null : await crisisSignal(text);
  const close = !signal ? SUPPORT_LINE : signal === 'none' ? closing[hash(text) % closing.length] : supportFor(signal);
  const risky = medicalRisk(text);
  const medical = risky ? ` ${risky === 'emergency' ? MEDICAL_REPLY : MEDICAL_LINE}` : '';
  return { summary: `${lead}${quote} ${close}${medical}`, mood, emotions };
}
