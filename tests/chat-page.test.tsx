// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import ChatPage from '../components/chat/ChatPage';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
Element.prototype.scrollIntoView ??= () => {};

const type = (input: HTMLInputElement, value: string) => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
};
const button = (el: HTMLElement, name: string) => [...el.querySelectorAll('button')].find(b => b.textContent?.trim() === name)!;

describe('companion styles', () => {
  it('can be changed during a conversation, which starts a new one', async () => {
    const el = document.createElement('div');
    document.body.append(el);
    const root = createRoot(el);
    await act(async () => root.render(<ChatPage />));
    await act(async () => type(el.querySelector('input')!, 'hi'));
    await act(async () => button(el, 'Send').click());
    await act(async () => new Promise(r => setTimeout(r, 50)));
    expect(el.textContent).toMatch(/hi/);
    expect(button(el, 'Mentor').disabled).toBe(false);
    await act(async () => button(el, 'Mentor').click());
    expect(button(el, 'Mentor').className).toMatch(/bg-primary/);
    expect(el.querySelectorAll('.rounded-2xl').length).toBe(0); // no messages left
    act(() => root.unmount());
  });
});
