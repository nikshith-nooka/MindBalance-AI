# Model card: journal emotions and mood

Reads a journal entry and returns the same three things the journal has always shown: a mood (Positive, Neutral or Negative), up to 5 feeling words, and a short reflection.

## What it is

- **Classifier:** word TF-IDF (1 and 2 word terms, 10,000 terms, sublinear term frequency) + logistic regression. 28 one-vs-rest heads for emotions (27 GoEmotions emotions + neutral, each with its own threshold) and one 3-class head for mood.
- **File:** `public/models/emotion-heads.json`, 590 kB: vocabulary, IDF weights, int8 weights with one scale per class, biases, thresholds. Loaded with one `fetch` from the app's own files.
- **Code:** `services/emotion.ts`. `featurise()` reproduces scikit-learn's `TfidfVectorizer`; a test compares its output with numbers written by the training script on 25 validation comments (agreement to 3 decimal places).
- **Trained by:** `ml/train.py` on GoEmotions (Apache-2.0). See [DATASET.md](DATASET.md).

## How a journal entry is read

1. The entry is split into sentences (the model was trained on short comments).
2. **Mood** = the average of the sentence mood probabilities. If the classifier says Neutral but the person named feelings that lean one way ("stressed", "exhausted"), the mood moves to that side. Any crisis or hopelessness language (`services/safety.ts`) sets the mood to Negative.
3. **Feeling words** = feelings the person named about themselves (a written list of 56 words, skipped after "not", "never", "no" or "n't"), then any emotion above its threshold in any sentence, strongest first. At most 5; "neutral" is never shown.
4. **Reflection** = the main feelings, the sentence that carried the most feeling (quoted as written), and a supportive closing line for the mood (or for a mixed day). If the entry sounds hopeless, the closing line points to 988 (US and Canada), Samaritans 116 123 (UK and Ireland) or local emergency services.

Example: *"Work was really stressful today and I feel overwhelmed. My manager criticised my report in front of everyone. But I went for a walk with my sister in the evening and I am grateful for her."* → mood Neutral, feelings overwhelmed, grateful, disappointed, sad; reflection: *It sounds like you were feeling overwhelmed, grateful and disappointed. What stood out most: "Work was really stressful today and I feel overwhelmed." Mixed days are normal. Holding on to the good moments can help with the heavier ones.*

## Choosing the model (validation set only)

| Candidate | Emotion macro-F1 (val) | Mood macro-F1 (val) | Mean |
|---|---|---|---|
| TF-IDF, 10k terms | 0.476 | 0.675 | 0.575 |
| TF-IDF, 20k terms | 0.480 | 0.672 | 0.576 |
| TF-IDF, 50k terms | 0.469 | 0.672 | 0.571 |
| MiniLM sentence embeddings (frozen) + logistic regression | 0.402 | 0.655 | 0.528 |

Regularisation C was picked per candidate from {0.1, 0.3, 1, 3, 10} (chosen: emotions 3, mood 1). The smallest candidate within 0.005 of the best was kept: TF-IDF 10k. With int8 weights and thresholds picked on val: emotion macro-F1 0.477. The feeling-word rule was checked on val only (5,303 comments): mood macro-F1 0.6736 without, 0.6740 with (it changed 40 of 5,303 predictions; Reddit comments rarely name feelings this way).

## Test (scored once, with exactly the shipped weights)

| Task | Test set | Result |
|---|---|---|
| Emotions (28 labels) | 5,427 comments | macro-F1 **0.452**, micro-F1 0.533 |
| Mood (3 classes) | 5,349 comments | accuracy **0.703**, macro-F1 0.680 |

Mood F1: Positive 0.761, Neutral 0.711, **Negative 0.568**. Confusion (rows true, columns predicted):

| | Positive | Neutral | Negative |
|---|---|---|---|
| Positive | 1,490 | 466 | 70 |
| Neutral | 268 | 1,708 | 163 |
| Negative | 131 | 491 | 562 |

Best emotions: gratitude 0.915, amusement 0.788, love 0.772, remorse 0.657. Weakest: relief 0.111, nervousness 0.196, realization 0.228, disappointment 0.237. Full report: [ml/reports/emotion.md](ml/reports/emotion.md).

For reference, the GoEmotions paper reports macro-F1 0.46 for a fine-tuned BERT-base on the same 28 labels; this 590 kB model is in the same range on this test set, but that is Reddit text, not journals.

## Baselines (re-checked 2026-12-20, `ml/eval_metrics.py` -> `ml/reports/metrics.json`)

Mood on the 5,349 test comments with a mood label, same split, baselines fit on train only:

| | accuracy | macro-F1 |
|---|---|---|
| Shipped model (TF-IDF + logistic regression, int8) | 0.7029 | 0.6801 |
| Naive Bayes on word counts | 0.6704 | 0.6485 |
| Majority class (always Neutral) | 0.3999 | 0.1904 |

The shipped weights were re-scored, not retrained; they give the same numbers as the original test run.

## Limitations

- **Not tested on journals.** There is no public, openly licensed journal dataset with emotion labels. All numbers above are on Reddit comments.
- **Negative entries are often called Neutral** (491 of 1,184 negative test comments). The feeling-word rule and the safety check help with clear cases; subtle sadness is still missed. People can correct the mood on each entry.
- **Bag of words.** It does not understand negation beyond the feeling-word rule ("not happy" can still score as happy), sarcasm or context across sentences.
- **The reflection quotes, it does not paraphrase.** It cannot write a new summary the way a large language model could.
- **English only.**
- It is not a diagnosis and must not be used as one.

## Feedback and retraining

Mood corrections are saved on the device and can be exported from the Insights page. `ml/train.py --feedback mindbalance-feedback.json` adds them to the mood head's training set (never to val or test).
