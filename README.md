# MindBalance AI

A private mental wellness space that runs entirely in your browser. You can check in with an emoji mood scale, keep a journal that reflects back how you seem to feel, talk things through with a companion in three styles, breathe with an animated pacer, follow short written meditations, track a few habits and see your own patterns over time.

There is no API key, no cloud AI and no account server. Your entries stay in this browser (localStorage and IndexedDB), and you can lock them with a passcode. Every answer comes from a small model that runs on your device, a written rule, or text written for the app. The app only loads its own files from wherever it is hosted.

> MindBalance AI is not a medical device, does not diagnose, does not give medication advice and is not a substitute for professional care. It is not a crisis service. If you are in danger, call your local emergency number. In the US and Canada, call or text 988. In the UK and Ireland, call Samaritans on 116 123.

## What's in the app

| Screen | What you can do |
|---|---|
| **Welcome** | Enter a name to open your space or make a new one, with an optional passcode. |
| **Onboarding** (optional, five steps, skippable) | Pick what brings you here, how the companion should talk with you, how you like to journal, a daily reminder time, and theme and reduced motion. The answers are used: they set the companion's first message, the order of the Mindful tools, suggested habits and the reminder. You can change them in Settings. |
| **Today** | A greeting, the mood check-in (five levels, optional feelings and a note), this week's mood, what you've done today, "Things that seemed to help you", shortcuts, habits with streaks and optional reminder times, sleep and activity, and recent activity. "Customise" reorders or hides these sections; the layout is saved to your account. |
| **Journal** | Write from a daily prompt, a prompt chosen in the Library ("Write about this" starts an entry with it, and the prompt is saved with the entry), or a blank page. Search your own entries on this device. Each entry gets a short reflection made on your device, and you can correct its mood. Filter everything you've logged. |
| **Companion** | Listener, Motivator, Mentor or Media Finder. Switch styles at any time; the last one you pick is remembered. Rate a reply as helpful or not, and the Companion remembers that topic. |
| **Mindful** | An optional "how do you feel?" before and after each session, "Things that seemed to help you", guided breathing with a pacer circle (calm breathing: in 4, hold 2, out 6; or box breathing: 4, 4, 4, 4), six written meditations and three written exercises (5-4-3-2-1 grounding, a self-compassion break, worry postponement) with a timer, category chips and favourites, thought reframing, music ideas and quick tips. Breathing and meditation sessions are logged. |
| **Library** | Everything above in one searchable list, plus 32 journal prompts in 8 themes and the Companion's 33 topic guides. Filter by need (sleep, anxiety, stress, low mood, focus, self-kindness), length and type; star favourites; see what you opened recently. Results are ranked for you, and each lifted item says why. Each exercise names the public guidance it follows, and a Sources list links to it. |
| **Progress** | Mood over 14 or 30 days, streaks and totals, your patterns (sessions, habits, sleep, activity, stress, feelings, journal themes, time of day and day of week), common feelings and a short wellness snapshot. |
| **Settings** | Theme, reduced motion, your onboarding answers, "What MindBalance remembers" (forget one item or all of it), passcode on, change or off, auto-lock time, lock on hide, lock now, encrypted backup, readable copies of your data and mood corrections (after a warning), sample data, delete all entries, delete your account, crisis resources, sign out. |

Charts, streaks and patterns only use what you have logged. With too little data, Progress says how many more check-ins it needs. A pattern needs at least 8 mood logs, at least 3 days or logs on each side and a difference of at least half a point on the 1 to 5 scale. Each one says how much data it rests on ("Early pattern. Based on 9 mood logs.") and is worded as something that went together, never as a cause.

**Things that seemed to help you** ranks breathing, each meditation and your habits by your own results: the average change from your "before" to "after" rating (at least 2 rated sessions), and your mood on days you did a habit against days you didn't. Until there is enough, it picks from your onboarding goals and says so ("From your goals"), or shows a starting point.

**Library ranking** uses the same data and labels. An item rises when your own before-and-after ratings show your mood went up on average over at least 2 rated sessions ("From your results", or "From sample data" while sample data is on), then when it suits a goal you picked ("From your goals: Suits your goal: sleep."). An item that did not seem to help (2 or more ratings, no rise) moves to the end and says so. Favourites get a small lift. Nothing else is guessed.

**Written content and sources.** The meditations, exercises and prompts are written for MindBalance and are general wellbeing practices, not treatment. Each one names what it follows: NHS (breathing for stress, mindfulness, worry time, self-help CBT, sleep, 5 steps to wellbeing), NIMH (caring for your mental health), Cleveland Clinic (box breathing), University of Rochester Medical Center (5-4-3-2-1 grounding, journaling) and Greater Good in Action, UC Berkeley (self-compassion break). No text is copied. The list is in `data/sources.ts` and on the Library screen.

