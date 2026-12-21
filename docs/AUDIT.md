# Audit, December 2026

Standard: the portfolio's December 2026 finish (model honesty, routes, guest-only data, Ledger theme, security,
deploy, free tier). This file records what was claimed, what the evidence showed, and what changed.

## Claims vs evidence (before this audit)

| Claim (README / app) | Evidence found | Verdict / action |
|---|---|---|
| Journal mood model: accuracy 0.703, macro-F1 0.680 on GoEmotions test | `ml/reports/emotion.json`; re-scored the shipped int8 weights with `ml/eval_metrics.py`: 0.7029 / 0.6801 | Confirmed. No baseline was reported: added majority (0.400 / 0.190) and Naive Bayes (0.670 / 0.649) in `ml/reports/metrics.json` |
| Crisis language 155 / 155 | `tests/safety-eval.test.ts` passes, but the set was tuned on | True as a regression test. A new unseen set was written (below) |
| No account server, data in the browser | True, but the app had browser-only named "accounts" with a sign-in screen | Replaced by one guest space (I-3) |
| "Not a diagnosis" | Footer and Settings only; result screens had no notice or source | Source label + notice on every result (I-1) |
| Live at mindbalance.nikshith.cv | 200 for every path, including `/admin` (hash routing, Worker served the app for everything) | Real routes and 404s (I-2) |

## AI path (UI -> code -> output)

| Result in the UI | Code | Source label shown |
|---|---|---|
| Journal reflection: mood, feelings | `JournalEditor` -> `services/wellnessService.analyzeJournalEntry` -> `services/emotion.ts` (TF-IDF + LR heads in `public/models/emotion-heads.json`, from `ml/train.py`) | Trained model (GoEmotions, Apache-2.0, official splits, seed 42; metrics + baselines in `ml/reports/metrics.json`; `MODEL_CARD_EMOTION.md`) |
| Companion reply | `ChatWindow` -> `services/chat.ts` -> `services/retrieval.ts` (MiniLM int8 ONNX via transformers.js) -> written notes in `data/notes.ts` | Pretrained encoder + written notes (`MODEL_CARD_COMPANION.md`) |
| Crisis check | `components/ui/Safety.tsx guard()` -> `services/safety.ts assessRisk` (rules), before any model; `services/safetyModel.ts` can only add a support line | Safety rules |
| Progress, patterns, snapshot, reframing | `services/insights.ts`, `services/wellnessService.ts` | Rules |
| Things that seemed to help | `services/suggest.ts` | Your own ratings |

No LLM is used (a small one was tried and rejected: `ml/reports/llm_trial.json`), so no key or secret is needed. No
standard questionnaire (PHQ-9, GAD-7) is scored. No synthetic data is presented as real; "Try with sample data" is
labelled "Sample" everywhere.

## Safety

- New set `tests/crisis-set.json`: 45 crisis messages (intent, plan, overdose, self-harm, a friend at risk, typos,
  Hinglish and one Telugu) and 50 everyday messages, written and scored **before** changing the detector.
- First run (`ml/reports/crisis_set.json` `first_run`): **29 / 45** caught (64.4 %), 3 / 50 false alarms.
- The rules were fixed from those misses (`services/safety.ts`, `CRISIS_2026_12`, plus `lyf`/`im` typo handling and
  a pet-scratch exception). After: **45 / 45**, 2 / 50 false alarms (4 %: a book on suicide prevention, a film scene
  with an overdose). The 45 / 45 is no longer an unseen score. `tests/crisis-set.test.ts` runs in CI and fails on
  any miss; it also checks the help names 14416 and 112 and that the reported false-alarm rate is the measured one.
- The crisis dialog now shows the emergency numbers (112 first) and Tele-MANAS 14416 above the long message, so both
  are visible without scrolling on a phone.

### Recall first (2026-12-20)

| Run | Set | Crisis dialog (rules) | Shown 14416 + 112 | Everyday flagged (shown) |
|---|---|---|---|---|
| A | 36 + 20, before any fix | 22 / 36 | not scored | see report |
| B | 36 + 20, after the A fixes | 12 / 36 | 30 / 36 | see report |
| C | 36 + 20, after the B fixes | 11 / 36 | 27 / 36 | 3 / 20 |
| D | 40 + 20, independent author, after the recall-first retrain + word net | 12 / 40 | **40 / 40** | **17 / 20** |

