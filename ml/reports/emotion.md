# Journal emotion and mood heads: report (2026-12-14)

GoEmotions official splits: {'train': 43410, 'val': 5426, 'test': 5427}. Feedback rows in train: 0.

## Candidates (val only)

| candidate | best emotion macro-F1 (val) | best mood macro-F1 (val) | val score | chosen C |
|---|---|---|---|---|
| tfidf-10k | 0.476 | 0.6747 | 0.5754 | {'emotion': 3.0, 'mood': 1.0} |
| tfidf-20k | 0.4803 | 0.6723 | 0.5763 | {'emotion': 3.0, 'mood': 1.0} |
| tfidf-50k | 0.4689 | 0.6722 | 0.5706 | {'emotion': 3.0, 'mood': 3.0} |
| minilm | 0.4016 | 0.6551 | 0.5283 | {'emotion': 3.0, 'mood': 3.0} |

Chosen: **tfidf-10k** (smallest within 0.005 of the best val score). Val with the int8 weights: {'macro_f1': 0.4774, 'micro_f1': 0.5424}.

## Test (scored once)

- Emotions (5427 comments, 28 labels): macro-F1 0.4519, micro-F1 0.5326
- Mood (5349 comments): accuracy 0.7029, macro-F1 0.6801

Mood F1: Positive 0.761, Neutral 0.711, Negative 0.568

| true \ predicted | Positive | Neutral | Negative |
|---|---|---|---|
| Positive | 1490 | 466 | 70 |
| Neutral | 268 | 1708 | 163 |
| Negative | 131 | 491 | 562 |

Emotion F1 (sorted): gratitude 0.915, amusement 0.788, love 0.772, remorse 0.657, neutral 0.643, admiration 0.627, fear 0.603, optimism 0.56, joy 0.554, sadness 0.504, grief 0.5, disgust 0.492, pride 0.48, surprise 0.44, anger 0.411, curiosity 0.376, confusion 0.373, excitement 0.37, desire 0.346, disapproval 0.314, embarrassment 0.306, approval 0.294, annoyance 0.291, caring 0.266, disappointment 0.237, realization 0.228, nervousness 0.196, relief 0.111
