// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { button, click, mount, settle, type } from './helpers';
import App from '../App';
import { setHeads } from '../services/emotion';

setHeads(JSON.parse(readFileSync(resolve(__dirname, '../public/models/emotion-heads.json'), 'utf8')));
afterEach(() => { document.body.innerHTML = ''; localStorage.clear(); history.replaceState(null, '', '/'); });

const link = (el: ParentNode, name: string) => [...el.querySelectorAll('a')].find(a => a.textContent?.trim() === name)!;
const goTo = async (el: ParentNode, name: string) => { await click(link(el, name)); await settle(); };

describe('the app end to end', () => {
  it('opens without an account, skips setup, keeps a journal entry and a check-in across a reload, and navigates by address', async () => {
    let app = await mount(<App />);
    await settle(50);
    expect(app.el.querySelector('#name')).toBeNull(); // no sign-in
    expect(app.el.textContent).toContain('Welcome to MindBalance');
    await click(button(app.el, 'Skip setup'));
    expect(app.el.textContent).toContain('How are you feeling today?');

    await click(button(app.el, /Good$/));
    await click(button(app.el, 'Save check-in'));

    await goTo(app.el, 'Journal');
    await type(app.el.querySelector('#journal-text')!, 'A slow morning. I felt grateful for the sun and a quiet coffee.');
    await click(button(app.el, 'Save and reflect'));
    for (let i = 0; i < 25 && !app.el.textContent?.includes('It sounds like'); i++) await settle(200); // the first entry waits for the model
    expect(app.el.textContent).toContain('It sounds like you were feeling grateful');

    app.unmount();
    document.body.innerHTML = '';
    app = await mount(<App />); // a reload: same storage, fresh app
    await settle(50);
    expect(app.el.textContent).toContain('A slow morning.');
    expect(app.el.textContent).toContain('Checked in: Good');

    for (const [tab, heading] of [['Companion', 'Companion'], ['Mindful', 'Mindful'], ['Progress', 'Progress'], ['Today', 'How are you feeling today?']] as const) {
      await goTo(app.el, tab);
      await settle(100);
      const visible = [...app.el.querySelectorAll('main > div')].find(d => !(d as HTMLElement).hidden)!;
      expect(visible.textContent).toContain(heading);
    }
    await goTo(app.el, 'Journal');
    expect(location.pathname).toBe('/journal');
    expect(document.title).toBe('Journal · MindBalance');
  });

  it('moves unlocked spaces from earlier versions into the guest space, keeping their entries', async () => {
    const entry = { id: 'old-1', type: 'mood', date: '2026-11-01T09:00:00.000Z', mood: 'Positive', moodIcon: '🙂', level: 4 };
    localStorage.setItem('mindbalance:accounts', JSON.stringify([{ name: 'Ana', locked: false }]));
    localStorage.setItem('mindbalance:user:Ana', JSON.stringify({ version: 2, entries: [entry], habits: [], profile: { onboarding: 'done' } }));
    localStorage.setItem('logEntries_Old', JSON.stringify([{ ...entry, id: 'old-2' }]));
    localStorage.setItem('currentUser', JSON.stringify('Ana'));
    const app = await mount(<App />);
    for (let i = 0; i < 20 && localStorage.getItem('mindbalance:user:Ana'); i++) await settle(50);
    await settle(100);
    expect(localStorage.getItem('mindbalance:user:Ana')).toBeNull();
    expect(localStorage.getItem('logEntries_Old')).toBeNull();
    expect(localStorage.getItem('currentUser')).toBeNull();
    const guest = JSON.parse(localStorage.getItem('mindbalance:user:guest')!);
    expect(guest.entries.map((e: { id: string }) => e.id).sort()).toEqual(['old-1', 'old-2']);
    expect(app.el.textContent).toContain('How are you feeling today?'); // the old answers came along: no setup again
  });

  it('an unknown address shows the not-found page', async () => {
    history.replaceState(null, '', '/admin');
    const app = await mount(<App />);
    await settle(50);
    expect(app.el.textContent).toContain("There's nothing on this page");
    expect(document.title).toBe('Page not found · MindBalance');
  });
});
