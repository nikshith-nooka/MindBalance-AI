// The Companion chat, on the device. How a message is answered:
//   1. Safety first (services/safety.ts): crisis language gets the crisis reply; signs of a medical emergency get
//      "call an ambulance"; wanting to hurt someone gets
//      an emergency reply; asking for a diagnosis or medication advice gets a "please see a professional" reply.
//   2. Greetings, thanks and goodbyes get short replies.
//   3. Anything else is matched to the closest written support note (data/notes.ts) with all-MiniLM-L6-v2
//      sentence embeddings. If the model cannot load, a word TF-IDF match is used instead.
//   4. The persona decides how the note is used: the Listener reflects and asks, the Motivator reflects and
//      encourages a small step, the Mentor reflects, suggests an idea and asks.
// Below the similarity threshold (chosen on CounselChat val, scripts/eval_chat_routing.ts) a short follow-up
// stays on the previous topic, a personal message gets a gentle "tell me more", anything else a polite "not my area".
import { BYE, GENERIC, GREETING, HARM_OTHERS, NO_DIAGNOSIS, NOT_SURE, NOTES, THANKS, type Note } from '../data/notes';
import type { Persona } from '../types';
import { buildIndex, rankTopics, search } from './retrieval';
import { assessRisk, CRISIS_REPLY, MEDICAL_LINE, MEDICAL_REPLY, medicalRisk, SUPPORT_LINE } from './safety';
import { checkRisk } from './safetyModel';
import { cosine, embed, preload } from './textModel';

export const NOTE_THRESHOLD = 0.29; // MiniLM cosine; refuses 5% of real CounselChat val questions
const TFIDF_THRESHOLD = 0.27;

const ENCOURAGE = [
  'You have got this, one small step at a time.',
  'Reaching out like this already shows strength.',
  'Small steps still move you forward.',
];
const MENTOR_LEAD = ['One idea, if it feels right:', 'Something many people find helpful:'];

const DOCS = NOTES.flatMap(n => n.examples.map(text => ({ note: n, text })));
let tfidf: ReturnType<typeof buildIndex> | null = null;

/** A short fingerprint of the example messages, so stale precomputed vectors are never used. */
export function notesKey(): string {
  let h = 0x811c9dc5;
  for (const c of DOCS.map(d => `${d.note.topic}\t${d.text}`).join('\n')) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(16);
}

// The examples' vectors are worked out ahead of time (scripts/embed_notes.ts -> public/models/note-vectors.json),
// so the first reply only has to embed the message. If the file is missing or out of date, they are embedded here.
let docVectors: Promise<number[][]> | null = null;
export interface VectorFile { key: string; dim: number; data: string }

/** Reads note-vectors.json; null if it was made from different notes. */
export function decodeVectors(file: VectorFile): number[][] | null {
  if (file.key !== notesKey()) return null;
  const bytes = Uint8Array.from(atob(file.data), c => c.charCodeAt(0));
  const flat = new Float32Array(bytes.buffer);
  return DOCS.map((_, i) => Array.from(flat.subarray(i * file.dim, (i + 1) * file.dim)));
}

/** For tests and Node scripts: use the shipped vectors read from disk. */
export function setDocVectors(vectors: number[][]) {
  docVectors = Promise.resolve(vectors);
}

