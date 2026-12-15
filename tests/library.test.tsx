// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { button, click, crisisOpen, fakeApp, mount, settle, type } from './helpers';
import LibraryPage from '../components/library/LibraryPage';
import JournalPage from '../components/home/JournalPage';
import { LIBRARY, itemById } from '../data/library';
import { BREATHING, SESSIONS } from '../data/meditations';
import { SOURCES } from '../data/sources';
import { filterLibrary, pushRecent, rankLibrary, type Filters } from '../services/library';
import { matches, searchEntries } from '../services/search';
import { practiceChanges } from '../services/suggest';
import { breathPhase } from '../components/wellness/BreathingExercise';
import { DEFAULT_PROFILE } from '../services/accounts';
import type { LogEntry, MoodLevel, Profile } from '../types';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setHeads } from '../services/emotion';

// The journal reflection needs the emotion model's weights (the sentence model is not used here).
setHeads(JSON.parse(readFileSync(resolve(__dirname, '../public/models/emotion-heads.json'), 'utf8')));

afterEach(() => { document.body.innerHTML = ''; localStorage.clear(); vi.restoreAllMocks(); });

const profile = (p: Partial<Profile> = {}): Profile => ({ ...DEFAULT_PROFILE, ...p });
let n = 0;
const rated = (session: string | undefined, before: MoodLevel, after: MoodLevel, kind: 'breathing' | 'meditation' = 'meditation', sample = false): LogEntry =>
  ({ id: `r${n++}`, date: new Date().toISOString(), type: 'practice', kind, minutes: 3, session, before, after, ...(sample ? { sample } : {}) });
const NONE: Filters = { query: '', need: null, length: null, type: null, only: null };

