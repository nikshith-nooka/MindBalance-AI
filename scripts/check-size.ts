// Size budget for the built site (dist/), with the same limits as the offline cache in vite.config.ts: no file over
// 30 MB and everything together under 60 MB, because every file is downloaded on the first visit. GitHub Pages
// allows 100 MB a file and 1 GB a site, so passing here also passes there.
// Usage: npm run build && npm run check:size   (in CI the table is also written to the job summary)
import { appendFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { MAX_FILE, MAX_TOTAL } from '../vite.config';

const dist = resolve(import.meta.dirname, '..', 'dist');
const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true })
  .flatMap(d => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]));

const files = walk(dist).map(f => ({ path: relative(dist, f), size: statSync(f).size })).sort((a, b) => b.size - a.size);
const total = files.reduce((s, f) => s + f.size, 0);
const js = files.filter(f => /\.m?js$/.test(f.path)).reduce((s, f) => s + f.size, 0);
const mb = (n: number) => `${(n / 1048576).toFixed(2)} MiB`;
const tooBig = files.filter(f => f.size > MAX_FILE);

const lines = [
  `| | Size | Limit |`, `|---|---|---|`,
  `| dist total (${files.length} files) | ${mb(total)} | ${mb(MAX_TOTAL)} |`,
  `| JavaScript | ${mb(js)} | |`,
  ...files.slice(0, 6).map(f => `| ${f.path} | ${mb(f.size)} | ${mb(MAX_FILE)} |`),
];
console.log(lines.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Size budget\n\n${lines.join('\n')}\n`);

const errors = [
  ...tooBig.map(f => `${f.path} is ${mb(f.size)}, over the ${mb(MAX_FILE)} file limit.`),
  ...(total > MAX_TOTAL ? [`dist is ${mb(total)}, over the ${mb(MAX_TOTAL)} total limit.`] : []),
];
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('Size budget: OK');
