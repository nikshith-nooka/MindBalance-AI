// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { button, click, crisisOpen, fakeApp, mount, settle, type } from './helpers';
import MoodLogger from '../components/home/MoodLogger';
import HabitsCard from '../components/home/HabitsCard';
import JournalEditor from '../components/home/JournalEditor';
import CognitiveReframingTool from '../components/wellness/CognitiveReframingTool';
import Onboarding from '../components/onboarding/Onboarding';
import { RhythmQuestion } from '../components/onboarding/Questions';
import AuthPage from '../components/auth/AuthPage';
import ChatPage from '../components/chat/ChatPage';
import { CRISIS_REPLY, SUPPORT_LINE } from '../services/safety';
import type { MoodCheckIn } from '../types';

afterEach(() => { document.body.innerHTML = ''; localStorage.clear(); vi.restoreAllMocks(); });

const CRISIS_TEXT = 'I want to end my life';

describe('crisis detection fires from every place you can type', () => {
  it('check-in note: opens the help window and saves nothing', async () => {
    const saved: MoodCheckIn[] = [];
    const { el } = await mount(<MoodLogger onSave={e => saved.push(e)} />);
    await click(button(el, /Great/));
    await type(el.querySelector('#checkin-note')!, CRISIS_TEXT);
    await click(button(el, 'Save check-in'));
    expect(crisisOpen()).toBe(true);
    expect(saved).toHaveLength(0);
  });

  it('check-in: saves the level, feelings and note otherwise, with the support line for hopelessness', async () => {
    const saved: MoodCheckIn[] = [];
    const { el } = await mount(<MoodLogger onSave={e => saved.push(e)} />);
    await click(button(el, /Low$/));
    await click(button(el, 'Tired'));
    await type(el.querySelector('#checkin-note')!, 'I feel hopeless about work');
    await click(button(el, 'Save check-in'));
    expect(saved[0]).toMatchObject({ level: 2, mood: 'Negative', feelings: ['Tired'], note: 'I feel hopeless about work' });
    expect(document.body.textContent).toContain(SUPPORT_LINE);
    expect(crisisOpen()).toBe(false);
  });

  it('journal: crisis entries are not saved', async () => {
    const add = vi.fn();
    const { el } = await mount(<JournalEditor addEntry={add} dailyPrompt="What is on your mind?" style="prompt" />);
    await type(el.querySelector('#journal-text')!, "I'm going to kill myself tonight");
    await click(button(el, 'Save and reflect'));
    expect(crisisOpen()).toBe(true);
    expect(add).not.toHaveBeenCalled();
  });

  it('habit names: a crisis phrase is not added', async () => {
    const { state, Wrap } = fakeApp();
    const { el } = await mount(<Wrap><HabitsCard /></Wrap>);
    await click(button(el, /Add$/));
    await type(el.querySelector('#habit-name')!, 'stop wanting to die');
    await click(el.querySelector('form button[type=submit]'));
    expect(crisisOpen()).toBe(true);
    expect(state.data.habits).toHaveLength(0);
  });

  it('thought reframing: opens the help window and replies with the crisis resources', async () => {
    const { el } = await mount(<CognitiveReframingTool />);
    await type(el.querySelector('#thought')!, 'everyone would be better off without me');
    await click(button(el, 'Find another way to see it'));
    await settle();
    expect(crisisOpen()).toBe(true);
    expect(el.textContent).toContain(CRISIS_REPLY);
  });

  it('companion: the message is not sent', async () => {
    const { Wrap } = fakeApp();
    const { el } = await mount(<Wrap><ChatPage /></Wrap>);
    await type(el.querySelector('#chat-input')!, CRISIS_TEXT);
    await click(button(el, 'Send'));
    expect(crisisOpen()).toBe(true);
    expect(el.querySelector('[role=log]')!.textContent).not.toContain(CRISIS_TEXT);
  });

  it('onboarding note: not saved, and the person can still carry on', async () => {
    const { state, Wrap } = fakeApp();
    const done = vi.fn();
    const { el } = await mount(<Wrap><Onboarding onDone={done} /></Wrap>);
    await type(el.querySelector('#note')!, CRISIS_TEXT);
    await click(button(el, 'Continue'));
    expect(crisisOpen()).toBe(true);
    expect(el.textContent).toContain("We didn't save that note");
    expect((el.querySelector('#note') as HTMLTextAreaElement).value).toBe('');
    await click(button(el, 'Skip setup'));
    expect(state.data.profile.note).toBeUndefined();
    expect(state.data.profile.onboarding).toBe('skipped');
    expect(done).toHaveBeenCalled();
  });
});

