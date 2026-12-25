# Running, testing and deploying

The full guide to running MindBalance locally, its tests and CI, and how it is deployed. The short version is in the [README](../README.md#run-it-locally).

## Quick start

Requirements: Node 22 (as in CI).

```bash
npm ci
npm run dev            # http://localhost:3000
```

Everything the app needs is in the repository, including about 25 MB (23.9 MiB) of models, so it builds and runs
without downloading anything else. To try the production build with its offline copy:

```bash
npm run build && npm run preview    # http://localhost:4173
```

Tests, the size budget, the smoke test and the end-to-end journeys are described under
[Development](#development) and in [CONTRIBUTING.md](../CONTRIBUTING.md).

## Development

```bash
npm run lint           # TypeScript check
npm test               # Vitest (443 tests), including the safety eval and the 45-message crisis set
npm test -- --coverage # the same, with line coverage of services, hooks and utils
npm run build          # production build in dist/
npm run check:size     # dist/ against the size budget (no file over 30 MiB, 60 MiB in all)
npm run smoke          # headless Chrome on the build: no console errors or CSP violations, works offline
npm run e2e            # Playwright on the build: journeys, axe, and the 9-device matrix (first run: npx playwright install chromium)
PW_BROWSER=webkit npx playwright test --project='matrix*'   # the device matrix in WebKit
```

The end-to-end journeys build the app and serve it with `vite preview`, so the real security policy and service
worker are in play, and every test fails on a console error, page error or CSP violation: making a space with a
passcode, the Today check-in, a journal entry and a passcode-on search, crisis language in the journal, the Companion
and both searches, a Companion reply, Library filters, favourites and a prompt that starts an entry, box breathing
and a meditation, auto-lock with passcode backoff, encrypted backup, delete everything and restore, an offline
reload, and "What MindBalance remembers".

CI (`.github/workflows/ci.yml`) runs on every push to `main` and on pull requests, on Node 22: type check;
tests (including the 100 % crisis set), the Ledger contrast check and `npm audit --omit=dev --audit-level=high`; build,
size budget and the `dist` artifact; the smoke test on that artifact; and the end-to-end journeys with a cached
Chromium (reports are uploaded only when it fails). Dependabot proposes npm and GitHub Actions updates weekly, against `main`.

Retraining the journal model needs Python 3.12 and about 8 MB of downloads; see [DATASET.md](../DATASET.md). Changes are
listed in [CHANGELOG.md](../CHANGELOG.md); how to contribute is in [CONTRIBUTING.md](../CONTRIBUTING.md).

## Deploy

MindBalance is a static site: `npm run build` writes everything to `dist/`, and any host that serves files can run
it. The live site is a Cloudflare Workers static site at [mindbalance.nikshith.cv](https://mindbalance.nikshith.cv).
`npm run deploy` publishes it (Worker `nikshith-mindbalance`, Wrangler message `commit <hash>`) and needs the owner's
Cloudflare login; pushing to GitHub does not publish anything. Unknown addresses get a real 404
([cloudflare/README.md](../cloudflare/README.md)). To look at that build locally without publishing:

```bash
npm run build && node cloudflare/prepare.mjs
npx wrangler@4 dev --config .cloudflare/wrangler.json
```

To host it yourself with Docker (unprivileged nginx with the security headers):

```bash
docker build -t mindbalance .
docker run --rm -p 8080:8080 mindbalance    # http://localhost:8080/
```

[docs/deploy.md](deploy.md) has the container details, the first-visit size and the steps for GitHub Pages, which
is not used now.

### Settings, database and API

There is no `.env` file, key or secret. All variables are optional:

| Variable | Used by | Example |
|---|---|---|
| `BASE_PATH` | `npm run build`, `npm run preview`: the folder the site is served from | `BASE_PATH=/MindBalance-AI/` |
| `SMOKE_URL` | `npm run smoke`: test a running site instead of `dist/` | `SMOKE_URL=http://localhost:8080/` |
| `SMOKE_PORT`, `E2E_PORT` | Ports the smoke and end-to-end tests use | `E2E_PORT=4731` |
| `CHROME_PATH` | `npm run smoke`: the Chrome to use, if it is not found | `CHROME_PATH=/usr/bin/google-chrome` |

There is no database server and no API. Data is kept in the browser's localStorage and IndexedDB
([Privacy and storage](safety-and-privacy.md#privacy-and-storage)).
