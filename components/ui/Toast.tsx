import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import Icon from './Icon';

// Small confirmations ("Check-in saved") and errors, announced to screen readers. They leave on their own.
type Tone = 'info' | 'error';
interface Toast { id: number; text: string; tone: Tone }

const Ctx = createContext<(text: string, tone?: Tone) => void>(() => {});

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(1);
  const dismiss = (id: number) => setToasts(ts => ts.filter(t => t.id !== id));
  const toast = useCallback((text: string, tone: Tone = 'info') => {
    const id = next.current++;
    setToasts(ts => [...ts.slice(-2), { id, text, tone }]);
    setTimeout(() => dismiss(id), tone === 'error' ? 7000 : 4000);
  }, []);
  return (
    <Ctx.Provider value={toast}>
      {children}
      <div className="fixed inset-x-0 bottom-28 lg:bottom-6 z-50 flex flex-col items-center lg:items-end gap-2 px-4 md:px-6 pointer-events-none"
        role="status" aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} className={`enter pointer-events-auto glass rounded-2xl pl-4 pr-1.5 py-1.5 flex items-center gap-3 max-w-md text-sm font-medium
            ${t.tone === 'error' ? 'text-danger' : 'text-ink'}`} style={{ background: 'rgb(var(--surface))' }}>
            {t.tone === 'error' && <Icon name="alert" className="w-4 h-4 shrink-0" />}
            <span className="py-1.5"><span className="sr-only">{t.tone === 'error' ? 'Error: ' : ''}</span>{t.text}</span>
            <button type="button" onClick={() => dismiss(t.id)} className="icon-btn w-9 h-9" aria-label="Dismiss"><Icon name="close" className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
};

export const useToast = () => useContext(Ctx);
