import React, { useEffect, useRef, useState } from 'react';
import ChatMessageBubble from './ChatMessageBubble';
import Icon from '../ui/Icon';
import { useSafety } from '../ui/Safety';
import { createChatSession, mediaFinderReply } from '../../services/wellnessService';
import { newId } from '../../utils/id';
import { warmUp, type ChatSession } from '../../services/chat';
import type { ChatMessage, Persona } from '../../types';

interface ChatWindowProps {
  persona: Persona;
  greeting: string;
  votes?: Record<string, 1 | -1>;
  onVote?: (topic: string, vote: 1 | -1) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ persona, greeting, votes = {}, onVote }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [{ id: newId(), role: 'model', type: 'text', text: greeting }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [firstReply, setFirstReply] = useState(true);
  const { guard } = useSafety();
  const chatSession = useRef<ChatSession>(createChatSession(persona === 'Media Finder' ? 'Listener' : persona, votes));
  chatSession.current.votes = votes; // ratings made during this conversation count straight away
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [messages, isLoading]);
  // Start loading the on-device model as soon as the Companion opens, so it is usually ready by the first message.
  useEffect(() => { if (persona !== 'Media Finder') warmUp(); }, [persona]);

  const add = (...ms: ChatMessage[]) => setMessages(prev => [...prev, ...ms]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;
    if (guard(text) === 'crisis') return; // the help window is open; the message is not sent

    add({ id: newId(), role: 'user', type: 'text', text });
    setInput('');
    setIsLoading(true);

    try {
      if (persona === 'Media Finder') {
        const { playlists, text: note } = await mediaFinderReply(text);
        const replies: ChatMessage[] = [];
        if (playlists.length > 0) replies.push({ id: newId(), role: 'model', type: 'playlist', playlists });
        if (note) replies.push({ id: newId(), role: 'model', type: 'text', text: note });
        if (!replies.length) replies.push({ id: newId(), role: 'model', type: 'text', text: "I couldn't find playlists for that. Try a feeling or an activity, like \"calm\" or \"sleep\"." });
        add(...replies);
      } else {
        const stream = await chatSession.current.sendMessageStream({ message: text });
        const id = newId();
        let reply = '';
        add({ id, role: 'model', type: 'text', text: '', topic: chatSession.current.replyTopic ?? undefined });
        for await (const chunk of stream) {
          reply += chunk.text;
          setMessages(prev => prev.map(m => (m.id === id && m.type === 'text' ? { ...m, text: reply } : m)));
        }
      }
    } catch {
      add({ id: newId(), role: 'model', type: 'text', text: "Something went wrong on my side. Please try sending that again." });
    } finally {
      setIsLoading(false);
      setFirstReply(false);
    }
  };

  return (
    <div className="card flex-1 flex flex-col min-h-0 p-0 sm:p-0 overflow-hidden">
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4" role="log" aria-live="polite" aria-label="Conversation">
        {messages.map(m => <ChatMessageBubble key={m.id} message={m} vote={m.type === 'text' && m.topic ? votes[m.topic] : undefined} onVote={onVote} />)}
        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="typing rounded-3xl rounded-bl-lg bg-sunken px-4 py-3 flex gap-1" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-ink-2" /><span className="w-2 h-2 rounded-full bg-ink-2" /><span className="w-2 h-2 rounded-full bg-ink-2" />
            </div>
            <span className="hint">{firstReply && persona !== 'Media Finder' ? 'Getting the companion ready on your device…' : 'Thinking…'}</span>
          </div>
        )}
        <div ref={end} />
      </div>
      <form onSubmit={handleSend} className="border-t border-line/70 p-3 sm:p-4 flex items-end gap-2 bg-surface/40">
        <label htmlFor="chat-input" className="sr-only">Message</label>
        <textarea id="chat-input" rows={1} value={input} onChange={e => setInput(e.target.value)} maxLength={1000}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
          placeholder={persona === 'Media Finder' ? 'What would you like to listen to?' : 'Type your message'}
          className="field resize-none max-h-40 py-3" />
        <button type="submit" className="btn-primary w-12 h-12 px-0 shrink-0" disabled={!input.trim() || isLoading} aria-label="Send">
          <Icon name="send" />
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