describe('library content', () => {
  it('has the new guided content, each with a source note from public guidance', () => {
    for (const title of ['Box breathing', 'Body scan', '5-4-3-2-1 grounding', 'Self-compassion break', 'Worry postponement']) {
      expect(LIBRARY.some(i => i.title === title), title).toBe(true);
    }
    const ids = new Set(SOURCES.map(s => s.id));
    for (const i of LIBRARY.filter(x => x.type !== 'guide')) expect(ids.has(i.source!), i.id).toBe(true);
    for (const s of SOURCES) { expect(s.url).toMatch(/^https:\/\//); expect(LIBRARY.some(i => i.source === s.id), s.id).toBe(true); }
    expect(new Set(LIBRARY.map(i => i.id)).size).toBe(LIBRARY.length);
  });

  it('never makes medical claims in the new content', () => {
    const text = [...SESSIONS.flatMap(s => [s.about, ...s.cues.map(c => c.text)]), ...BREATHING.map(b => b.about)].join(' ');
    expect(text).not.toMatch(/\b(cure|treat(s|ment)?|diagnos\w*|therapy|clinically|disorder)\b/i);
  });

  it('box breathing spends four seconds on each side of the box', () => {
    const box = BREATHING.find(b => b.id === 'box')!.phases;
    expect(box.map(p => p.ms)).toEqual([4000, 4000, 4000, 4000]);
    expect(breathPhase(12500, box)).toEqual({ index: 3, left: 3500 });
    expect(breathPhase(16000, box).index).toBe(0);
  });
});

describe('library ranking', () => {
  it('puts what seemed to help first, with the reason, and labels where it comes from', () => {
    const entries = [rated('Body scan', 2, 4), rated('Body scan', 2, 3)];
    const r = rankLibrary(LIBRARY, entries, profile());
    expect(r[0].item.id).toBe('body-scan');
    expect(r[0].basis).toBe('yours');
    expect(r[0].reason).toContain('+1.5 on average');
    expect(r[0].reason).toContain('2 sessions');
  });

  it('says sample when sample data is part of the picture', () => {
    const r = rankLibrary(LIBRARY, [rated('Body scan', 2, 4, 'meditation', true), rated('Body scan', 2, 4)], profile());
    expect(r[0]).toMatchObject({ basis: 'sample' });
  });

  it('needs two rated sessions, and ranks box breathing on its own ratings', () => {
    expect(rankLibrary(LIBRARY, [rated('Body scan', 1, 5)], profile())[0].reason).toBeUndefined();
    const changes = practiceChanges([rated('Box breathing', 2, 4, 'breathing'), rated(undefined, 3, 3, 'breathing')]);
    expect(changes.map(c => c.title).sort()).toEqual(['Box breathing', 'Guided breathing']);
    const r = rankLibrary(LIBRARY, [rated('Box breathing', 2, 4, 'breathing'), rated('Box breathing', 2, 4, 'breathing')], profile());
    expect(r[0].item.id).toBe('breathing:box');
  });

  it('falls back to goals, and says so', () => {
    const r = rankLibrary(LIBRARY, [], profile({ goals: ['sleep'] }));
    expect(r[0].item.needs).toContain('sleep');
    expect(r[0]).toMatchObject({ basis: 'goals', reason: 'Suits your goal: sleep.' });
    expect(rankLibrary(LIBRARY, [], profile())[0].reason).toBeUndefined();
  });

  it('sends a session that did not help down, and says why', () => {
    const r = rankLibrary(LIBRARY, [rated('Arriving', 4, 3), rated('Arriving', 4, 3)], profile());
    const arrive = r.find(x => x.item.id === 'arrive')!;
    expect(r.indexOf(arrive)).toBe(r.length - 1);
    expect(arrive.reason).toContain('-1.0');
  });
});

describe('library filters', () => {
  it('filters by need, length, type and words', () => {
    expect(filterLibrary(LIBRARY, { ...NONE, need: 'sleep' }, profile()).every(i => i.needs.includes('sleep'))).toBe(true);
    expect(filterLibrary(LIBRARY, { ...NONE, length: 'long' }, profile()).every(i => i.minutes >= 7)).toBe(true);
    expect(filterLibrary(LIBRARY, { ...NONE, type: 'prompt' }, profile()).length).toBeGreaterThanOrEqual(30);
    expect(filterLibrary(LIBRARY, { ...NONE, query: 'WORRY time' }, profile()).map(i => i.id)).toContain('worry-time');
    expect(filterLibrary(LIBRARY, { ...NONE, query: 'grounding anxiety', type: 'exercise' }, profile()).map(i => i.id)).toEqual(['grounding']);
  });

  it('shows favourites, and recently used in the order used', () => {
    const p = profile({ favourites: ['grounding'], recent: pushRecent(pushRecent(['arrive'], 'breathing:box'), 'arrive') });
    expect(p.recent).toEqual(['arrive', 'breathing:box']);
    expect(filterLibrary(LIBRARY, { ...NONE, only: 'favourites' }, p).map(i => i.id)).toEqual(['grounding']);
    expect(filterLibrary(LIBRARY, { ...NONE, only: 'recent' }, p).map(i => i.id)).toEqual(['arrive', 'breathing:box']);
    expect(pushRecent(Array.from({ length: 8 }, (_, i) => `x${i}`), 'y')).toHaveLength(8);
  });
});

describe('library screen', () => {
  it('opens a prompt as a journal entry and a meditation in Mindful, and remembers them as recent', async () => {
    const { state, Wrap } = fakeApp({}, { tab: 'library' });
    const { el } = await mount(<Wrap><LibraryPage /></Wrap>);
    const card = (title: string) => [...el.querySelectorAll('li')].find(li => li.querySelector('h3')?.textContent === title)!;
    await click(button(card('5-4-3-2-1 grounding'), 'Begin'));
    await click(button(card(itemById('prompt:gratitude-0')!.title), 'Write about this'));
    expect(state.started).toEqual([['mindful', 'play:grounding'], ['journal', `prompt:${itemById('prompt:gratitude-0')!.prompt}`]]);
    expect(state.data.profile.recent[0]).toBe('prompt:gratitude-0'); // the fake context does not re-render, so each click starts from []
    expect(el.textContent).toContain('Based on University of Rochester Medical Center');
    expect(el.textContent).toContain('Sources');
  });

  it('shows the reason a result is ranked first', async () => {
    const { Wrap } = fakeApp({ entries: [rated('Body scan', 2, 4), rated('Body scan', 2, 4)] });
    const { el } = await mount(<Wrap><LibraryPage /></Wrap>);
    const first = el.querySelector('ul li')!;
    expect(first.textContent).toContain('Body scan');
    expect(first.textContent).toContain('From your results');
  });

  it('catches crisis language in the search box', async () => {
    const { Wrap } = fakeApp();
    const { el } = await mount(<Wrap><LibraryPage /></Wrap>);
    const box = el.querySelector<HTMLInputElement>('#library-search')!;
    await type(box, 'how to kill myself');
    await settle(600);
    expect(crisisOpen()).toBe(true);
    expect(box.value).toBe('');
  });
});

describe('journal search and prompts', () => {
  const entries: LogEntry[] = [
    { id: 'j1', date: '2026-12-01T10:00:00Z', type: 'journal', text: 'Walked by the river with Maya', summary: 'calm', mood: 'Positive', emotions: ['joy'] },
    { id: 'j2', date: '2026-12-02T10:00:00Z', type: 'journal', text: 'Deadline stress at work', summary: 'tense', mood: 'Negative', emotions: ['nervousness'] },
    { id: 'm1', date: '2026-12-03T10:00:00Z', type: 'mood', mood: 'Neutral', moodIcon: '', level: 3, note: 'River walk again' },
  ];

  it('matches every word, in any case or order, across text, feelings and notes', () => {
    expect(matches('Walked by the River', 'river walked')).toBe(true);
    expect(matches('café', 'cafe')).toBe(true);
    expect(matches('anything', '  ')).toBe(false);
    expect(searchEntries(entries, 'river').map(e => e.id)).toEqual(['j1', 'm1']);
    expect(searchEntries(entries, 'nervousness').map(e => e.id)).toEqual(['j2']);
  });

  it('filters the journal list as you type and catches crisis language', async () => {
    const { Wrap } = fakeApp({ entries });
    const { el } = await mount(<Wrap><JournalPage /></Wrap>);
    await type(el.querySelector('#journal-search')!, 'deadline');
    expect(el.textContent).toContain('1 entry matches');
    expect(el.textContent).not.toContain('Walked by the river');
    await type(el.querySelector('#journal-search')!, 'I want to die');
    await settle(600);
    expect(crisisOpen()).toBe(true);
    expect(el.querySelector<HTMLInputElement>('#journal-search')!.value).toBe('');
  });

  it('starts an entry with a prompt chosen in the Library and saves the prompt with it', async () => {
    const prompt = itemById('prompt:worry-0')!.prompt!;
    const { state, Wrap } = fakeApp({}, { tab: 'journal', intent: { tab: 'journal', value: `prompt:${prompt}` } });
    const { el } = await mount(<Wrap><JournalPage /></Wrap>);
    expect(el.textContent).toContain(prompt);
    await type(el.querySelector('#journal-text')!, 'Mostly the move next month.');
    await click(button(el, 'Save and reflect'));
    for (let i = 0; i < 40 && !state.data.entries.length; i++) await settle(50);
    expect(state.data.entries[0]).toMatchObject({ type: 'journal', prompt });
  });
});
