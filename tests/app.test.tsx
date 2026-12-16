// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { button, click, mount, settle, type } from './helpers';
import App from '../App';
import { setHeads } from '../services/emotion';

setHeads(JSON.parse(readFileSync(resolve(__dirname, '../public/models/emotion-heads.json'), 'utf8')));
afterEach(() => { document.body.innerHTML = ''; localStorage.clear(); window.location.hash = ''; });

const link = (el: ParentNode, name: string) => [...el.querySelectorAll('a')].find(a => a.textContent?.trim() === name)!;
const goTo = async (el: ParentNode, name: string) => { await click(link(el, name)); await settle(); };

describe('the app end to end', () => {
  it('signs up, skips setup, keeps a journal entry and a check-in across a reload, and navigates', async () => {
    let app = await mount(<App />);
    await type(app.el.querySelector('#name')!, 'Ana');
    await click(button(app.el, 'Continue'));
    await click(button(app.el, 'Create my space'));
    await settle(50);
    expect(app.el.textContent).toContain('Hello, Ana.');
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
  });
});
