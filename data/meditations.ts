// Guided meditation scripts written for the app: a timer with on-screen guidance, and an optional soft chime at the
// start and end (made in the browser with the Web Audio API, so there is no audio file to license). These are
// general mindfulness practices, not treatment. `at` is seconds from the start. Each names the public guidance it
// follows (data/sources.ts). Sessions marked `exercise` are written exercises (grounding, self-compassion, worry
// time) that use the same timer.
import type { SourceId } from './sources';

export type Category = 'everyday' | 'anxiety' | 'sleep' | 'focus';

export interface Session {
  id: string;
  title: string;
  minutes: number;
  category: Category;
  about: string;
  cues: { at: number; text: string }[];
  source: SourceId;
  exercise?: boolean;
}

export interface Breathing {
  id: 'calm' | 'box';
  title: string;
  about: string;
  phases: readonly { label: string; ms: number; scale: number }[];
  source: SourceId;
}

/** Breathing patterns for the pacer. The circle grows on the in-breath and shrinks on the out-breath. */
export const BREATHING: Breathing[] = [
  {
    id: 'calm', title: 'Calm breathing', source: 'nhs-breathing',
    about: 'Breathe in for 4, hold for 2, and breathe out for 6. A longer out-breath helps the body slow down.',
    phases: [{ label: 'Breathe in', ms: 4000, scale: 1 }, { label: 'Hold', ms: 2000, scale: 1 }, { label: 'Breathe out', ms: 6000, scale: 0.6 }],
  },
  {
    id: 'box', title: 'Box breathing', source: 'cleveland-box',
    about: 'Breathe in for 4, hold for 4, breathe out for 4 and hold for 4, like the four sides of a box. If the holds feel uncomfortable, make them shorter.',
    phases: [
      { label: 'Breathe in', ms: 4000, scale: 1 }, { label: 'Hold', ms: 4000, scale: 1 },
      { label: 'Breathe out', ms: 4000, scale: 0.6 }, { label: 'Hold', ms: 4000, scale: 0.6 },
    ],
  },
];

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'everyday', label: 'Everyday' },
  { id: 'anxiety', label: 'Anxiety' },
  { id: 'sleep', label: 'Sleep' },
  { id: 'focus', label: 'Focus' },
];

