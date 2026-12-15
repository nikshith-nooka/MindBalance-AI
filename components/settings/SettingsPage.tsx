import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Icon from '../ui/Icon';
import { CrisisContent } from '../ui/Safety';
import { InstallCard } from '../ui/Offline';
import { useToast } from '../ui/Toast';
import SampleDataButton from '../insights/SampleDataButton';
import { CompanionQuestion, GoalsQuestion, LookQuestion, RhythmQuestion } from '../onboarding/Questions';
import { useApp } from '../../hooks/useApp';
import { exportData, TODAY_SECTIONS } from '../../services/accounts';
import { GOALS } from '../../services/profile';
import { topicLabel } from '../../data/notes';
import { itemById } from '../../data/library';
import type { Profile } from '../../types';

const download = (name: string, text: string) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
};

const PasscodeForm: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { locked, setPasscode } = useApp();
  const toast = useToast();
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (a.length < 6) { setError('Use at least 6 characters.'); return; }
    if (a !== b) { setError('The two passcodes are different. Type them again.'); return; }
    setBusy(true);
    await setPasscode(a);
    toast(locked ? 'Passcode changed.' : 'Your space is now locked with a passcode.');
    onDone();
  };
  return (
    <form onSubmit={submit} className="grid gap-4 mt-4" noValidate>
      <div>
        <label htmlFor="new-pass" className="label">{locked ? 'New passcode' : 'Passcode'}</label>
        <input id="new-pass" type="password" className="field" value={a} onChange={e => setA(e.target.value)} autoComplete="new-password" />
      </div>
      <div>
        <label htmlFor="new-pass-2" className="label">Type it again</label>
        <input id="new-pass-2" type="password" className="field" value={b} onChange={e => setB(e.target.value)} autoComplete="new-password" />
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className="flex gap-2 justify-end">
        <Button variant="secondary" onClick={onDone}>Cancel</Button>
        <Button type="submit" isLoading={busy}>{locked ? 'Change passcode' : 'Turn on lock'}</Button>
      </div>
    </form>
  );
};

const clip = (t: string) => (t.length > 40 ? `${t.slice(0, 40)}…` : t);

