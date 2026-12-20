import React, { useEffect, useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Icon from '../ui/Icon';
import ErrorText from '../ui/ErrorText';
import { useToast } from '../ui/Toast';
import { useApp } from '../../hooks/useApp';
import { exportData, GUEST, makeBackup, NotABackup, oldSpaces, restoreBackup, WrongPasscode } from '../../services/accounts';
import { db } from '../../services/feedback';

const download = (name: string, text: string) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
};

/** Two matching passcodes of at least 6 characters, or the error to show. */
const checkPair = (a: string, b: string) => (a.length < 6 ? 'Use at least 6 characters.' : a !== b ? 'The two passcodes are different. Type them again.' : '');

/** An encrypted backup: the person picks a backup passcode, and the file can only be restored with it. */
const BackupForm: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { data, exportCorrections } = useApp();
  const toast = useToast();
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = checkPair(a, b);
    if (problem) { setError(problem); return; }
    setBusy(true);
    download('mindbalance-backup.json', await makeBackup(GUEST, data, a, JSON.parse(await exportCorrections())));
    toast('Downloaded an encrypted backup.');
    onDone();
  };
  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <p>The file is encrypted with the passcode you choose here. Without it, nobody can open the file, and neither can you: keep the passcode somewhere safe.</p>
      <div>
        <label htmlFor="backup-pass" className="label">Backup passcode</label>
        <input id="backup-pass" type="password" className="field" value={a} onChange={e => setA(e.target.value)} autoComplete="new-password" />
      </div>
      <div>
        <label htmlFor="backup-pass-2" className="label">Type it again</label>
        <input id="backup-pass-2" type="password" className="field" value={b} onChange={e => setB(e.target.value)} autoComplete="new-password" />
      </div>
      {error && <ErrorText>{error}</ErrorText>}
      <div className="flex gap-2 justify-end">
        <Button variant="secondary" onClick={onDone}>Cancel</Button>
        <Button type="submit" isLoading={busy}>Download backup</Button>
      </div>
    </form>
  );
};

const RestoreForm: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { replaceData } = useApp();
  const toast = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) { setError('Choose your backup file.'); return; }
    if (!passcode) { setError('Enter the backup passcode.'); return; }
    setBusy(true);
    setError('');
    try {
      const data = await restoreBackup(localStorage, await file.text(), passcode, GUEST);
      replaceData(data, passcode);
      toast('Backup restored. It is locked with the backup passcode.');
      onDone();
    } catch (err) {
      setError(err instanceof NotABackup ? 'This file is not a MindBalance backup.'
        : err instanceof WrongPasscode ? 'That backup passcode does not match.' : 'Could not restore the backup. Check that this browser allows site storage.');
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <p>The backup replaces what is in MindBalance in this browser now, and is locked with the backup passcode.</p>
      <div>
        <label htmlFor="backup-file" className="label">Backup file</label>
        <input id="backup-file" type="file" accept=".json,application/json" className="field" onChange={e => setFile(e.target.files?.[0] ?? null)} />
      </div>
      <div>
        <label htmlFor="restore-pass" className="label">Backup passcode</label>
        <input id="restore-pass" type="password" className="field" value={passcode} onChange={e => setPasscode(e.target.value)} autoComplete="current-password" />
      </div>
      {error && <ErrorText>{error}</ErrorText>}
      <div className="flex gap-2 justify-end">
        <Button variant="secondary" onClick={onDone}>Cancel</Button>
        <Button type="submit" isLoading={busy}>Restore</Button>
      </div>
    </form>
  );
};

