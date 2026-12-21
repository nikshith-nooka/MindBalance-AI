import React, { useEffect, useState } from 'react';
import Icon from './Icon';

// Offline state and installing the app. Everything runs on this device, so the app keeps working offline once it
// has been opened once; this only tells the person where they stand.

const useOnline = () => {
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine !== false);
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return online;
};

export const OfflineBanner: React.FC = () => {
  const online = useOnline();
  if (online) return null;
  // Not sticky: a sticky banner sat on top of the crisis help strip once the page was scrolled.
  return (
    <div role="status" className="bg-sunken text-ink text-sm px-4 py-2 flex items-center justify-center gap-2 text-center">
      <Icon name="offline" className="w-4 h-4 shrink-0" />
      <span>You are offline. Everything still works on this device, including Get help now (calls need a phone signal).</span>
    </div>
  );
};

// The browser offers installation once; the event is kept for the Install card in Settings.
interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e as InstallEvent; listeners.forEach(l => l()); });
  window.addEventListener('appinstalled', () => { deferred = null; listeners.forEach(l => l()); });
}

const standalone = () => typeof window !== 'undefined' && !!window.matchMedia?.('(display-mode: standalone)').matches;

export const InstallCard: React.FC = () => {
  const [, render] = useState(0);
  useEffect(() => { const l = () => render(n => n + 1); listeners.add(l); return () => { listeners.delete(l); }; }, []);
  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    deferred = null;
    render(n => n + 1);
  };
  const text = standalone() ? 'MindBalance is installed on this device.'
    : deferred ? 'Add MindBalance to your home screen or dock. It opens in its own window and works offline.'
    : 'Once opened, MindBalance works offline. To install it, use your browser\'s menu: "Install app" or "Add to Home Screen".';
  return (
    <section className="card" aria-labelledby="install-title">
      <h2 id="install-title" className="text-lg font-semibold text-ink">Install MindBalance</h2>
      <p className="hint mt-0.5">{text}</p>
      {deferred && !standalone() && (
        <button type="button" className="btn-primary mt-4" onClick={install}><Icon name="download" className="w-4 h-4" />Install</button>
      )}
    </section>
  );
};
