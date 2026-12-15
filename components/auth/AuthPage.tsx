import React, { useState } from 'react';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import { HelpButton, useSafety } from '../ui/Safety';
import { Wordmark } from '../layout/AppShell';
import { accountStatus, NameTaken, NotABackup, restoreBackup, signIn, TooManyAttempts, WrongPasscode } from '../../services/accounts';
import type { UserData } from '../../types';

interface AuthPageProps {
  lockedName: string | null; // remembered account that needs its passcode
  onSignedIn: (name: string, r: { data: UserData; created: boolean }, passcode: string | null) => void;
  onForget: () => void;
}

const MIN_PASSCODE = 6;

const AuthPage: React.FC<AuthPageProps> = ({ lockedName, onSignedIn, onForget }) => {
  const [step, setStep] = useState<'name' | 'create' | 'unlock' | 'restore'>(lockedName ? 'unlock' : 'name');
  const [file, setFile] = useState<File | null>(null);
  const { guard } = useSafety();
  const [name, setName] = useState(lockedName ?? '');
  const [passcode, setPasscode] = useState('');
  const [confirm, setConfirm] = useState('');
  const [usePasscode, setUsePasscode] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const finish = async (pass: string | null) => {
    setBusy(true);
    setError('');
    try {
      onSignedIn(name.trim(), await signIn(localStorage, name.trim(), pass ?? undefined), pass);
    } catch (e) {
      setError(e instanceof TooManyAttempts ? `Too many wrong passcodes. Wait ${Math.ceil(e.waitMs / 1000)} seconds, then try again.`
        : e instanceof WrongPasscode ? 'That passcode does not match. Check it and try again.' : 'Could not open your space. Check that this browser allows site storage.');
      setBusy(false);
    }
  };

  const submitName = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) { setError('Enter a name to continue.'); return; }
    if (guard(n) === 'crisis') return; // a name is free text too; the help window is open
    const status = accountStatus(localStorage, n);
    if (status === 'locked') { setError(''); setStep('unlock'); }
    else if (status === 'new') { setError(''); setStep('create'); }
    else finish(null); // an existing space on this browser (including one from the earlier version)
  };

  const submitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (usePasscode) {
      if (passcode.length < MIN_PASSCODE) { setError(`Use at least ${MIN_PASSCODE} characters for your passcode.`); return; }
      if (passcode !== confirm) { setError('The two passcodes are different. Type them again.'); return; }
    }
    finish(usePasscode ? passcode : null);
  };

  const submitRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!file) { setError('Choose your backup file.'); return; }
    if (!n) { setError('Enter a name for the restored space.'); return; }
    if (guard(n) === 'crisis') return;
    if (!passcode) { setError('Enter the backup passcode.'); return; }
    setBusy(true);
    setError('');
    try {
      const data = await restoreBackup(localStorage, await file.text(), passcode, n);
      onSignedIn(n, { data, created: false }, passcode);
    } catch (err) {
      setError(err instanceof NotABackup ? 'This file is not a MindBalance backup.'
        : err instanceof NameTaken ? 'A space with that name already exists on this browser. Choose another name.'
        : err instanceof WrongPasscode ? 'That backup passcode does not match.' : 'Could not restore the backup. Check that this browser allows site storage.');
      setBusy(false);
    }
  };

  const back = () => { setStep('name'); setPasscode(''); setConfirm(''); setError(''); if (lockedName) onForget(); };

  return (
    <div className="min-h-[100dvh] flex flex-col px-4 md:px-8 pt-[max(env(safe-area-inset-top),1rem)] pb-6">
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between py-2">
        <Wordmark />
        <HelpButton />
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto grid md:grid-cols-[1.1fr_1fr] gap-10 md:gap-16 items-center py-8">
        <section aria-labelledby="welcome-title">
          <h1 id="welcome-title" className="text-[2.4rem] md:text-[3.4rem] leading-[1.05] font-light text-ink">
            A quiet place to put your day down.
          </h1>
          <p className="mt-5 text-lg text-ink-2 max-w-[34rem]">
            Write, check in, breathe, and talk things through. Everything runs in this browser: no account server, no cloud AI.
          </p>
          <ul className="mt-8 grid gap-3 max-w-[34rem]">
            {[
              ['journal', 'A journal that reflects back how you seem to feel, read on your device'],
              ['chat', 'A companion in three styles: Listener, Motivator or Mentor'],
              ['mindful', 'Guided breathing, short meditations, habits and your own progress'],
            ].map(([icon, text]) => (
              <li key={icon} className="flex items-start gap-3 text-ink">
                <span className="w-9 h-9 rounded-full bg-accent-soft text-accent grid place-items-center shrink-0"><Icon name={icon as 'journal'} /></span>
                <span className="pt-1.5">{text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card md:p-8" aria-labelledby="auth-title">
          {step === 'name' && (
            <form onSubmit={submitName} noValidate>
              <h2 id="auth-title" className="text-2xl font-semibold">Welcome</h2>
              <p className="hint mt-1 mb-6">Enter your name to open your space, or to make a new one.</p>
              <label htmlFor="name" className="label">Your name</label>
              <input id="name" className="field" value={name} onChange={e => setName(e.target.value)} autoComplete="nickname"
                placeholder="e.g. Alex" aria-invalid={!!error} aria-describedby={error ? 'auth-error' : 'name-hint'} maxLength={40} />
              <p id="name-hint" className="hint mt-2">This is not a password. Anyone using this browser can open a space that has no passcode by typing its name.</p>
              {error && <p id="auth-error" role="alert" className="text-sm text-danger mt-3">{error}</p>}
              <Button type="submit" className="w-full mt-6" isLoading={busy}>Continue</Button>
              <button type="button" className="btn-quiet w-full mt-2" onClick={() => { setStep('restore'); setError(''); setPasscode(''); }}>Restore from a backup file</button>
            </form>
          )}

          {step === 'restore' && (
            <form onSubmit={submitRestore} noValidate>
              <h2 id="auth-title" className="text-2xl font-semibold">Restore a backup</h2>
              <p className="hint mt-1 mb-6">Your backup becomes a new space on this browser, locked with the backup passcode.</p>
              <div className="grid gap-4">
                <div>
                  <label htmlFor="backup-file" className="label">Backup file</label>
                  <input id="backup-file" type="file" accept=".json,application/json" className="field" onChange={e => setFile(e.target.files?.[0] ?? null)} />
                </div>
                <div>
                  <label htmlFor="restore-name" className="label">Name for the restored space</label>
                  <input id="restore-name" className="field" value={name} onChange={e => setName(e.target.value)} autoComplete="nickname" maxLength={40} />
                </div>
                <div>
                  <label htmlFor="restore-pass" className="label">Backup passcode</label>
                  <input id="restore-pass" type="password" className="field" value={passcode} onChange={e => setPasscode(e.target.value)} autoComplete="current-password" />
                </div>
              </div>
              {error && <p role="alert" className="text-sm text-danger mt-3">{error}</p>}
              <div className="flex gap-2 mt-6">
                <Button variant="secondary" onClick={back}>Back</Button>
                <Button type="submit" className="flex-1" isLoading={busy}>Restore</Button>
              </div>
            </form>
          )}

          {step === 'create' && (
            <form onSubmit={submitCreate} noValidate>
              <h2 id="auth-title" className="text-2xl font-semibold">Make your space, {name.trim()}</h2>
              <p className="hint mt-1 mb-5">Your entries stay in this browser. A passcode encrypts them, so nobody else using this browser can read them.</p>
              <label className="row flex items-start gap-3 p-4 cursor-pointer">
                <input type="checkbox" className="mt-1 w-5 h-5" checked={usePasscode} onChange={e => setUsePasscode(e.target.checked)} />
                <span>
                  <span className="font-semibold text-ink flex items-center gap-2"><Icon name="lock" className="w-4 h-4" />Lock with a passcode</span>
                  <span className="hint block mt-0.5">Optional. If you forget it, your entries cannot be recovered by anyone.</span>
                </span>
              </label>
              {usePasscode && (
                <div className="grid gap-4 mt-5">
                  <div>
                    <label htmlFor="pass" className="label">Passcode</label>
                    <input id="pass" type="password" className="field" value={passcode} onChange={e => setPasscode(e.target.value)} autoComplete="new-password" aria-describedby="pass-hint" />
                    <p id="pass-hint" className="hint mt-1.5">At least {MIN_PASSCODE} characters.</p>
                  </div>
                  <div>
                    <label htmlFor="pass2" className="label">Type it again</label>
                    <input id="pass2" type="password" className="field" value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="new-password" />
                  </div>
                </div>
              )}
              {error && <p role="alert" className="text-sm text-danger mt-3">{error}</p>}
              <div className="flex gap-2 mt-6">
                <Button variant="secondary" onClick={back}>Back</Button>
                <Button type="submit" className="flex-1" isLoading={busy}>Create my space</Button>
              </div>
            </form>
          )}

          {step === 'unlock' && (
            <form onSubmit={e => { e.preventDefault(); if (passcode) finish(passcode); else setError('Enter your passcode.'); }} noValidate>
              <h2 id="auth-title" className="text-2xl font-semibold flex items-center gap-2"><Icon name="lock" />Welcome back, {name.trim()}</h2>
              <p className="hint mt-1 mb-6">This space is locked. Enter your passcode to open it.</p>
              <label htmlFor="unlock" className="label">Passcode</label>
              <input id="unlock" type="password" className="field" value={passcode} onChange={e => setPasscode(e.target.value)} autoComplete="current-password" autoFocus aria-invalid={!!error} />
              {error && <p role="alert" className="text-sm text-danger mt-3">{error}</p>}
              <div className="flex gap-2 mt-6">
                <Button variant="secondary" onClick={back}>Not you?</Button>
                <Button type="submit" className="flex-1" isLoading={busy}>Unlock</Button>
              </div>
            </form>
          )}
        </section>
      </main>

      <footer className="max-w-5xl w-full mx-auto hint text-center md:text-left">
        MindBalance is not a medical device, does not diagnose, and is not a substitute for professional care.
      </footer>
    </div>
  );
};

export default AuthPage;
