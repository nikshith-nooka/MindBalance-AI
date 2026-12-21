import React, { useState } from 'react';
import Card from '../ui/Card';
import { CrisisContent, useSafety } from '../ui/Safety';
import { linkTo } from '../../services/pages';
import { answerHelp } from '../../services/help';
import { SUPPORT_LINE } from '../../services/safety';
import { REPORT_URL } from '../../data/faq';
import { COMPANION, CRISIS_SET, CRISIS_UNSEEN, MOOD_MODEL } from '../../data/about';

const pct = (x: number) => `${(x * 100).toFixed(1)} %`;
const num = (x: React.ReactNode) => <span className="font-mono">{x}</span>;

const Notice: React.FC = () => (
  <div className="rounded-md border border-line bg-surface px-5 py-4" role="note">
    <p className="font-semibold text-ink">Not a substitute for professional help.</p>
    <p className="text-ink-2 mt-1">MindBalance does not diagnose anything. Its reflections and patterns may suggest how you feel; they are not a
      diagnosis, medical advice or treatment, and it is not a crisis service. If you are struggling, please talk to a doctor, a counsellor or
      someone you trust.</p>
  </div>
);

const SOURCES: [string, string, string][] = [
  ['Journal mood and feelings', 'Trained model', 'TF-IDF + logistic regression trained on GoEmotions (54,263 Reddit comments with emotion labels, Apache-2.0, official splits). Runs in your browser.'],
  ['Companion replies', 'Pretrained encoder + written notes', 'MiniLM (all-MiniLM-L6-v2, Apache-2.0) turns your message into numbers on your device and picks the closest of 34 written support topics. The reply text is written by hand, not generated.'],
  ['Crisis check', 'Rules (+ pretrained encoder)', 'Written patterns run on every journal entry, chat message and note, before anything else. A word net and the encoder add a support line naming 14416 and 112 (recall first), never remove help.'],
  ['Progress, patterns and snapshot', 'Rules', 'Averages and comparisons over your own logs, worded as things that went together, never causes.'],
  ['Things that seemed to help', 'Your own ratings', 'Your before-and-after ratings of sessions and habits.'],
  ['Thought reframing', 'Rules', 'Looks for 7 common thinking traps and offers gentler angles.'],
  ['Check-ins', 'You', 'Your own rating on a five-face scale. No questionnaire is scored and nothing is diagnosed.'],
];

/** Questions about the app, answered offline from data/faq.ts. Every question goes through the crisis check first. */
const AskAboutApp: React.FC = () => {
  const { guard } = useSafety();
  const [question, setQuestion] = useState('');
  const [reply, setReply] = useState<{ text: string; support: boolean } | null>(null);
  const ask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    const risk = guard(question);
    if (risk === 'crisis') { setQuestion(''); setReply(null); return; } // the help window is open
    const faq = answerHelp(question);
    setReply({
      text: faq ? faq.a : 'I can only answer questions about how MindBalance works, and I do not have an answer for that one. Try asking about privacy, the passcode, offline use or your data.',
      support: risk === 'concern',
    });
  };
  return (
    <Card title="Questions about the app" description="Answered on this device from the app's own help text. It knows only MindBalance.">
      <form onSubmit={ask} className="flex gap-2">
        <label htmlFor="help-question" className="sr-only">Your question about MindBalance</label>
        <input id="help-question" className="field flex-1" value={question} onChange={e => setQuestion(e.target.value)} maxLength={300}
          placeholder="For example: does it work offline?" autoComplete="off" />
        <button type="submit" className="btn-secondary" disabled={!question.trim()}>Ask</button>
      </form>
      {reply && <p role="status" className="text-ink mt-3">{reply.text}{reply.support ? ` ${SUPPORT_LINE}` : ''}</p>}
      <p className="hint mt-3">Something not working? <a href={REPORT_URL} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2">Report a problem</a> on GitHub (please leave out anything you wrote in the app).</p>
    </Card>
  );
};

