import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Modal from './Modal';
import Icon from './Icon';
import { CRISIS_HELPLINE_MESSAGE } from '../../constants';
import { assessRisk, type Risk } from '../../services/safety';

// Every place someone can type goes through guard() before anything is saved or sent. Crisis language opens the
// crisis dialog (and the caller stops); the "Get help now" button opens the same dialog from any screen.
interface SafetyValue {
  guard: (text: string) => Risk;
  openCrisis: () => void;
}

const Ctx = createContext<SafetyValue | null>(null);

// Numbers checked in December 2026: 14416 (Press Information Bureau and DGHS), 108 (National Health Mission), 112 (national emergency number).
const LINES = [
  { href: 'tel:14416', label: 'Call Tele-MANAS 14416', where: 'India, free, 24/7', icon: 'phone' as const },
  { href: 'tel:988', label: 'Call 988', where: 'US and Canada, 24/7', icon: 'phone' as const },
  { href: 'sms:988', label: 'Text 988', where: 'US and Canada, 24/7', icon: 'message' as const },
  { href: 'tel:116123', label: 'Call Samaritans 116 123', where: 'UK and Ireland, 24/7', icon: 'phone' as const },
];
const EMERGENCY = [
  { href: 'tel:112', label: '112', where: 'India and Europe' },
  { href: 'tel:108', label: '108', where: 'Ambulance, India' },
  { href: 'tel:911', label: '911', where: 'US and Canada' },
  { href: 'tel:999', label: '999', where: 'UK' },
];

export const CrisisContent: React.FC = () => (
  <div className="space-y-5">
    <div>
      <p className="text-sm font-semibold text-ink mb-2">In immediate danger, call your local emergency number</p>
      <ul className="flex flex-wrap gap-2">
        {EMERGENCY.map(e => (
          <li key={e.href}><a href={e.href} className="chip">{e.label}<span className="text-ink-2">{e.where}</span></a></li>
        ))}
      </ul>
    </div>
    <ul className="grid gap-2">
      {LINES.map(l => (
        <li key={l.href}>
          <a href={l.href} className="row flex items-center gap-3 px-4 py-3 hover:bg-accent-soft transition-colors">
            <span className="w-9 h-9 rounded-full bg-accent-soft text-accent grid place-items-center shrink-0"><Icon name={l.icon} /></span>
            <span><span className="block font-semibold text-ink">{l.label}</span><span className="hint">{l.where}</span></span>
          </a>
        </li>
      ))}
    </ul>
    <p className="text-ink leading-relaxed">{CRISIS_HELPLINE_MESSAGE}</p>
    <p className="hint">MindBalance is not a crisis service and not a substitute for professional care.</p>
  </div>
);

export const SafetyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [open, setOpen] = useState(false);
  const openCrisis = useCallback(() => setOpen(true), []);
  const guard = useCallback((text: string) => {
    const risk = assessRisk(text);
    if (risk === 'crisis') setOpen(true);
    return risk;
  }, []);
  return (
    <Ctx.Provider value={{ guard, openCrisis }}>
      <HelpLine />
      {children}
      <Modal isOpen={open} onClose={() => setOpen(false)} title="You don't have to go through this alone">
        <CrisisContent />
      </Modal>
    </Ctx.Provider>
  );
};

export function useSafety(): SafetyValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSafety needs SafetyProvider');
  return v;
}

/** "Get help now": on every screen, locked or not. */
export const HelpButton: React.FC<{ compact?: boolean }> = ({ compact }) => {
  const { openCrisis } = useSafety();
  return (
    <button type="button" onClick={openCrisis} className={compact ? 'icon-btn text-danger' : 'btn-quiet text-danger hover:bg-danger/10 whitespace-nowrap'}
      aria-label={compact ? 'Get help now' : undefined}>
      <Icon name="help" />
      {!compact && <span>Get help now</span>}
    </button>
  );
};

/**
 * "Need help now? Tele-MANAS 14416 · Emergency 112", one tap to call, pinned to the top of every screen (locked,
 * welcome, not-found included), so the crisis check is never the only way to the numbers. Its height is shared
 * as --helpline-h so the sticky app header sits just below it.
 */
const HelpLine: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--helpline-h', `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} role="region" aria-label="Crisis help" data-helpline
      className="sticky top-0 z-40 bg-surface border-b border-line pt-[env(safe-area-inset-top)]">
      <p className="max-w-5xl mx-auto px-4 py-0.5 flex flex-wrap items-center justify-center gap-x-2 text-[0.8rem] leading-6 text-ink">
        <span className="font-semibold">Need help now?</span>
        <a href="tel:14416" className="inline-block py-1 font-semibold text-danger underline underline-offset-2 whitespace-nowrap">Tele-MANAS 14416</a>
        <span aria-hidden="true">·</span>
        <a href="tel:112" className="inline-block py-1 font-semibold text-danger underline underline-offset-2 whitespace-nowrap">Emergency 112</a>
      </p>
    </div>
  );
};
