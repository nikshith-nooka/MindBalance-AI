// Written content for the Wellness and Home screens: tips, journal prompts, playlist ideas and thinking traps.
// Tips are common, low-risk wellbeing practices (breathing, grounding, movement, gratitude, self-compassion).
import type { Mood, YouTubePlaylist } from '../types';

export const TIPS: Record<Mood, string[]> = {
  Positive: [
    'Savour it: take 30 seconds to notice exactly what feels good right now, and where you feel it in your body.',
    'Write down three things that went well today and why. It helps good moments stick.',
    'Share your good mood: send a kind message to someone who would love to hear from you.',
    'Use this energy for something you have been putting off. Even ten minutes counts.',
    'Take a short walk outside and notice five things you find beautiful along the way.',
  ],
  Neutral: [
    'Try box breathing: breathe in for 4, hold for 4, out for 4, hold for 4. Repeat four times.',
    'Stand up, roll your shoulders and stretch your arms over your head for a minute. Notice how your body feels.',
    'Drink a glass of water slowly and give it your full attention. Small pauses add up.',
    'Name one thing you are looking forward to, however small, this week.',
    'Step away from screens for five minutes and look at something far away to rest your eyes and mind.',
  ],
  Negative: [
    'Try breathing in for 4 counts and out for 6, five times. A longer out-breath helps your body calm down.',
    'Ground yourself with 5-4-3-2-1: name 5 things you see, 4 you can touch, 3 you hear, 2 you smell and 1 you taste.',
    'Put a hand on your chest and say to yourself: "This is hard right now, and it is okay to struggle." Be as kind to yourself as you would be to a friend.',
    'Do one very small caring thing for yourself: a glass of water, a warm drink, or stepping outside for fresh air.',
    'Reach out to one person you trust, even with a short message. You do not have to explain everything.',
    'Write down what is bothering you, then close the notebook. Your thoughts can wait there while you rest.',
  ],
};

export const PROMPTS: Record<Mood | 'Start', string[]> = {
  Start: [
    'What is one thing on your mind right now?',
    'How would you describe today in three words, and why?',
    'What is something you are looking forward to?',
    'What does a good day look like for you?',
  ],
  Positive: [
    'What made you smile recently, and how can you make room for more of it?',
    'What is something you did lately that you are proud of?',
    'Who has made a positive difference in your week, and how?',
    'What is going well right now that you want to remember?',
  ],
  Neutral: [
    'What is one small thing that would make tomorrow a little better?',
    'What has been taking up most of your energy lately?',
    'What is something you have been meaning to do for yourself?',
    'When did you last feel truly rested, and what helped?',
  ],
  Negative: [
    'What is weighing on you most right now, and what would help even a little?',
    'What would you say to a friend who felt the way you do today?',
    'What is one thing, however small, that got you through a hard day before?',
    'What do you need more of right now: rest, support, or space?',
  ],
};

export interface Playlist extends YouTubePlaylist {
  moods: Mood[]; // the Wellness mood buttons; empty = only found by words in a chat message
  kind: 'music' | 'meditation' | 'nature' | 'movement' | 'talk';
  tags: string[];
}

export const PLAYLISTS: Playlist[] = [
  { title: 'Feel-Good Morning Mix', query: 'feel good morning music playlist', moods: ['Positive'], kind: 'music', tags: ['happy', 'morning', 'good', 'great', 'excited'] },
  { title: 'Upbeat Dance Energy', query: 'upbeat dance pop playlist', moods: ['Positive'], kind: 'movement', tags: ['dance', 'party', 'energy', 'energetic', 'celebrate'] },
  { title: 'Gratitude Meditation (10 min)', query: '10 minute gratitude meditation', moods: ['Positive', 'Neutral'], kind: 'meditation', tags: ['grateful', 'gratitude', 'thankful'] },
  { title: 'Sunny Acoustic Afternoon', query: 'happy acoustic songs playlist', moods: ['Positive', 'Neutral'], kind: 'music', tags: ['relax', 'chill', 'sunny', 'happy'] },
  { title: 'Lo-fi Beats to Focus', query: 'lofi hip hop beats to study and focus', moods: ['Neutral'], kind: 'music', tags: ['focus', 'study', 'work', 'concentrate', 'homework', 'exam'] },
  { title: 'Calm Piano for Unwinding', query: 'calm piano music relaxing playlist', moods: ['Neutral', 'Negative'], kind: 'music', tags: ['calm', 'relax', 'unwind', 'evening', 'peace'] },
  { title: 'Gentle Rain Sounds', query: 'gentle rain sounds for relaxation', moods: ['Neutral', 'Negative'], kind: 'nature', tags: ['rain', 'calm', 'sleep', 'relax', 'nature'] },
  { title: 'Forest and Birdsong', query: 'forest birdsong nature sounds', moods: ['Positive', 'Neutral'], kind: 'nature', tags: ['nature', 'forest', 'birds', 'outdoors', 'peace'] },
  { title: 'Gentle Yoga Stretch (15 min)', query: 'gentle yoga stretch 15 minutes beginners', moods: ['Neutral', 'Negative'], kind: 'movement', tags: ['stretch', 'yoga', 'body', 'tense', 'tension'] },
  { title: 'Guided Breathing for Anxiety', query: 'guided breathing exercise for anxiety', moods: ['Negative'], kind: 'meditation', tags: ['anxious', 'anxiety', 'panic', 'nervous', 'worried', 'worry', 'breathe', 'breathing'] },
  { title: 'Soothing Music for Stress Relief', query: 'soothing music for stress relief', moods: ['Negative'], kind: 'music', tags: ['stress', 'stressed', 'overwhelmed', 'pressure', 'tense'] },
  { title: 'Comforting Songs for Hard Days', query: 'comforting songs for sad days playlist', moods: ['Negative'], kind: 'music', tags: ['sad', 'down', 'cry', 'crying', 'lonely', 'heartbroken', 'breakup', 'hurt'] },
  { title: 'Self-Compassion Meditation', query: 'self compassion guided meditation', moods: ['Negative'], kind: 'meditation', tags: ['worthless', 'failure', 'hate myself', 'not good enough', 'kind', 'compassion', 'lonely'] },
  { title: 'Sleep Meditation and Body Scan', query: 'sleep meditation body scan', moods: ['Negative', 'Neutral'], kind: 'meditation', tags: ['sleep', 'insomnia', 'tired', 'night', 'bed', 'awake'] },
  { title: 'Ocean Waves for Deep Sleep', query: 'ocean waves sounds for sleep', moods: ['Neutral', 'Negative'], kind: 'nature', tags: ['sleep', 'ocean', 'waves', 'night', 'relax'] },
  { title: 'Motivational Talks to Get Moving', query: 'short motivational speeches playlist', moods: ['Neutral'], kind: 'talk', tags: ['motivation', 'motivated', 'lazy', 'stuck', 'procrastinating', 'start'] },
  { title: 'Workout Hype Mix', query: 'workout motivation music mix', moods: ['Positive', 'Neutral'], kind: 'movement', tags: ['workout', 'gym', 'run', 'running', 'exercise', 'energy'] },
  { title: 'Release Anger: Drumming and Movement', query: 'release anger workout music', moods: [], kind: 'movement', tags: ['angry', 'anger', 'mad', 'furious', 'frustrated', 'rage'] },
  { title: 'Mindfulness for Beginners (10 min)', query: '10 minute mindfulness meditation for beginners', moods: ['Neutral', 'Negative', 'Positive'], kind: 'meditation', tags: ['mindful', 'mindfulness', 'meditate', 'meditation', 'present'] },
];

