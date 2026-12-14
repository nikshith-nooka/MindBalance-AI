import React, { useCallback, useState } from 'react';
import Card from '../ui/Card';
import { useToast } from '../ui/Toast';
import BreathingExercise from './BreathingExercise';
import Meditation from './Meditation';
import CognitiveReframingTool from './CognitiveReframingTool';
import YouTubeRecommender from './YouTubeRecommender';
import { useApp } from '../../hooks/useApp';
import { practiceMinutesThisWeek } from '../../services/insights';
import { toolOrder, type Tool } from '../../services/profile';
import { generateWellnessTip } from '../../services/wellnessService';
import { newId } from '../../utils/id';
import type { Mood } from '../../types';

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
  const { data, addEntry } = useApp();
  const toast = useToast();

  const log = useCallback((kind: 'breathing' | 'meditation', minutes: number, session?: string) => {
    addEntry({ id: newId(), date: new Date().toISOString(), type: 'practice', kind, minutes, session });
    toast(`${minutes} ${minutes === 1 ? 'minute' : 'minutes'} of ${kind} saved to your progress.`);
  }, [addEntry, toast]);

  const tools: Record<Tool, React.ReactNode> = {
    breathing: <Card key="breathing" title="Guided breathing"><BreathingExercise onFinish={m => log('breathing', m)} /></Card>,
    meditation: <Card key="meditation" title="Meditations" description="Short sessions with written guidance and a timer."><Meditation onFinish={(m, t) => log('meditation', m, t)} /></Card>,
    reframing: <Card key="reframing" title="Thought reframing" description="Look at a hard thought from a few gentler angles."><CognitiveReframingTool /></Card>,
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
      {toolOrder(data.profile).map(t => tools[t])}
    </div>
  );
};

export default MindfulPage;
