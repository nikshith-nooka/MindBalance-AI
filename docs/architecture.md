# Architecture

How the app is put together, which parts use a model, what each file holds, and how the offline copy works.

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
| Journal mood (3 classes), 5,349 GoEmotions test comments | accuracy 0.703, macro-F1 0.680 | [ml/reports/metrics.json](../ml/reports/metrics.json), [MODEL_CARD_EMOTION.md](../MODEL_CARD_EMOTION.md) |
| Companion topic, 364 CounselChat questions | 41.8 % right first, 71.2 % in top 3 | [ml/reports/chat_routing.json](../ml/reports/chat_routing.json), [MODEL_CARD_COMPANION.md](../MODEL_CARD_COMPANION.md) |
| Crisis set D, 40 unseen crisis messages, scored once | 40 of 40 shown 14416 and 112; 12 of 40 crisis dialog | [ml/reports/crisis_unseen_2026-12-20d.json](../ml/reports/crisis_unseen_2026-12-20d.json) |
| Crisis regression set, 155 phrasings | 155 of 155 | [ml/reports/safety_eval.json](../ml/reports/safety_eval.json) |

![Architecture: you use the React app in your browser. Cloudflare Workers serves the static site, and a service worker keeps the offline copy. Every text goes through the safety check first. The journal reader and the Companion use on-device models. A passcode vault encrypts what is saved to browser storage if a passcode is set, and backups are encrypted files you keep. Training scripts run on the developer machine and only supply the model weights.](architecture.svg)

What happens to one Companion message:

![Message flow: the chat window asks the safety check first. Crisis wording opens Get help now with 112, 108, 14416, 988 and 116 123, and nothing is sent or saved. Otherwise the Companion checks for a medical emergency and answers with emergency numbers if it finds one. Everything else is matched by MiniLM to one of 34 written topics, and the written reply is shown.](message-flow.svg)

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

## Offline

A service worker (vite-plugin-pwa, Workbox) precaches 31 files, 51.3 MiB (53.8 MB): the app shell, fonts, icons, the
emotion model, the Companion model (23 MB) and its example vectors, and the model runtime (26.9 MB). After the first
visit you can go offline, reload, unlock with your passcode, write and save journal entries, talk to the Companion,
breathe, meditate and open Get help now. An "offline" note appears while there is no connection, and a "new version
is ready" prompt offers a reload after an update. Lighthouse on the built app, mobile and desktop: accessibility 100,
best practices 100, SEO 100, with the installable-app checks met.
