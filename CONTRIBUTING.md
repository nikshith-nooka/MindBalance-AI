# Contributing

Thank you for helping. MindBalance AI is a client-only React app: there is no server to run and no API key to set.

## Setup

Requirements: Node 22 (the version CI uses) and npm.

```bash
git clone https://github.com/nikshith-nooka/MindBalance-AI.git
cd MindBalance-AI
npm ci
npm run dev            # http://localhost:3000
```

The models are committed in `public/models/`, so a fresh clone builds and runs offline. Retraining the journal
classifier needs Python 3.12; see [DATASET.md](DATASET.md).

## Checks

Run these before opening a pull request. CI runs the same ones on every push to `dev` and `main`.

```bash
npm run lint           # TypeScript
npm test               # Vitest unit and component tests, including the safety eval
npm run build          # production build in dist/
npm run check:size     # dist/ against the size budget
npm run smoke          # headless Chrome on the build: CSP, console errors, offline reload
npm run e2e            # Playwright journeys on the build, desktop and Pixel 7
```

End-to-end tests build the app and serve it with `vite preview`, so they use the real Content-Security-Policy and
service worker. The first run needs the browser: `npx playwright install chromium`. Useful variants:

```bash
npx playwright test --project=desktop          # desktop only
npx playwright test -g "backup"                # one journey
npx playwright test --ui                       # step through in the Playwright UI
```

Each test fails on any console error, page error or CSP violation (`e2e/fixtures.ts`). Reports and traces land in
`playwright-report/` and `test-results/`; both are ignored by git and must not be committed.

## Rules that keep the app honest

- `services/safety.ts` is changed by addition only. `tests/safety-eval.test.ts` must stay at 155 of 155; add new
  phrasings to `ml/eval/safety_eval.json` together with the pattern that catches them.
- No machine-learning jargon in the interface. Say what it does for the person.
- Numbers in the README and docs are measured, with the report or test that produced them.
- No medical or diagnostic claims, and no fake progress: sample data is only added from the "Try with sample data"
  button and is labelled "Sample" everywhere.
- Nothing leaves the device. No new network origins, analytics or remote fonts; the CSP will block them anyway.
- No new model weights or large files without a size check (`npm run check:size`).

## Commits and branches

- One file per commit, so every change is easy to review and revert.
- [Conventional commit](https://www.conventionalcommits.org/) messages: `feat(journal): ...`, `fix(auth): ...`,
  `test(e2e): ...`, `docs: ...`, `ci: ...`, `build: ...`, `chore: ...`.
- Work on `dev` (or a branch from it) and open pull requests against `dev`. `main` is updated from `dev` once CI is
  green.
- Never commit `.env` files, secrets, `node_modules/`, `dist/`, Playwright reports or test results.

## Reporting problems

Bugs and ideas: open an issue. Security problems: see [SECURITY.md](SECURITY.md) and report them privately.
