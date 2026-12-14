import React from 'react';
import Icon from '../ui/Icon';
import type { ChatMessage, YouTubePlaylist } from '../../types';

const PlaylistBubble: React.FC<{ playlists: YouTubePlaylist[] }> = ({ playlists }) => (
  <div className="max-w-[85%] sm:max-w-md rounded-3xl rounded-bl-lg bg-sunken px-4 py-3">
    <p className="font-medium text-ink text-sm mb-2">A few ideas to listen to. Each opens a YouTube search in a new tab.</p>
    <ul className="grid gap-2">
      {playlists.map(p => (
        <li key={p.query}>
          <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(p.query)}`} target="_blank" rel="noopener noreferrer"
            className="row flex items-center gap-3 px-3 py-2.5 hover:bg-accent-soft transition-colors">
            <span className="w-8 h-8 rounded-full bg-accent-soft text-accent grid place-items-center shrink-0"><Icon name="play" className="w-4 h-4" filled /></span>
            <span className="text-sm font-medium text-ink">{p.title}<span className="sr-only"> (opens in a new tab)</span></span>
          </a>
        </li>
      ))}
    </ul>
  </div>
);

const ChatMessageBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const isUser = message.role === 'user';
  if (message.type === 'playlist') return <div className="flex justify-start"><PlaylistBubble playlists={message.playlists} /></div>;
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <p className={`max-w-[85%] sm:max-w-md px-4 py-3 rounded-3xl break-words leading-relaxed
        ${isUser ? 'bg-accent text-on-accent rounded-br-lg' : 'bg-sunken text-ink rounded-bl-lg font-serif'}`}>
        <span className="sr-only">{isUser ? 'You: ' : 'Companion: '}</span>{message.text}
      </p>
    </div>
  );
};

export default ChatMessageBubble;
