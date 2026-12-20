import React from 'react';
import Icon from './Icon';
import { linkTo } from '../../services/pages';

/** Where a result comes from, every time one is shown, with the not-a-diagnosis notice. */
export const SOURCES = {
  model: 'Trained model (journal mood and feelings, trained on GoEmotions)',
  encoder: 'Pretrained encoder (MiniLM) matching your message to written support notes',
  rules: 'Rules (written patterns, run on your device)',
  ratings: 'Your own before-and-after ratings',
  safety: 'Safety rules (crisis wording), checked before anything else',
} as const;

const SourceNote: React.FC<{ source: keyof typeof SOURCES; className?: string }> = ({ source, className = '' }) => (
  <p className={`flex items-start gap-1.5 text-xs text-ink-2 ${className}`}>
    <Icon name="info" className="mt-px h-3.5 w-3.5 shrink-0" />
    <span>
      <span className="font-semibold">Source: {SOURCES[source]}.</span> It may suggest, not diagnose, and is not a substitute for professional help.{' '}
      <a {...linkTo('about')} className="underline underline-offset-2">How it works</a>
    </span>
  </p>
);

export default SourceNote;
