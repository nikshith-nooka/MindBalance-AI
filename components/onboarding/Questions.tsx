import React, { useState } from 'react';
import Icon from '../ui/Icon';
import { COMPANIONS, GOALS } from '../../services/profile';
import { usePrefs, type ThemePref } from '../../hooks/usePrefs';
import type { Companion, Goal, JournalStyle } from '../../types';

// The welcome questions, used one per screen in onboarding and all together in Settings.

export const GoalsQuestion: React.FC<{ goals: Goal[]; onChange: (g: Goal[]) => void }> = ({ goals, onChange }) => (
  <fieldset>
    <legend className="label">What brings you here? Pick any that fit.</legend>
    <div className="flex flex-wrap gap-2 mt-2">
      {GOALS.map(g => (
        <button key={g.id} type="button" className="chip" aria-pressed={goals.includes(g.id)}
          onClick={() => onChange(goals.includes(g.id) ? goals.filter(x => x !== g.id) : [...goals, g.id])}>
          {goals.includes(g.id) && <Icon name="check" className="w-4 h-4 text-accent" />}{g.label}
        </button>
      ))}
    </div>
  </fieldset>
);

export const CompanionQuestion: React.FC<{ value: Companion; onChange: (c: Companion) => void }> = ({ value, onChange }) => (
  <fieldset>
    <legend className="label">How would you like the companion to talk with you?</legend>
    <div className="grid gap-2 mt-2" role="radiogroup">
      {COMPANIONS.map(c => (
        <label key={c.id} className={`row flex items-start gap-3 p-4 cursor-pointer transition-colors ${value === c.id ? 'border-accent/60 bg-accent-soft' : ''}`}>
          <input type="radio" name="companion" className="mt-1 w-4 h-4" checked={value === c.id} onChange={() => onChange(c.id)} />
          <span><span className="font-semibold text-ink block">{c.title}</span><span className="hint">{c.blurb}</span></span>
        </label>
      ))}
    </div>
    <p className="hint mt-2">You can switch styles at any time in the Companion.</p>
  </fieldset>
);

const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window;

export const RhythmQuestion: React.FC<{
  journalStyle: JournalStyle; reminder: string | null; onChange: (p: { journalStyle?: JournalStyle; reminder?: string | null }) => void;
}> = ({ journalStyle, reminder, onChange }) => {
  const [permission, setPermission] = useState(() => (notificationsSupported() ? Notification.permission : 'unsupported'));
  return (
    <div className="grid gap-6">
      <fieldset>
        <legend className="label">How do you like to journal?</legend>
        <div className="grid sm:grid-cols-2 gap-2 mt-2" role="radiogroup">
          {([['prompt', 'Start from a prompt', 'A gentle question each day to get you going.'], ['free', 'Blank page', 'Just a space to write, no prompt in the way.']] as const).map(([id, title, blurb]) => (
            <label key={id} className={`row flex items-start gap-3 p-4 cursor-pointer ${journalStyle === id ? 'border-accent/60 bg-accent-soft' : ''}`}>
              <input type="radio" name="journalStyle" className="mt-1 w-4 h-4" checked={journalStyle === id} onChange={() => onChange({ journalStyle: id })} />
              <span><span className="font-semibold text-ink block">{title}</span><span className="hint">{blurb}</span></span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label">Would you like a daily reminder?</legend>
        <div className="flex flex-wrap items-center gap-3 mt-2">
          <label className="chip">
            <input type="checkbox" className="w-4 h-4" checked={!!reminder} onChange={e => onChange({ reminder: e.target.checked ? '20:00' : null })} />
            Remind me
          </label>
          {reminder && (
            <label className="flex items-center gap-2 text-sm text-ink">
              at
              <input type="time" className="field py-2 w-auto" value={reminder} onChange={e => onChange({ reminder: e.target.value || null })} aria-label="Reminder time" />
            </label>
          )}
        </div>
        {reminder && (
          <div className="mt-3 hint space-y-2">
            <p>If you haven't logged anything by then, Today shows a gentle reminder. With notifications allowed, you also get one while MindBalance is open in a tab. Browsers can't remind you once the tab is closed.</p>
            {permission === 'default' && (
              <button type="button" className="btn-secondary" onClick={() => Notification.requestPermission().then(setPermission)}>
                <Icon name="bell" />Allow notifications
              </button>
            )}
            {permission === 'granted' && <p className="text-sage font-medium">Notifications are allowed.</p>}
            {permission === 'denied' && <p>Notifications are blocked for this site in your browser settings, so reminders will show on Today only.</p>}
            {permission === 'unsupported' && <p>This browser doesn't support notifications, so reminders will show on Today only.</p>}
          </div>
        )}
      </fieldset>
    </div>
  );
};

export const LookQuestion: React.FC = () => {
  const { prefs, setPrefs } = usePrefs();
  const themes: [ThemePref, string, 'monitor' | 'sun' | 'moon'][] = [['system', 'Match my device', 'monitor'], ['light', 'Light', 'sun'], ['dark', 'Dark', 'moon']];
  return (
    <div className="grid gap-6">
      <fieldset>
        <legend className="label">Theme</legend>
        <div className="flex flex-wrap gap-2 mt-2" role="radiogroup">
          {themes.map(([id, label, icon]) => (
            <label key={id} className="chip">
              <input type="radio" name="theme" className="sr-only" checked={prefs.theme === id} onChange={() => setPrefs({ theme: id })} />
              <Icon name={icon} className="w-4 h-4" />{label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="row flex items-start gap-3 p-4 cursor-pointer">
        <input type="checkbox" className="mt-1 w-5 h-5" checked={prefs.reduceMotion} onChange={e => setPrefs({ reduceMotion: e.target.checked })} />
        <span>
          <span className="font-semibold text-ink block">Reduce motion</span>
          <span className="hint">Turns off movement such as the growing breathing circle and sliding cards. Your device's own setting is always respected too.</span>
        </span>
      </label>
    </div>
  );
};
