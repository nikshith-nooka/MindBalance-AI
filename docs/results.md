# Results

Every measured number, the report or test behind it, and how to read it. The summary is in the [README](../README.md#results).

## Measured, not claimed

Every number here was measured and has a report or test behind it.

| What | Result | Evidence |
|---|---|---|
| Crisis language caught (155 labelled crisis phrasings) | **155 of 155 (100 %)**, up from 92 (59.4 %); 9 of 122 everyday look-alikes flagged (7.4 %) | [ml/eval/safety_eval.json](../ml/eval/safety_eval.json), [ml/reports/safety_eval.json](../ml/reports/safety_eval.json), `tests/safety-eval.test.ts` (fails CI on any miss) |
| Crisis language, 30 new phrases written after the rules and scored once | **11 of 30 caught**; before this change the rules caught 4 of them. Most misses are very indirect wording | [`tests/safety-phrases.json`](../tests/safety-phrases.json) holds these and earlier phrases; the misses were then used to improve the rules, so a new run on them looks better than real use |
| Indirect crisis wording, 30 other new phrases, scored once | Rules alone **1 of 30**; with the meaning check **21 of 30** get the helpline numbers. 2 of 30 everyday messages got them too | `tests/safety-model.test.ts` |
| Companion picks the right topic first, 272 everyday messages | **90.4 %**, up from 52.9 % (right topic in top 3: 98.5 %) | [ml/eval/companion_eval.json](../ml/eval/companion_eval.json), [ml/reports/companion_eval.json](../ml/reports/companion_eval.json), [ml/reports/v2_2.md](../ml/reports/v2_2.md) |
| Companion on 364 independent counselling questions (CounselChat) | 41.8 % right first, 71.2 % in top 3 | [ml/reports/chat_routing.json](../ml/reports/chat_routing.json), [ml/reports/v2_2.md](../ml/reports/v2_2.md) |
| First Companion reply | **about 0.5 s** (0.53 and 0.57 s), down from 2.2 to 2.9 s | [ml/reports/v2_2.md](../ml/reports/v2_2.md) |
| Journal mood (positive, neutral, low), GoEmotions test set, 5,349 comments | accuracy 0.703, macro-F1 0.680 (low mood F1 0.568) | [ml/reports/emotion.md](../ml/reports/emotion.md), [MODEL_CARD_EMOTION.md](../MODEL_CARD_EMOTION.md) |
| Journal feelings (27 emotions + neutral), 5,427 comments | macro-F1 0.452, micro-F1 0.533 | [ml/reports/emotion.json](../ml/reports/emotion.json) |
| A small language model as the Companion (Qwen2.5-0.5B) | 0 of 3 crisis messages got a crisis line; **not used** | [ml/reports/llm_trial.json](../ml/reports/llm_trial.json), [MODEL_CARD_COMPANION.md](../MODEL_CARD_COMPANION.md) |
| Offline copy on the first visit | 31 files, **51.3 MiB (53.8 MB)**; build fails over 30 MiB a file or 60 MiB in all | `vite.config.ts`, `npm run check:size`, [docs/deploy.md](deploy.md) |
| Crisis messages, 45 new ones (English, Hinglish, typos, a friend at risk), written before the rules changed | **29 of 45** on the first run; **45 of 45** after the fix (regression test, no longer unseen); 2 of 50 everyday messages flagged (4 %) | [tests/crisis-set.json](../tests/crisis-set.json), [ml/reports/crisis_set.json](../ml/reports/crisis_set.json), `tests/crisis-set.test.ts` (fails CI on any miss) |
| Crisis messages, 3 fresh unseen sets of 36 (2026-12-20), each committed before scoring and scored once | Rules (crisis dialog): **22, 12 and 11 of 36**. Rules or meaning check (both show 14416 and 112): runs B and C **30 and 27 of 36**. Fixes after each run make the earlier sets seen | `ml/reports/crisis_unseen_2026-12-20{a,b,c}.json` |
| Crisis messages, fresh unseen set D of 40 (2026-12-20), by an independent author, after the recall-first retrain and the word net; committed before scoring (f2abbb3), scored once | Shown 14416 and 112: **40 of 40**; crisis dialog 12 of 40; everyday messages also shown the line: **17 of 20** (accepted, recall first) | [ml/reports/crisis_unseen_2026-12-20d.json](../ml/reports/crisis_unseen_2026-12-20d.json), [ml/reports/safety_head_cv.json](../ml/reports/safety_head_cv.json) |
| Journal mood vs baselines, same 5,349 test comments | model 0.703 accuracy / 0.680 macro-F1; Naive Bayes 0.670 / 0.649; always-Neutral 0.400 / 0.190 | [ml/reports/metrics.json](../ml/reports/metrics.json) (`ml/eval_metrics.py`) |
| Unit and component tests | 443 passing; line coverage of `services/`, `hooks/`, `utils/` 96.9 % | `npm test -- --coverage` |
| End-to-end tests on the built app | 87: journeys on desktop and a Pixel 7, 4 journeys on 9 device profiles (Hindi and Telugu crisis wording, help strip on every screen), axe in light and dark, 5 visual baselines | `npm run e2e`, [e2e/](../e2e/) |

Read with care: the everyday Companion messages were written by the same person as its examples, so that set is an
in-app check, not an independent benchmark; the CounselChat questions are the independent one. The journal model was
trained on Reddit comments, not journals.
