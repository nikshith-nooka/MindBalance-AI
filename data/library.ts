// The Library: everything MindBalance offers in one list. Breathing patterns, meditations, written exercises,
// journal prompts and the Companion's topic guides, each tagged with the needs it suits, its length and its type.
import type { Need } from '../types';
import { BREATHING, SESSIONS } from './meditations';
import { PROMPT_THEMES } from './wellness';
import { NOTES, topicLabel } from './notes';
import type { SourceId } from './sources';

export type ItemType = 'breathing' | 'meditation' | 'exercise' | 'prompt' | 'guide';

export interface LibraryItem {
  id: string; // meditations keep their session id, so favourites from before the Library still work
  type: ItemType;
  title: string;
  about: string;
  minutes: number;
  needs: Need[];
  source?: SourceId; // topic guides are written for the app and have none
  practice?: string; // the name a finished session is logged under, to find its before-and-after ratings
  prompt?: string; // journal prompts: the prompt itself
}

export const NEEDS: { id: Need; label: string }[] = [
  { id: 'sleep', label: 'Sleep' },
  { id: 'anxiety', label: 'Anxiety' },
  { id: 'stress', label: 'Stress' },
  { id: 'low-mood', label: 'Low mood' },
  { id: 'focus', label: 'Focus' },
  { id: 'self-kindness', label: 'Self-kindness' },
];

export const TYPES: { id: ItemType; label: string; one: string }[] = [
  { id: 'breathing', label: 'Breathing', one: 'Breathing' },
  { id: 'meditation', label: 'Meditations', one: 'Meditation' },
  { id: 'exercise', label: 'Exercises', one: 'Exercise' },
  { id: 'prompt', label: 'Journal prompts', one: 'Journal prompt' },
  { id: 'guide', label: 'Topic guides', one: 'Topic guide' },
];

export const LENGTHS = [
  { id: 'short', label: 'Up to 3 min', test: (m: number) => m <= 3 },
  { id: 'medium', label: '4 to 6 min', test: (m: number) => m >= 4 && m <= 6 },
  { id: 'long', label: '7 min or more', test: (m: number) => m >= 7 },
] as const;

const SESSION_NEEDS: Record<string, Need[]> = {
  arrive: ['stress', 'focus'], 'body-scan': ['sleep', 'stress'], 'body-scan-short': ['stress', 'focus'], counting: ['focus', 'anxiety'],
  ground: ['anxiety', 'stress'], kindness: ['self-kindness', 'low-mood'], grounding: ['anxiety', 'stress'],
  'self-compassion': ['self-kindness', 'low-mood'], 'worry-time': ['anxiety', 'stress', 'sleep'],
};
const BREATHING_NEEDS: Record<string, Need[]> = { calm: ['stress', 'anxiety', 'sleep'], box: ['stress', 'anxiety', 'focus'] };
const GUIDE_NEEDS: Record<string, Need[]> = {
  anxiety: ['anxiety'], panic: ['anxiety'], 'health-worry': ['anxiety'], 'social-anxiety': ['anxiety'], overthinking: ['anxiety', 'sleep'],
  'low-mood': ['low-mood'], loneliness: ['low-mood'], grief: ['low-mood'], motivation: ['low-mood', 'focus'], purpose: ['low-mood'],
  stress: ['stress'], work: ['stress', 'focus'], burnout: ['stress'], money: ['stress'], caring: ['stress'], study: ['focus', 'stress'],
  sleep: ['sleep'], 'self-esteem': ['self-kindness'], perfectionism: ['self-kindness', 'stress'], guilt: ['self-kindness'], bullying: ['self-kindness'],
};

const PROMPT_SOURCE: Record<string, SourceId> = { gratitude: 'nimh-care', sleep: 'nhs-sleep', 'good-days': 'nhs-wellbeing', worry: 'nhs-worry' };

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const LIBRARY: LibraryItem[] = [
  ...BREATHING.map(b => ({
    id: `breathing:${b.id}`, type: 'breathing' as const, title: b.title, about: b.about, minutes: 2, needs: BREATHING_NEEDS[b.id], source: b.source,
    practice: b.id === 'calm' ? 'Guided breathing' : b.title,
  })),
  ...SESSIONS.map(s => ({
    id: s.id, type: (s.exercise ? 'exercise' : 'meditation') as ItemType, title: s.title, about: s.about, minutes: s.minutes,
    needs: SESSION_NEEDS[s.id] ?? [], source: s.source, practice: s.title,
  })),
  { id: 'tool:reframing', type: 'exercise', title: 'Thought reframing', minutes: 3, needs: ['low-mood', 'anxiety', 'self-kindness'], source: 'nhs-cbt',
    about: 'Write down a hard thought and look at it from a few gentler, more balanced angles.' },
  ...PROMPT_THEMES.flatMap(t => t.prompts.map((p, i) => ({
    id: `prompt:${t.id}-${i}`, type: 'prompt' as const, title: p, about: t.title, minutes: 5, needs: t.needs, source: PROMPT_SOURCE[t.id] ?? 'urmc-journal', prompt: p,
  }))),
  ...NOTES.filter(n => n.topic !== 'good-news').map(n => ({
    id: `guide:${n.topic}`, type: 'guide' as const, title: capital(topicLabel(n.topic)), about: n.reflect[0], minutes: 2, needs: GUIDE_NEEDS[n.topic] ?? [],
  })),
];

export const itemById = (id: string) => LIBRARY.find(i => i.id === id);
