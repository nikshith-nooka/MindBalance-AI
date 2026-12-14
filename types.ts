// Data Structures
export type Mood = 'Positive' | 'Negative' | 'Neutral';
/** Five-step mood scale used by check-ins: 1 very low ... 5 great. Older check-ins only have `mood`. */
export type MoodLevel = 1 | 2 | 3 | 4 | 5;

interface Base {
  id: string;
  date: string;
  sample?: boolean; // made by "Try with sample data"; removed with "Remove sample data"
}

export interface FullJournalEntry extends Base {
  type: 'journal';
  text: string;
  summary: string;
  mood: Mood;
  emotions: string[];
  predictedMood?: Mood; // the app's own mood, kept when the person changes it
}

export interface MoodCheckIn extends Base {
  type: 'mood';
  mood: Mood;
  moodIcon: string;
  level?: MoodLevel;
  feelings?: string[];
  note?: string;
}

export interface LifestyleLog extends Base {
  type: 'lifestyle';
  sleep: number; // hours
  activity: number; // 1-5 scale
  stress: number; // 1-5 scale
}

/** A finished breathing or meditation session. */
export interface PracticeLog extends Base {
  type: 'practice';
  kind: 'breathing' | 'meditation';
  minutes: number;
  session?: string;
}

export type LogEntry = FullJournalEntry | MoodCheckIn | LifestyleLog | PracticeLog;

// Chat
export type ChatMessage = {
  id: string;
  role: 'user' | 'model';
} & ({
  type: 'text';
  text: string;
} | {
  type: 'playlist';
  playlists: YouTubePlaylist[];
});

export type Persona = 'Motivator' | 'Listener' | 'Mentor' | 'Media Finder';
export type Companion = Exclude<Persona, 'Media Finder'>;

// Wellness Tools
export interface YouTubePlaylist {
    title: string;
    query: string;
}

// Profile and per-person data
export type Goal = 'stress' | 'low-mood' | 'sleep' | 'relationships' | 'focus' | 'reflect';
export type JournalStyle = 'prompt' | 'free';

export interface Profile {
  goals: Goal[];
  note?: string; // "anything else", only saved after the safety check
  companion: Companion;
  reminder: string | null; // 'HH:MM' local time, or no reminder
  journalStyle: JournalStyle;
  onboarding: 'done' | 'skipped' | null;
  favourites: string[]; // meditation session ids
}

/** A daily habit; `days` holds the local dates (YYYY-MM-DD) it was done. */
export interface Habit {
  id: string;
  name: string;
  days: string[];
}

export interface UserData {
  version: 2;
  entries: LogEntry[];
  habits: Habit[];
  profile: Profile;
}
