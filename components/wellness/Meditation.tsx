import React, { useEffect, useRef, useState } from 'react';
import Icon from '../ui/Icon';
import { useApp, useIntent } from '../../hooks/useApp';
import { usePrefs } from '../../hooks/usePrefs';
import { CATEGORIES, cueAt, SESSIONS, type Category, type Session } from '../../data/meditations';

// A soft bell made in the browser (two sine partials fading out), so there is no audio file to license.
let audio: AudioContext | null = null;
function chime() {
  try {
    audio ??= new AudioContext();
    const now = audio.currentTime;
    for (const [freq, gain] of [[528, 0.12], [792, 0.05]]) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(gain, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3);
      o.connect(g).connect(audio.destination);
      o.start(now);
      o.stop(now + 3.1);
    }
  } catch { /* no audio in this browser: the session works silently */ }
}

const Player: React.FC<{ session: Session; sound: boolean; onEnd: (minutes: number) => void; onClose: () => void }> = ({ session, sound, onEnd, onClose }) => {
  const [elapsed, setElapsed] = useState(0); // seconds
  const [paused, setPaused] = useState(false);
  const total = session.minutes * 60;
  const ended = useRef(false);

  useEffect(() => { if (sound) chime(); }, [sound]);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setElapsed(e => Math.min(total, e + 1)), 1000);
    return () => clearInterval(timer);
  }, [paused, total]);

  useEffect(() => {
    if (elapsed >= total && !ended.current) { ended.current = true; if (sound) chime(); onEnd(session.minutes); }
  }, [elapsed, total, sound, onEnd, session.minutes]);

  const stop = () => {
    const done = Math.floor(elapsed / 60);
    if (!ended.current && done >= 1) onEnd(done);
    onClose();
  };

  const left = total - elapsed;
  const r = 54, c = 2 * Math.PI * r;
  const finished = elapsed >= total;

  return (
    <div className="grid md:grid-cols-[auto_1fr] gap-6 md:gap-10 items-center">
      <div className="relative w-48 h-48 mx-auto">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r={r} fill="none" stroke="rgb(var(--line))" strokeWidth="5" />
          <circle cx="60" cy="60" r={r} fill="none" stroke="rgb(var(--accent))" strokeWidth="5" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={c * (1 - elapsed / total)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center" role="timer" aria-live="off" aria-label={`${Math.floor(left / 60)} minutes ${left % 60} seconds left`}>
          <div>
            <p className="text-3xl font-light text-ink tabular">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
            <p className="hint">{finished ? 'Done' : paused ? 'Paused' : 'left'}</p>
          </div>
        </div>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-ink">{session.title}</h3>
        {/* Screen readers hear the time once a minute rather than every second; the guidance below is read as it changes. */}
        <span className="sr-only" aria-live="polite">{!finished && elapsed > 0 && left % 60 === 0 ? `${left / 60} ${left === 60 ? 'minute' : 'minutes'} left` : ''}</span>
        <p className="writing text-ink text-lg mt-3 min-h-[5.5rem]" aria-live="polite">
          {finished ? 'Well done. Notice how you feel now, before you move on.' : cueAt(session, elapsed)}
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {!finished && (
            <button type="button" className="btn-secondary" onClick={() => setPaused(p => !p)}>
              <Icon name={paused ? 'play' : 'pause'} className="w-4 h-4" />{paused ? 'Resume' : 'Pause'}
            </button>
          )}
          <button type="button" className={finished ? 'btn-primary' : 'btn-quiet'} onClick={finished ? onClose : stop}>
            {finished ? 'Finish' : 'End session'}
          </button>
        </div>
      </div>
    </div>
  );
};

/** Short guided sessions: a timer with written guidance, filtered by what you need, with favourites. */
const Meditation: React.FC<{ onFinish: (minutes: number, title: string) => void }> = ({ onFinish }) => {
  const { data, setProfile } = useApp();
  const [category, setCategory] = useState<Category | 'favourites' | 'all'>('all');
  const [playing, setPlaying] = useState<Session | null>(null);
  const [sound, setSound] = useState(true);
  const favourites = data.profile.favourites;
  const { reduceMotion } = usePrefs();
  const box = useRef<HTMLDivElement>(null);
  const reveal = useRef(false); // scroll the player into view once it has rendered
  useIntent('mindful', 'play:', id => {
    const s = SESSIONS.find(x => x.id === id);
    if (s) { reveal.current = true; setPlaying(s); }
  });
  useEffect(() => {
    if (!playing || !reveal.current) return;
    reveal.current = false;
    box.current?.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [playing, reduceMotion]);

  if (playing) {
    return <div ref={box}><Player session={playing} sound={sound} onEnd={m => onFinish(m, playing.title)} onClose={() => setPlaying(null)} /></div>;
  }

  const shown = SESSIONS.filter(s => category === 'all' || (category === 'favourites' ? favourites.includes(s.id) : s.category === category));
  const toggleFav = (id: string) => setProfile({ favourites: favourites.includes(id) ? favourites.filter(f => f !== id) : [...favourites, id] });

  return (
    <div ref={box} className="grid gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Show sessions for">
        {[{ id: 'all', label: 'All' }, ...CATEGORIES, { id: 'favourites', label: 'Favourites' }].map(c => (
          <button key={c.id} type="button" className="chip min-h-[36px] px-3" aria-pressed={category === c.id} onClick={() => setCategory(c.id as typeof category)}>{c.label}</button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="hint py-4">No favourites yet. Tap the star on a session to keep it here.</p>
      ) : (
        <ul className="grid sm:grid-cols-2 gap-3">
          {shown.map(s => (
            <li key={s.id} className="row p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-ink">{s.title}</h3>
                  <p className="text-sm text-ink-2">{s.minutes} min, {s.exercise ? 'exercise, ' : ''}{CATEGORIES.find(c => c.id === s.category)!.label.toLowerCase()}</p>
                </div>
                <button type="button" className={`icon-btn w-9 h-9 ${favourites.includes(s.id) ? 'text-accent' : ''}`} aria-pressed={favourites.includes(s.id)}
                  aria-label={`Favourite ${s.title}`} onClick={() => toggleFav(s.id)}>
                  <Icon name="star" className="w-4 h-4" filled={favourites.includes(s.id)} />
                </button>
              </div>
              <p className="text-sm text-ink-2 flex-1">{s.about}</p>
              <button type="button" className="btn-secondary self-start" onClick={() => setPlaying(s)}>
                <Icon name="play" className="w-4 h-4" filled />Begin
              </button>
            </li>
          ))}
        </ul>
      )}
      <label className="flex items-center gap-2 text-sm text-ink">
        <input type="checkbox" className="w-4 h-4" checked={sound} onChange={e => setSound(e.target.checked)} />
        Soft chime at the start and end
      </label>
    </div>
  );
};

export default Meditation;