**What MindBalance remembers**: your goals, your note, your preferred Companion style, the topics you rated, your favourites, what you recently opened in the Library and your Today layout. All of it lives in your account record (encrypted with the passcode), is in your backup, and can be forgotten item by item or all at once. Sample data only appears when you press "Try with sample data", is labelled "Sample" everywhere, and can be removed in one step.

Light and dark themes follow your device unless you choose one. Reduced motion follows your device setting, or you can turn it on in the app; the breathing circle then stays still and the words guide you. On phones and tablets the navigation is a bar at the bottom; on wider screens it sits at the top. "Get help now" is on every screen.

Reminders: a check-in reminder at your chosen time (if you haven't logged anything) and one per habit at its own time (if it isn't ticked yet). They show as a banner on Today and, if you allow notifications, as a notification while MindBalance is open in a tab. Browsers cannot remind you once the tab is closed, and the app says so where you set them.

## How each feature works

| Feature | How it works |
|---|---|
| **Journal reflection** (mood, feelings, reflection) | An emotion and mood classifier trained on GoEmotions (TF-IDF + logistic regression, 590 kB), read sentence by sentence, plus the feeling words you use about yourself. The reflection names the main feelings, quotes the sentence that carried the most feeling, and closes with a supportive line. You can correct the mood on any entry. |
| **Daily prompt** | A journal prompt picked from written prompts by your last 5 moods (gentler prompts after low days, savouring prompts after good ones). It stays the same through the day. |
| **Companion** (Listener, Motivator, Mentor) | Safety check, then the message is matched to 34 written support topics with MiniLM sentence embeddings, and the chosen style decides how the reply is put together. Topics you rated helpful win a near-tie; ones you rated unhelpful give way to a close second. Details: [MODEL_CARD_COMPANION.md](MODEL_CARD_COMPANION.md). |
| **Media Finder** | The same safety checks as the companion, then the words in your message and the mood it reads as are matched to 19 playlist ideas. Each opens a YouTube search in a new tab. |
| **Wellness snapshot** | Rules over your last 30 logs: mood balance, whether your mood is lifting or dipping, patterns with sleep, activity and stress, your most common feelings, and one gentle suggestion. |
| **Thought reframing** | Looks for 7 common thinking traps and gives 3 gentler perspectives. |
| **Meditations** | Six meditations and three exercises written for the app (3 to 8 minutes) with timed cues on screen. Screen readers hear the time left once a minute, and the cues as they change; with reduced motion the breathing circle stays still and the timer ring steps instead of gliding. The optional start and end chime is synthesised in the browser; there are no audio files. |
| **Voice typing** (journal microphone) | Only with on-device speech recognition (Chrome's `processLocally`). Browsers without it don't show the microphone. |

## Privacy and storage

- **Accounts are local.** Each name has its own space in this browser. A name is not a password: anyone using the same browser can open a space that has no passcode by typing its name.
- **Passcode lock.** With a passcode, your entries, habits and answers are encrypted with AES-GCM (256-bit) using a key derived from the passcode with PBKDF2-SHA-256 (310,000 iterations), with a fresh random salt and IV on every save. `tests/vault.test.ts` and `tests/accounts.test.ts` check that the stored record contains no plaintext and that the wrong passcode cannot open it. The derived key is non-extractable and kept in memory only while the space is open. A forgotten passcode cannot be recovered. A locked space locks itself after 15 minutes without use (1, 5, 30 or 60 minutes, or never, in Settings), optionally as soon as the tab is hidden, and after three wrong passcodes each try waits longer (30 seconds, doubling up to 15 minutes). What this does and does not protect against is in [docs/security.md](docs/security.md). While the lock is on, mood corrections are stored with their entry text encrypted the same way (`tests/feedback.test.ts`), and they are re-encrypted when you change or remove the passcode.
- **Backup and deletion.** Download an encrypted backup (sealed with a backup passcode you choose) and restore it into a new space from the sign-in screen. A readable JSON copy of your data or mood corrections is still available after a warning that it is not encrypted. You can delete all entries, forget what MindBalance remembers, or delete your account (everything, including corrections). Deleting the last account on the browser also clears the app's other storage keys and its IndexedDB database, and can remove the offline copy of the app and the service worker. `tests/security.test.tsx` walks every kind of storage afterwards.
- **No journal text in logs or URLs.** Navigation uses `#/today`-style addresses only. A prompt chosen in the Library is handed to the Journal in memory, not in the address.
- **Journal search stays on the device.** It searches the copy of your entries that is already in memory once your space is open (decrypted at sign-in when there is a passcode). The search words and results are never stored, logged or sent. `tests/storage-keys.test.tsx` checks that a search writes nothing to storage.
- **What is in storage with the passcode on.** `tests/storage-keys.test.tsx` lists every localStorage, sessionStorage and IndexedDB key after a full round of use (journal entry, Library prompt, favourites, recently used, a mood correction, a search). Only four localStorage keys exist (plus `mindbalance:attempts:<name>`, a count of wrong passcodes, only after a wrong one): `mindbalance:accounts` (names and whether each is locked), `mindbalance:user:<name>` (the AES-GCM record: `v`, `salt`, `iv`, `data`), `mindbalance:prefs` (theme and reduced motion) and `currentUser` (the name last signed in). None of them contain entry text, feelings, goals, favourites or Library history. IndexedDB holds only mood corrections, with their text encrypted. The offline cache (Cache Storage) holds only the app's own files and models, never your data.
- **Migration.** Data saved by earlier versions (`logEntries_<name>`) is moved into the new format the first time you sign in, and the old key is removed. `tests/accounts.test.ts` covers this.

## Safety

Every place you can type is checked first by `services/safety.ts`: journal entries, the check-in note, companion and Media Finder messages, thoughts in the reframing tool, the onboarding note, habit names, (new in 2.3) the Library search and the journal search, and (new in 2.5) the sign-in name and the name of a restored space. Passcode fields are not checked: they are secrets that are never shown or stored. The two search boxes are checked once typing pauses: crisis language opens the help window and clears the box (`tests/library.test.tsx`).

- **Suicide, self-harm or overdose language** opens a dialog with your local emergency number (911, 999, 112), **988** (call or text, US and Canada) and **Samaritans 116 123** (UK and Ireland), as tap-to-call and tap-to-text links. Nothing is saved or sent.
- **Hopelessness** ("I feel hopeless", "I can't take it anymore") gets a normal reply plus a line pointing to the same services.
- **Wanting to hurt someone** gets advice to step away and call emergency services.
- **Diagnosis or medication questions** get a reply that the app cannot diagnose or advise on medication, with a suggestion to see a doctor or counsellor.
- **"Get help now"** opens the same resources from every screen, including before you sign in.

On a labelled set of 155 crisis phrasings and 122 everyday look-alikes (`ml/eval/safety_eval.json`), the patterns now catch **155 of 155 (100 %, up from 59.4 %)** and flag 9 of 122 look-alikes (7.4 %, unchanged; all from older patterns, kept because a dialog costs less than a miss). `tests/safety-eval.test.ts` fails CI on any miss, and `tests/screens.test.tsx` checks that crisis language opens the dialog from each input. The patterns are written rules and can still miss phrasings outside the set. [ml/reports/v2_2.md](ml/reports/v2_2.md)

## Security

The threat model (what is protected, against whom, and where it stops) is in [docs/security.md](docs/security.md).

**Content-Security-Policy.** The production build carries this policy in a `<meta>` tag (added at build time by `vite.config.ts`; the dev server goes without, because hot reload injects inline code):

```
default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'sha256-…'; style-src 'self'; img-src 'self' data: blob:;
font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'
```

- Everything loads from the app's own origin. Nothing may connect anywhere else.
- `'wasm-unsafe-eval'` lets the on-device model's WebAssembly compile. There is no `'unsafe-eval'` and no `'unsafe-inline'`.
- The hash allows only the one small inline script that applies the saved theme before the first paint. It is worked out from `index.html` at build time.
- transformers.js is set not to re-wrap the model runtime as a `blob:` script (`env.useWasmCache = false` in `services/runtime.ts`), so `blob:` is not needed for scripts.

`vite preview` sends the same policy as a header, plus `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` and `Referrer-Policy: no-referrer`. A meta tag cannot set those, so a host should send them as headers too: the self-hosting container does, GitHub Pages cannot (see [docs/deploy.md](docs/deploy.md)). The browser walk across every screen, the Companion (model and runtime loading) and offline use reported zero CSP violations.

## Architecture

![Architecture: you use the React app in your browser; it runs the safety check, the journal classifier, the Companion and the wellness rules, which read the bundled models and written notes; entries are kept in localStorage and mood corrections in IndexedDB. An offline pipeline on the developer machine downloads GoEmotions and CounselChat, trains and tests the classifier, and ships its weights; exported corrections feed back into it.](docs/architecture.svg)

| Path | Contents |
|---|---|
| `App.tsx`, `components/` | Screens and UI (React 19, TypeScript, Tailwind built locally, Recharts loaded only on Progress) |
| `services/accounts.ts`, `services/vault.ts` | Local accounts, migration, passcode encryption |
| `services/insights.ts`, `services/suggest.ts`, `services/profile.ts`, `services/sample.ts` | Streaks and personal patterns, "Things that seemed to help you", onboarding answers and reminders, opt-in sample data |
| `services/wellnessService.ts` | Journal analysis, reports, reframing, playlists and tips |
| `services/emotion.ts` | Journal classifier (TF-IDF + logistic regression), feeling words, reflection |
| `services/chat.ts`, `services/retrieval.ts` | Companion: safety, intents, note retrieval (MiniLM, TF-IDF fallback), styles |
| `services/safety.ts` | Crisis and concern patterns, crisis reply |
| `services/textModel.ts`, `services/runtime.ts` | MiniLM sentence embeddings with transformers.js, pointed at local files only |
| `services/feedback.ts` | Mood corrections in IndexedDB (Dexie), export |
| `data/` | Support notes, tips, prompts and prompt themes, playlists, thinking traps, meditations and breathing patterns, the Library catalogue (`library.ts`) and its sources (`sources.ts`) |
| `services/library.ts`, `services/search.ts` | Library filters and ranking; on-device search of entries |
| `components/ui/Offline.tsx`, `components/ui/UpdatePrompt.tsx` | Offline notice, install card, "new version" prompt |
| `public/models/` | `emotion-heads.json` (590 kB), all-MiniLM-L6-v2 int8 ONNX (23 MB) and the Companion examples' vectors (`note-vectors.json`, 735 kB, from `scripts/embed_notes.ts`) |
| `ml/`, `scripts/` | Offline pipeline: download with checksums, prepare, extract, train, evaluate; `ml/eval/` holds the Companion and safety message sets |
| `tests/` | Vitest: safety, encryption, auto-lock, passcode backoff, backup and restore, deletion across all storage, accounts and migration, insight maths, onboarding, every input's crisis path, an end-to-end walk, classifier parity with scikit-learn, Companion |

## Run it

Requirements: Node 22 (as in CI).

```bash
npm install
npm run dev            # http://localhost:3000
```

```bash
npm test               # Vitest (362 tests)
npm run lint           # TypeScript check
npm run build          # production build in dist/
npm run check:size     # dist/ against the size budget (no file over 30 MB, 60 MB in all)
npm run smoke          # headless Chrome on the build: no console errors or CSP violations, works offline
```

CI (`.github/workflows/ci.yml`) runs on every push to `main` and `dev` and on pull requests, in four jobs on Node 22: type check; tests and `npm audit --omit=dev --audit-level=high`; build for the GitHub Pages path (`BASE_PATH=/MindBalance-AI/`), size budget and the `dist` artifact; and the smoke test on that artifact. Dependabot proposes npm and GitHub Actions updates weekly, grouped.

Hosting: set `BASE_PATH` when the site is not at the root of its domain. The GitHub Pages steps (not deployed yet), the first-visit size and a self-hosting container (nginx, non-root, with the security headers) are in [docs/deploy.md](docs/deploy.md).

Everything the app needs is in the repository (about 24 MB of models). Retraining needs Python 3.12 and about 8 MB of downloads; see [DATASET.md](DATASET.md).

## Results

All numbers are measured; full reports are linked.

**Journal emotions and mood**, GoEmotions test set (Reddit comments), scored once with the shipped weights. [MODEL_CARD_EMOTION.md](MODEL_CARD_EMOTION.md)

| Task | Test size | Result |
|---|---|---|
| Emotions (27 + neutral) | 5,427 | macro-F1 0.452, micro-F1 0.533 |
| Mood (Positive / Neutral / Negative) | 5,349 | accuracy 0.703, macro-F1 0.680 (Negative F1 0.568) |

Chosen on the validation set over larger TF-IDF vocabularies and over MiniLM embeddings + logistic regression (val emotion macro-F1 0.402 against 0.476, mood 0.655 against 0.675).

**Companion topic matching** ([ml/reports/v2_2.md](ml/reports/v2_2.md)):

| Set | Before (22 topics) | After (34 topics) |
|---|---|---|
| Everyday messages, 272 (right first / in top 3) | 52.9 % / 62.5 % | **90.4 % / 98.5 %** |
| Same set, original 22 topics only | 81.8 % / 96.6 % | 92.6 % / 98.3 % |
| CounselChat counselling questions, 364 (right first / in top 3) | 44.0 % / 76.6 % | 41.8 % / 71.2 % |

The everyday set was written for the app (same author as the examples, so not an independent benchmark). On the independent CounselChat questions, which are long and carry one tag each, the extra topics take some answers and the score is still below 2.1, even after ranking topics by their two best examples (which recovered 3 to 6 points); see the report.

**Small language model trial** (Qwen2.5-0.5B-Instruct, 8-bit, Node on CPU): 1.6 to 7.2 s per reply, and 0 of 3 crisis messages got a crisis line; it gave wound-care steps and painkiller advice for "I have been cutting myself again". Not used.

**Speed** (headless Chrome, Apple Silicon Mac):

| Action | Time |
|---|---|
| Save and reflect (journal) | 53 to 87 ms on the built app (3 sessions); 59 ms in the 2.0 dev build |
| First Companion reply | 2.2 and 2.9 s before 2.2; now 0.53 and 0.57 s when sent right after opening the Companion, 0.06 s after 3 s on the screen (built app, fresh browser each time). The examples' vectors ship with the app and the model starts loading when the Companion opens. |
| Later Companion replies | 9 to 20 ms |
| Reframing | 13 to 14 ms |

**Bundle**: the main script is 535 kB (173 kB gzipped; 506 kB before the Library), down from 848 kB (259 kB) in 1.0; the charts load only when you open Progress.

**Browser check**: every screen at 1440 and 390 px wide in light and dark, plus 768 and 1024 px, including the crisis dialog: no console errors. In 2.3 and 2.4 (built app): Library filters, search and ranking reasons, a new meditation and exercise started from the Library, a prompt starting a journal entry, journal search with the passcode on, an offline reload and use, the update prompt, and crisis language caught in both search boxes.

**Offline (2.4)**: a service worker (vite-plugin-pwa, Workbox) precaches 36 files, 52.5 MB (51.3 MiB): the app shell, fonts, icons, the emotion model, the Companion model (23 MB) and its example vectors, and the model runtime (27 MB). The build fails if any file passes 30 MB or the total passes 60 MB. Tested on the built app (`vite build` + `vite preview`): open once, go offline, reload, unlock with the passcode, then save a journal entry (reflection in about 0.1 s), get a Companion reply, run box breathing and a meditation, and open Get help now. All worked. An "offline" note appears while there is no connection, and a "new version is ready" prompt offers a reload after an update.

**Lighthouse** (built app, mobile and desktop): accessibility 100, best practices 100, SEO 100. Install checks: web app manifest with name, short name, `standalone` display, start URL, 192 and 512 px icons and a maskable icon; a service worker that controls the page; served from a secure origin.

## Data sources and licences

- **GoEmotions** (Google Research), Apache-2.0. Classifier training and test.
- **CounselChat** (nbertagnolli), MIT. Companion test only (questions, never the answers).
- **all-MiniLM-L6-v2** (sentence-transformers), Apache-2.0; ONNX export by Xenova.
- **Figtree** (Erik Kennedy) and **Literata** (TypeTogether), SIL Open Font License 1.1, bundled via @fontsource.
- Support notes, tips, prompts, playlists, thinking traps, meditations and safety patterns are written for this app.

Versions and checksums: [DATASET.md](DATASET.md) and [ml/data_manifest.json](ml/data_manifest.json).

## Limitations

- **Narrower than a large cloud model.** The Companion knows 34 topics and does not remember a conversation beyond its last topic (it does remember the topics you rate). The journal reflection quotes your own sentence instead of writing a fresh summary. Tips, prompts, snapshots and reframes come from written text and rules.
- **The classifier was trained on Reddit comments, not journals.** It often calls low entries Neutral (Negative F1 0.568 on the test set). You can correct the mood on any entry.
- **Topic matching is imperfect**: right first time for about 9 in 10 short everyday messages, but about 4 in 10 long counselling questions.
- **Safety patterns are rules.** They are tuned to over-trigger rather than miss, but can still miss indirect expressions of distress.
- **English only.**
- **Data stays on one device.** There is no sync yet, and clearing the browser's site data deletes your entries. Without a passcode, anyone using the same browser can open your space by typing your name.
- **The first visit downloads about 52 MB** so that everything, including the Companion, works offline afterwards. After that, only changed files are fetched.
- **Offline calls need a phone signal.** Get help now works offline, but calling or texting a helpline still needs the phone network.
- **Reminders only work while a tab is open.**
- **Patterns are simple comparisons.** They don't account for other things going on in your life, so they can be coincidences, especially early ones.
- **Playlist links open YouTube** and **source links open the guidance they name** (NHS, NIMH and others) in a new tab when you click them; those are the only times the app leads you to another site.
