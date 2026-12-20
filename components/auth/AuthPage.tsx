import React, { useState } from 'react';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import Modal from '../ui/Modal';
import ErrorText from '../ui/ErrorText';
import { HelpButton } from '../ui/Safety';
import { Wordmark } from '../layout/AppShell';
import { eraseDevice, GUEST, signIn, TooManyAttempts, WrongPasscode } from '../../services/accounts';
import type { UserData } from '../../types';

interface AuthPageProps {
  onSignedIn: (r: { data: UserData; created: boolean }, passcode: string) => void;
  onErased: () => void;
}

/** The lock screen: shown when the data in this browser is locked with a passcode. There are no accounts. */
const AuthPage: React.FC<AuthPageProps> = ({ onSignedIn, onErased }) => {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);

  const unlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode) { setError('Enter your passcode.'); return; }
    setBusy(true);
    setError('');
    try {
      onSignedIn(await signIn(localStorage, GUEST, passcode), passcode);
    } catch (err) {
      setError(err instanceof TooManyAttempts ? `Too many wrong passcodes. Wait ${Math.ceil(err.waitMs / 1000)} seconds, then try again.`
        : err instanceof WrongPasscode ? 'That passcode does not match. Check it and try again.' : 'Could not open your data. Check that this browser allows site storage.');
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col px-4 md:px-8 pt-[max(env(safe-area-inset-top),1rem)] pb-6">
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between py-2">
        <Wordmark />
        <HelpButton />
      </header>

      <main className="flex-1 max-w-md w-full mx-auto flex items-center py-8">
        <section className="card md:p-8 w-full" aria-labelledby="auth-title">
          <form onSubmit={unlock} noValidate>
            <h1 id="auth-title" className="text-2xl font-semibold flex items-center gap-2"><Icon name="lock" />MindBalance is locked</h1>
            <p className="hint mt-1 mb-6">Your data in this browser is encrypted with a passcode. Enter it to open it.</p>
            <label htmlFor="unlock" className="label">Passcode</label>
            <input id="unlock" type="password" className="field" value={passcode} onChange={e => setPasscode(e.target.value)} autoComplete="current-password" autoFocus aria-invalid={!!error} />
            {error && <ErrorText className="mt-3">{error}</ErrorText>}
            <Button type="submit" className="w-full mt-6" isLoading={busy}>Unlock</Button>
            <button type="button" className="btn-quiet w-full mt-2" onClick={() => setForgot(true)}>Forgot the passcode?</button>
          </form>
        </section>
      </main>

      <footer className="max-w-5xl w-full mx-auto hint text-center md:text-left">
        MindBalance does not diagnose and is not a substitute for professional help.
      </footer>

      <Modal isOpen={forgot} onClose={() => setForgot(false)} title="Forgot the passcode?"
        footer={<><Button variant="secondary" onClick={() => setForgot(false)}>Keep it</Button>
          <Button variant="danger" onClick={async () => { await eraseDevice(localStorage, false); setForgot(false); onErased(); }}>Delete everything and start again</Button></>}>
        <p>Nobody can recover a forgotten passcode: the data is encrypted with it and it is not stored anywhere. You can delete everything MindBalance keeps in this browser and start again.</p>
      </Modal>
    </div>
  );
};

export default AuthPage;
