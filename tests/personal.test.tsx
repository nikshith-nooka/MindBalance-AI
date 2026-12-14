// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { button, click, fakeApp, mount, settle, type } from './helpers';
import TodayPage from '../components/home/TodayPage';
import SettingsPage from '../components/settings/SettingsPage';
import HabitsCard from '../components/home/HabitsCard';
import ChatPage from '../components/chat/ChatPage';
import { DEFAULT_PROFILE, exportData, TODAY_SECTIONS } from '../services/accounts';

afterEach(() => { document.body.innerHTML = ''; localStorage.clear(); });

describe('Today layout', () => {
  it('hides and reorders sections and saves it to the account', async () => {
    const { state, Wrap } = fakeApp();
    const { el } = await mount(<Wrap><TodayPage /></Wrap>);
    await click(button(el, /Customise/));
    const recent = [...el.querySelectorAll('label')].find(l => l.textContent?.includes('Recent activity'))!.querySelector('input')!;
    await act(async () => { recent.click(); });
    expect(state.data.profile.layout.hidden).toEqual(['recent']);
    await click(button(el, 'Move Habits up'));
    expect(state.data.profile.layout.order.indexOf('habits')).toBe(TODAY_SECTIONS.indexOf('habits') - 1);
  });

  it('renders sections in the saved order and leaves hidden ones out', async () => {
    const { Wrap } = fakeApp({ profile: { ...DEFAULT_PROFILE, layout: { order: ['recent', 'checkin', 'week', 'suggestions', 'actions', 'habits', 'lifestyle'], hidden: ['lifestyle'] } } });
    const { el } = await mount(<Wrap><TodayPage /></Wrap>);
    const headings = [...el.querySelectorAll('h2')].map(h => h.textContent);
    expect(headings.indexOf('Recent activity')).toBeLessThan(headings.indexOf('Check in'));
    expect(headings).not.toContain('Sleep and activity');
  });
});

describe('What MindBalance remembers', () => {
  const remembered = { ...DEFAULT_PROFILE, goals: ['sleep', 'stress'] as const, companion: 'Mentor' as const, topicVotes: { sleep: 1 as const, anger: -1 as const }, favourites: ['body-scan'] };

  it('lists what is remembered and forgets one item at a time', async () => {
    const { state, Wrap } = fakeApp({ profile: { ...remembered, goals: [...remembered.goals] } });
    const { el } = await mount(<Wrap><SettingsPage /></Wrap>);
    const card = [...el.querySelectorAll('section')].find(s => s.textContent?.startsWith('What MindBalance remembers'))!;
    expect(card.textContent).toContain('Mentor');
    expect(card.textContent).toContain('Body scan');
    await click(button(card, 'Forget Sleep'));
    expect(state.data.profile.goals).toEqual(['stress']);
    await click(button(card, 'Forget sleep')); // the helpful topic
    expect(state.data.profile.topicVotes).toEqual({ anger: -1 });
  });

  it('forgets everything after confirming, and keeps entries and habits', async () => {
    const habits = [{ id: 'h', name: 'Walk', days: [] }];
    const { state, Wrap } = fakeApp({ profile: { ...remembered, goals: [...remembered.goals] }, habits });
    const { el } = await mount(<Wrap><SettingsPage /></Wrap>);
    expect(JSON.parse(exportData('Sam', state.data)).profile.topicVotes).toEqual({ sleep: 1, anger: -1 }); // export includes it
    await click(button(el, 'Forget all of this'));
    await click(button(document.querySelector('dialog[open]')!, 'Forget all'));
    expect(state.data.profile).toMatchObject({ goals: [], companion: 'Listener', topicVotes: {}, favourites: [] });
    expect(state.data.habits).toEqual(habits);
  });
});

describe('habit reminders', () => {
  it('sets and removes a reminder time for one habit', async () => {
    const { state, Wrap } = fakeApp({ habits: [{ id: 'h', name: 'Walk', days: [] }] });
    const { el } = await mount(<Wrap><HabitsCard /></Wrap>);
    await click(button(el, 'Set a reminder for Walk'));
    expect(el.textContent).toContain('only remind you while MindBalance is open in a tab');
    await type(el.querySelector('#habit-time')!, '18:30');
    await click(button(el, 'Save'));
    expect(state.data.habits[0].reminder).toBe('18:30');
  });
});

describe('companion ratings', () => {
  it('remembers a topic rated helpful and the style picked', async () => {
    const { state, Wrap } = fakeApp({ profile: { ...DEFAULT_PROFILE, onboarding: 'done' } });
    const { el } = await mount(<Wrap><ChatPage /></Wrap>);
    await type(el.querySelector('#chat-input')!, 'I cannot sleep at night, I lie awake for hours');
    await click(button(el, 'Send'));
    for (let i = 0; i < 100 && !button(el, 'Helpful'); i++) await settle(50); // the reply can take a while on a slow machine
    await click(button(el, 'Helpful'));
    expect(state.data.profile.topicVotes).toEqual({ sleep: 1 });
    await click([...el.querySelectorAll('[role=radio]')].find(r => r.textContent?.startsWith('Mentor')));
    expect(state.data.profile.companion).toBe('Mentor');
  });
});
