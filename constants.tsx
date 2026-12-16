import type { Mood, MoodLevel } from './types';

// Crisis support (real, well-known services only)
export const CRISIS_HELPLINE_MESSAGE = "It sounds like you are going through something really painful, and you do not have to face it alone. If you are in immediate danger, please call your local emergency number now (112 in India and Europe, or 108 for an ambulance in India, 911 in the US and Canada, 999 in the UK). In India, Tele-MANAS is on 14416. In the US and Canada you can call or text 988 to reach the Suicide & Crisis Lifeline. In the UK and Ireland, Samaritans are on 116 123. These services are free, confidential and open 24/7. This app is not a crisis service, so please reach out to one of them, or to someone you trust, right now.";

// The five-step mood scale for check-ins.
export const MOOD_SCALE: { level: MoodLevel; mood: Mood; icon: string; label: string }[] = [
  { level: 1, mood: 'Negative', icon: '😣', label: 'Very low' },
  { level: 2, mood: 'Negative', icon: '🙁', label: 'Low' },
  { level: 3, mood: 'Neutral', icon: '😐', label: 'Okay' },
  { level: 4, mood: 'Positive', icon: '🙂', label: 'Good' },
  { level: 5, mood: 'Positive', icon: '😄', label: 'Great' },
];

// Optional feeling words for a check-in (the labels the old check-in used, so older entries still read the same).
export const FEELINGS = ['Calm', 'Happy', 'Excited', 'Grateful', 'Tired', 'Anxious', 'Sad', 'Angry', 'Thinking'];

// Check-ins from before the five-step scale stored one of these icons.
export const LEGACY_MOODS: Record<string, string> = {
  '😊': 'Happy', '😁': 'Excited', '😌': 'Calm', '😢': 'Sad', '😠': 'Angry', '😟': 'Anxious', '😐': 'Neutral', '🤔': 'Thinking',
};
