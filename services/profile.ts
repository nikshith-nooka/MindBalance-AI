// How the welcome answers change the app. Every answer is optional and can be changed in Settings.
//   goals          -> the companion's first message, which tools come first, suggested habits
//   companion      -> the style the Companion starts in
//   reminder       -> a gentle reminder on Today and, with permission, a browser notification while the app is open
//   journalStyle   -> whether Today offers the daily prompt above the journal or a blank page
import type { Companion, Goal, LogEntry, Profile } from '../types';
import { dayKey } from './insights';

export const GOALS: { id: Goal; label: string }[] = [
  { id: 'stress', label: 'Stress or worry' },
  { id: 'low-mood', label: 'Low mood' },
  { id: 'sleep', label: 'Sleep' },
  { id: 'relationships', label: 'Relationships' },
  { id: 'focus', label: 'Focus and work' },
  { id: 'reflect', label: 'Just reflecting' },
];

export const COMPANIONS: { id: Companion; title: string; blurb: string }[] = [
  { id: 'Listener', title: 'Listener', blurb: 'Reflects back what you say and asks gentle questions. No advice.' },
  { id: 'Motivator', title: 'Motivator', blurb: 'Encouraging, with one small step you could try.' },
  { id: 'Mentor', title: 'Mentor', blurb: 'Calm and practical: an idea to try and a question to think about.' },
];

const NOTE_GOALS: [RegExp, Goal][] = [
  [/\b(stress|stressed|anxious|anxiety|worr|panic|nervous|overwhelm)/, 'stress'],
  [/\b(sad|down|low|depress|empty|lonely|unmotivated)/, 'low-mood'],
  [/\b(sleep|insomnia|tired|awake|nightmare|rest)/, 'sleep'],
  [/\b(partner|relationship|friend|family|breakup|break up|divorce|parent|mom|dad)/, 'relationships'],
  [/\b(focus|work|job|study|exam|school|procrastinat|deadline|concentrat)/, 'focus'],
];

/** Goals named in the "in your own words" answer, added to the ones picked. */
export const goalsFromNote = (note: string): Goal[] =>
  NOTE_GOALS.filter(([re]) => re.test(note.toLowerCase())).map(([, g]) => g);

const GOAL_LINE: Record<Goal, string> = {
  stress: 'You mentioned stress and worry. We can slow things down together whenever you like.',
  'low-mood': 'You mentioned low mood. There is no right way to start: a few words about today is plenty.',
  sleep: 'You mentioned sleep. If a restless night is on your mind, tell me about it.',
  relationships: 'You mentioned relationships. I am happy to listen to whatever is going on with the people around you.',
  focus: 'You mentioned focus and work. We can talk through whatever is pulling at your attention.',
  reflect: 'You said you are here to reflect. What is on your mind today?',
};

/** The Companion's first message: a hello in the chosen style, plus a line for the first goal. */
export function companionGreeting(profile: Profile, persona: Companion, name: string): string {
  const hello = persona === 'Motivator' ? `Hi ${name}, good to see you.`
    : persona === 'Mentor' ? `Hello ${name}. Take your time.`
    : `Hi ${name}. I am here to listen.`;
  const goal = profile.goals[0];
  return goal ? `${hello} ${GOAL_LINE[goal]}` : `${hello} How are you feeling right now?`;
}

export type Tool = 'breathing' | 'meditation' | 'reframing' | 'media' | 'tip';

/** Order of the tools on the Mindful screen, by the first matching goal. */
export function toolOrder(profile: Profile): Tool[] {
  const order: Tool[] = ['breathing', 'meditation', 'reframing', 'media', 'tip'];
  const first: Partial<Record<Goal, Tool>> = { 'low-mood': 'reframing', sleep: 'meditation', focus: 'meditation', relationships: 'reframing', stress: 'breathing' };
  const lead = profile.goals.map(g => first[g]).find(Boolean);
  return lead ? [lead, ...order.filter(t => t !== lead)] : order;
}

const HABITS: Record<Goal, string> = {
  stress: 'Two minutes of slow breathing',
  'low-mood': 'Step outside for ten minutes',
  sleep: 'Screens off an hour before bed',
  relationships: 'Message someone I care about',
  focus: 'One focused 25-minute block',
  reflect: 'Write three lines in my journal',
};

/** Habit ideas for the picked goals (the person chooses whether to add them). */
export const suggestedHabits = (goals: Goal[]) => [...new Set((goals.length ? goals : ['reflect' as Goal]).map(g => HABITS[g]))];

/** Milliseconds until the next HH:MM (today if still ahead, otherwise tomorrow). */
export function msUntil(reminder: string, now = new Date()): number {
  const [h, m] = reminder.split(':').map(Number);
  const at = new Date(now);
  at.setHours(h, m, 0, 0);
  if (at <= now) at.setDate(at.getDate() + 1);
  return at.getTime() - now.getTime();
}

/** True when the reminder time has passed today and nothing has been logged today. */
export function reminderDue(profile: Profile, entries: LogEntry[], now = new Date()): boolean {
  if (!profile.reminder) return false;
  const [h, m] = profile.reminder.split(':').map(Number);
  const passed = now.getHours() * 60 + now.getMinutes() >= h * 60 + m;
  return passed && !entries.some(e => dayKey(e.date) === dayKey(now));
}

export const greetingFor = (now = new Date()) => {
  const h = now.getHours();
  return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};
