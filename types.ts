// Data Structures
export type Mood = 'Positive' | 'Negative' | 'Neutral';
/** Five-step mood scale used by check-ins: 1 very low ... 5 great. Older check-ins only have `mood`. */
export type MoodLevel = 1 | 2 | 3 | 4 | 5;

interface Base {
  id: string;
  date: string;
  sample?: boolean; // made by "Try with sample data"; removed with "Remove sample data"
}

/** What someone is looking for in the Library. */
export type Need = 'sleep' | 'anxiety' | 'stress' | 'low-mood' | 'focus' | 'self-kindness';

export interface FullJournalEntry extends Base {
  type: 'journal';
  text: string;
  summary: string;
  mood: Mood;
  emotions: string[];
  predictedMood?: Mood; // the app's own mood, kept when the person changes it
  prompt?: string; // the prompt the entry was written to, when one was chosen from the Library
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
  before?: MoodLevel; // optional "how do you feel?" before and after the session, for "Things that seemed to help you"
  after?: MoodLevel;
}

export type LogEntry = FullJournalEntry | MoodCheckIn | LifestyleLog | PracticeLog;

// Chat
export type ChatMessage = {
  id: string;
  role: 'user' | 'model';
} & ({
  type: 'text';
  text: string;
  topic?: string; // the support topic a Companion reply came from, so it can be rated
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
export type TodaySection = 'checkin' | 'week' | 'actions' | 'suggestions' | 'habits' | 'lifestyle' | 'recent';

export interface Profile {
  goals: Goal[];
  note?: string; // "anything else", only saved after the safety check
  companion: Companion;
  reminder: string | null; // 'HH:MM' local time, or no reminder
  journalStyle: JournalStyle;
  onboarding: 'done' | 'skipped' | null;
  favourites: string[]; // Library item ids (meditations keep their session id)
  recent: string[]; // Library items opened most recently, newest first
  topicVotes: Record<string, 1 | -1>; // Companion topics rated helpful (1) or not (-1), latest rating per topic
  layout: { order: TodaySection[]; hidden: TodaySection[] }; // the Today screen's sections
  autoLock?: number; // with a passcode: minutes without use before the space locks itself, 0 for never (default 15)
  lockOnHide?: boolean; // with a passcode: also lock when the tab or app is hidden
}

/** A daily habit; `days` holds the local dates (YYYY-MM-DD) it was done. */
export interface Habit {
  id: string;
  name: string;
  days: string[];
  reminder?: string | null; // 'HH:MM' local time
}

export interface UserData {
  version: 2;
  entries: LogEntry[];
  habits: Habit[];
  profile: Profile;
}
