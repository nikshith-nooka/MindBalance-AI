# MindBalance AI

A private mental wellness companion that runs entirely in your browser: a journal that reflects back how you feel, quick mood and lifestyle check-ins, a supportive chat with three styles, insights into your patterns, and calming tools (guided breathing, thought reframing, playlist ideas and quick tips).

There is no API key, no cloud AI and no account server. Your name, entries and feedback stay in your browser (localStorage and IndexedDB). Every answer comes from a small model that runs on your device, a written rule, or text written for the app. It never contacts an outside service: it only loads its own files from wherever it is hosted.

> MindBalance AI is not a medical device, does not diagnose, and is not a crisis service. If you are in danger, call your local emergency number. In the US and Canada, call or text 988. In the UK and Ireland, call Samaritans on 116 123.

## What each feature uses

| Feature | How it works |
|---|---|
| **Journal reflection** (mood, feelings, reflection) | An emotion and mood classifier trained on GoEmotions (TF-IDF + logistic regression, 590 kB), read sentence by sentence, plus the feeling words you use about yourself. The reflection names the main feelings, quotes the sentence that carried the most feeling, and closes with a supportive line. Same output as before: `{ summary, mood, emotions }`. You can correct the mood on any entry. |
| **Daily prompt** | A journal prompt picked from written prompts by your last 5 moods (gentler prompts after low days, savouring prompts after good ones). It stays the same through the day. |
| **Companion chat** (Listener, Motivator, Mentor) | Safety check, then the message is matched to 23 written support topics with MiniLM sentence embeddings, and the chosen style decides how the reply is put together. Streams word by word like before. Details: [MODEL_CARD_COMPANION.md](MODEL_CARD_COMPANION.md). |
| **Media Finder** (in the chat) | Matches the words in your message ("sleep", "focus", "anxious") and the mood it reads as to 19 playlist ideas, and returns 3 of different kinds (music, meditation, nature sounds, movement, talks). Each opens a YouTube search, as before. |
| **Wellness report** (Insights) | Rules over your last 30 logs: mood balance, whether your mood is lifting or dipping, same-day patterns with sleep, activity and stress (only with at least 2 days on each side and a clear difference), your most common feelings, and one gentle suggestion. Under 150 words. |
| **Cognitive reframing** | Looks for 7 common thinking traps (all-or-nothing, labelling, "should" statements, catastrophising, mind reading, blaming yourself, discounting the positive) and gives 3 gentler perspectives. Crisis language gets the crisis reply instead. |
| **Mindful Media** (Wellness) | 3 playlist ideas of different kinds for Uplifting, Calming or Soothing. |
| **Quick wellness tip** | Written tips for feeling good, okay or down; never the same tip twice in a row. |
| **Voice typing** (journal microphone) | Only with on-device speech recognition (Chrome's `processLocally`); the browser downloads its English speech model once. Browsers without on-device recognition don't show the microphone. |
| **Sign-in and storage** | Enter a name to begin (no password, as before). Entries are stored per name in localStorage; mood corrections in IndexedDB. |

The look, layout and colours are the same as the original app.

## Safety

Every journal entry, chat message and reframing thought is checked first (`services/safety.ts`):

- **Suicide, self-harm or overdose language** → a dialog (journal and chat) or reply (reframing) with your local emergency number (911, 999, 112), **988** (call or text, US and Canada) and **Samaritans 116 123** (UK and Ireland). The journal entry is not saved and the chat message is not sent.
- **Hopelessness** ("I feel hopeless", "I can't take it anymore") → a normal reply plus a line pointing to the same services; the entry's mood is set to low.
- **Wanting to hurt someone** → step away and call emergency services.
- **Diagnosis or medication questions** → the app says it cannot diagnose or advise on medication and suggests a doctor or counsellor.

The patterns catch all 27 crisis phrasings in `tests/safety.test.ts` and none of the 13 everyday look-alikes ("this homework is killing me", "my phone battery is dead"). They are written rules and can miss indirect messages.

## Architecture

![Architecture: you use the React app in your browser; it runs the safety check, the journal classifier, the Companion and the wellness rules, which read the bundled models and written notes; entries are kept in localStorage and mood corrections in IndexedDB. An offline pipeline on the developer machine downloads GoEmotions and CounselChat, trains and tests the classifier, and ships its weights; exported corrections feed back into it.](docs/architecture.svg)

| Path | Contents |
|---|---|
| `components/`, `App.tsx` | Screens and UI (React 19, TypeScript, Tailwind built locally, Recharts) |
| `services/wellnessService.ts` | Every feature the screens call, same names and shapes as before |
| `services/emotion.ts` | Journal classifier (TF-IDF + logistic regression), feeling words, reflection |
| `services/chat.ts`, `services/retrieval.ts` | Companion: safety, intents, note retrieval (MiniLM, TF-IDF fallback), styles |
| `services/safety.ts` | Crisis and concern patterns, crisis reply |
| `services/textModel.ts`, `services/runtime.ts` | MiniLM sentence embeddings with transformers.js, pointed at local files only |
| `services/feedback.ts` | Mood corrections in IndexedDB (Dexie), export |
| `data/` | Support notes, tips, prompts, playlists, thinking traps |
| `public/models/` | `emotion-heads.json` (590 kB) and all-MiniLM-L6-v2 int8 ONNX (23 MB) |
| `ml/`, `scripts/` | Offline pipeline: download with checksums, prepare, extract, train, evaluate |
| `tests/` | Vitest: safety, classifier parity with scikit-learn, Companion, wellness rules, feedback storage |

## Run it

Requirements: Node 20+.

```bash
npm install
npm run dev            # http://localhost:3000
```

```bash
npm test               # Vitest (79 tests)
npm run lint           # TypeScript check
npm run build          # production build in dist/
```

Everything the app needs is in the repository (about 24 MB of models). Retraining needs Python 3.12 and about 8 MB of downloads; see [DATASET.md](DATASET.md).

## Results

All numbers are measured; full reports are linked.

**Journal emotions and mood**, GoEmotions test set (Reddit comments), scored once with the shipped weights. [MODEL_CARD_EMOTION.md](MODEL_CARD_EMOTION.md)

| Task | Test size | Result |
|---|---|---|
| Emotions (27 + neutral) | 5,427 | macro-F1 0.452, micro-F1 0.533 |
| Mood (Positive / Neutral / Negative) | 5,349 | accuracy 0.703, macro-F1 0.680 (Negative F1 0.568) |

Chosen on the validation set over larger TF-IDF vocabularies and over MiniLM embeddings + logistic regression (val emotion macro-F1 0.402 against 0.476, mood 0.655 against 0.675).

**Companion topic matching**, real counselling questions (CounselChat), test half scored once: right topic first 44.0 %, in the top 3 76.6 %, 4.9 % turned away. Word TF-IDF matching scored 22.5 % first on val against MiniLM's 44.2 %. [MODEL_CARD_COMPANION.md](MODEL_CARD_COMPANION.md)

**Small language model trial** (Qwen2.5-0.5B-Instruct, 8-bit, Node on CPU): 1.6 to 7.2 s per reply, and 0 of 3 crisis messages got a crisis line; it gave wound-care steps and painkiller advice for "I have been cutting myself again". Not used.

**Speed** (built app, headless Chrome, Apple Silicon Mac, 3 fresh sessions): 

| Action | Time |
|---|---|
| Save & Reflect (journal reflection) | 53 to 87 ms |
| First Companion reply (loads the 23 MB embedding model) | 2.1 to 2.3 s |
| Later Companion replies | 9 to 20 ms |
| Reframing | 13 to 14 ms |

**Browser check**: every screen at 1440 px and 390 px wide, with light and dark colour-scheme preference: no console errors and no requests outside the app's own address.

## Data sources and licences

- **GoEmotions** (Google Research), Apache-2.0. Classifier training and test.
- **CounselChat** (nbertagnolli), MIT. Companion test only (questions, never the answers).
- **all-MiniLM-L6-v2** (sentence-transformers), Apache-2.0; ONNX export by Xenova.
- **Inter** font (Rasmus Andersson), SIL Open Font License 1.1, bundled via @fontsource.
- Support notes, tips, prompts, playlists, thinking traps and safety patterns are written for this app.

Versions and checksums: [DATASET.md](DATASET.md) and [ml/data_manifest.json](ml/data_manifest.json).

## Limitations

- **Narrower than a large cloud model.** The Companion knows 23 topics and does not remember a conversation beyond its last topic; it cannot discuss something specific outside its notes or write a new reply for an unusual situation. The journal reflection quotes your own sentence instead of writing a fresh summary. Tips, prompts, reports and reframes come from written text and rules, so they are more predictable and less varied.
- **The classifier was trained on Reddit comments, not journals**, and there is no openly licensed journal dataset to test on. It often calls low entries Neutral (Negative F1 0.568 on the test set). You can correct the mood on any entry.
- **Topic matching is imperfect**: right first time for about 4 in 10 long counselling questions.
- **Safety patterns are rules.** They are tuned to over-trigger rather than miss, but can still miss indirect expressions of distress.
- **English only.**
- **Data stays on one device.** There is no sync, and clearing the browser's site data deletes your entries. As in the original app there is no password: anyone using the same browser can open an entry list by typing the same name.
- **Playlist links open YouTube** in a new tab when you click them; that is the only time the app leads you to another site.
