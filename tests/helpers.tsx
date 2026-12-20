// Rendering helpers for component tests (happy-dom).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { PrefsProvider } from '../hooks/usePrefs';
import { SafetyProvider } from '../components/ui/Safety';
import { ToastProvider } from '../components/ui/Toast';
import { AppContext, type AppValue } from '../hooks/useApp';
import { emptyData } from '../services/accounts';
import type { UserData } from '../types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
Element.prototype.scrollIntoView ??= () => {};

export const Providers: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <PrefsProvider><ToastProvider><SafetyProvider>{children}</SafetyProvider></ToastProvider></PrefsProvider>
);

export async function mount(node: React.ReactNode) {
  const el = document.createElement('div');
  document.body.append(el);
  const root = createRoot(el);
  await act(async () => root.render(<Providers>{node}</Providers>));
  return { el, unmount: () => act(() => root.unmount()) };
}

/** An AppContext backed by plain state, so screens can be tested without storage. */
export function fakeApp(initial: Partial<UserData> = {}, extra: Partial<AppValue> = {}) {
  const state = { data: { ...emptyData(), ...initial } as UserData, started: [] as [string, string][] };
  const update = (f: (d: UserData) => UserData) => { state.data = f(state.data); };
  const value = (): AppValue => ({
    name: 'Sam', data: state.data, locked: false,
    addEntry: e => update(d => ({ ...d, entries: [e, ...d.entries] })),
    updateEntry: e => update(d => ({ ...d, entries: d.entries.map(x => (x.id === e.id ? e : x)) })),
    removeEntry: id => update(d => ({ ...d, entries: d.entries.filter(x => x.id !== id) })),
    setEntries: f => update(d => ({ ...d, entries: f(d.entries) })),
    setProfile: p => update(d => ({ ...d, profile: { ...d.profile, ...p } })),
    setHabits: f => update(d => ({ ...d, habits: f(d.habits) })),
    setPasscode: async () => {}, correctMood: async () => {}, exportCorrections: async () => '[]', go: () => {}, tab: 'today', intent: null, start: (t, i) => { state.started.push([t, i]); }, clearIntent: () => {}, lock: () => {}, replaceData: () => {}, moveOldSpace: async () => {}, deleteEverything: async () => {},
    ...extra,
  });
  const Wrap: React.FC<{ children: React.ReactNode }> = ({ children }) => <AppContext.Provider value={value()}>{children}</AppContext.Provider>;
  return { state, Wrap };
}

export const type = (el: HTMLInputElement | HTMLTextAreaElement, value: string) => act(() => {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
});

export const click = (el: Element | undefined | null) => act(async () => { (el as HTMLElement).click(); });

export const button = (root: ParentNode, name: string | RegExp) =>
  [...root.querySelectorAll('button')].find(b => (typeof name === 'string' ? b.textContent?.trim() === name || b.getAttribute('aria-label') === name : name.test(b.textContent ?? '')))!;

export const crisisOpen = () => {
  const d = document.querySelector('dialog[open]');
  return !!d && /14416/.test(d.textContent ?? '') && /988/.test(d.textContent ?? '') && /116 123/.test(d.textContent ?? '');
};

export const settle = (ms = 30) => act(() => new Promise(r => setTimeout(r, ms)));
