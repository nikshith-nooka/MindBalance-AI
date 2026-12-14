import React, { useState } from 'react';
import ChatWindow from './ChatWindow';
import Icon from '../ui/Icon';
import { useApp } from '../../hooks/useApp';
import { companionGreeting } from '../../services/profile';
import type { Persona } from '../../types';

const PERSONAS: { id: Persona; hint: string }[] = [
  { id: 'Listener', hint: 'Listens and asks' },
  { id: 'Motivator', hint: 'Encourages a step' },
  { id: 'Mentor', hint: 'Suggests an idea' },
  { id: 'Media Finder', hint: 'Finds playlists' },
];

/** Changing the style starts a fresh conversation in that style. */
const ChatPage: React.FC = () => {
  const { name, data } = useApp();
  const [persona, setPersona] = useState<Persona>(data.profile.companion);
  const [key, setKey] = useState(0);

  const greeting = persona === 'Media Finder'
    ? `Hi ${name}. Tell me how you feel or what you're doing, and I'll suggest something to listen to.`
    : companionGreeting(data.profile, persona, name);

  return (
    <div className="flex flex-col h-[calc(100dvh-13.5rem)] lg:h-[calc(100dvh-7.5rem)] min-h-[28rem] gap-4 pt-2 md:pt-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[2rem] md:text-[2.6rem] font-light text-ink leading-tight">Companion</h1>
          <p className="text-ink-2 mt-1 hidden sm:block">Supportive replies from written notes, matched on your device. Not a therapist.</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => setKey(k => k + 1)}><Icon name="plus" className="w-4 h-4" />New conversation</button>
      </header>

      <div role="radiogroup" aria-label="Companion style" className="glass rounded-full p-1 flex gap-1">
        {PERSONAS.map(p => (
          <button key={p.id} type="button" role="radio" aria-checked={persona === p.id}
            onClick={() => { if (p.id !== persona) { setPersona(p.id); setKey(k => k + 1); } }}
            className={`flex-auto whitespace-nowrap rounded-full px-2 py-2 text-center transition-colors ${persona === p.id ? 'bg-accent text-on-accent' : 'text-ink hover:bg-sunken'}`}>
            <span className="block text-[13px] sm:text-sm font-semibold">{p.id}</span>
            <span className={`hidden sm:block text-xs ${persona === p.id ? 'text-on-accent/85' : 'text-ink-2'}`}>{p.hint}</span>
          </button>
        ))}
      </div>

      <ChatWindow key={`${persona}-${key}`} persona={persona} greeting={greeting} />
    </div>
  );
};

export default ChatPage;
