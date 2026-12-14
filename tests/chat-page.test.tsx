// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { button, click, fakeApp, mount, settle, type } from './helpers';
import ChatPage from '../components/chat/ChatPage';
import { DEFAULT_PROFILE } from '../services/accounts';

describe('companion styles', () => {
  it('start in the style picked during onboarding, and can be changed mid-conversation, which starts a new one', async () => {
    const { Wrap } = fakeApp({ profile: { ...DEFAULT_PROFILE, goals: ['sleep'], companion: 'Motivator', onboarding: 'done' } });
    const { el } = await mount(<Wrap><ChatPage /></Wrap>);
    const radio = (n: string) => [...el.querySelectorAll('[role=radio]')].find(r => r.textContent?.startsWith(n))!;
    expect(radio('Motivator').getAttribute('aria-checked')).toBe('true');
    expect(el.textContent).toContain('Hi Sam, good to see you. You mentioned sleep.');

    await type(el.querySelector('#chat-input')!, 'hi');
    await click(button(el, 'Send'));
    await settle(50);
    expect(el.querySelector('[role=log]')!.textContent).toContain('You: hi');

    await click(radio('Mentor'));
    expect(radio('Mentor').getAttribute('aria-checked')).toBe('true');
    expect(el.querySelector('[role=log]')!.textContent).not.toContain('You: hi');
    expect(el.textContent).toContain('Hello Sam. Take your time.');

    await click(button(el, /New conversation/));
    expect(el.querySelectorAll('[role=log] p')).toHaveLength(1);
  });
});