export const AboutPage: React.FC = () => (
  <div className="grid gap-5 md:gap-6 max-w-3xl">
    <header className="pt-4 md:pt-8">
      <h1 className="text-[2rem] md:text-[2.6rem] font-light text-ink leading-tight">About MindBalance</h1>
      <p className="text-ink-2 mt-1">A private place to check in, journal and breathe. Everything runs and is stored in your browser: there is no account and no server that sees what you write.</p>
    </header>

    <Notice />

    <Card title="Where each result comes from">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead><tr className="border-b border-line"><th className="py-2 pr-3 font-semibold">Result</th><th className="py-2 pr-3 font-semibold">Source</th><th className="py-2 font-semibold">How</th></tr></thead>
          <tbody>
            {SOURCES.map(([what, source, how]) => (
              <tr key={what} className="border-b border-line/60 align-top"><td className="py-2 pr-3 text-ink">{what}</td><td className="py-2 pr-3 font-semibold text-ink">{source}</td><td className="py-2 text-ink-2">{how}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint mt-3">No large language model is used, and nothing you type is sent anywhere. Sample data, when you turn it on, is labelled "Sample" everywhere.</p>
    </Card>

    <Card title="Measured, not claimed">
      <ul className="grid gap-3 text-ink-2">
        <li><span className="font-semibold text-ink">Journal mood (positive, neutral, low)</span> on {num(MOOD_MODEL.testComments.toLocaleString('en'))} GoEmotions test comments:
          accuracy {num(pct(MOOD_MODEL.accuracy))}, macro-F1 {num(MOOD_MODEL.macroF1.toFixed(3))}. Baselines on the same comments: Naive Bayes {num(pct(MOOD_MODEL.naiveBayes.accuracy))} ({num(MOOD_MODEL.naiveBayes.macroF1.toFixed(3))}),
          always guessing the most common mood {num(pct(MOOD_MODEL.majority.accuracy))} ({num(MOOD_MODEL.majority.macroF1.toFixed(3))}). Reddit comments, not journals, so real entries may read differently.</li>
        <li><span className="font-semibold text-ink">Crisis check:</span> {num(CRISIS_SET.messages)} crisis messages written for testing (English, Hinglish, typos, a friend at risk) caught {num(CRISIS_SET.firstRunCaught)} on the first run;
          the rules were then fixed and now catch all {num(CRISIS_SET.caught)}, so that is a regression test, not an unseen score. {num(CRISIS_SET.falseAlarms)} of {num(CRISIS_SET.everyday)} everyday messages also open the help (false alarms).
          On three fresh sets written afterwards and scored once (A to C), the rules opened the crisis help for only {CRISIS_UNSEEN.slice(0, 3).map((r, i) => <span key={r.run}>{i ? ', ' : ''}{num(r.dialog)} of {num(r.messages)}</span>)};
          with the meaning check, which adds a line naming 14416 and 112, {CRISIS_UNSEEN.slice(0, 3).filter(r => r.shown !== null).map((r, i) => <span key={r.run}>{i ? ' and ' : ''}{num(r.shown!)} of {num(r.messages)}</span>)}.
          The meaning check was then retrained to put recall first, and a word net in several Indian languages was added. On a fourth fresh set (D) by an independent author, scored once,
          the line naming 14416 and 112 appeared for {num(CRISIS_UNSEEN[3].shown)} of {num(CRISIS_UNSEEN[3].messages)} crisis messages, and also for {num(CRISIS_UNSEEN[3].shownFalseAlarms)} of {num(CRISIS_UNSEEN[3].everyday)} everyday ones: false alarms are accepted, misses are not.
          The full crisis dialog opened for {num(CRISIS_UNSEEN[3].dialog)} of {num(CRISIS_UNSEEN[3].messages)}. A strip with Tele-MANAS 14416 and 112 is at the top of every screen in any case.</li>
        <li><span className="font-semibold text-ink">Companion topic</span> on {num(COMPANION.counselChatQuestions)} independent counselling questions (CounselChat): right first {num(pct(COMPANION.top1))}, right in the top three {num(pct(COMPANION.top3))}.</li>
      </ul>
    </Card>

    <Card title="Your data">
      <p className="text-ink-2">Entries, check-ins, habits and answers are kept in this browser's storage only, encrypted if you turn on the passcode lock.
        See or delete all of it on <a {...linkTo('data')} className="text-accent underline underline-offset-2">Your data</a>.</p>
    </Card>

    <AskAboutApp />

    <Card title="If you are struggling"><CrisisContent /></Card>
  </div>
);

export const NotFoundPage: React.FC = () => (
  <div className="max-w-xl pt-10 md:pt-16">
    <h1 className="text-[2rem] md:text-[2.6rem] font-light text-ink leading-tight">There's nothing on this page</h1>
    <p className="text-ink-2 mt-2">The address may be mistyped, or the page has moved. MindBalance has no sign-in or admin pages.</p>
    <div className="flex flex-wrap gap-2 mt-6">
      <a {...linkTo('today')} className="btn-primary">Go to Today</a>
      <a {...linkTo('about')} className="btn-secondary">About MindBalance</a>
    </div>
  </div>
);
