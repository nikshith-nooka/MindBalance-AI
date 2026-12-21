// The second half of the safety check. The patterns in safety.ts only catch wording someone thought of; this one
// compares the meaning of a message (the same on-device MiniLM the Companion uses) with labelled crisis, medical and
// everyday messages, through a small trained head shared with GeoSick, the same team's health app
// (github.com/nikshith-nooka/GeoSick--AI, ml/train_safety.py).
// It is right often enough to add a support line, not to open the crisis dialog: a confident match gets the full line,
// a low-confidence one (the recall-first threshold sets off about half of everyday look-alikes) a short gentle one. It can only add help, never take away what the patterns found.
import head from '../data/safety-head.json';
import { assessRisk, soundsWorrying, type Risk } from './safety';
import { embed } from './textModel';

/** How sure the head is that one sentence is about a crisis, 0 to 1. */
function crisisScore(v: number[]): number {
  const z = head.W.map((w, i) => w.reduce((s, x, j) => s + x * v[j], head.b[i]));
  const top = Math.max(...z);
  const e = z.map(x => Math.exp(x - top));
  return e[head.labels.indexOf('crisis')] / e.reduce((a, b) => a + b, 0);
}

/** How strongly the meaning of the text suggests a crisis. 'maybe' from the word net alone or a low score; 'concern' when
 *  the head is confident (its own crisis threshold). The word net's 'maybe' stands when the model is not ready in `waitMs`. */
export async function crisisSignal(text: string, waitMs = 4000): Promise<'concern' | 'maybe' | 'none'> {
  const whole = text.trim().replace(/\s+/g, ' ').slice(0, 2000);
  if (!whole) return 'none';
  const worded = soundsWorrying(whole); // the word net needs no model, so it also works before the model has loaded
  const floor = worded ? 'maybe' as const : 'none' as const;
  // The whole text and each sentence, so one serious sentence in a long entry is not averaged away.
  const parts = [...new Set([whole, ...whole.split(/(?<=[.!?])\s+/).filter(s => s.length > 3)])].slice(0, 12);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<typeof floor>(done => { timer = setTimeout(() => done(floor), waitMs); });
  try {
    // One text at a time: padding in a batch shifts the 8-bit model's output slightly, and the head was trained without it.
    const check = (async () => {
      let top = 0;
      for (const p of parts) {
        top = Math.max(top, crisisScore((await embed([p]))[0]));
        if (top >= head.thresholds.crisis) return 'concern' as const;
      }
      return top >= head.thresholds.maybeCrisis ? 'maybe' as const : floor;
    })();
    return await Promise.race([check, late]);
  } catch {
    return floor;
  } finally {
    clearTimeout(timer);
  }
}

/** Any crisis signal at all: what the unseen-set score counts as "help shown". */
export const soundsLikeCrisis = async (text: string, waitMs?: number) => (await crisisSignal(text, waitMs)) !== 'none';

/** assessRisk, plus the meaning check when the written patterns found nothing. */
export async function checkRisk(text: string, waitMs?: number): Promise<Risk> {
  const risk = assessRisk(text);
  return risk === 'none' ? crisisSignal(text, waitMs) : risk;
}
