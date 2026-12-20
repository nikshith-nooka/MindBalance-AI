import React, { useMemo } from 'react';
import SourceNote from '../ui/SourceNote';
import Card from '../ui/Card';
import Icon from '../ui/Icon';
import { useApp } from '../../hooks/useApp';
import { suggestions } from '../../services/suggest';

export const SOURCE = { yours: 'From your results', sample: 'From sample data', goals: 'From your goals', start: 'A starting point' } as const;

/** "Things that seemed to help you", with where the ranking comes from and why each item is there. */
const HelpedCard: React.FC<{ action?: React.ReactNode }> = ({ action }) => {
  const { data } = useApp();
  const s = useMemo(() => suggestions(data.entries, data.habits, data.profile), [data.entries, data.habits, data.profile]);
  return (
    <Card title="Things that seemed to help you" action={action}
      description={<><span className="inline-block rounded-full bg-accent-soft text-ink text-xs font-semibold px-2.5 py-0.5 mr-2 align-middle">{SOURCE[s.source]}</span>{s.note}</>}>
      <SourceNote source="ratings" className="mb-3" />
      <ul className="grid sm:grid-cols-2 gap-3">
        {s.items.map(i => (
          <li key={i.id} className="row px-4 py-3 flex gap-3">
            <span className="w-8 h-8 rounded-full bg-sage-soft text-sage grid place-items-center shrink-0">
              <Icon name={i.kind === 'habit' ? 'check' : i.kind === 'breathing' ? 'mindful' : 'sparkle'} className="w-4 h-4" />
            </span>
            <div>
              <p className="font-semibold text-ink">{i.title}</p>
              <p className="text-sm text-ink-2">{i.why}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};

export default HelpedCard;
