# MindBalance AI

<p align="center"><img src="docs/banner.svg" width="100%" alt="MindBalance AI. Check in, journal, talk it through and breathe. Private, on your device, works offline. Need help now? Tele-MANAS 14416, Emergency 112."></p>

<p align="center">
  <a href="https://github.com/nikshith-nooka/MindBalance-AI/actions/workflows/ci.yml"><img src="https://github.com/nikshith-nooka/MindBalance-AI/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="https://mindbalance.nikshith.cv"><img src="https://img.shields.io/badge/live-mindbalance.nikshith.cv-6b4fbb" alt="Live site"></a>
  <a href="#licences-and-credits"><img src="https://img.shields.io/badge/licence-not%20chosen%20yet-lightgrey" alt="Licence: not chosen yet"></a>
</p>

**A private wellbeing journal and companion that runs entirely in your browser, with crisis help one tap away on every screen.**

What it does:

- **Check in and journal**: a five-face mood check-in and a journal whose entries get a short reflection from a small on-device model.
- **Talk it through**: a Companion chat that matches your message to 34 hand-written support topics with an on-device model; no text is generated or sent anywhere.
- **Stay safe**: every place you type is checked for crisis wording first (English, Hindi, Telugu and more), and Tele-MANAS 14416 and 112 are on every screen.

A quiet place to put your day down. MindBalance is a private wellbeing space that runs entirely in your browser:
check in with how you feel, keep a journal that gently reflects back what you wrote, talk things through with a
supportive companion, breathe along with a calm pacer, follow short guided meditations and see your own patterns
over time.

There is no account server, no cloud service and no tracking. Your entries stay on your device, and a passcode can
lock them so nobody else using the browser can read them. Once opened, the whole app works offline.

> **MindBalance is not a medical device.** It does not diagnose, does not give medication advice and is not a
> substitute for professional care. It is not a crisis service. If you are in danger, call your local emergency
> number: **112** in India and Europe, or **108** for an ambulance in India. For mental health support in India, call
> Tele-MANAS on **14416** (free, 24/7). In the US and Canada, call or text **988**. In the UK and Ireland, call
> Samaritans on **116 123**.