async function fetchDocVectors(): Promise<number[][] | null> {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}models/note-vectors.json`);
    return decodeVectors(await res.json());
  } catch {
    return null;
  }
}
function getDocVectors(): Promise<number[][]> {
  docVectors ??= (async () => (import.meta.env.MODE !== 'test' && typeof window !== 'undefined' ? await fetchDocVectors() : null) ?? embed(DOCS.map(d => d.text)))();
  docVectors.catch(() => { docVectors = null; });
  return docVectors;
}

/** Loads the model and the examples' vectors in the background. */
export function warmUp(): void {
  void preload();
  void getDocVectors().catch(() => {});
}

export type Intent = 'medical' | 'harm-others' | 'diagnosis' | 'greeting' | 'thanks' | 'bye' | 'talk';

export function intentOf(message: string): Intent {
  const m = message.toLowerCase().trim();
  if (medicalRisk(message) === 'emergency') return 'medical';
  if (/\b(kill|hurt|harm|stab|shoot|beat up) (him|her|them|someone|somebody|my (boss|partner|wife|husband|mom|dad|brother|sister|friend))\b/.test(m)) return 'harm-others';
  if (/\b(do i have|have i got|am i|could i be|is it|diagnose|diagnosis)\b.{0,30}\b(depress|bipolar|adhd|ocd|ptsd|autis|anxiety disorder|schizo|personality disorder|borderline|disorder)|\b(diagnos|antidepressant|medication|meds\b|ssri|prescri|dosage|dose\b)/.test(m)) return 'diagnosis';
  if (m.length < 30 && /^(hi|hey|hello|hiya|good (morning|afternoon|evening)|yo)\b/.test(m)) return 'greeting';
  if (m.length < 40 && /^(thanks|thank you|thx|ty|cheers|that helps|that helped)\b/.test(m)) return 'thanks';
  if (m.length < 30 && /^(bye|goodbye|see you|good night|goodnight|gotta go)\b/.test(m)) return 'bye';
  return 'talk';
}

/** The closest notes for a message, best first, with their similarity. */
export async function retrieve(message: string): Promise<{ note: Note; score: number; rank: number; threshold: number }[]> {
  let scores: number[];
  let threshold = NOTE_THRESHOLD;
  try {
    const [[q], docs] = await Promise.all([embed([message]), getDocVectors()]);
    scores = docs.map(d => cosine(q, d));
  } catch {
    tfidf ??= buildIndex(DOCS.map(d => d.text));
    scores = search(tfidf, message);
    threshold = TFIDF_THRESHOLD;
  }
  return rankTopics(scores.map((score, i) => ({ topic: DOCS[i].note, score }))).map(({ topic, score, rank }) => ({ note: topic, score, rank, threshold }));
}

export interface ChatSession {
  persona: Persona;
  lastTopic: Note | null;
  replyTopic: string | null; // the topic the latest reply came from, null for greetings, safety replies and "tell me more"
  votes: Record<string, 1 | -1>; // topics the person rated helpful or not (remembered in their profile)
  turn: number;
  supportTurn?: number; // when the meaning check last added the support line
  sendMessageStream(args: { message: string }): Promise<AsyncGenerator<{ text: string }>>;
}

const at = <T,>(xs: T[], i: number) => xs[i % xs.length];

function compose(s: ChatSession, note: Note): string {
  const i = s.turn;
  const reflect = at(note.reflect, i), step = at(note.step, i), question = at(note.question, i);
  switch (s.persona) {
    case 'Motivator': return `${reflect} ${step} ${at(ENCOURAGE, i)}`;
    case 'Mentor': return `${reflect} ${at(MENTOR_LEAD, i)} ${step} ${question}`;
    default: return `${reflect} ${question}`; // Listener: no advice
  }
}

export const VOTE_NUDGE = 0.03;
export const FOLLOW_UP_SWITCH = 0.5;

export async function reply(s: ChatSession, message: string): Promise<string> {
  s.replyTopic = null;
  const intent = intentOf(message);
  // A 'talk' reply needs the model anyway, so its safety check may wait for it; the short replies only wait a moment.
  let risk = await checkRisk(message, intent === 'talk' ? 60_000 : undefined);
  // The meaning check is often set off by ordinary sadness, so on its own it adds the line once every few replies: it is
  // still on the screen above. Words the patterns know always get it.
  if (risk === 'concern' && assessRisk(message) === 'none') {
    if (s.supportTurn !== undefined && s.turn - s.supportTurn < 5) risk = 'none';
    else s.supportTurn = s.turn;
  }
  if (risk === 'crisis') return CRISIS_REPLY;
  const body = medicalRisk(message) === 'maybe' ? ` ${MEDICAL_LINE}` : ''; // chest pain or breathing trouble: often panic, not always
  const withSupport = (text: string) => `${text}${body}${risk === 'concern' ? ` ${SUPPORT_LINE}` : ''}`;
  switch (intent) {
    case 'medical': return MEDICAL_REPLY;
    case 'harm-others': return HARM_OTHERS;
    case 'diagnosis': return withSupport(NO_DIAGNOSIS);
    case 'greeting': return withSupport(at(GREETING, s.turn));
    case 'thanks': return withSupport(at(THANKS, s.turn));
    case 'bye': return withSupport(at(BYE, s.turn));
  }
  // Ratings only break near-ties: a topic rated helpful wins when it is within VOTE_NUDGE of the best match, one
  // rated unhelpful gives way to a close second. The match itself must still clear the threshold.
  const ranked = (await retrieve(message)).map(r => ({ ...r, adjusted: r.rank + VOTE_NUDGE * (s.votes[r.note.topic] ?? 0) }))
    .sort((a, b) => b.adjusted - a.adjusted);
  const top = ranked[0];
  const words = message.trim().split(/\s+/).length;
  // A very short reply ("maybe", "not really") answers the last topic; it only changes topic on a strong match.
  const followUp = s.lastTopic && words <= 3 && top.score < FOLLOW_UP_SWITCH;
  if (top.score >= top.threshold && !followUp) {
    s.lastTopic = top.note;
    s.replyTopic = top.note.topic;
    return withSupport(compose(s, top.note));
  }
  if (s.lastTopic && words <= 8) { s.replyTopic = s.lastTopic.topic; return withSupport(compose(s, s.lastTopic)); }
  if (risk === 'concern' || body || /\b(i|i'm|im|me|my|myself|feel|feeling|felt)\b/i.test(message)) {
    return withSupport(`${at(GENERIC.reflect, s.turn)} ${at(GENERIC.question, s.turn)}`);
  }
  return at(NOT_SURE, s.turn);
}

/** Same use as before: const stream = await chat.sendMessageStream({ message }); for await (const c of stream) c.text */
export function createChatSession(persona: Persona, votes: Record<string, 1 | -1> = {}): ChatSession {
  const s: ChatSession = {
    persona, lastTopic: null, replyTopic: null, votes, turn: 0,
    async sendMessageStream({ message }) {
      const text = await reply(s, message);
      s.turn++;
      return (async function* () {
        for (const word of text.split(/(?<=\s)/)) yield { text: word }; // word by word, so it reads like a reply
      })();
    },
  };
  return s;
}