export interface Trap {
  name: string;
  patterns: RegExp[];
  reframes: string[];
}

// Common thinking traps from cognitive behavioural therapy, with gentle alternatives.
export const TRAPS: Trap[] = [
  {
    name: 'all-or-nothing',
    patterns: [/\b(always|never|nothing|everything|everyone|everybody|no one|nobody|completely|totally|forever)\b/],
    reframes: [
      'Words like "always" and "never" can make things feel permanent. Is there even one time this was not true?',
      'Most things sit somewhere in between. What would a more in-between version of this thought sound like?',
    ],
  },
  {
    name: 'labelling',
    patterns: [/\bi'?m (a |an |so |such a |just a )?(failure|loser|idiot|stupid|worthless|useless|ugly|burden|mess|disappointment|pathetic|weak|broken|not good enough|unlovable)\b/, /\bi am (a |an |so |such a |just a )?(failure|loser|idiot|stupid|worthless|useless|ugly|burden|mess|disappointment|pathetic|weak|broken|not good enough|unlovable)\b/],
    reframes: [
      'You are a whole person, not a single label. Could this be "I am struggling with something" rather than "I am something"?',
      'A hard moment or a mistake describes what happened, not who you are.',
    ],
  },
  {
    name: 'should statements',
    patterns: [/\b(should|shouldn'?t|must|have to|ought to|supposed to)\b/],
    reframes: [
      '"Should" can turn into pressure. What happens if you try "I would like to" or "It would be nice if" instead?',
      'Would you hold a friend to this same rule? What would you tell them?',
    ],
  },
  {
    name: 'catastrophising',
    patterns: [/\b(worst|ruin|ruined|disaster|terrible|horrible|awful|end of the world|what if|going to fail|will fail|never get better|will never)\b/],
    reframes: [
      'Your mind may be jumping to the worst outcome. What is the most likely outcome, and how would you cope with it?',
      'Even if the hard thing happens, you have got through difficult things before. What helped then?',
    ],
  },
  {
    name: 'mind reading',
    patterns: [/\b(they|he|she|everyone|people|my friends|my family|my boss) (all )?(think|thinks|hate|hates|judge|judges|are judging|don'?t like|doesn'?t like|is judging|must think|probably think)\b/, /\bthinks? i'?m\b/],
    reframes: [
      'It is hard to know what others think without asking. What else might be going on for them?',
      'What evidence do you have for what they think, and is there any evidence against it?',
    ],
  },
  {
    name: 'blaming yourself',
    patterns: [/\b(my fault|because of me|i ruin|i ruined|i always mess|blame myself|i caused)\b/],
    reframes: [
      'Most situations have many causes. What other things played a part here besides you?',
      'Taking responsibility can be fair, but taking all the blame rarely is. What share is really yours?',
    ],
  },
  {
    name: 'discounting the positive',
    patterns: [/\b(only because|just luck|doesn'?t count|anyone could|wasn'?t a big deal|not a big deal)\b/],
    reframes: [
      'It sounds like you might be brushing off something good. What would it mean to give yourself credit for it?',
      'If a friend did the same thing, would you say it did not count?',
    ],
  },
];

export const GENERAL_REFRAMES = [
  'Thoughts are not facts. What evidence supports this thought, and what evidence goes against it?',
  'How might you see this a week, a month or a year from now?',
  'What would you say to a close friend who had this exact thought?',
];
