# MindBalance AI

MindBalance is a private wellbeing journal and companion that runs entirely in your browser, with crisis help one tap away on every screen.

[Live site](https://mindbalance.nikshith.cv) · [![CI](https://github.com/nikshith-nooka/MindBalance-AI/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/nikshith-nooka/MindBalance-AI/actions/workflows/ci.yml)

> **MindBalance is not a medical device.** It does not diagnose, does not give medication advice and is not a
> substitute for professional care. It is not a crisis service. If you are in danger, call your local emergency
> number: **112** in India and Europe, or **108** for an ambulance in India. For mental health support in India, call
> Tele-MANAS on **14416** (free, 24/7). In the US and Canada, call or text **988**. In the UK and Ireland, call
> Samaritans on **116 123**.

![The Today screen on a desktop: a greeting, a five-face mood check-in, this week's mood as bars and today's totals. The week includes clearly labelled sample data.](docs/screenshots/desktop-light-today.webp)

The screenshot was taken before the December 2026 restyle and shows the app's built-in sample data, which the app labels as sample data. No real person's records are shown.

## What it does

- **Check in and journal.** A five-face mood check-in, and a journal whose entries get a short reflection from a small on-device model. You can correct the mood on any entry.
- **Talk it through.** A Companion chat matches your message to 34 hand-written support topics with an on-device model. No text is generated or sent anywhere.
- **Breathe and reflect.** Calm and box breathing with a pacer, six written meditations, three exercises, thought reframing, and a Library of 77 items that names the public guidance each exercise follows.
- **See your own patterns.** Mood over 14 or 30 days, streaks, and things that seemed to help, worded as things that went together, never as causes.
- **Stay safe.** Every place you type is checked for crisis wording first (English, Hindi, Telugu and more), and Tele-MANAS 14416 and 112 are on every screen.
- **Stay private.** There is no account server, no cloud service and no tracking. Entries stay on your device, a passcode can encrypt them, and the whole app works offline once opened.

Every feature is described in [docs/features.md](docs/features.md).

## If you are struggling

MindBalance can point you to help, but it cannot give it. Please reach out to people who can:

- **In immediate danger:** your local emergency number (112 in India and Europe, 108 for an ambulance in India, 911 in
  the US and Canada, 999 in the UK).
- **India:** call Tele-MANAS on **14416**, free and open 24/7.
- **US and Canada:** call or text **988**, the Suicide & Crisis Lifeline, free and open 24/7.
- **UK and Ireland:** call Samaritans on **116 123**, free and open 24/7.
- Elsewhere, your doctor or local health service can tell you about crisis lines near you.

In the app, **Get help now** opens these as tap-to-call and tap-to-text links on every screen. Calls need a phone
signal even when the app is offline.

## How it works

| Part | What runs |
|---|---|
| App | React 19, TypeScript, Vite and Tailwind, as an installable offline app (`vite-plugin-pwa`) |
| Journal mood and feelings | TF-IDF plus logistic regression trained on GoEmotions, in the browser (`services/emotion.ts`) |
| Companion | all-MiniLM-L6-v2 (int8 ONNX, transformers.js) picks one of 34 hand-written topics. No language model writes the replies |
| Crisis check | Written patterns, a word net, and a logistic head on MiniLM embeddings for indirect wording (`services/safety.ts`, `services/safetyModel.ts`) |
| Progress, patterns, things that helped | Rules: averages and comparisons over your own logs |
| Storage | The browser's localStorage and IndexedDB. With a passcode, AES-GCM with a PBKDF2-derived key (`services/vault.ts`). No database server and no API |
| Live hosting | Static files on a Cloudflare Worker, published by hand with `npm run deploy` |

```mermaid
flowchart LR
  U([You]) --> UI[React app in the browser]
  UI --> S{Safety check<br/>services/safety.ts}
  S -- crisis wording --> H[Get help now<br/>14416, 112, 108, 988, 116 123]
  S -- otherwise --> J[Journal reflection<br/>TF-IDF + logistic regression]
  S -- otherwise --> C[Companion<br/>MiniLM + 34 written topics]
  S -- otherwise --> A[About help box<br/>TF-IDF over the app's FAQ]
  C -.-> M[Meaning check<br/>MiniLM + logistic head: adds 14416 and 112]
  J --> V[(Browser storage<br/>encrypted with a passcode)]
  CF[Cloudflare Worker<br/>static files + headers] --> SW[Service worker<br/>offline copy, 51 MiB]
  SW --> UI
```

More detail: [docs/architecture.md](docs/architecture.md) (diagrams, the AI map, a file map, offline), [docs/safety-and-privacy.md](docs/safety-and-privacy.md) (what the safety check does, storage, encryption, the security policy), [docs/security.md](docs/security.md) (threat model).

## Results

Every number here was measured and has a report or test behind it. The remaining rows are in [docs/results.md](docs/results.md).

| What | Result | Evidence |
|---|---|---|
| Crisis language caught (155 labelled crisis phrasings) | **155 of 155 (100 %)**, up from 92 (59.4 %); 9 of 122 everyday look-alikes flagged (7.4 %) | [ml/eval/safety_eval.json](ml/eval/safety_eval.json), [ml/reports/safety_eval.json](ml/reports/safety_eval.json), `tests/safety-eval.test.ts` (fails CI on any miss) |
| Crisis messages, fresh unseen set D of 40 (2026-12-20), by an independent author, after the recall-first retrain and the word net; committed before scoring (f2abbb3), scored once | Shown 14416 and 112: **40 of 40**; crisis dialog 12 of 40; everyday messages also shown the line: **17 of 20** (accepted, recall first) | [ml/reports/crisis_unseen_2026-12-20d.json](ml/reports/crisis_unseen_2026-12-20d.json), [ml/reports/safety_head_cv.json](ml/reports/safety_head_cv.json) |
| Indirect crisis wording, 30 other new phrases, scored once | Rules alone **1 of 30**; with the meaning check **21 of 30** get the helpline numbers. 2 of 30 everyday messages got them too | `tests/safety-model.test.ts` |
| Companion picks the right topic first, 272 everyday messages | **90.4 %**, up from 52.9 % (right topic in top 3: 98.5 %) | [ml/eval/companion_eval.json](ml/eval/companion_eval.json), [ml/reports/companion_eval.json](ml/reports/companion_eval.json), [ml/reports/v2_2.md](ml/reports/v2_2.md) |
| Companion on 364 independent counselling questions (CounselChat) | 41.8 % right first, 71.2 % in top 3 | [ml/reports/chat_routing.json](ml/reports/chat_routing.json), [ml/reports/v2_2.md](ml/reports/v2_2.md) |
| Journal mood (positive, neutral, low), GoEmotions test set, 5,349 comments | accuracy 0.703, macro-F1 0.680 (low mood F1 0.568) | [ml/reports/emotion.md](ml/reports/emotion.md), [MODEL_CARD_EMOTION.md](MODEL_CARD_EMOTION.md) |
| Journal mood vs baselines, same 5,349 test comments | model 0.703 accuracy / 0.680 macro-F1; Naive Bayes 0.670 / 0.649; always-Neutral 0.400 / 0.190 | [ml/reports/metrics.json](ml/reports/metrics.json) (`ml/eval_metrics.py`) |
| A small language model as the Companion (Qwen2.5-0.5B) | 0 of 3 crisis messages got a crisis line; **not used** | [ml/reports/llm_trial.json](ml/reports/llm_trial.json), [MODEL_CARD_COMPANION.md](MODEL_CARD_COMPANION.md) |
| Unit and component tests | 443 passing; line coverage of `services/`, `hooks/`, `utils/` 96.9 % | `npm test -- --coverage` |
| End-to-end tests on the built app | 87: journeys on desktop and a Pixel 7, 4 journeys on 9 device profiles (Hindi and Telugu crisis wording, help strip on every screen), axe in light and dark, 5 visual baselines | `npm run e2e`, [e2e/](e2e/) |

Read with care:

- The crisis rules are tuned on the labelled sets, so the 155 of 155 result is a regression check. On fresh unseen sets the rules alone opened the crisis dialog for far fewer messages (22, 12 and 11 of 36; 12 of 40 on set D). The helpline numbers reach more messages through the meaning check, which also shows them on many everyday messages (17 of 20 on set D).
- The everyday Companion messages were written by the same person as its examples, so that set is an in-app check, not an independent benchmark; the CounselChat questions are the independent one.
- The journal model was trained on Reddit comments, not journals.

## Run it locally

Requirements: Node 22 (as in CI). There is no `.env` file, key or secret.

```bash
npm ci
npm run dev            # http://localhost:3000
```

Everything the app needs is in the repository, including about 25 MB of models. To try the production build with its offline copy:

```bash
npm run build && npm run preview    # http://localhost:4173
```

Checks:

```bash
npm run lint           # TypeScript check
npm test               # Vitest, including the safety eval and the crisis sets
npm run build          # production build in dist/
npm run check:size     # dist/ against the size budget
npm run smoke          # headless Chrome on the build
npm run e2e            # Playwright on the build (first run: npx playwright install chromium)
```

Docker (unprivileged nginx with the security headers):

```bash
docker build -t mindbalance .
docker run --rm -p 8080:8080 mindbalance    # http://localhost:8080/
```

The optional settings, what the test suites cover, CI and deployment are in [docs/development.md](docs/development.md) and [docs/deploy.md](docs/deploy.md).

## Project layout

```text
App.tsx, components/   screens and UI
services/              safety check, journal classifier, Companion, storage and passcode vault, insights, library
data/                  support notes, prompts, meditations, the Library catalogue and its sources
public/models/         emotion-heads.json, all-MiniLM-L6-v2 (int8 ONNX), note-vectors.json
ml/, scripts/          offline pipeline: download, prepare, train, evaluate (reports in ml/reports/, message sets in ml/eval/)
tests/, e2e/           Vitest tests and Playwright journeys on the production build
cloudflare/            prepares and serves the live site
Dockerfile, nginx.conf optional self-hosting container
docs/                  the guides listed below, diagrams and screenshots
```

## More documentation

| File | Contents |
|---|---|
| [docs/features.md](docs/features.md) | Every feature and how it works, written content and sources, the screenshot gallery |
| [docs/safety-and-privacy.md](docs/safety-and-privacy.md) | The safety check, privacy and storage, passcode encryption, Content-Security-Policy |
| [docs/architecture.md](docs/architecture.md) | Diagrams, the AI map, model card summary, the file map, offline |
| [docs/development.md](docs/development.md) | Quick start, tests, CI, deploy, settings |
| [docs/results.md](docs/results.md) | All measured results with their evidence |
| [docs/limitations.md](docs/limitations.md) | Full list of limitations, and future work |
| [docs/deploy.md](docs/deploy.md), [docs/security.md](docs/security.md), [docs/AUDIT.md](docs/AUDIT.md) | Deploy guide, threat model, audit |
| [DATASET.md](DATASET.md), [MODEL_CARD_EMOTION.md](MODEL_CARD_EMOTION.md), [MODEL_CARD_COMPANION.md](MODEL_CARD_COMPANION.md) | Dataset sheet and model cards |
| [CHANGELOG.md](CHANGELOG.md), [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) | Change history, how to contribute, how to report a security issue |

## Data and licences

- **GoEmotions** (Google Research), Apache-2.0: journal model training and test.
- **CounselChat** (nbertagnolli), MIT: Companion test only (questions, never the answers).
- **all-MiniLM-L6-v2** (sentence-transformers), Apache-2.0; ONNX export by Xenova. Run with
  **transformers.js** (Apache-2.0) and **ONNX Runtime Web** (MIT).
- **IBM Plex Sans** and **IBM Plex Mono** (IBM), SIL Open Font License 1.1, bundled via @fontsource.
- **Guidance the written exercises follow**: NHS, NIMH, Cleveland Clinic, University of Rochester Medical Center and
  Greater Good in Action (UC Berkeley). MindBalance is not affiliated with or endorsed by any of them.
- Support notes, tips, prompts, playlists, thinking traps, meditations and safety patterns are written for this app.

Versions and checksums: [DATASET.md](DATASET.md) and [ml/data_manifest.json](ml/data_manifest.json).

## Limitations

- **Not a medical device and not a crisis service.** It does not diagnose and does not give medication advice.
- **Safety checks miss things.** The rules miss most indirect wording, and the meaning check still missed 9 of 30 new phrases. Get help now is on every screen for that reason.
- **English only**, apart from a list of Hindi and Telugu crisis phrases. No native speaker or clinician has reviewed that list.
- **Narrower than a large cloud model.** The Companion knows 34 topics and does not remember a conversation beyond its last topic.
- **The journal model was trained on Reddit comments, not journals.** It often calls low entries neutral.
- **Data stays on one device.** There is no sync, and clearing the browser's site data deletes your entries. A forgotten passcode cannot be recovered by anyone.
- **The first visit downloads 53.8 MB (51.3 MiB)** so that everything works offline afterwards.
- **Reminders only work while a tab is open.**

The full list and the planned work are in [docs/limitations.md](docs/limitations.md).

## Licence

The repository does not yet carry a licence for its own code; until one is added, all rights are reserved by the
author.
