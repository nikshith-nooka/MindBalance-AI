import React from 'react';
import type { NavItem, Mood } from './types';

// Icons
const HomeIcon = ({ active }: { active: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>
);

const ChatIcon = ({ active }: { active: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
     <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
  </svg>
);

const InsightsIcon = ({ active }: { active: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
    <path d="M22 12A10 10 0 0 0 12 2v10z" />
  </svg>
);

const WellnessIcon = ({ active }: { active: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
  </svg>
);


// Navigation
export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: (active) => <HomeIcon active={active} /> },
  { id: 'chat', label: 'Companion', icon: (active) => <ChatIcon active={active} /> },
  { id: 'insights', label: 'Insights', icon: (active) => <InsightsIcon active={active} /> },
  { id: 'wellness', label: 'Wellness', icon: (active) => <WellnessIcon active={active} /> },
];

// Crisis support (real, well-known services only)
export const CRISIS_HELPLINE_MESSAGE = "It sounds like you are going through something really painful, and you do not have to face it alone. If you are in immediate danger, please call your local emergency number now (911 in the US and Canada, 999 in the UK, 112 in Europe). In the US and Canada you can call or text 988 to reach the Suicide & Crisis Lifeline. In the UK and Ireland, Samaritans are on 116 123. These services are free, confidential and open 24/7. This app is not a crisis service, so please reach out to one of them, or to someone you trust, right now.";

// Moods for check-in
export const MOOD_OPTIONS: { mood: Mood; icon: string; label: string }[] = [
    { mood: 'Positive', icon: '😊', label: 'Happy' },
    { mood: 'Positive', icon: '😁', label: 'Excited' },
    { mood: 'Positive', icon: '😌', label: 'Calm' },
    { mood: 'Negative', icon: '😢', label: 'Sad' },
    { mood: 'Negative', icon: '😠', label: 'Angry' },
    { mood: 'Negative', icon: '😟', label: 'Anxious' },
    { mood: 'Neutral', icon: '😐', label: 'Neutral' },
    { mood: 'Neutral', icon: '🤔', label: 'Thinking' },
];