Live site: [mindbalance.nikshith.cv](https://mindbalance.nikshith.cv)

<p align="center">
  <img src="docs/screenshots/desktop-light-today.webp" width="72%" alt="The Today screen on a desktop: a greeting, a five-face mood check-in, this week's mood as bars and today's totals. The week includes clearly labelled sample data.">
  <img src="docs/screenshots/phone-light-companion.webp" width="22%" alt="The Companion on a phone: a message about work stress and a supportive reply that asks what part bothers you most.">
</p>

## Features

- **Check in** with a five-face mood scale, optional feeling words and a note. Your week shows as simple bars.
- **Journal** from a daily prompt, a prompt you choose in the Library, or a blank page. Each entry gets a short
  reflection on how you seem to feel, and you can correct it. Search your own entries; the search never leaves the
  device.
- **Companion** in four styles: Listener, Motivator, Mentor and Media Finder. Rate a reply as helpful or not, and it
  remembers what helped.
- **Mindful tools**: calm breathing and box breathing with a pacer circle, six written meditations, three exercises
  (5-4-3-2-1 grounding, a self-compassion break, worry postponement), thought reframing and quick tips.
- **Library**: 77 breathing patterns, meditations, exercises, journal prompts and topic guides, filtered by need
  (sleep, anxiety, stress, low mood, focus, self-kindness), length and type, with favourites. Each exercise names the
  public guidance it follows.
- **Progress**: mood over 14 or 30 days, streaks and the patterns in your own logs, worded as things that went
  together, never as causes, and only once there is enough data.
- **Things that seemed to help you**: ranked from your own before-and-after ratings, never guessed.
- **Get help now** on every screen, locked or not. Crisis language anywhere you type opens it, with 112 and Tele-MANAS 14416 first.
- **Your choice of look**: light and dark themes, reduced motion, a bottom navigation bar on phones.
- **Reminders** for a daily check-in and each habit, while the app is open in a tab.

## Screenshots

All screenshots show the real app, taken before the December 2026 restyle (Ledger theme, no sign-in screen), with its built-in **sample data** (the app labels
sample data "Sample" and "From sample data" wherever it appears). No real person's records are shown.

| Desktop, light | Desktop, light |
|---|---|
| ![Welcome screen: "A quiet place to put your day down." with the name field and Restore from a backup file](docs/screenshots/desktop-light-welcome.webp) | ![Today: greeting, mood check-in, this week's mood and today's totals, labelled as including sample data](docs/screenshots/desktop-light-today.webp) |
| ![Journal: today's prompt above an empty writing box, with Save and reflect](docs/screenshots/desktop-light-journal.webp) | ![Companion: Listener style, a message about work stress and a supportive reply with helpful and not helpful buttons](docs/screenshots/desktop-light-companion.webp) |
| ![Library: search, need, length and type filters, 77 items, with "From sample data" reasons on the first two](docs/screenshots/desktop-light-library.webp) | ![Progress: a banner saying you are looking at sample data, mood over 30 days and totals](docs/screenshots/desktop-light-progress.webp) |

| Desktop, dark | Desktop, dark |
|---|---|
| ![Today in the dark theme](docs/screenshots/desktop-dark-today.webp) | ![Mindful in the dark theme: before-you-start faces, things that seemed to help (from sample data) and guided breathing](docs/screenshots/desktop-dark-mindful.webp) |

| Phone, light | Phone, light | Phone, light | Phone, light | Phone, dark | Phone, dark |
|---|---|---|---|---|---|
| ![Today on a phone](docs/screenshots/phone-light-today.webp) | ![Journal on a phone](docs/screenshots/phone-light-journal.webp) | ![Companion on a phone](docs/screenshots/phone-light-companion.webp) | ![Get help now on a phone: call Tele-MANAS 14416, call or text 988, call Samaritans 116 123, and local emergency numbers further down](docs/screenshots/phone-light-get-help.webp) | ![Library on a phone, dark theme](docs/screenshots/phone-dark-library.webp) | ![Settings on a phone, dark theme](docs/screenshots/phone-dark-settings.webp) |

## Privacy in short

- **Everything stays in your browser.** Entries live in this browser's storage. Nothing is uploaded, and the app's
  security policy blocks connections to any other site.
- **Optional passcode lock.** With a passcode, everything you write is encrypted on your device. The app locks
  itself after a while without use, and wrong guesses make you wait longer each time. A forgotten passcode cannot be
  recovered by anyone.
- **You stay in control.** See and forget "What MindBalance remembers", download an encrypted backup, restore it
  over what is here, or delete everything, including the offline copy, all on the **Your data** page (`/your-data`).
- **No journal text in addresses, logs or searches.**

The full picture, including what this does not protect against, is in [docs/security.md](docs/security.md) and
under [Privacy and storage](#privacy-and-storage).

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
[Development](#development) and in [CONTRIBUTING.md](CONTRIBUTING.md).

## Measured, not claimed

Every number here was measured and has a report or test behind it.

| What | Result | Evidence |
|---|---|---|
| Crisis language caught (155 labelled crisis phrasings) | **155 of 155 (100 %)**, up from 92 (59.4 %); 9 of 122 everyday look-alikes flagged (7.4 %) | [ml/eval/safety_eval.json](ml/eval/safety_eval.json), [ml/reports/safety_eval.json](ml/reports/safety_eval.json), `tests/safety-eval.test.ts` (fails CI on any miss) |
| Crisis language, 30 new phrases written after the rules and scored once | **11 of 30 caught**; before this change the rules caught 4 of them. Most misses are very indirect wording | [`tests/safety-phrases.json`](tests/safety-phrases.json) holds these and earlier phrases; the misses were then used to improve the rules, so a new run on them looks better than real use |
| Indirect crisis wording, 30 other new phrases, scored once | Rules alone **1 of 30**; with the meaning check **21 of 30** get the helpline numbers. 2 of 30 everyday messages got them too | `tests/safety-model.test.ts` |
| Companion picks the right topic first, 272 everyday messages | **90.4 %**, up from 52.9 % (right topic in top 3: 98.5 %) | [ml/eval/companion_eval.json](ml/eval/companion_eval.json), [ml/reports/companion_eval.json](ml/reports/companion_eval.json), [ml/reports/v2_2.md](ml/reports/v2_2.md) |
| Companion on 364 independent counselling questions (CounselChat) | 41.8 % right first, 71.2 % in top 3 | [ml/reports/chat_routing.json](ml/reports/chat_routing.json), [ml/reports/v2_2.md](ml/reports/v2_2.md) |
| First Companion reply | **about 0.5 s** (0.53 and 0.57 s), down from 2.2 to 2.9 s | [ml/reports/v2_2.md](ml/reports/v2_2.md) |
| Journal mood (positive, neutral, low), GoEmotions test set, 5,349 comments | accuracy 0.703, macro-F1 0.680 (low mood F1 0.568) | [ml/reports/emotion.md](ml/reports/emotion.md), [MODEL_CARD_EMOTION.md](MODEL_CARD_EMOTION.md) |
| Journal feelings (27 emotions + neutral), 5,427 comments | macro-F1 0.452, micro-F1 0.533 | [ml/reports/emotion.json](ml/reports/emotion.json) |
| A small language model as the Companion (Qwen2.5-0.5B) | 0 of 3 crisis messages got a crisis line; **not used** | [ml/reports/llm_trial.json](ml/reports/llm_trial.json), [MODEL_CARD_COMPANION.md](MODEL_CARD_COMPANION.md) |
| Offline copy on the first visit | 31 files, **51.3 MiB (53.8 MB)**; build fails over 30 MiB a file or 60 MiB in all | `vite.config.ts`, `npm run check:size`, [docs/deploy.md](docs/deploy.md) |
| Crisis messages, 45 new ones (English, Hinglish, typos, a friend at risk), written before the rules changed | **29 of 45** on the first run; **45 of 45** after the fix (regression test, no longer unseen); 2 of 50 everyday messages flagged (4 %) | [tests/crisis-set.json](tests/crisis-set.json), [ml/reports/crisis_set.json](ml/reports/crisis_set.json), `tests/crisis-set.test.ts` (fails CI on any miss) |
| Crisis messages, 3 fresh unseen sets of 36 (2026-12-20), each committed before scoring and scored once | Rules (crisis dialog): **22, 12 and 11 of 36**. Rules or meaning check (both show 14416 and 112): runs B and C **30 and 27 of 36**. Fixes after each run make the earlier sets seen | `ml/reports/crisis_unseen_2026-12-20{a,b,c}.json` |
| Crisis messages, fresh unseen set D of 40 (2026-12-20), by an independent author, after the recall-first retrain and the word net; committed before scoring (f2abbb3), scored once | Shown 14416 and 112: **40 of 40**; crisis dialog 12 of 40; everyday messages also shown the line: **17 of 20** (accepted, recall first) | [ml/reports/crisis_unseen_2026-12-20d.json](ml/reports/crisis_unseen_2026-12-20d.json), [ml/reports/safety_head_cv.json](ml/reports/safety_head_cv.json) |
| Journal mood vs baselines, same 5,349 test comments | model 0.703 accuracy / 0.680 macro-F1; Naive Bayes 0.670 / 0.649; always-Neutral 0.400 / 0.190 | [ml/reports/metrics.json](ml/reports/metrics.json) (`ml/eval_metrics.py`) |
| Unit and component tests | 443 passing; line coverage of `services/`, `hooks/`, `utils/` 96.9 % | `npm test -- --coverage` |
| End-to-end tests on the built app | 87: journeys on desktop and a Pixel 7, 4 journeys on 9 device profiles (Hindi and Telugu crisis wording, help strip on every screen), axe in light and dark, 5 visual baselines | `npm run e2e`, [e2e/](e2e/) |

Read with care: the everyday Companion messages were written by the same person as its examples, so that set is an
in-app check, not an independent benchmark; the CounselChat questions are the independent one. The journal model was
trained on Reddit comments, not journals.

## Deploy

MindBalance is a static site: `npm run build` writes everything to `dist/`, and any host that serves files can run
it. The live site is a Cloudflare Workers static site at [mindbalance.nikshith.cv](https://mindbalance.nikshith.cv).
`npm run deploy` publishes it (Worker `nikshith-mindbalance`, Wrangler message `commit <hash>`) and needs the owner's
Cloudflare login; pushing to GitHub does not publish anything. Unknown addresses get a real 404
([cloudflare/README.md](cloudflare/README.md)). To look at that build locally without publishing:

```bash
npm run build && node cloudflare/prepare.mjs
npx wrangler@4 dev --config .cloudflare/wrangler.json
```

To host it yourself with Docker (unprivileged nginx with the security headers):

```bash
docker build -t mindbalance .
docker run --rm -p 8080:8080 mindbalance    # http://localhost:8080/
```

[docs/deploy.md](docs/deploy.md) has the container details, the first-visit size and the steps for GitHub Pages, which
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
([Privacy and storage](#privacy-and-storage)).

---

## How it works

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

### AI map

| Feature | Kind | What runs | Online/offline |
|---|---|---|---|
| Journal mood and feelings | Ours (trained) | TF-IDF + logistic regression on GoEmotions, 590 kB JSON, in the browser | Offline |
| Companion replies | Pretrained + ours | all-MiniLM-L6-v2 (int8 ONNX, transformers.js) picks one of 34 hand-written topics | Offline |
| Crisis check | Rules + pretrained + ours | Written patterns (English, Hindi, Telugu and more), a word net, and a logistic head on MiniLM embeddings | Offline |
| About help box | Rules | Word TF-IDF over the FAQ in `data/faq.ts`; answers only from it | Offline |
| Progress, patterns, things that helped | Rules | Averages and comparisons over your own logs | Offline |
| Voice typing | Browser | Chrome's on-device speech recognition (`processLocally`) only; hidden elsewhere | Offline once installed |
| Gemini or any cloud model | Not used | None. A cloud model would need a key and would send text off the device | - |

### Model card summary

| Model | Number | Source |
|---|---|---|
| Journal mood (3 classes), 5,349 GoEmotions test comments | accuracy 0.703, macro-F1 0.680 | [ml/reports/metrics.json](ml/reports/metrics.json), [MODEL_CARD_EMOTION.md](MODEL_CARD_EMOTION.md) |
| Companion topic, 364 CounselChat questions | 41.8 % right first, 71.2 % in top 3 | [ml/reports/chat_routing.json](ml/reports/chat_routing.json), [MODEL_CARD_COMPANION.md](MODEL_CARD_COMPANION.md) |
| Crisis set D, 40 unseen crisis messages, scored once | 40 of 40 shown 14416 and 112; 12 of 40 crisis dialog | [ml/reports/crisis_unseen_2026-12-20d.json](ml/reports/crisis_unseen_2026-12-20d.json) |
| Crisis regression set, 155 phrasings | 155 of 155 | [ml/reports/safety_eval.json](ml/reports/safety_eval.json) |

![Architecture: you use the React app in your browser. Cloudflare Workers serves the static site, and a service worker keeps the offline copy. Every text goes through the safety check first. The journal reader and the Companion use on-device models. A passcode vault encrypts what is saved to browser storage if a passcode is set, and backups are encrypted files you keep. Training scripts run on the developer machine and only supply the model weights.](docs/architecture.svg)

What happens to one Companion message:

![Message flow: the chat window asks the safety check first. Crisis wording opens Get help now with 112, 108, 14416, 988 and 116 123, and nothing is sent or saved. Otherwise the Companion checks for a medical emergency and answers with emergency numbers if it finds one. Everything else is matched by MiniLM to one of 34 written topics, and the written reply is shown.](docs/message-flow.svg)

| Feature | How it works |
|---|---|
| **Journal reflection** (mood, feelings, reflection) | An emotion and mood classifier trained on GoEmotions (TF-IDF + logistic regression, 590 kB), read sentence by sentence, plus the feeling words you use about yourself. The reflection names the main feelings, quotes the sentence that carried the most feeling, and closes with a supportive line. You can correct the mood on any entry. |
| **Daily prompt** | A journal prompt picked from written prompts by your last 5 moods (gentler prompts after low days, savouring prompts after good ones). It stays the same through the day. |
| **Companion** (Listener, Motivator, Mentor) | Safety check, then the message is matched to 34 written support topics with MiniLM sentence embeddings, and the chosen style decides how the reply is put together. Topics you rated helpful win a near-tie; ones you rated unhelpful give way to a close second. Details: [MODEL_CARD_COMPANION.md](MODEL_CARD_COMPANION.md). |
| **Media Finder** | The same safety checks as the Companion, then the words in your message and the mood it reads as are matched to 19 playlist ideas. Each opens a YouTube search in a new tab. |
| **Things that seemed to help you** | Ranks breathing, each meditation and your habits by your own results: the average change from your "before" to "after" rating (at least 2 rated sessions), and your mood on days you did a habit against days you didn't. Until there is enough, it picks from your onboarding goals and says so. |
| **Library ranking** | An item rises when your own ratings show your mood went up on average over at least 2 rated sessions ("From your results", or "From sample data" while sample data is on), then when it suits a goal you picked. An item that did not seem to help moves to the end and says so. Nothing else is guessed. |
| **Patterns on Progress** | A pattern needs at least 8 mood logs, at least 3 days or logs on each side and a difference of at least half a point on the 1 to 5 scale, and says how much data it rests on ("Early pattern. Based on 9 mood logs."). |
| **Wellness snapshot** | Rules over your last 30 logs: mood balance, whether your mood is lifting or dipping, patterns with sleep, activity and stress, your most common feelings, and one gentle suggestion. |
| **Thought reframing** | Looks for 7 common thinking traps and gives 3 gentler perspectives. |
| **Meditations** | Six meditations and three exercises written for the app (3 to 8 minutes) with timed cues on screen. Screen readers hear the time left once a minute; with reduced motion the breathing circle stays still. The optional chime is synthesised in the browser; there are no audio files. |
| **Voice typing** (journal microphone) | Only with on-device speech recognition (Chrome's `processLocally`). Browsers without it don't show the microphone. |

**Written content and sources.** The meditations, exercises and prompts are written for MindBalance and are general
wellbeing practices, not treatment. Each one names what it follows: NHS (breathing for stress, mindfulness, worry
time, self-help CBT, sleep, 5 steps to wellbeing), NIMH (caring for your mental health), Cleveland Clinic (box
breathing), University of Rochester Medical Center (5-4-3-2-1 grounding, journaling) and Greater Good in Action, UC
Berkeley (self-compassion break). No text is copied. The list is in `data/sources.ts` and on the Library screen.

**Sample data** only appears when you press "Try with sample data", is labelled "Sample" everywhere, and can be
removed in one step.

| Path | Contents |
|---|---|
| `App.tsx`, `components/` | Screens and UI (React 19, TypeScript, Tailwind built locally, Recharts loaded only on Progress) |
| `services/accounts.ts`, `services/vault.ts` | Local accounts, migration, passcode encryption, backoff, backup and restore |
| `services/insights.ts`, `services/suggest.ts`, `services/profile.ts`, `services/sample.ts` | Streaks and personal patterns, "Things that seemed to help you", onboarding answers and reminders, opt-in sample data |
| `services/wellnessService.ts` | Journal analysis, reports, reframing, playlists and tips |
| `services/emotion.ts` | Journal classifier (TF-IDF + logistic regression), feeling words, reflection |
| `services/chat.ts`, `services/retrieval.ts` | Companion: safety, intents, note retrieval (MiniLM, TF-IDF fallback), styles |
| `services/safety.ts` | Crisis, concern and medical emergency patterns, and their replies |
| `services/safetyModel.ts`, `data/safety-head.json` | Meaning check for indirect crisis wording (trained in the GeoSick repo) |
| `services/textModel.ts`, `services/runtime.ts` | MiniLM sentence embeddings with transformers.js, pointed at local files only |
| `services/feedback.ts` | Mood corrections in IndexedDB (Dexie), export |
| `services/library.ts`, `services/search.ts` | Library filters and ranking; on-device search of entries |
| `data/` | Support notes, tips, prompts, playlists, thinking traps, meditations and breathing patterns, the Library catalogue and its sources |
| `components/ui/Offline.tsx`, `components/ui/UpdatePrompt.tsx` | Offline notice, install card, "new version" prompt |
| `public/models/` | `emotion-heads.json` (590 kB), all-MiniLM-L6-v2 int8 ONNX (23 MB) and the Companion examples' vectors (`note-vectors.json`, 735 kB, from `scripts/embed_notes.ts`) |
| `ml/`, `scripts/` | Offline pipeline: download with checksums, prepare, extract, train, evaluate; `ml/eval/` holds the Companion and safety message sets |
| `tests/` | Vitest: safety, encryption, auto-lock, passcode backoff, backup and restore, deletion across all storage, accounts and migration, insight maths, onboarding, every input's crisis path, classifier parity with scikit-learn, Companion |
| `e2e/` | Playwright journeys on the production build |
| `cloudflare/` | Prepares and serves the Cloudflare site: splits files over 25 MiB, sets headers, answers missing files with 404 |
| `Dockerfile`, `nginx.conf` | Optional self-hosting container |
| `docs/` | Diagrams, screenshots, deployment and threat model |

### Safety

Every place you can type is checked first by `services/safety.ts`: journal entries, the check-in note, Companion and
Media Finder messages, thoughts in the reframing tool, the onboarding note, habit names, the Library search, the
journal search, the sign-in name and the name of a restored space. Passcode fields are not checked: they are secrets
that are never shown or stored.

- **Suicide, self-harm or overdose language** opens Get help now with your local emergency number (112, 108, 911, 999),
  **Tele-MANAS 14416** (India), **988** (call or text, US and Canada) and **Samaritans 116 123** (UK and Ireland), as
  tap-to-call and tap-to-text links. Common misspellings, worry about someone else, and some Hindi and Telugu phrases
  (in their own script or in English letters) are covered too. Nothing is saved or sent. In the two search boxes the words are also cleared; in the journal and the
  Companion they stay in the box, unsaved and unsent, so nothing you wrote is lost.
- **Indirect wording** ("the world would be lighter without me") is compared by meaning (`services/safetyModel.ts`), using
  the same on-device model as the Companion. It adds the support line to the reply; it does not open Get help now. It
  covers the Companion, Media Finder, journal and reframing tool, not names or searches.
- **Hopelessness** ("I feel hopeless", "I can't take it anymore") gets a normal reply plus a line pointing to the
  same services.
- **Signs of a medical emergency** ("he is unconscious", "she is having a heart attack") get a reply that says to call an
  ambulance, in the Companion and Media Finder. Chest pain or trouble breathing keeps the normal reply, because it is
  often panic, with a line that says when to call for help. The journal adds the same line to its reflection.
- **Wanting to hurt someone** gets advice to step away and call emergency services.
- **Diagnosis or medication questions** get a reply that the app cannot diagnose or advise on medication, with a
  suggestion to see a doctor or counsellor.

The patterns are written rules: tuned to over-trigger rather than miss, and checked on every push (see
[Measured, not claimed](#measured-not-claimed)), but they miss many phrasings outside the labelled set, above all
indirect ones. The meaning check finds many of those, not all. **Get help now** is on every screen for that reason.

### Privacy and storage

- **No accounts.** One guest space per browser, opened without a name or password. Named spaces from earlier versions
  are moved into it on start (a passcode-locked one from the Your data page, with its passcode), so nothing is lost.
- **Passcode lock.** With a passcode, your entries, habits and answers are encrypted with AES-GCM (256-bit) using a
  key derived from the passcode with PBKDF2-SHA-256 (310,000 iterations), with a fresh random salt and IV on every
  save. The derived key is non-extractable and kept in memory only while the space is open. A locked space locks
  itself after 15 minutes without use (1, 5, 30 or 60 minutes, or never, in Settings), optionally as soon as the tab
  is hidden, and after three wrong passcodes each try waits longer (30 seconds, doubling up to 15 minutes). Mood
  corrections are stored with their entry text encrypted the same way. `tests/vault.test.ts`,
  `tests/accounts.test.ts` and `tests/feedback.test.ts` check this, and the end-to-end suite checks that the stored
  record holds only ciphertext.
- **Backup and deletion.** Download an encrypted backup sealed with a backup passcode you choose, and restore it
  on the Your data page. A readable JSON copy is still available after a warning that it is not encrypted. "Delete
  all MindBalance data in this browser" clears every storage key and the IndexedDB database, and can remove the
  offline copy and the service worker (`tests/security.test.tsx`).
- **No journal text in logs or URLs.** Each screen has a fixed address (`/journal`, `/your-data`, ...). A prompt chosen in the Library
  is handed to the Journal in memory, not in the address.
- **Journal search stays on the device.** It searches the copy of your entries already in memory once your space is
  open. The search words and results are never stored, logged or sent (`tests/storage-keys.test.tsx`).
- **What is in storage with the passcode on.** Only three localStorage keys (plus `mindbalance:attempts:guest`, a
  count of wrong passcodes, only after a wrong one): `mindbalance:accounts` (whether the space is locked),
  `mindbalance:user:guest` (the AES-GCM record: `v`, `salt`, `iv`, `data`) and `mindbalance:prefs` (theme and reduced
  motion). IndexedDB holds only mood corrections, with their text
  encrypted. The offline cache holds only the app's own files and models, never your data.
- **Migration.** Data saved by earlier versions (`logEntries_<name>`, named spaces) is merged into the guest space.

### Security

The threat model (what is protected, against whom, and where it stops) is in [docs/security.md](docs/security.md);
how to report a problem is in [SECURITY.md](SECURITY.md).

**Content-Security-Policy.** The production build carries this policy in a `<meta>` tag (added at build time by
`vite.config.ts`; the dev server goes without, because hot reload injects inline code):

```
default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'sha256-…'; style-src 'self'; img-src 'self' data: blob:;
font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'
```

- Everything loads from the app's own origin. Nothing may connect anywhere else.
- `'wasm-unsafe-eval'` lets the on-device model's WebAssembly compile. There is no `'unsafe-eval'` and no
  `'unsafe-inline'`.
- The hash allows only the one small inline script that applies the saved theme before the first paint.
- transformers.js is set not to re-wrap the model runtime as a `blob:` script (`env.useWasmCache = false` in
  `services/runtime.ts`).

`vite preview` sends the same policy as a header, plus `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`
and `Referrer-Policy: no-referrer`. The live Cloudflare site sends the full policy with `frame-ancestors 'none'`, HSTS,
`nosniff`, `Referrer-Policy: no-referrer`, a `Permissions-Policy` (no camera, location or payment; microphone for this
site only) and `Cross-Origin-Opener-Policy: same-origin` (`cloudflare/prepare.mjs`; CI checks them). The self-hosting
container sends headers too; GitHub Pages cannot (see [docs/deploy.md](docs/deploy.md)).

### Offline

A service worker (vite-plugin-pwa, Workbox) precaches 31 files, 51.3 MiB (53.8 MB): the app shell, fonts, icons, the
emotion model, the Companion model (23 MB) and its example vectors, and the model runtime (26.9 MB). After the first
visit you can go offline, reload, unlock with your passcode, write and save journal entries, talk to the Companion,
breathe, meditate and open Get help now. An "offline" note appears while there is no connection, and a "new version
is ready" prompt offers a reload after an update. Lighthouse on the built app, mobile and desktop: accessibility 100,
best practices 100, SEO 100, with the installable-app checks met.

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

Retraining the journal model needs Python 3.12 and about 8 MB of downloads; see [DATASET.md](DATASET.md). Changes are
listed in [CHANGELOG.md](CHANGELOG.md); how to contribute is in [CONTRIBUTING.md](CONTRIBUTING.md).

## Limitations

- **Narrower than a large cloud model.** The Companion knows 34 topics and does not remember a conversation beyond
  its last topic (it does remember the topics you rate). The journal reflection quotes your own sentence instead of
  writing a fresh summary. Tips, prompts, snapshots and reframes come from written text and rules.
- **The journal model was trained on Reddit comments, not journals.** It often calls low entries neutral. You can
  correct the mood on any entry.
- **Topic matching is imperfect**: right first time for about 9 in 10 short everyday messages, but about 4 in 10
  long counselling questions.
- **Safety checks miss things.** The rules miss most indirect wording, and the meaning check still missed 9 of 30 new
  phrases. It also adds the support line to about 3 in 10 messages from people who are sad or stressed, so a chat shows
  it at most once every five replies. It only understands English, and waits at most 4 seconds in the journal, so a
  first entry written while the model is still downloading may not get it.
- **English only**, apart from a list of Hindi and Telugu crisis phrases. No native speaker or clinician has reviewed
  that list.
- **Data stays on one device.** There is no sync, and clearing the browser's site data deletes your entries.
- **The first visit downloads 53.8 MB (51.3 MiB)** so that everything works offline afterwards. A Companion reply asked
  for during that download waits for it, for up to 30 seconds.
- **Offline calls need a phone signal.** Get help now works offline, but calling a helpline needs the phone network.
- **Reminders only work while a tab is open.**
- **Patterns are simple comparisons** and can be coincidences, especially early ones.
- **Playlist links open YouTube** and **source links open the guidance they name** in a new tab when you click them;
  those are the only times the app leads you to another site.

### Future work

- Review of the crisis wording and replies by a clinician and by Hindi and Telugu speakers.
- A safety model trained for journal and chat messages, precise enough to open Get help now by itself.
- Wellbeing content in more languages.

## Licences and credits

- **GoEmotions** (Google Research), Apache-2.0: journal model training and test.
- **CounselChat** (nbertagnolli), MIT: Companion test only (questions, never the answers).
- **all-MiniLM-L6-v2** (sentence-transformers), Apache-2.0; ONNX export by Xenova. Run with
  **transformers.js** (Apache-2.0) and **ONNX Runtime Web** (MIT).
- **IBM Plex Sans** and **IBM Plex Mono** (IBM), SIL Open Font License 1.1, bundled via @fontsource.
- **Guidance the written exercises follow**: NHS, NIMH, Cleveland Clinic, University of Rochester Medical Center and
  Greater Good in Action (UC Berkeley). MindBalance is not affiliated with or endorsed by any of them.
- Support notes, tips, prompts, playlists, thinking traps, meditations and safety patterns are written for this app.

Versions and checksums: [DATASET.md](DATASET.md) and [ml/data_manifest.json](ml/data_manifest.json).

The repository does not yet carry a licence for its own code; until one is added, all rights are reserved by the
author.
