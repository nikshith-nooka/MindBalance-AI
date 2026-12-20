// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import useLocalStorage from '../hooks/useLocalStorage';
import { newId } from '../utils/id';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount(node: React.ReactNode) {
  const el = document.createElement('div');
  document.body.append(el);
  const root = createRoot(el);
  act(() => root.render(node));
  return { el, unmount: () => act(() => root.unmount()) };
}

afterEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('useLocalStorage', () => {
  it('keeps both of two updates made in the same tick', () => {
    let add: (x: string) => void = () => {};
    const Probe = () => {
      const [items, setItems] = useLocalStorage<string[]>('k', []);
      add = x => setItems(prev => [x, ...prev]);
      return <p>{items.join(',')}</p>;
    };
    const { el } = mount(<Probe />);
    act(() => { add('lifestyle'); add('mood'); });
    expect(el.textContent).toBe('mood,lifestyle');
    expect(JSON.parse(localStorage.getItem('k')!)).toEqual(['mood', 'lifestyle']);
  });

  it('loads the new key when it changes and saves nothing under an empty key', () => {
    localStorage.setItem('logEntries_Sam', JSON.stringify(['old']));
    let setUser: (u: string) => void = () => {};
    let add: (x: string) => void = () => {};
    const Probe = () => {
      const [user, setU] = useLocalStorage<string>('user', '');
      const [items, setItems] = useLocalStorage<string[]>(user ? `logEntries_${user}` : '', []);
      setUser = setU;
      add = x => setItems(prev => [x, ...prev]);
      return <p>{items.join(',')}</p>;
    };
    const { el } = mount(<Probe />);
    act(() => add('ignored'));
    expect(localStorage.getItem('')).toBeNull();
    act(() => setUser('Sam'));
    expect(el.textContent).toBe('old');
    act(() => add('new'));
    expect(JSON.parse(localStorage.getItem('logEntries_Sam')!)).toEqual(['new', 'old']);
  });
});

describe('App on a first visit', () => {
  it('opens the guest space without an update loop', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { default: App } = await import('../App');
    const { Providers } = await import('./helpers');
    const { el, unmount } = mount(<Providers><App /></Providers>);
    for (let i = 0; i < 20 && !el.textContent?.includes('Welcome to MindBalance'); i++) await new Promise(r => setTimeout(r, 50));
    expect(el.textContent).toContain('Welcome to MindBalance');
    expect(errors.mock.calls.flat().join(' ')).not.toMatch(/Maximum update depth/);
    expect(localStorage.getItem('')).toBeNull();
    unmount();
  });
});

describe('newId', () => {
  it('never repeats, even within one millisecond', () => {
    const ids = Array.from({ length: 1000 }, newId);
    expect(new Set(ids).size).toBe(1000);
  });
});
