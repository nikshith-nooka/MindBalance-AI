import React, { useState } from 'react';
import SourceNote from '../ui/SourceNote';
import Button from '../ui/Button';
import { useSafety } from '../ui/Safety';
import { reframeNegativeThought } from '../../services/wellnessService';

const CognitiveReframingTool: React.FC = () => {
  const [thought, setThought] = useState('');
  const [reframe, setReframe] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { guard } = useSafety();

  const handleReframe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!thought.trim()) return;
    guard(thought); // crisis language also opens the help window; the reply below then carries the same resources
    setIsLoading(true);
    setReframe(await reframeNegativeThought(thought));
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleReframe} className="grid gap-4">
      <div>
        <label htmlFor="thought" className="label">A thought that's bothering you</label>
        <textarea id="thought" className="field writing min-h-[96px]" value={thought} onChange={e => setThought(e.target.value)}
          placeholder="e.g. I'll never be good enough." disabled={isLoading} maxLength={600} />
      </div>
      <div className="flex justify-end">
        <Button type="submit" isLoading={isLoading} disabled={!thought.trim()}>Find another way to see it</Button>
      </div>
      {reframe && (
        <div className="rounded-2xl bg-sage-soft px-5 py-4 enter" role="status">
          <p className="whitespace-pre-line text-ink leading-relaxed">{reframe}</p>
          <SourceNote source="rules" className="mt-3" />
        </div>
      )}
    </form>
  );
};

export default CognitiveReframingTool;
