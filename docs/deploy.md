# Deploying MindBalance AI

MindBalance is a static site: `npm run build` writes everything to `dist/`, and any host that serves files can run
it. There is no server, database or secret to set up.

**Status: live on Cloudflare** at https://mindbalance.nikshith.cv, published by hand with `npm run deploy`. Those steps
are in [cloudflare/README.md](../cloudflare/README.md). This page covers two other ways to host it: GitHub Pages (not
set up: no deploy workflow or Pages settings) and a self-hosted container. Steps marked **[You]** are done by the
repository owner in GitHub.

## What a visitor downloads

The first visit downloads and caches the whole app for offline use: 31 files, **51.3 MiB (53.8 MB)**. Most of it is
the model runtime (`ort-wasm-*.wasm`, 26.9 MB) and the Companion model (`model_quantized.onnx`, 23 MB). After that
the app works offline and only checks for a new version.

The build fails if any file is over 30 MiB or the offline cache is over 60 MiB (`vite.config.ts`), and CI runs
`npm run check:size` on `dist/` against the same limits. GitHub Pages allows 100 MB per file and 1 GB per site, so
the app is well inside them. Pages also has a soft limit of 100 GB of traffic a month, which is roughly 1,850
first visits; returning visitors use their offline copy.

The model files are committed in `public/models/` (largest 22.97 MB, under GitHub's 50 MB warning and 100 MB limit),
so a fresh clone builds without downloading anything.

## The base path

GitHub Pages serves a project site at `https://<owner>.github.io/MindBalance-AI/`, so the build needs:

```bash
BASE_PATH=/MindBalance-AI/ npm run build
```

- Keep both slashes. The path is case-sensitive and must match the repository name.
- Without `BASE_PATH` the build is for `/` (local use, the container, a custom domain or a `<owner>.github.io`
  repository).
- Everything follows it: script and style URLs, the icons, the manifest (`start_url` and `scope` are relative), the
  service worker and its scope, and the model files. The app uses hash routes (`#/journal`), so the host needs no
  rewrite rules.
- CI already builds and smoke-tests with `BASE_PATH=/MindBalance-AI/` on every push.

To try the Pages build locally:

```bash
BASE_PATH=/MindBalance-AI/ npm run build
BASE_PATH=/MindBalance-AI/ npm run preview    # http://localhost:4173/MindBalance-AI/
```

## GitHub Pages: steps

1. **[You] Turn on Pages.** Repository **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. **[You] Allow the branch you deploy from.** Settings → Environments → `github-pages` (it appears after step 1,
   or after the first deploy run) → **Deployment branches and tags**. `main` is allowed by default. To deploy from
   `dev`, add a rule for `dev`.
3. **[You] Add the deploy workflow** below as `.github/workflows/pages.yml` on the branch you deploy from. It needs
   no secrets: it uses the built-in `GITHUB_TOKEN` with the `pages` and `id-token` permissions. Change `branches` to
   `[main]` if you deploy from `main`.
4. **[You] Run it.** Push to that branch, or Actions → Deploy to GitHub Pages → Run workflow.
5. **[You] Check the live site** with the list under "After deploying".

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [dev]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          persist-credentials: false
      - uses: actions/setup-node@v7
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
        env:
          BASE_PATH: /MindBalance-AI/
      - run: npm run check:size
      - uses: actions/configure-pages@v6
      - uses: actions/upload-pages-artifact@v5
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v5
```

The action versions were the current majors when this page was written. Dependabot (`.github/dependabot.yml`)
proposes updates weekly once the file exists.

### After deploying

- Open `https://<owner>.github.io/MindBalance-AI/`. DevTools Console: no errors and no Content-Security-Policy
  violations.
- Application → Service workers: one worker, scope `https://<owner>.github.io/MindBalance-AI/`. Cache Storage:
  31 entries once it has finished.
- Make a space, send a Companion message (this loads the model and runtime) and save a journal entry.
- DevTools → Network → Offline, reload: the app opens and works.
- MIME types (the app needs these, and `nosniff` makes browsers strict):

  ```bash
  SITE=https://<owner>.github.io/MindBalance-AI
  curl -sI $SITE/manifest.webmanifest | grep -i content-type        # application/manifest+json
  curl -sI $SITE/models/minilm/onnx/model_quantized.onnx | grep -i content-type
  ```

  The `.wasm` and `.mjs` files have hashed names: copy them from the Network panel.
- The same smoke test CI runs can check the live site: `SMOKE_URL=$SITE/ npm run smoke`.

### What Pages cannot do

GitHub Pages does not let a site set its own response headers. The page's Content-Security-Policy still applies,
because it is a `<meta>` tag in `index.html`, but three protections that only work as headers are missing there:
`frame-ancestors 'none'` (other sites could frame the app), `X-Content-Type-Options: nosniff` (unless Pages sends it
by itself) and `Referrer-Policy: no-referrer` (the app makes no requests to other sites, so this one matters
little). See [security.md](security.md). The container below sends all three.

### Rolling back

Re-run an earlier successful "Deploy to GitHub Pages" run (Actions → the run → Re-run all jobs), or revert the
commit and push. Visitors get the change at their next visit, through the app's "new version is ready" prompt.

## Self-hosting with the container (optional)

`Dockerfile` builds the app and serves `dist/` with nginx (`ghcr.io/nginx/nginx-unprivileged`, pinned by tag and
digest) as a non-root user on port 8080. `nginx.conf` adds the MIME types the stock list lacks (`.mjs`, `.onnx`,
`.webmanifest`; `.wasm` is already there) and the headers a meta tag cannot carry: `Content-Security-Policy:
frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` and `Referrer-Policy: no-referrer`. The full policy
still comes from the page's meta tag, so the two never drift apart.

```bash
docker build -t mindbalance .
docker run --rm -p 8080:8080 mindbalance        # http://localhost:8080/
SMOKE_URL=http://localhost:8080/ npm run smoke   # optional check
```

The container serves the app at `/`. Put it behind a reverse proxy for HTTPS: service workers, and so offline use,
need HTTPS everywhere except `localhost`. Measured on 15 December 2026: the image is 33.9 MB (111 MB unpacked), and
Trivy 0.77.0 found no vulnerabilities, secrets or misconfigurations in it. Its one Dockerfile note (LOW, no
`HEALTHCHECK`) is left as is: a static file server is checked by the proxy or orchestrator in front of it.