/** Everything the app has learned about the person, each item forgettable, plus "forget all". */
const Memory: React.FC<{ onForgetAll: () => void }> = ({ onForgetAll }) => {
  const { data, locked, setProfile } = useApp();
  const toast = useToast();
  const p = data.profile;
  const votes = Object.entries(p.topicVotes ?? {});
  const layoutChanged = (p.layout?.hidden.length ?? 0) > 0 || (p.layout?.order ?? TODAY_SECTIONS).join() !== TODAY_SECTIONS.join();
  const forget = (change: Partial<Profile>, what: string) => { setProfile(change); toast(`Forgotten: ${what}.`); };
  const Item: React.FC<{ label: string; onForget: () => void }> = ({ label, onForget }) => (
    <li className="chip pr-1">{label}
      <button type="button" className="icon-btn w-7 h-7" aria-label={`Forget ${label}`} onClick={onForget}><Icon name="close" className="w-3.5 h-3.5" /></button>
    </li>
  );
  const rows: { title: string; empty: string; items: React.ReactNode[] }[] = [
    { title: 'Your goals', empty: 'No goals saved.', items: p.goals.map(g => { const label = GOALS.find(x => x.id === g)!.label; return <Item key={g} label={label} onForget={() => forget({ goals: p.goals.filter(x => x !== g) }, label)} />; }) },
    { title: 'In your own words', empty: 'Nothing saved.', items: p.note ? [<Item key="note" label={`"${p.note.length > 40 ? `${p.note.slice(0, 40)}…` : p.note}"`} onForget={() => forget({ note: undefined }, 'your note')} />] : [] },
    { title: 'Preferred companion style', empty: 'Listener (the default).', items: p.companion !== 'Listener' ? [<Item key="style" label={p.companion} onForget={() => forget({ companion: 'Listener' }, 'your preferred style')} />] : [] },
    { title: 'Companion topics you rated helpful', empty: 'None yet. Use the thumbs under a Companion reply.', items: votes.filter(([, v]) => v === 1).map(([t]) => <Item key={t} label={topicLabel(t)} onForget={() => { const { [t]: _, ...rest } = p.topicVotes; forget({ topicVotes: rest }, topicLabel(t)); }} />) },
    { title: 'Companion topics you rated not helpful', empty: 'None.', items: votes.filter(([, v]) => v === -1).map(([t]) => <Item key={t} label={topicLabel(t)} onForget={() => { const { [t]: _, ...rest } = p.topicVotes; forget({ topicVotes: rest }, topicLabel(t)); }} />) },
    { title: 'Favourites', empty: 'None. Tap the star on anything in the Library or Mindful.', items: p.favourites.map(id => { const label = clip(itemById(id)?.title ?? id); return <Item key={id} label={label} onForget={() => forget({ favourites: p.favourites.filter(f => f !== id) }, label)} />; }) },
    { title: 'Recently used in the Library', empty: 'Nothing yet.', items: (p.recent ?? []).map(id => { const label = clip(itemById(id)?.title ?? id); return <Item key={id} label={label} onForget={() => forget({ recent: p.recent.filter(f => f !== id) }, label)} />; }) },
    { title: 'Your Today layout', empty: 'The usual layout.', items: layoutChanged ? [<Item key="layout" label="Custom order" onForget={() => forget({ layout: { order: TODAY_SECTIONS, hidden: [] } }, 'your Today layout')} />] : [] },
  ];
  return (
    <Card title="What MindBalance remembers"
      description={`What the app has learned from your answers and choices, used to personalise the Companion, suggestions and Today. Stored only in this browser${locked ? ', encrypted with your passcode' : ''}, and included in "Download my data".`}>
      <dl className="grid gap-4">
        {rows.map(r => (
          <div key={r.title}>
            <dt className="label">{r.title}</dt>
            <dd>{r.items.length ? <ul className="flex flex-wrap gap-2">{r.items}</ul> : <p className="hint">{r.empty}</p>}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5"><Button variant="secondary" onClick={onForgetAll}>Forget all of this</Button></div>
    </Card>
  );
};

const SettingsPage: React.FC = () => {
  const app = useApp();
  const { name, data, locked, setProfile, setPasscode, setEntries, signOut, deleteAccount } = app;
  const toast = useToast();
  const [editingPass, setEditingPass] = useState(false);
  const [confirm, setConfirm] = useState<'entries' | 'account' | 'unlock' | 'memory' | null>(null);
  const p = data.profile;

  return (
    <div className="grid gap-5 md:gap-6 max-w-3xl">
      <header className="pt-4 md:pt-8">
        <h1 className="text-[2rem] md:text-[2.6rem] font-light text-ink leading-tight">Settings</h1>
        <p className="text-ink-2 mt-1">Signed in as <span className="font-semibold text-ink">{name}</span>{locked ? ', locked with a passcode' : ''}.</p>
      </header>

      <Card title="Look and feel" description="These apply to this device."><LookQuestion /></Card>

      <Card title="Your answers" description="They shape the companion's first message, the order of tools, habit ideas and reminders.">
        <div className="grid gap-8">
          <GoalsQuestion goals={p.goals} onChange={goals => setProfile({ goals })} />
          {p.note && (
            <div>
              <p className="label">What you added in your own words</p>
              <p className="writing text-ink-2">{p.note}</p>
              <button type="button" className="btn-quiet text-sm mt-1 -ml-3" onClick={() => { setProfile({ note: undefined }); toast('Removed.'); }}>Remove this note</button>
            </div>
          )}
          <CompanionQuestion value={p.companion} onChange={companion => setProfile({ companion })} />
          <RhythmQuestion journalStyle={p.journalStyle} reminder={p.reminder} onChange={setProfile} />
        </div>
      </Card>

      <Memory onForgetAll={() => setConfirm('memory')} />

      <Card title="Privacy and security" description="Everything is stored in this browser only. There is no server and no cloud copy.">
        <div className="grid gap-3">
          <div className="row p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-md">
                <p className="font-semibold text-ink flex items-center gap-2"><Icon name="lock" className="w-4 h-4" />Passcode lock {locked ? 'is on' : 'is off'}</p>
                <p className="hint mt-0.5">
                  {locked
                    ? 'Your entries, habits, answers and mood corrections are stored encrypted (AES-GCM, with a key made from your passcode).'
                    : 'With a passcode, your entries are stored encrypted and nobody else using this browser can read them. A forgotten passcode cannot be recovered.'}
                </p>
              </div>
              {!editingPass && (
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => setEditingPass(true)}>{locked ? 'Change' : 'Turn on'}</Button>
                  {locked && <Button variant="quiet" onClick={() => setConfirm('unlock')}>Turn off</Button>}
                </div>
              )}
            </div>
            {editingPass && <PasscodeForm onDone={() => setEditingPass(false)} />}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => { download(`mindbalance-${name}.json`, exportData(name, data)); toast('Downloaded your data.'); }}>
              <Icon name="download" className="w-4 h-4" />Download my data
            </Button>
            <Button variant="secondary" onClick={async () => { download('mindbalance-mood-feedback.json', await app.exportCorrections()); toast('Downloaded your mood corrections.'); }}>
              <Icon name="download" className="w-4 h-4" />Download mood corrections
            </Button>
            <SampleDataButton />
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <Button variant="danger" onClick={() => setConfirm('entries')}>Delete all entries</Button>
            <Button variant="danger" onClick={() => setConfirm('account')}>Delete my account</Button>
          </div>
        </div>
      </Card>

      <InstallCard />

      <Card title="About and support">
        <div className="grid gap-4 text-ink-2">
          <p>MindBalance is not a medical device, does not diagnose, does not give medication advice, and is not a substitute for professional care. Its replies come from written notes and small models running on your device.</p>
          <details className="row px-4 py-3">
            <summary className="cursor-pointer font-semibold text-ink">Crisis resources</summary>
            <div className="mt-4"><CrisisContent /></div>
          </details>
          <div><Button variant="secondary" onClick={signOut}><Icon name="signout" className="w-4 h-4" />Sign out</Button></div>
        </div>
      </Card>

      <Modal isOpen={confirm === 'entries'} onClose={() => setConfirm(null)} title="Delete all entries?"
        footer={<><Button variant="secondary" onClick={() => setConfirm(null)}>Keep them</Button>
          <Button variant="danger" onClick={() => { setEntries(() => []); setConfirm(null); toast('All entries deleted.'); }}>Delete all entries</Button></>}>
        <p>Every journal entry, check-in, session and sleep log is removed from this browser. Your habits and answers stay. This can't be undone. You may want to download your data first.</p>
      </Modal>
      <Modal isOpen={confirm === 'account'} onClose={() => setConfirm(null)} title="Delete your account?"
        footer={<><Button variant="secondary" onClick={() => setConfirm(null)}>Keep my account</Button>
          <Button variant="danger" onClick={async () => { await deleteAccount(); toast('Your account and everything in it were deleted.'); }}>Delete everything</Button></>}>
        <p>Your space "{name}", with all entries, habits, answers and mood corrections, is removed from this browser and you are signed out. This can't be undone.</p>
      </Modal>
      <Modal isOpen={confirm === 'memory'} onClose={() => setConfirm(null)} title="Forget everything MindBalance remembers?"
        footer={<><Button variant="secondary" onClick={() => setConfirm(null)}>Keep it</Button>
          <Button variant="danger" onClick={() => {
            setProfile({ goals: [], note: undefined, companion: 'Listener', topicVotes: {}, favourites: [], recent: [], layout: { order: TODAY_SECTIONS, hidden: [] } });
            setConfirm(null); toast('Forgotten. MindBalance starts fresh with your choices.');
          }}>Forget all</Button></>}>
        <p>Your goals, note, preferred companion style, topic ratings, favourites, recently used items and Today layout are cleared. Your entries, habits, reminders and passcode stay.</p>
      </Modal>
      <Modal isOpen={confirm === 'unlock'} onClose={() => setConfirm(null)} title="Turn off the passcode?"
        footer={<><Button variant="secondary" onClick={() => setConfirm(null)}>Keep it on</Button>
          <Button onClick={async () => { await setPasscode(null); setConfirm(null); toast('Passcode lock turned off.'); }}>Turn off</Button></>}>
        <p>Your entries will be stored unencrypted, and anyone using this browser could open your space by typing your name.</p>
      </Modal>
    </div>
  );
};

export default SettingsPage;
