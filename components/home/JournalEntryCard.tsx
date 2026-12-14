import React, { useState } from 'react';
import { FullJournalEntry, Mood } from '../../types';
import Card from '../ui/Card';
import { recordMoodCorrection } from '../../services/feedback';

interface JournalEntryCardProps {
  entry: FullJournalEntry;
  updateEntry: (entry: FullJournalEntry) => void;
  username: string;
}

const moodColors: Record<Mood, { bg: string; text: string; border: string }> = {
  Positive: { bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-300' },
  Negative: { bg: 'bg-rose-100', text: 'text-rose-800', border: 'border-rose-300' },
  Neutral: { bg: 'bg-slate-100', text: 'text-slate-800', border: 'border-slate-300' },
};

const MoodBadge: React.FC<{ mood: Mood }> = ({ mood }) => (
  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${moodColors[mood].bg} ${moodColors[mood].text}`}>
    {mood}
  </span>
);

const EmotionTag: React.FC<{ emotion: string }> = ({ emotion }) => (
    <span className="bg-violet-100 text-violet-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full capitalize">
        {emotion}
    </span>
);

const JournalEntryCard: React.FC<JournalEntryCardProps> = ({ entry, updateEntry, username }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const changeMood = (mood: Mood) => {
    if (mood === entry.mood) return;
    const predictedMood = entry.predictedMood ?? entry.mood;
    updateEntry({ ...entry, mood, predictedMood });
    recordMoodCorrection({ entryId: entry.id, user: username, text: entry.text, predictedMood, predictedEmotions: entry.emotions, correctedMood: mood })
      .catch(error => console.error('Could not save feedback:', error));
  };

  return (
    <Card className={`border-l-4 ${moodColors[entry.mood].border} transition-all`}>
      <div className="flex justify-between items-start">
        <div>
           <p className="font-semibold text-text-primary">Journal Entry</p>
          <p className="text-sm text-text-secondary mb-2">
            {new Date(entry.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          <MoodBadge mood={entry.mood} />
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-primary hover:text-violet-700 text-sm font-semibold"
        >
          {isExpanded ? 'Show Less' : 'Show More'}
        </button>
      </div>

      <div className="mt-4">
        <h3 className="font-semibold text-text-primary">Reflection</h3>
        <p className="text-text-secondary italic">"{entry.summary}"</p>
      </div>

      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-base-200 animate-fade-in">
           <h4 className="font-semibold text-text-primary mb-2">Emotions Detected</h4>
           <div className="flex flex-wrap gap-2 mb-4">
                {entry.emotions.slice(0, 5).map((emotion, index) => (
                    <EmotionTag key={index} emotion={emotion} />
                ))}
            </div>

          <h4 className="font-semibold text-text-primary">Your Entry</h4>
          <p className="text-text-secondary whitespace-pre-wrap mt-1">{entry.text}</p>

          <div className="flex flex-wrap items-center gap-2 mt-4">
            <span className="text-sm text-text-secondary">Not quite right? This entry felt:</span>
            {(['Positive', 'Neutral', 'Negative'] as Mood[]).map(m => (
              <button
                key={m}
                onClick={() => changeMood(m)}
                className={`px-2 py-1 text-xs font-semibold rounded-full transition-opacity ${moodColors[m].bg} ${moodColors[m].text} ${entry.mood === m ? 'ring-2 ring-primary' : 'opacity-60 hover:opacity-100'}`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};

export default JournalEntryCard;