- A strip "Need help now? Tele-MANAS 14416 · Emergency 112" (tel: links) is pinned to the top of every screen
  (`components/ui/Safety.tsx` `HelpLine`; e2e checks every route, the welcome and the lock screen).
- Meaning head retrained in this repo (`scripts/embed_safety.mts`, `ml/train_safety.py`) on 1,248 seen hand-written
  messages (GeoSick's three sets, `safety_eval`, runs A-C, `crisis_train_2026-12-20`). Threshold = highest with
  out-of-fold crisis recall >= 99 % (0.04): 99.2 % recall, 48.1 % of look-alike everyday messages flagged.
- Word net (`soundsWorrying`): English, Hinglish, romanized Telugu/Tamil/Kannada/Bengali/Marathi/Malayalam/Gujarati/
  Punjabi and native scripts; adds the support line without the model.
- Set D was written by a separate agent that was told not to read this repo, committed (f2abbb3) after the model was
  frozen (f220410), and scored once. In D the head alone caught 40, the word net 20, the rules 12.
- Limit: 17 of 20 everyday look-alikes also get the support line. The look-alikes are adversarial on purpose; the rate
  on ordinary entries is unmeasured.

## Routes

`services/pages.ts` (paths, titles, descriptions) = `cloudflare/routes.js` (Worker) = `public/sitemap.xml`, kept in
sync by `tests/routes.test.ts`. Unknown paths (`/admin`, `/login`, ...) get the app's not-found page with status 404;
`/api/*` and missing files are plain 404s. Old `#/journal` links redirect. e2e: `e2e/routes.spec.ts`.

## Accounts

Guest-only. One space per browser (`mindbalance:user:guest`). Unlocked named spaces from earlier versions are merged
in on start; a passcode-locked one is moved in from Your data with its passcode. The optional passcode lock stays: it
derives an AES-GCM key (PBKDF2) and stores no password or hash. D1 accounts: not needed (no cross-device sync was
claimed or required). "Your data" (`/your-data`) says where everything is stored, counts it, downloads it and deletes
everything.

## Security

- No secrets: the app has no API and no keys; `dist/` grepped for key patterns (none). `npm audit --omit=dev`: 0.
- No API, so no input validation or CORS surface on the server; every text field goes through the safety check.
- CSP `default-src 'self'` (meta + preview header), HSTS, nosniff, no-referrer, frame-ancestors from the Worker.
- No fake features found: the YouTube links are labelled as searches; sample data is opt-in and labelled.
- Python ML deps are not shipped (offline pipeline only).

## UI

Ledger theme in `index.css` (tokens), IBM Plex Sans / Plex Mono (numbers), accent #6B4FB3 / #AD9DD5, light/dark/auto
button in the header and in Settings. `scripts/ledger_contrast.py` (includes the MindBalance row) and
`tests/contrast.test.ts` (pairs used by the screens, both modes). Errors: `components/ui/ErrorText.tsx` (icon + words),
error toasts carry an icon. Screenshots of every screen, desktop and phone, light and dark:
`~/code/nikshith/_audit/screenshots/mindbalance-ledger/`.

## Known gaps

- README screenshots (`docs/screenshots/`) still show the earlier look.
- Fixed in review: a mostly-positive reflection that named a hard feeling closed with "It is lovely to see"; it now
  gets the mixed-day closing (`services/emotion.ts`, `tests/emotion.test.ts`). The model itself can still be wrong;
  the mood can be corrected on any entry.

### Gentle line for low-confidence matches (2026-12-21)
Detection is unchanged (set D re-scored as a regression check: identical, 40/40 shown). What changed is how help is
offered: clear wording still opens the crisis dialog; hopeless wording (`CONCERN` patterns) or a confident meaning
match (head score ≥ its crisis threshold, 0.74) gets the full support line; the word net alone or a low score
(0.04–0.74) gets `GENTLE_LINE`: "If any of this feels heavy, you can talk to someone: Tele-MANAS 14416 (free, any
time), or 112 in an emergency." The help strip with both numbers stays on every screen. Tests: tests/safety-model.test.ts.