/** A passcode-locked space from an earlier version, when this browser still has one. */
const OldSpace: React.FC<{ name: string; onMoved: () => void }> = ({ name, onMoved }) => {
  const { moveOldSpace } = useApp();
  const toast = useToast();
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await moveOldSpace(name, passcode);
      toast(`Moved the entries from "${name}" into your data.`);
      onMoved();
    } catch (err) {
      setError(err instanceof WrongPasscode ? 'That passcode does not match.' : err instanceof Error ? err.message : 'Could not open it.');
    }
  };
  return (
    <form onSubmit={submit} className="row p-4 grid gap-3" noValidate>
      <p className="text-ink">An earlier version kept a separate space called <span className="font-semibold">"{name}"</span> in this browser, locked with a passcode. Enter it to move those entries into your data.</p>
      <div className="flex flex-wrap gap-2 items-end">
        <div className="flex-1 min-w-[12rem]">
          <label htmlFor={`old-${name}`} className="label">Passcode for "{name}"</label>
          <input id={`old-${name}`} type="password" className="field" value={passcode} onChange={e => setPasscode(e.target.value)} autoComplete="off" />
        </div>
        <Button type="submit">Move into my data</Button>
      </div>
      {error && <ErrorText>{error}</ErrorText>}
    </form>
  );
};

// "Delete everything" opens a fresh, empty space, so this page mounts again; this carries the result across.
let deletedNote = '';

