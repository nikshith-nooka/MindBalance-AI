import { describe, expect, it } from 'vitest';
import './setup';
import {
  generateDailyPrompt, generateWellnessReport, generateWellnessTip, getChatYouTubeRecommendations,
  recommendYouTubePlaylists, reframeNegativeThought,
} from '../services/wellnessService';
import { PROMPTS, TIPS } from '../data/wellness';
import type { LogEntry, Mood } from '../types';

const daysAgo = (n: number) => new Date(Date.now() - n * 864e5).toISOString();
const mood = (m: Mood, d: number): LogEntry => ({ id: `m${d}${m}`, date: daysAgo(d), type: 'mood', mood: m, moodIcon: '' });
const life = (sleep: number, stress: number, d: number): LogEntry => ({ id: `l${d}`, date: daysAgo(d), type: 'lifestyle', sleep, activity: 3, stress });

describe('wellness tip', () => {
  it('fits the mood and does not repeat', async () => {
    const a = await generateWellnessTip('Negative');
    const b = await generateWellnessTip('Negative');
    expect(TIPS.Negative).toContain(a);
    expect(b).not.toBe(a);
  });
});

describe('daily prompt', () => {
  it('follows recent moods and stays stable within a day', async () => {
    const low = [mood('Negative', 0), mood('Negative', 1), mood('Neutral', 2)];
    const p = await generateDailyPrompt(low);
    expect(PROMPTS.Negative).toContain(p);
    expect(await generateDailyPrompt(low)).toBe(p);
    expect(PROMPTS.Start).toContain(await generateDailyPrompt([]));
  });
});

describe('wellness report', () => {
  it('describes balance, trend and a sleep pattern, under 150 words', async () => {
    const entries: LogEntry[] = [];
    for (let d = 0; d < 8; d++) {
      const good = d % 2 === 0;
      entries.push(mood(good ? 'Positive' : 'Negative', d), life(good ? 8 : 5, 3, d));
    }
    const r = await generateWellnessReport(entries);
    expect(r).toMatch(/8 mood check-ins/);
    expect(r).toMatch(/7 or more hours of sleep/);
    expect(r).toMatch(/A gentle suggestion/);
    expect(r.split(/\s+/).length).toBeLessThan(150);
    expect(r).not.toMatch(/[<>]/); // shown as HTML on the Insights page
  });
});

describe('reframing', () => {
  it('names the thinking traps and offers 3 alternatives without echoing the thought', async () => {
    const r = await reframeNegativeThought("I always mess everything up, I'm such a failure <b>");
    expect(r).toMatch(/all-or-nothing/);
    expect(r).toMatch(/labelling/);
    expect(r.match(/^• /gm)).toHaveLength(3);
    expect(r).not.toMatch(/<b>/);
  });
  it('still helps when no trap is found', async () => {
    const r = await reframeNegativeThought('I feel off today');
    expect(r.match(/^• /gm)).toHaveLength(3);
  });
});

describe('playlists', () => {
  it('gives 3 different kinds for a mood', async () => {
    const r = await recommendYouTubePlaylists('Negative');
    expect(r).toHaveLength(3);
    r.forEach(p => expect(Object.keys(p).sort()).toEqual(['query', 'title']));
  });
  it('matches what the message asks for', async () => {
    expect((await getChatYouTubeRecommendations('something to help me sleep')).map(p => p.title).join(' ')).toMatch(/Sleep/);
    expect((await getChatYouTubeRecommendations('music to focus while I study')).map(p => p.title).join(' ')).toMatch(/Focus/);
  });
});
