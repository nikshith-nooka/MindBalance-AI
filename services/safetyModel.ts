// The second half of the safety check. The patterns in safety.ts only catch wording someone thought of; this one
// compares the meaning of a message (the same on-device MiniLM the Companion uses) with labelled crisis, medical and
// everyday messages, through a small trained head shared with GeoSick, the same team's health app
// (github.com/nikshith-nooka/GeoSick--AI, ml/train_safety.py).
// It is right often enough to add the support line, not to open the crisis dialog: about 1 in 7 everyday look-alikes
// set it off. It can only add help, never take away what the patterns found.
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

/** Does the meaning of the text suggest a crisis? False when the model is not ready within `waitMs`: nobody waits on a download. */
export async function soundsLikeCrisis(text: string, waitMs = 4000): Promise<boolean> {
  const whole = text.trim().replace(/\s+/g, ' ').slice(0, 2000);
  if (!whole) return false;
  if (soundsWorrying(whole)) return true; // the word net needs no model, so it also works before the model has loaded
  // The whole text and each sentence, so one serious sentence in a long entry is not averaged away.
  const parts = [...new Set([whole, ...whole.split(/(?<=[.!?])\s+/).filter(s => s.length > 3)])].slice(0, 12);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<false>(done => { timer = setTimeout(() => done(false), waitMs); });
  try {
    // One text at a time: padding in a batch shifts the 8-bit model's output slightly, and the head was trained without it.
    const check = (async () => {
      for (const p of parts) if (crisisScore((await embed([p]))[0]) >= head.thresholds.maybeCrisis) return true;
      return false;
    })();
    return await Promise.race([check, late]);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/** assessRisk, plus 'concern' when only the meaning of the text suggests a crisis. */
export async function checkRisk(text: string, waitMs?: number): Promise<Risk> {
  const risk = assessRisk(text);
  return risk === 'none' && await soundsLikeCrisis(text, waitMs) ? 'concern' : risk;
}
