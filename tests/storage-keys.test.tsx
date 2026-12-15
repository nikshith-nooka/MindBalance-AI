// @vitest-environment happy-dom
// Security review of what lands in browser storage. With the passcode on, every key in localStorage, sessionStorage
// and IndexedDB is enumerated after a full round of use (journal, a Library prompt, favourites, recently used, a mood
// correction and a journal search) and none of it may hold the person's words in plain text.
import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import { fakeApp, mount, type } from './helpers';
import JournalPage from '../components/home/JournalPage';
import { emptyData, saveUser, signIn } from '../services/accounts';
import { db, recordMoodCorrection } from '../services/feedback';
import { searchEntries } from '../services/search';
import { forgetKeys } from '../services/vault';
import type { UserData } from '../types';

afterEach(async () => { localStorage.clear(); sessionStorage.clear(); await db.corrections.clear(); forgetKeys(); document.body.innerHTML = ''; });

const SECRET = 'Quillfeather moonlit confession';
const NOTE = 'Zephyrine harbour worry';

const everything = () => {
  const out: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; out[`local:${k}`] = localStorage.getItem(k)!; }
  for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i)!; out[`session:${k}`] = sessionStorage.getItem(k)!; }
  return out;
};

describe('storage with the passcode on', () => {
  it('holds only the expected keys, and none of them contain the person\'s words', async () => {
    localStorage.setItem('mindbalance:prefs', JSON.stringify({ theme: 'dark', reduceMotion: false }));
    localStorage.setItem('currentUser', JSON.stringify('Ava'));
    await signIn(localStorage, 'Ava', 'correct horse');
    const data: UserData = { ...emptyData(), entries: [
      { id: 'j1', date: '2026-12-01T10:00:00Z', type: 'journal', text: SECRET, summary: 'A reflection', mood: 'Negative', emotions: ['sadness'], prompt: 'What is worrying you most right now?' },
      { id: 'm1', date: '2026-12-02T10:00:00Z', type: 'mood', mood: 'Neutral', moodIcon: '', level: 3, note: NOTE },
    ] };
    data.profile = { ...data.profile, favourites: ['grounding'], recent: ['prompt:worry-0', 'breathing:box'], goals: ['sleep'] };
    await saveUser(localStorage, 'Ava', data, 'correct horse');
    const record = JSON.parse(localStorage.getItem('mindbalance:user:Ava')!);
    await recordMoodCorrection({ entryId: 'j1', user: 'Ava', text: SECRET, predictedMood: 'Negative', predictedEmotions: ['sadness'], correctedMood: 'Neutral' },
      { passcode: 'correct horse', salt: record.salt });

    // Searching works on the decrypted copy in memory.
    const opened = await signIn(localStorage, 'Ava', 'correct horse');
    expect(searchEntries(opened.data.entries, 'moonlit').map(e => e.id)).toEqual(['j1']);

    const stored = everything();
    expect(Object.keys(stored).sort()).toEqual(['local:currentUser', 'local:mindbalance:accounts', 'local:mindbalance:prefs', 'local:mindbalance:user:Ava']);
    const blob = Object.values(stored).join('\n');
    for (const word of ['Quillfeather', 'moonlit', 'Zephyrine', 'harbour', 'worrying', 'grounding', 'breathing:box', 'sadness', 'sleep']) expect(blob).not.toContain(word);
    expect(record).toMatchObject({ v: 1 });
    expect(Object.keys(record).sort()).toEqual(['data', 'iv', 'salt', 'v']);

    const rows = await db.corrections.toArray();
    expect(rows).toHaveLength(1);
    expect(JSON.stringify(rows)).not.toContain('Quillfeather');
    expect(rows[0].text).toBe('');
  });

  it('a journal search writes nothing to storage', async () => {
    await signIn(localStorage, 'Ava', 'correct horse');
    const before = everything();
    const { Wrap } = fakeApp({ entries: [{ id: 'j1', date: '2026-12-01T10:00:00Z', type: 'journal', text: SECRET, summary: 'A reflection', mood: 'Negative', emotions: [] }] }, { locked: true });
    const { el } = await mount(<Wrap><JournalPage /></Wrap>);
    await type(el.querySelector('#journal-search')!, 'quillfeather');
    expect(el.textContent).toContain('1 entry matches');
    expect(everything()).toEqual(before);
    expect(JSON.stringify(everything())).not.toContain('quillfeather');
  });
});
