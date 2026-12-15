/// <reference types="vite-plugin-pwa/react" />
import React from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

/** Registers the offline service worker and offers a reload when a new version has been downloaded. */
const UpdatePrompt: React.FC = () => {
  const { needRefresh: [needRefresh, setNeedRefresh], updateServiceWorker } = useRegisterSW();
  if (!needRefresh) return null;
  return (
    <div role="alertdialog" aria-labelledby="update-title" className="fixed z-50 inset-x-3 bottom-24 lg:bottom-6 lg:left-auto lg:right-6 lg:w-[24rem] card shadow-lg flex flex-col gap-3">
      <p id="update-title" className="text-ink font-medium">A new version of MindBalance is ready.</p>
      <p className="hint -mt-2">Reloading keeps everything you have saved.</p>
      <div className="flex gap-2 justify-end">
        <button type="button" className="btn-quiet" onClick={() => setNeedRefresh(false)}>Later</button>
        <button type="button" className="btn-primary" onClick={() => updateServiceWorker(true)}>Reload</button>
      </div>
    </div>
  );
};

export default UpdatePrompt;
