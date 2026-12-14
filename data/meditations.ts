// Guided meditation scripts written for the app: a timer with on-screen guidance, and an optional soft chime at the
// start and end (made in the browser with the Web Audio API, so there is no audio file to license). These are
// general mindfulness practices, not treatment. `at` is seconds from the start.

export type Category = 'everyday' | 'anxiety' | 'sleep' | 'focus';

export interface Session {
  id: string;
  title: string;
  minutes: number;
  category: Category;
  about: string;
  cues: { at: number; text: string }[];
}

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'everyday', label: 'Everyday' },
  { id: 'anxiety', label: 'Anxiety' },
  { id: 'sleep', label: 'Sleep' },
  { id: 'focus', label: 'Focus' },
];

export const SESSIONS: Session[] = [
  {
    id: 'arrive', title: 'Arriving', minutes: 3, category: 'everyday',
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
    id: 'body-scan', title: 'Body scan', minutes: 8, category: 'sleep',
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
    id: 'counting', title: 'Counting breaths', minutes: 5, category: 'focus',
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
    id: 'ground', title: 'Feet on the ground', minutes: 5, category: 'anxiety',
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
    id: 'kindness', title: 'A kind word', minutes: 5, category: 'everyday',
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
];

/** The guidance to show `elapsed` seconds into a session. */
export const cueAt = (s: Session, elapsed: number) => [...s.cues].reverse().find(c => c.at <= elapsed)?.text ?? s.cues[0].text;