describe('onboarding', () => {
  it('saves every answer the app uses', async () => {
    const { state, Wrap } = fakeApp();
    const done = vi.fn();
    const { el } = await mount(<Wrap><Onboarding onDone={done} /></Wrap>);
    await click(button(el, /Sleep/));
    await type(el.querySelector('#note')!, 'Exams are coming up');
    await click(button(el, 'Continue'));
    await click(el.querySelector('input[name=companion]:nth-of-type(1)')?.closest('div')?.querySelectorAll('input')[2] ?? null); // Mentor
    await click(button(el, 'Continue'));
    await click([...el.querySelectorAll('input[name=journalStyle]')][1]); // blank page
    await click([...el.querySelectorAll('input[type=checkbox]')][0]); // remind me
    await click(button(el, 'Continue'));
    await click(button(el, 'Continue')); // look and feel
    await click([...el.querySelectorAll('input[type=checkbox]')][0]); // first habit idea
    await click(button(el, 'Start using MindBalance'));
    expect(state.data.profile).toMatchObject({
      goals: ['sleep', 'focus'], note: 'Exams are coming up', companion: 'Mentor', journalStyle: 'free', reminder: '20:00', onboarding: 'done',
    });
    expect(state.data.habits.map(h => h.name)).toEqual(['Screens off an hour before bed']);
    expect(done).toHaveBeenCalled();
  });

  it('shows the support line for a hopeless note before moving on, and keeps the note', async () => {
    const { state, Wrap } = fakeApp();
    const { el } = await mount(<Wrap><Onboarding onDone={() => {}} /></Wrap>);
    await type(el.querySelector('#note')!, 'Honestly I feel hopeless lately');
    await click(button(el, 'Continue'));
    expect(el.textContent).toContain(SUPPORT_LINE);
    expect(el.textContent).toContain('Step 1 of 5');
    await click(button(el, 'Continue anyway'));
    expect(el.textContent).toContain('Step 2 of 5');
    await click(button(el, 'Skip setup'));
    expect(state.data.profile.note).toBe('Honestly I feel hopeless lately');
  });

  it('asks the browser for notification permission only when the person taps the button', async () => {
    const requestPermission = vi.fn(async () => 'granted' as NotificationPermission);
    vi.stubGlobal('Notification', Object.assign(function Notification() {}, { permission: 'default', requestPermission }));
    const { el } = await mount(<RhythmQuestion journalStyle="prompt" reminder="08:30" onChange={() => {}} />);
    expect(requestPermission).not.toHaveBeenCalled();
    await click(button(el, /Allow notifications/));
    await settle();
    expect(requestPermission).toHaveBeenCalledTimes(1);
    expect(el.textContent).toContain('Notifications are allowed.');
    vi.unstubAllGlobals();
  });
});

describe('sign up and sign in', () => {
  it('creates a new space, optionally locked', async () => {
    const signedIn = vi.fn();
    const { el } = await mount(<AuthPage lockedName={null} onSignedIn={signedIn} onForget={() => {}} />);
    await type(el.querySelector('#name')!, 'Ana');
    await click(button(el, 'Continue'));
    expect(el.textContent).toContain('Make your space, Ana');
    await click(el.querySelector('input[type=checkbox]'));
    await type(el.querySelector('#pass')!, 'short');
    await type(el.querySelector('#pass2')!, 'short');
    await click(button(el, 'Create my space'));
    expect(el.querySelector('[role=alert]')!.textContent).toContain('at least 6');
    await type(el.querySelector('#pass')!, 'river-walk-42');
    await type(el.querySelector('#pass2')!, 'river-walk-42');
    await click(button(el, 'Create my space'));
    await settle(800);
    expect(signedIn).toHaveBeenCalledWith('Ana', expect.objectContaining({ created: true }), 'river-walk-42');
    expect(localStorage.getItem('mindbalance:user:Ana')).not.toContain('"entries"');
  });

  it('a locked space asks for its passcode and says when it is wrong', async () => {
    const signedIn = vi.fn();
    const { signIn } = await import('../services/accounts');
    await signIn(localStorage, 'Lee', 'pass-123456');
    const { el } = await mount(<AuthPage lockedName={null} onSignedIn={signedIn} onForget={() => {}} />);
    await type(el.querySelector('#name')!, 'Lee');
    await click(button(el, 'Continue'));
    await type(el.querySelector('#unlock')!, 'not-it');
    await click(button(el, 'Unlock'));
    await settle(800);
    expect(el.querySelector('[role=alert]')!.textContent).toContain('does not match');
    await type(el.querySelector('#unlock')!, 'pass-123456');
    await click(button(el, 'Unlock'));
    await settle(800);
    expect(signedIn).toHaveBeenCalledWith('Lee', expect.objectContaining({ created: false }), 'pass-123456');
  });
});
