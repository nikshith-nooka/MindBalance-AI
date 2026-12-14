import { describe, expect, it } from 'vitest';
import { companionGreeting, goalsFromNote, greetingFor, msUntil, reminderDue, suggestedHabits, toolOrder } from '../services/profile';
import { DEFAULT_PROFILE } from '../services/accounts';
import { cueAt, SESSIONS } from '../data/meditations';
import type { LogEntry, Profile } from '../types';

const profile = (p: Partial<Profile>): Profile => ({ ...DEFAULT_PROFILE, ...p });

describe('welcome answers', () => {
  it('reads goals from the note', () => {
    expect(goalsFromNote("Work deadlines keep me awake and I'm anxious")).toEqual(['stress', 'sleep', 'focus']);
    expect(goalsFromNote('just curious')).toEqual([]);
  });

  it('shape the companion greeting in the chosen style', () => {
    expect(companionGreeting(profile({ goals: ['sleep'] }), 'Listener', 'Sam')).toBe('Hi Sam. I am here to listen. You mentioned sleep. If a restless night is on your mind, tell me about it.');
    expect(companionGreeting(profile({}), 'Mentor', 'Sam')).toBe('Hello Sam. Take your time. How are you feeling right now?');
  });

  it('put the most useful tool first and suggest habits', () => {
    expect(toolOrder(profile({}))[0]).toBe('breathing');
    expect(toolOrder(profile({ goals: ['low-mood'] }))).toEqual(['reframing', 'breathing', 'meditation', 'media', 'tip']);
    expect(toolOrder(profile({ goals: ['reflect', 'sleep'] }))[0]).toBe('meditation');
    expect(suggestedHabits(['sleep', 'stress'])).toEqual(['Screens off an hour before bed', 'Two minutes of slow breathing']);
    expect(suggestedHabits([])).toEqual(['Write three lines in my journal']);
  });
});

describe('reminders', () => {
  const now = new Date(2026, 11, 14, 19, 30);
  const logged: LogEntry[] = [{ id: 'm', date: new Date(2026, 11, 14, 9).toISOString(), type: 'mood', mood: 'Neutral', moodIcon: '', level: 3 }];

  it('are due after the time on a day with nothing logged', () => {
    expect(reminderDue(profile({ reminder: '19:00' }), [], now)).toBe(true);
    expect(reminderDue(profile({ reminder: '20:00' }), [], now)).toBe(false);
    expect(reminderDue(profile({ reminder: '19:00' }), logged, now)).toBe(false);
    expect(reminderDue(profile({ reminder: null }), [], now)).toBe(false);
  });

  it('are scheduled for the next time that comes', () => {
    expect(msUntil('20:00', now)).toBe(30 * 60000);
    expect(msUntil('19:00', now)).toBe(23.5 * 3600000);
  });

  it('greet by time of day', () => {
    expect(greetingFor(new Date(2026, 0, 1, 8))).toBe('Good morning');
    expect(greetingFor(new Date(2026, 0, 1, 14))).toBe('Good afternoon');
    expect(greetingFor(new Date(2026, 0, 1, 21))).toBe('Good evening');
  });
});

describe('meditation scripts', () => {
  it('have guidance in order, inside each session, starting at 0', () => {
    for (const s of SESSIONS) {
      expect(s.cues[0].at).toBe(0);
      expect(s.cues.every((c, i) => i === 0 || c.at > s.cues[i - 1].at)).toBe(true);
      expect(s.cues.at(-1)!.at).toBeLessThan(s.minutes * 60);
    }
  });
  it('show the latest cue reached', () => {
    const s = SESSIONS[0];
    expect(cueAt(s, 0)).toBe(s.cues[0].text);
    expect(cueAt(s, s.cues[2].at + 1)).toBe(s.cues[2].text);
    expect(cueAt(s, 10_000)).toBe(s.cues.at(-1)!.text);
  });
  it('never mention medication or diagnosis', () => {
    expect(JSON.stringify(SESSIONS)).not.toMatch(/medicat|diagnos|cure|treat/i);
  });
});