const DataPage: React.FC = () => {
  const app = useApp();
  const { data, locked, setEntries, deleteEverything } = app;
  const toast = useToast();
  const [confirm, setConfirm] = useState<'entries' | 'everything' | 'backup' | 'restore' | 'plain-data' | 'plain-corrections' | null>(null);
  const [offlineFiles, setOfflineFiles] = useState(false);
  const [corrections, setCorrections] = useState<number | null>(null);
  const [status, setStatus] = useState(() => { const note = deletedNote; deletedNote = ''; return note; });
  const [old, setOld] = useState(() => oldSpaces(localStorage).filter(a => a.locked));
  useEffect(() => { db.corrections.count().then(setCorrections, () => setCorrections(null)); }, [data]);

  const count = (type: string) => data.entries.filter(e => e.type === type).length;
  const rows: [string, number | null][] = [
    ['Journal entries', count('journal')], ['Mood check-ins', count('mood')], ['Sleep and activity logs', count('lifestyle')],
    ['Breathing and meditation sessions', count('practice')], ['Habits', data.habits.length], ['Mood corrections', corrections],
  ];

  return (
    <div className="grid gap-5 md:gap-6 max-w-3xl">
      <header className="pt-4 md:pt-8">
        <h1 className="text-[2rem] md:text-[2.6rem] font-light text-ink leading-tight">Your data</h1>
        <p className="text-ink-2 mt-1">MindBalance has no accounts and no server. What you write never leaves this browser.</p>
      </header>

      <Card title="Where it is stored">
        <ul className="grid gap-2 text-ink-2 list-disc pl-5">
          <li><span className="text-ink font-semibold">This browser's local storage</span> (key <code className="font-mono text-sm">mindbalance:user:guest</code>): your entries, check-ins, habits, answers and settings.
            {locked ? ' Encrypted with your passcode (AES-GCM).' : ' Not encrypted: anyone who uses this browser profile can read it. Turn on the passcode lock in Settings to encrypt it.'}</li>
          <li><span className="text-ink font-semibold">This browser's IndexedDB</span> (database <code className="font-mono text-sm">mindbalance</code>): mood corrections you made to journal reflections{locked ? ', their text encrypted' : ''}.</li>
          <li><span className="text-ink font-semibold">The offline copy</span> (Cache Storage): the app's own files and models, never your data.</li>
        </ul>
        <p className="hint mt-3">Clearing this site's data in the browser settings deletes it too. Another browser or device does not see it.</p>
      </Card>

      <Card title="What is stored now">
        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {rows.map(([label, n]) => (
            <div key={label} className="row px-4 py-3"><dt className="hint">{label}</dt><dd className="font-mono text-xl text-ink">{n ?? '–'}</dd></div>
          ))}
        </dl>
      </Card>

      {old.length > 0 && (
        <Card title="From an earlier version">
          <div className="grid gap-3">{old.map(a => <OldSpace key={a.name} name={a.name} onMoved={() => setOld(oldSpaces(localStorage).filter(x => x.locked))} />)}</div>
        </Card>
      )}

      <Card title="Download or restore">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setConfirm('backup')}><Icon name="download" className="w-4 h-4" />Download an encrypted backup</Button>
          <Button variant="secondary" onClick={() => setConfirm('restore')}>Restore a backup</Button>
        </div>
        <p className="hint mt-3">Readable copies, not encrypted:{' '}
          <button type="button" className="underline underline-offset-2 text-accent" onClick={() => setConfirm('plain-data')}>my data</button>,{' '}
          <button type="button" className="underline underline-offset-2 text-accent" onClick={() => setConfirm('plain-corrections')}>my mood corrections</button>.
        </p>
      </Card>

      <Card title="Delete">
        <div className="flex flex-wrap gap-2">
          <Button variant="danger" onClick={() => setConfirm('entries')}>Delete all entries</Button>
          <Button variant="danger" onClick={() => setConfirm('everything')}>Delete all MindBalance data in this browser</Button>
        </div>
        <p role="status" className="text-ink mt-3 empty:hidden">{status}</p>
      </Card>

      <Modal isOpen={confirm === 'entries'} onClose={() => setConfirm(null)} title="Delete all entries?"
        footer={<><Button variant="secondary" onClick={() => setConfirm(null)}>Keep them</Button>
          <Button variant="danger" onClick={() => { setEntries(() => []); setConfirm(null); setStatus('Deleted all entries. Your habits and answers stay.'); }}>Delete all entries</Button></>}>
        <p>Every journal entry, check-in, session and sleep log is removed from this browser. Your habits and answers stay. This can't be undone.</p>
      </Modal>
      <Modal isOpen={confirm === 'everything'} onClose={() => setConfirm(null)} title="Delete everything?"
        footer={<><Button variant="secondary" onClick={() => setConfirm(null)}>Keep it</Button>
          <Button variant="danger" onClick={async () => { setConfirm(null); deletedNote = 'Deleted everything MindBalance kept in this browser.'; await deleteEverything(offlineFiles); }}>Delete everything</Button></>}>
        <p>All entries, habits, answers, mood corrections, the passcode lock and settings such as the theme are removed from this browser. This can't be undone. You may want to download a backup first.</p>
        <label className="flex items-start gap-3 mt-3 cursor-pointer">
          <input type="checkbox" className="mt-1 w-5 h-5" checked={offlineFiles} onChange={e => setOfflineFiles(e.target.checked)} />
          <span>Also remove the offline copy of the app (about 54 MB of app files and models, never your data). It downloads again on your next visit.</span>
        </label>
      </Modal>
      <Modal isOpen={confirm === 'backup'} onClose={() => setConfirm(null)} title="Download an encrypted backup">
        {confirm === 'backup' && <BackupForm onDone={() => setConfirm(null)} />}
      </Modal>
      <Modal isOpen={confirm === 'restore'} onClose={() => setConfirm(null)} title="Restore a backup">
        {confirm === 'restore' && <RestoreForm onDone={() => setConfirm(null)} />}
      </Modal>
      <Modal isOpen={confirm === 'plain-data' || confirm === 'plain-corrections'} onClose={() => setConfirm(null)} title="Download a readable copy?"
        footer={<><Button variant="secondary" onClick={() => setConfirm(null)}>Cancel</Button>
          <Button variant="danger" onClick={async () => {
            if (confirm === 'plain-data') { download('mindbalance-data.json', exportData(GUEST, data)); toast('Downloaded your data, not encrypted.'); }
            else { download('mindbalance-mood-feedback.json', await app.exportCorrections()); toast('Downloaded your mood corrections, not encrypted.'); }
            setConfirm(null);
          }}>Download, not encrypted</Button></>}>
        <p>This file is <strong>not encrypted</strong>{locked ? ', even though your data here is locked' : ''}. Anyone who gets it, from your downloads folder, a synced drive or an email, can read {confirm === 'plain-data' ? 'every entry' : 'the entry text of each correction'}. For keeping a copy, the encrypted backup is safer.</p>
      </Modal>
    </div>
  );
};

export default DataPage;
