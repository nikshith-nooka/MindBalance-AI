// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import useSpeechRecognition from '../hooks/useSpeechRecognition';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// A stand-in for Chrome's on-device SpeechRecognition.
const made: FakeRecognition[] = [];
class FakeRecognition {
  processLocally = false;
  running = false;
  onresult: ((e: unknown) => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  constructor() { made.push(this); }
  start() { this.running = true; }
  stop() { if (this.running) { this.running = false; this.onend?.(); } }
  static available = async () => 'available';
}

describe('voice typing', () => {
  it('keeps listening after it starts and passes on what was said', async () => {
    (window as unknown as { SpeechRecognition: unknown }).SpeechRecognition = FakeRecognition;
    let hook!: ReturnType<typeof useSpeechRecognition>;
    const Probe = () => { hook = useSpeechRecognition(); return null; };
    const root = createRoot(document.createElement('div'));
    await act(async () => root.render(<Probe />));
    expect(hook.hasRecognitionSupport).toBe(true);

    await act(async () => hook.toggleListening());
    expect(hook.isListening).toBe(true);
    const live = made.filter(r => r.running);
    expect(live).toHaveLength(1); // the recognizer that started is still running

    await act(async () => live[0].onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: 'a calm morning' }], { isFinal: true })] }));
    expect(hook.transcript).toBe('a calm morning ');

    await act(async () => hook.toggleListening());
    expect(hook.isListening).toBe(false);
    expect(made.some(r => r.running)).toBe(false);
    act(() => root.unmount());
  });
});
