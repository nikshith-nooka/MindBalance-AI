import React, { useEffect, useRef, useState } from 'react';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import { useSafety } from '../ui/Safety';
import { useToast } from '../ui/Toast';
import useSpeechRecognition from '../../hooks/useSpeechRecognition';
import { analyzeJournalEntry } from '../../services/wellnessService';
import { newId } from '../../utils/id';
import type { FullJournalEntry, JournalStyle } from '../../types';

interface JournalEditorProps {
  addEntry: (entry: FullJournalEntry) => void;
  dailyPrompt: string;
  style: JournalStyle;
  chosen?: string | null; // a prompt picked in the Library: shown instead of the daily one and saved with the entry
  onBrowse?: () => void; // opens the Library's journal prompts
  onClearChosen?: () => void;
}

const JournalEditor: React.FC<JournalEditorProps> = ({ addEntry, dailyPrompt, style, chosen, onBrowse, onClearChosen }) => {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPrompt, setShowPrompt] = useState(style === 'prompt');
  const { guard } = useSafety();
  const toast = useToast();
  const area = useRef<HTMLTextAreaElement>(null);
  const { isListening, transcript, setTranscript, toggleListening, hasRecognitionSupport } = useSpeechRecognition();

  useEffect(() => setShowPrompt(style === 'prompt'), [style]);
  useEffect(() => { if (chosen) { setShowPrompt(true); area.current?.focus(); } }, [chosen]);
  const prompt = chosen || dailyPrompt;

  useEffect(() => {
    if (transcript) {
      setText(prev => (prev.trim() ? `${prev} ${transcript}` : transcript));
      setTranscript('');
    }
  }, [transcript, setTranscript]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    if (guard(text) === 'crisis') return; // the help window is open; the entry is not saved

    setIsLoading(true);
    try {
      const analysis = await analyzeJournalEntry(text);
      addEntry({ id: newId(), date: new Date().toISOString(), type: 'journal', text, ...analysis, ...(chosen ? { prompt: chosen } : {}) });
      setText('');
      onClearChosen?.();
      toast('Entry saved. Its reflection is below.');
    } catch {
      // The words stay in the box; nothing about them is logged.
      toast("Couldn't read this entry just now. Your words are still here, so try saving again.", 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <form onSubmit={handleSubmit} className="card md:p-7" aria-labelledby="write-title">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 id="write-title" className="text-lg font-semibold text-ink">Write</h2>
        <div className="flex flex-wrap justify-end gap-1">
          {!showPrompt && prompt && <button type="button" className="btn-quiet text-sm" onClick={() => setShowPrompt(true)}>Need a prompt?</button>}
          {onBrowse && <button type="button" className="btn-quiet text-sm" onClick={onBrowse}>More prompts</button>}
        </div>
      </div>
      {showPrompt && prompt && (
        <p className="font-serif italic text-xl md:text-2xl leading-snug text-ink mb-4 max-w-[38rem]">{prompt}</p>
      )}
      <label htmlFor="journal-text" className="sr-only">Journal entry</label>
      <textarea id="journal-text" ref={area} value={text} onChange={e => setText(e.target.value)} disabled={isLoading}
        placeholder={showPrompt ? 'Start anywhere…' : 'Whatever is on your mind…'}
        className="field writing min-h-[200px] md:min-h-[240px] resize-y bg-surface/60" />
      <div className="flex items-center gap-3 mt-4">
        {hasRecognitionSupport && (
          <button type="button" onClick={toggleListening} aria-pressed={isListening}
            aria-label={isListening ? 'Stop voice typing' : 'Start voice typing (on this device)'}
            className={`icon-btn border ${isListening ? 'bg-danger/10 text-danger border-danger/40' : 'border-line'}`}>
            <Icon name="mic" />
          </button>
        )}
        {isListening && <span className="text-sm text-danger" role="status">Listening…</span>}
        <span className="flex-1 hint tabular" aria-live="off">{words > 0 ? `${words} ${words === 1 ? 'word' : 'words'}` : ''}</span>
        <Button type="submit" isLoading={isLoading} disabled={!text.trim()}>Save and reflect</Button>
      </div>
      <p className="hint mt-3">Read on this device by a small emotion model. It can be wrong; you can correct the mood on any entry.</p>
    </form>
  );
};

export default JournalEditor;
