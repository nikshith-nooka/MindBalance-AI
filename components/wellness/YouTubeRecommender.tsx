import React, { useState } from 'react';
import Icon from '../ui/Icon';
import { recommendYouTubePlaylists } from '../../services/wellnessService';
import type { Mood, YouTubePlaylist } from '../../types';

const KINDS: { mood: Mood; label: string }[] = [
  { mood: 'Positive', label: 'Uplifting' },
  { mood: 'Neutral', label: 'Calming' },
  { mood: 'Negative', label: 'Soothing' },
];

const YouTubeRecommender: React.FC = () => {
  const [picked, setPicked] = useState<Mood | null>(null);
  const [recommendations, setRecommendations] = useState<YouTubePlaylist[]>([]);

  const fetchRecommendations = async (mood: Mood) => {
    setPicked(mood);
    setRecommendations(await recommendYouTubePlaylists(mood));
  };

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Kind of listening">
        {KINDS.map(k => <button key={k.mood} type="button" className="chip" aria-pressed={picked === k.mood} onClick={() => fetchRecommendations(k.mood)}>{k.label}</button>)}
      </div>
      {recommendations.length > 0 && (
        <ul className="grid gap-2">
          {recommendations.map(p => (
            <li key={p.query}>
              <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(p.query)}`} target="_blank" rel="noopener noreferrer"
                className="row flex items-center gap-3 px-4 py-3 hover:bg-accent-soft transition-colors">
                <span className="w-9 h-9 rounded-full bg-accent-soft text-accent grid place-items-center shrink-0"><Icon name="play" className="w-4 h-4" filled /></span>
                <span className="font-medium text-ink">{p.title}<span className="sr-only"> (opens a YouTube search in a new tab)</span></span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="hint">Each idea opens a YouTube search in a new tab. That is the only time MindBalance leads you to another site.</p>
    </div>
  );
};

export default YouTubeRecommender;
