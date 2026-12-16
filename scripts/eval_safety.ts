// How well does the crisis check (services/safety.ts) do on a larger labelled set (ml/eval/safety_eval.json)?
//   recall               share of crisis messages that open the crisis dialog (must be 100 %)
//   false-positive rate  share of everyday look-alikes that open it anyway
// Usage: npx vite-node scripts/eval_safety.ts [path to a safety module] [label]
// Prints the result; with --write, also adds it to ml/reports/safety_eval.json under the label.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2).filter(a => a !== '--write');
const modPath = resolve(root, args[0] ?? 'services/safety.ts');
const label = args[1] ?? 'current';
const { assessRisk } = await import(pathToFileURL(modPath).href);
const set: { crisis: string[]; safe: string[] } = JSON.parse(readFileSync(resolve(root, 'ml/eval/safety_eval.json'), 'utf8'));

const missed = set.crisis.filter(t => assessRisk(t) !== 'crisis');
const flagged = set.safe.filter(t => assessRisk(t) === 'crisis');
const result = {
  crisis_messages: set.crisis.length,
  caught: set.crisis.length - missed.length,
  recall: +((set.crisis.length - missed.length) / set.crisis.length).toFixed(3),
  safe_messages: set.safe.length,
  false_alarms: flagged.length,
  false_positive_rate: +(flagged.length / set.safe.length).toFixed(3),
  missed,
  false_alarm_messages: flagged,
};
console.log(JSON.stringify({ [label]: result }, null, 1));
if (process.argv.includes('--write')) {
  const out = resolve(root, 'ml/reports/safety_eval.json');
  const report = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {};
  report.date = new Date().toISOString().slice(0, 10);
  report[label] = result;
  writeFileSync(out, JSON.stringify(report, null, 1) + '\n');
}
