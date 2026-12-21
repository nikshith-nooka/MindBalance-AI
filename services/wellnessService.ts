// Every feature the screens use, with the same function names and return shapes as before, all on the device.
//   analyzeJournalEntry      -> services/emotion.ts (classifier trained on GoEmotions)
//   createChatSession        -> services/chat.ts (support notes + sentence embeddings)
//   the rest                 -> written rules and content below and in data/wellness.ts
import { GENERAL_REFRAMES, PLAYLISTS, PROMPTS, TIPS, TRAPS, type Playlist } from '../data/wellness';
import type { FullJournalEntry, LifestyleLog, LogEntry, Mood, MoodCheckIn, YouTubePlaylist } from '../types';
import { score } from './emotion';
import { CRISIS_REPLY, MEDICAL_REPLY, supportFor } from './safety';
import { checkRisk } from './safetyModel';
import { intentOf } from './chat';
import { HARM_OTHERS, NO_DIAGNOSIS } from '../data/notes';

export { analyzeJournalEntry } from './emotion';
export { createChatSession } from './chat';

const pick = <T,>(xs: T[], avoid?: T) => {
  const pool = xs.length > 1 ? xs.filter(x => x !== avoid) : xs;
  return pool[Math.floor(Math.random() * pool.length)];
};
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

let lastTip = '';
/** A short tip for how the person feels right now. Never the same tip twice in a row. */
export async function generateWellnessTip(mood: Mood): Promise<string> {
  lastTip = pick(TIPS[mood], lastTip);
  return lastTip;
}

const moodEntries = (entries: LogEntry[]) => entries.filter((e): e is FullJournalEntry | MoodCheckIn => e.type === 'journal' || e.type === 'mood');

/** One journal prompt for today, chosen by the recent mood; stays the same through the day for the same mood. */
export async function generateDailyPrompt(entries: LogEntry[]): Promise<string> {
  const recent = moodEntries(entries).slice(0, 5).map(e => e.mood);
  const counts = { Positive: 0, Neutral: 0, Negative: 0 } as Record<Mood, number>;
  recent.forEach(m => counts[m]++);
  const key: Mood | 'Start' = !recent.length ? 'Start'
    : counts.Negative >= Math.max(counts.Positive, counts.Neutral) ? 'Negative'
    : counts.Positive >= counts.Neutral ? 'Positive' : 'Neutral';
  const list = PROMPTS[key];
  return list[hash(new Date().toDateString() + key) % list.length];
}

const value: Record<Mood, number> = { Positive: 1, Neutral: 0, Negative: -1 };
const day = (iso: string) => new Date(iso).toDateString();
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** A short, kind report from the last 30 logs: mood balance, trend, one or two patterns, one suggestion. */
export async function generateWellnessReport(entries: LogEntry[]): Promise<string> {
  const recent = entries.slice(0, 30);
  const moods = moodEntries(recent);
  const life = recent.filter((e): e is LifestyleLog => e.type === 'lifestyle');
  const lines: string[] = [];

  if (moods.length) {
    const n = { Positive: 0, Neutral: 0, Negative: 0 } as Record<Mood, number>;
    moods.forEach(m => n[m.mood]++);
    lines.push(`Across your last ${moods.length} mood check-ins and journal entries, ${n.Positive} felt positive, ${n.Neutral} neutral and ${n.Negative} low.`);
  }
  let trend = 0;
  if (moods.length >= 4) {
    const half = Math.floor(moods.length / 2);
    trend = mean(moods.slice(0, half).map(m => value[m.mood])) - mean(moods.slice(half).map(m => value[m.mood])); // newest first
    lines.push(trend > 0.3 ? 'Your mood has been lifting recently. That is great to see.'
      : trend < -0.3 ? 'Your mood has dipped a little recently. That happens, and noticing it is a good first step.'
      : 'Your mood has been fairly steady lately.');
  }

  // Same-day patterns between lifestyle logs and moods.
  const moodByDay = new Map<string, number[]>();
  moods.forEach(m => moodByDay.set(day(m.date), [...(moodByDay.get(day(m.date)) ?? []), value[m.mood]]));
  const paired = life.filter(l => moodByDay.has(day(l.date))).map(l => ({ l, mood: mean(moodByDay.get(day(l.date))!) }));
  const patterns: { gap: number; text: string }[] = [];
  const compare = (hi: (l: LifestyleLog) => boolean, lo: (l: LifestyleLog) => boolean, text: string) => {
    const a = paired.filter(p => hi(p.l)).map(p => p.mood), b = paired.filter(p => lo(p.l)).map(p => p.mood);
    if (a.length >= 2 && b.length >= 2 && mean(a) - mean(b) >= 0.5) patterns.push({ gap: mean(a) - mean(b), text });
  };
  compare(l => l.sleep >= 7, l => l.sleep < 7, 'Your mood tends to be better on days after 7 or more hours of sleep.');
  compare(l => l.activity >= 4, l => l.activity <= 2, 'Your mood tends to be higher on your more active days.');
  compare(l => l.stress <= 2, l => l.stress >= 4, 'Your mood tends to be lower on high-stress days.');
  patterns.sort((a, b) => b.gap - a.gap).slice(0, 2).forEach(p => lines.push(p.text));

  const emotions = recent.flatMap(e => (e.type === 'journal' ? e.emotions : []));
  const freq = new Map<string, number>();
  emotions.forEach(e => freq.set(e, (freq.get(e) ?? 0) + 1));
  const top = [...freq].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([e]) => e);
  if (top.length) lines.push(`Feelings that came up most in your journal: ${top.join(', ')}.`);

  const sleep = life.length ? mean(life.map(l => l.sleep)) : null;
  const stress = life.length ? mean(life.map(l => l.stress)) : null;
  const suggestion = stress !== null && stress >= 3.5 ? 'Stress has been running high. A few minutes of guided breathing on the Wellness page each day could help.'
    : sleep !== null && sleep < 6.5 ? `You have averaged about ${sleep.toFixed(1)} hours of sleep. A steady bedtime and wake-up time could give your mood a lift.`
    : trend < -0.3 ? 'Be gentle with yourself this week. Talking to someone you trust, or trying the thought reframing tool, might help.'
    : 'Keep doing what you are doing, and keep logging. The more you track, the clearer your patterns become.';

  if (!lines.length) return 'There is not enough to look at yet. Log a few moods or journal entries and try again.';
  return `Your wellness snapshot\n\n${lines.map(l => `• ${l}`).join('\n')}\n\nA gentle suggestion: ${suggestion}`;
}