export const SESSIONS: Session[] = [
  {
    id: 'arrive', title: 'Arriving', minutes: 3, category: 'everyday', source: 'nhs-mindfulness',
    about: 'A short pause to land where you are.',
    cues: [
      { at: 0, text: 'Sit or lie in a way that feels comfortable. Let your eyes close, or rest them on one spot.' },
      { at: 25, text: 'Notice where your body touches the chair, the bed or the floor. Let it hold you.' },
      { at: 60, text: 'Feel three slow breaths. Nothing to change, just noticing the air coming and going.' },
      { at: 100, text: 'If your mind wanders, that is normal. Gently come back to the next breath.' },
      { at: 140, text: 'Notice one sound around you, near or far.' },
      { at: 165, text: 'When you are ready, let your eyes open. Take this calm with you.' },
    ],
  },
  {
    id: 'body-scan', title: 'Body scan', minutes: 8, category: 'sleep', source: 'nhs-mindfulness',
    about: 'Move your attention slowly through the body, from feet to head.',
    cues: [
      { at: 0, text: 'Lie down or sit back. Let your breathing find its own pace.' },
      { at: 40, text: 'Bring your attention to your feet. Notice warmth, coolness, pressure, or nothing at all.' },
      { at: 100, text: 'Move up to your calves and knees. Let them soften if they want to.' },
      { at: 160, text: 'Notice your thighs and hips, heavy and supported.' },
      { at: 220, text: 'Rest your attention on your belly. Feel it rise and fall with each breath.' },
      { at: 280, text: 'Notice your chest, your back, your shoulders. Let your shoulders drop a little.' },
      { at: 340, text: 'Move to your arms and hands. Let your fingers be still.' },
      { at: 390, text: 'Notice your neck, your jaw, the space behind your eyes. Let your face rest.' },
      { at: 440, text: 'Now feel your whole body at once, breathing.' },
      { at: 465, text: 'Stay here as long as you like, or drift towards sleep.' },
    ],
  },
  {
    id: 'counting', title: 'Counting breaths', minutes: 5, category: 'focus', source: 'nhs-mindfulness',
    about: 'Count each out-breath from one to ten, then start again.',
    cues: [
      { at: 0, text: 'Sit upright but relaxed. Breathe normally through your nose if you can.' },
      { at: 30, text: 'On each out-breath, count silently: one, two, up to ten. Then begin again at one.' },
      { at: 90, text: 'Lost count? That is part of the practice. Start again at one, kindly.' },
      { at: 150, text: 'Let the counting be light, like a quiet tap on each breath.' },
      { at: 210, text: 'Notice the pause at the end of each out-breath.' },
      { at: 270, text: 'Let the counting go and rest with the breath for the last moments.' },
      { at: 290, text: 'Open your eyes when you are ready.' },
    ],
  },
  {
    id: 'ground', title: 'Feet on the ground', minutes: 5, category: 'anxiety', source: 'urmc-grounding',
    about: 'For anxious moments: grounding through your senses.',
    cues: [
      { at: 0, text: 'Place your feet flat on the floor. Press down gently and feel the ground push back.' },
      { at: 30, text: 'Breathe in for four counts, and out for six. A longer out-breath helps your body slow down.' },
      { at: 80, text: 'Look around and name, silently, five things you can see.' },
      { at: 130, text: 'Notice four things you can feel: your clothes, the air, your hands, your feet.' },
      { at: 180, text: 'Listen for three sounds. Let them come and go.' },
      { at: 230, text: 'Anxious feelings rise and fall like a wave. You are letting this one pass.' },
      { at: 280, text: 'Take one more slow breath. Well done for staying with it.' },
    ],
  },
  {
    id: 'kindness', title: 'A kind word', minutes: 5, category: 'everyday', source: 'ggia-self-compassion',
    about: 'Offer yourself the kindness you would give a friend.',
    cues: [
      { at: 0, text: 'Settle in. Rest a hand on your chest if that feels okay.' },
      { at: 35, text: 'Think of someone who makes you feel safe. Notice how that feels.' },
      { at: 90, text: 'Now offer some of that warmth to yourself. Silently: may I be kind to myself today.' },
      { at: 150, text: 'If something is hard right now, you could say: this is hard, and it is okay to struggle.' },
      { at: 210, text: 'Let the words be soft. You do not need to feel anything in particular.' },
      { at: 270, text: 'Take a slow breath and let the practice go.' },
    ],
  },
  {
    id: 'body-scan-short', title: 'Short body scan', minutes: 3, category: 'everyday', source: 'nhs-mindfulness',
    about: 'A quicker scan from head to feet, for a reset in the middle of the day.',
    cues: [
      { at: 0, text: 'Sit comfortably with your feet on the floor. Let your breathing settle.' },
      { at: 20, text: 'Notice your face and jaw. If they are tight, let them soften a little.' },
      { at: 50, text: 'Move to your neck and shoulders. Let your shoulders drop away from your ears.' },
      { at: 80, text: 'Notice your arms and hands, and your chest rising and falling.' },
      { at: 110, text: 'Notice your belly, your back and your hips, supported by the seat.' },
      { at: 140, text: 'Notice your legs and feet, and the floor beneath them.' },
      { at: 160, text: 'Feel your whole body breathing for a moment, then carry on with your day.' },
    ],
  },
  {
    id: 'grounding', title: '5-4-3-2-1 grounding', minutes: 4, category: 'anxiety', source: 'urmc-grounding', exercise: true,
    about: 'Come back to the present through your five senses, one at a time.',
    cues: [
      { at: 0, text: 'Pause where you are. Let your feet rest on the floor and take one slow breath.' },
      { at: 25, text: 'Look around and name, silently or out loud, five things you can see. Take your time with each one.' },
      { at: 70, text: 'Now notice four things you can feel: the seat under you, your clothes, the air on your skin, your hands.' },
      { at: 115, text: 'Listen for three things you can hear. Near or far, loud or quiet.' },
      { at: 155, text: 'Notice two things you can smell. If nothing comes, think of two smells you like.' },
      { at: 190, text: 'Notice one thing you can taste, or simply how the inside of your mouth feels.' },
      { at: 215, text: 'Take one more slow breath. You are here, in this moment. Notice how you feel now.' },
    ],
  },
  {
    id: 'self-compassion', title: 'Self-compassion break', minutes: 4, category: 'everyday', source: 'ggia-self-compassion', exercise: true,
    about: 'Three short steps for a hard moment: notice it, remember you are not alone, be kind to yourself.',
    cues: [
      { at: 0, text: 'Think of something that is difficult for you right now. Pick something small or medium, not the hardest thing.' },
      { at: 30, text: 'Notice how it feels in your body. You might say to yourself: this is a hard moment. This hurts.' },
      { at: 75, text: 'Remind yourself that struggling is part of being human. Other people feel this way too. You are not alone in it.' },
      { at: 120, text: 'If it feels okay, rest a hand on your chest or another comforting spot. Notice its warmth.' },
      { at: 150, text: 'Offer yourself a few kind words, the kind you would say to a friend. Perhaps: may I be kind to myself. May I give myself what I need.' },
      { at: 200, text: 'If kind words feel hard right now, that is okay. Wanting to be kind to yourself is enough for today.' },
      { at: 225, text: 'Take a slow breath and let the practice go.' },
    ],
  },
  {
    id: 'worry-time', title: 'Worry postponement', minutes: 5, category: 'anxiety', source: 'nhs-worry', exercise: true,
    about: 'Write your worries down and save them for a short worry time later, so they take up less of your day.',
    cues: [
      { at: 0, text: 'Have a pen and paper or your journal nearby. This exercise helps you set worries aside until a time you choose.' },
      { at: 30, text: 'Choose a short worry time for later today: about 15 minutes, ideally at the same time each day, and not just before bed.' },
      { at: 70, text: 'Now write down what is worrying you, a few words for each. You do not need to solve anything yet.' },
      { at: 130, text: 'For each worry, tell yourself: I have written this down. I will come back to it at my worry time.' },
      { at: 180, text: 'If a worry comes back before then, add it to the list and gently return to what you were doing.' },
      { at: 230, text: 'At worry time, read the list. Some worries may feel smaller by then. For the rest, ask: is there one small thing I can do?' },
      { at: 280, text: 'Take a slow breath. Your worries are safe on the page for now.' },
    ],
  },
];

/** The guidance to show `elapsed` seconds into a session. */
export const cueAt = (s: Session, elapsed: number) => [...s.cues].reverse().find(c => c.at <= elapsed)?.text ?? s.cues[0].text;
