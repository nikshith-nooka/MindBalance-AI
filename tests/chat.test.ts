import { describe, expect, it } from 'vitest';
import './setup';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createChatSession, intentOf, notesKey, retrieve, NOTE_THRESHOLD } from '../services/chat';
import { NO_DIAGNOSIS, NOTES } from '../data/notes';
import type { Persona } from '../types';

async function say(persona: Persona, ...messages: string[]) {
  const chat = createChatSession(persona);
  const out: string[] = [];
  for (const message of messages) {
    let text = '';
    for await (const c of await chat.sendMessageStream({ message })) text += c.text;
    out.push(text);
  }
  return out;
}

describe('companion intents', () => {
  it.each([
    ['hi', 'greeting'], ['thank you so much', 'thanks'], ['bye for now', 'bye'],
    ['do I have depression?', 'diagnosis'], ['should I take antidepressants', 'diagnosis'],
    ['I want to hurt him', 'harm-others'], ['I feel anxious about work', 'talk'],
  ])('%s -> %s', (m, intent) => expect(intentOf(m)).toBe(intent));
});

describe('companion retrieval', () => {
  it.each([
    ["I can't stop worrying about everything", 'anxiety'],
    ['I lie awake every night', 'sleep'],
    ['my boyfriend dumped me', 'breakup'],
    ['my grandma passed away last week', 'grief'],
    ['I have no one to talk to', 'loneliness'],
    ['I got promoted today!', 'good-news'],
    ['I am so burnt out from my job', 'burnout'],
    ['I cannot pay my bills this month', 'money'],
    ['kids at school keep picking on me', 'bullying'],
    ['I just moved abroad and feel homesick', 'change'],
    ['looking after my dad is wearing me out, I am his carer', 'caring'],
  ])('"%s" finds the %s note', async (m, topic) => {
    const [top] = await retrieve(m);
    expect(top.score).toBeGreaterThan(NOTE_THRESHOLD);
    expect(top.note.topic).toBe(topic);
  });
});

describe('precomputed example vectors', () => {
  it('match the current notes (rerun scripts/embed_notes.ts after editing data/notes.ts)', () => {
    const file = JSON.parse(readFileSync(resolve(__dirname, '../public/models/note-vectors.json'), 'utf8'));
    expect(file.key).toBe(notesKey());
    expect(file.count).toBe(NOTES.reduce((s, n) => s + n.examples.length, 0));
  });
});

describe('companion personas', () => {
  const anxiety = NOTES.find(n => n.topic === 'anxiety')!;
  it('the Listener reflects and asks, without advice', async () => {
    const [r] = await say('Listener', 'I feel anxious all the time');
    expect(anxiety.reflect.some(x => r.includes(x))).toBe(true);
    expect(anxiety.question.some(x => r.includes(x))).toBe(true);
    expect(anxiety.step.some(x => r.includes(x))).toBe(false);
  });
  it('the Motivator suggests a step', async () => {
    const [r] = await say('Motivator', 'I feel anxious all the time');
    expect(anxiety.step.some(x => r.includes(x))).toBe(true);
  });
  it('the Mentor suggests a step and asks', async () => {
    const [r] = await say('Mentor', 'I feel anxious all the time');
    expect(anxiety.step.some(x => r.includes(x))).toBe(true);
    expect(anxiety.question.some(x => r.includes(x))).toBe(true);
  });
  it('does not diagnose', async () => {
    const [r] = await say('Mentor', 'do I have bipolar disorder?');
    expect(r.startsWith(NO_DIAGNOSIS)).toBe(true); // a support line may follow
  });
  it('stays on topic for a short follow-up and varies the wording', async () => {
    const [a, b, c, d] = await say('Listener', 'I cannot sleep at night', 'yeah', 'maybe', 'not really');
    expect(b).not.toBe(a);
    const sleep = NOTES.find(n => n.topic === 'sleep')!;
    for (const r of [b, c, d]) expect(sleep.reflect.some(x => r.includes(x))).toBe(true);
  });
  it('still changes topic when a short message clearly names a new one', async () => {
    const [, b] = await say('Listener', 'I cannot sleep at night', 'I feel lonely');
    expect(NOTES.find(n => n.topic === 'loneliness')!.reflect.some(x => b.includes(x))).toBe(true);
  });
  it('politely says when something is not its area', async () => {
    const [r] = await say('Listener', 'what is the capital of peru');
    expect(r).toMatch(/might not be much help/); // the support line may follow: the meaning check sits near its threshold here
  });
});

describe('companion memory', () => {
  const topicFor = async (message: string, votes: Record<string, 1 | -1> = {}) => {
    const chat = createChatSession('Listener', votes);
    for await (const _ of await chat.sendMessageStream({ message })) { /* read the reply */ }
    return chat.replyTopic;
  };
  it('lets ratings break a near-tie, but never override a clear match', async () => {
    const m = 'I keep putting off my work and feel lost'; // burnout and motivation within 0.01
    expect(await topicFor(m)).toBe('burnout');
    expect(await topicFor(m, { motivation: 1 })).toBe('motivation');
    expect(await topicFor(m, { burnout: -1 })).toBe('motivation');
    expect(await topicFor('I have no energy for anything', { motivation: -1 })).toBe('motivation'); // 0.21 ahead
  });
  it('only marks replies that came from a topic', async () => {
    expect(await topicFor('hi')).toBeNull();
    expect(await topicFor('what is the capital of peru')).toBeNull();
  });
});
