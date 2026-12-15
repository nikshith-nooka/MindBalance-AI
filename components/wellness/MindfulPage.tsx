import React, { useCallback, useState } from 'react';
import Card from '../ui/Card';
import { useToast } from '../ui/Toast';
import BreathingExercise from './BreathingExercise';
import Meditation from './Meditation';
import CognitiveReframingTool from './CognitiveReframingTool';
import YouTubeRecommender from './YouTubeRecommender';
import { useApp, useIntent } from '../../hooks/useApp';
import { practiceMinutesThisWeek } from '../../services/insights';
import { toolOrder, type Tool } from '../../services/profile';
import { generateWellnessTip } from '../../services/wellnessService';
import HelpedCard from './HelpedCard';
import { newId } from '../../utils/id';
import { MOOD_SCALE } from '../../constants';
import type { Mood, MoodLevel, PracticeLog } from '../../types';

/** Five small faces for "how do you feel?" before and after a session. */
const MoodPicker: React.FC<{ label: string; value: MoodLevel | null; onPick: (l: MoodLevel) => void }> = ({ label, value, onPick }) => (
  <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
    {MOOD_SCALE.map(m => (
      <button key={m.level} type="button" className="chip" aria-pressed={value === m.level} onClick={() => onPick(m.level)}>
        <span aria-hidden="true">{m.icon}</span>{m.label}
      </button>
    ))}
  </div>
);

const Tip: React.FC = () => {
  const [tip, setTip] = useState('');
  const [mood, setMood] = useState<Mood | null>(null);
  const get = async (m: Mood) => { setMood(m); setTip(await generateWellnessTip(m)); };
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="How you feel right now">
        {([['Positive', 'Feeling good'], ['Neutral', 'Feeling okay'], ['Negative', 'Feeling down']] as const).map(([m, label]) => (
          <button key={m} type="button" className="chip" aria-pressed={mood === m} onClick={() => get(m)}>{label}</button>
        ))}
      </div>
      {tip && <p className="writing text-ink rounded-2xl bg-sky-soft px-5 py-4 enter" role="status">{tip}</p>}
    </div>
  );
};

const MindfulPage: React.FC = () => {
  const { data, addEntry, updateEntry } = useApp();
  const toast = useToast();
  const [before, setBefore] = useState<MoodLevel | null>(null);
  const [pending, setPending] = useState<PracticeLog | null>(null); // a session just finished, waiting for "how do you feel now?"

  // From the Library: bring a tool into view (breathing and meditations handle their own requests).
  useIntent('mindful', 'tool:', t => document.getElementById(`tool-${t}`)?.scrollIntoView({ block: 'center' }));

  const log = useCallback((kind: 'breathing' | 'meditation', minutes: number, session?: string) => {
    const entry: PracticeLog = { id: newId(), date: new Date().toISOString(), type: 'practice', kind, minutes, session, before: before ?? undefined };
    addEntry(entry);
    setPending(entry);
    setBefore(null);
    toast(`${minutes} ${minutes === 1 ? 'minute' : 'minutes'} of ${kind} saved to your progress.`);
  }, [addEntry, toast, before]);

  const rateAfter = (after: MoodLevel) => {
    if (!pending) return;
    updateEntry({ ...pending, after });
    setPending(null);
    toast(pending.before ? 'Thanks. Before and after are saved, so you can see what helps you.' : 'Thanks, saved.');
  };

  const tools: Record<Tool, React.ReactNode> = {
    breathing: <Card key="breathing" title="Guided breathing"><BreathingExercise onFinish={(m, s) => log('breathing', m, s)} /></Card>,
    meditation: <Card key="meditation" title="Meditations" description="Short sessions with written guidance and a timer."><Meditation onFinish={(m, t) => log('meditation', m, t)} /></Card>,
    reframing: <Card key="reframing" id="tool-reframing" title="Thought reframing" description="Look at a hard thought from a few gentler angles."><CognitiveReframingTool /></Card>,
    media: <Card key="media" title="Something to listen to"><YouTubeRecommender /></Card>,
    tip: <Card key="tip" title="A quick idea" description="Something small you can try right now."><Tip /></Card>,
  };

  const minutes = practiceMinutesThisWeek(data.entries);

  return (
    <div className="grid gap-5 md:gap-6">
      <header className="pt-4 md:pt-8">
        <h1 className="text-[2rem] md:text-[2.6rem] font-light text-ink leading-tight">Mindful</h1>
        <p className="text-ink-2 mt-1">{minutes > 0 ? `${minutes} mindful ${minutes === 1 ? 'minute' : 'minutes'} in the last 7 days.` : 'Breathing, meditation and gentle tools. Finished sessions count towards your progress.'}</p>
      </header>
      {pending ? (
        <Card title="How do you feel now?" description={pending.before ? 'Compared with before you started. This is how "Things that seemed to help you" learns what works for you.' : 'Optional. Next time, rate how you feel before you start too, to compare.'}>
          <div className="grid gap-3">
            <MoodPicker label="How do you feel now?" value={null} onPick={rateAfter} />
            <div><button type="button" className="btn-quiet -ml-3" onClick={() => setPending(null)}>Skip</button></div>
          </div>
        </Card>
      ) : (
        <Card title="Before you start" description="Optional: how do you feel right now? Rate it again afterwards to see what helps you.">
          <MoodPicker label="How do you feel before you start?" value={before} onPick={l => setBefore(before === l ? null : l)} />
        </Card>
      )}
      <HelpedCard />
      {toolOrder(data.profile).map(t => tools[t])}
    </div>
  );
};

export default MindfulPage;