/** Two or three gentler perspectives on a negative thought, based on the thinking traps it shows. */
export async function reframeNegativeThought(thought: string): Promise<string> {
  const risk = await checkRisk(thought);
  if (risk === 'crisis') return CRISIS_REPLY;
  const t = thought.toLowerCase().replace(/[‘’]/g, "'");
  const found = TRAPS.filter(trap => trap.patterns.some(re => re.test(t)));
  const ideas = found.slice(0, 3).map((trap, i) => trap.reframes[(hash(t) + i) % trap.reframes.length]);
  for (const g of GENERAL_REFRAMES) if (ideas.length < 3) ideas.push(g);
  const named = found.length
    ? `This thought may include ${found.length === 1 ? 'a common thinking trap' : 'some common thinking traps'}: ${found.slice(0, 3).map(f => f.name).join(', ')}.\n\n`
    : '';
  const body = ideas.map(i => `• ${i}`).join('\n');
  const end = risk === 'none' ? '' : `\n\n${supportFor(risk)}`;
  return `It is understandable to feel this way, and noticing the thought is already a step.\n\n${named}Here are a few other ways to look at it:\n${body}${end}`;
}

/** Pick 3 playlists of different kinds (music, meditation, nature, movement, talk), best scores first. */
function diverse(scored: { p: Playlist; s: number }[]): YouTubePlaylist[] {
  const out: Playlist[] = [];
  for (const { p } of scored.sort((a, b) => b.s - a.s)) {
    if (out.length < 3 && !out.some(o => o.kind === p.kind)) out.push(p);
  }
  for (const { p } of scored) if (out.length < 3 && !out.includes(p)) out.push(p);
  return out.map(({ title, query }) => ({ title, query }));
}

export async function recommendYouTubePlaylists(mood: Mood): Promise<YouTubePlaylist[]> {
  return diverse(PLAYLISTS.filter(p => p.moods.includes(mood)).map(p => ({ p, s: Math.random() })));
}

/** Media Finder: playlists that match the words in the message, or else the mood the message reads as. */
export async function getChatYouTubeRecommendations(message: string): Promise<YouTubePlaylist[]> {
  const m = ` ${message.toLowerCase()} `;
  const { mood } = await score(message);
  const feel = (Object.keys(mood) as Mood[]).reduce((a, b) => (mood[a] >= mood[b] ? a : b));
  return diverse(PLAYLISTS.map(p => ({
    p, s: p.tags.filter(t => new RegExp(`\\b${t}\\b`).test(m)).length * 2 + (p.moods.includes(feel) ? 1 : 0) + Math.random() * 0.1,
  })));
}

/**
 * Media Finder in the chat, with the same safety checks as the other companions: crisis language gets the crisis
 * reply and no playlists, wanting to hurt someone or asking about a diagnosis or medication gets the same reply
 * the companion gives, and hopelessness gets the playlists plus the support line.
 */
export async function mediaFinderReply(message: string): Promise<{ playlists: YouTubePlaylist[]; text?: string }> {
  const risk = await checkRisk(message);
  if (risk === 'crisis') return { playlists: [], text: CRISIS_REPLY };
  const intent = intentOf(message);
  if (intent === 'medical') return { playlists: [], text: MEDICAL_REPLY };
  if (intent === 'harm-others') return { playlists: [], text: HARM_OTHERS };
  if (intent === 'diagnosis') return { playlists: [], text: risk === 'none' ? NO_DIAGNOSIS : `${NO_DIAGNOSIS} ${supportFor(risk)}` };
  const playlists = await getChatYouTubeRecommendations(message);
  return risk === 'none' ? { playlists } : { playlists, text: supportFor(risk) };
}
