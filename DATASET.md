# Data

Everything the app learned from or was tested on comes from the sources below. Raw downloads live in `ml/data/` (git-ignored, about 8 MB). What the app needs at runtime is small and committed: `public/models/emotion-heads.json` (590 kB), `public/models/minilm/` (23 MB) and the written content in `data/`.

## Sources

| Source | Used for | Size used | Licence | Version |
|---|---|---|---|---|
| [GoEmotions](https://huggingface.co/datasets/google-research-datasets/go_emotions), "simplified" config (Demszky et al., 2020) | Training and testing the journal emotion and mood classifier | 54,263 English Reddit comments, 27 emotions + neutral, official splits | Apache-2.0 (Google Research) | revision `add492243ff905527e67aeb8b80c082af02207c3` |
| [CounselChat](https://huggingface.co/datasets/nbertagnolli/counsel-chat) (Bertagnolli, 2020) | Testing only: does the Companion pick the right support topic for real questions? | 940 unique questions; 719 in the 19 topics the notes cover | MIT ([nbertagnolli/counsel-chat](https://github.com/nbertagnolli/counsel-chat)) | revision `17501f72697cf8018aaf496162e9dc1408a64e67`, file `20220401_counsel_chat.csv` |
| [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2), int8 ONNX export [Xenova/all-MiniLM-L6-v2](https://huggingface.co/Xenova/all-MiniLM-L6-v2) | Sentence embeddings for the Companion (and one of the classifier candidates) | 23 MB | Apache-2.0 | revision `751bff37182d3f1213fa05d7196b954e230abad9` |
| Written for this app | 23 support topics with example messages and replies (`data/notes.ts`), wellness tips, journal prompts, 19 playlist ideas, 7 thinking traps (`data/wellness.ts`), crisis patterns (`services/safety.ts`), feeling words (`services/emotion.ts`) | | same as the code | |

Checksums of every downloaded file are in [ml/data_manifest.json](ml/data_manifest.json), written by `ml/download.py`.

Considered and not used: the Cognitive Reframing / thinking traps dataset (Sharma et al., 2023) is CC BY-NC-ND 4.0, which does not allow a commercial product or derived work; the cognitive distortion dataset of Shreevastava and Foltz (2021) has no clear licence. The thinking traps in the reframing tool are written rules instead.

## GoEmotions

Reddit comments (2005 to 2019) labelled by 3 raters each with any of 27 emotions or neutral. The "simplified" config keeps labels at least 2 of 3 raters agreed on and comes with fixed train / validation / test splits, which are used as they are: 43,410 / 5,426 / 5,427.

**Preprocessing** (`ml/prepare.py`):

- Emotions: 28 binary labels per comment (multi-label).
- Mood: the GoEmotions authors' sentiment grouping. All emotions positive → Positive; all negative → Negative; neutral or only "ambiguous" emotions (surprise, curiosity, confusion, realization) → Neutral. Comments with both positive and negative emotions (822 train, 123 val, 78 test) get no mood and only train the emotion head.
- Mood counts, train: Positive 16,588, Neutral 16,983, Negative 9,017. Test: 2,026 / 2,139 / 1,184.

Known issues: Reddit language is not journal language. Many words people use in a journal are rare in it: "grateful" appears in 6 of the 43,410 training comments, "overwhelmed" in 3, "stressed" in 5, "exhausted" in 5, and none of these four made the 10,000-term vocabulary. The app adds a written list of feeling words for that reason (see [MODEL_CARD_EMOTION.md](MODEL_CARD_EMOTION.md)). The data is mostly from US English speakers and contains profanity and some offensive comments. Some emotions have few examples (grief 77, relief 153 and pride 111 in train), and their scores are less reliable.

## CounselChat

Questions people posted to an online counselling site, each answered by licensed therapists and tagged with a topic. Only the question title and text are used, never the therapist answers. `ml/prepare.py` keeps one row per question and splits them 50/50 into val and test by question (shuffled with seed 42). The 19 CounselChat topics that match a support topic (for example `depression` → low mood, `relationship-dissolution` → breakup) are kept for the test; topics with no note (intimacy, LGBTQ, legal, spirituality and others) are left out. Val chose the retrieval method and the "not sure" threshold; test was scored once. Mapping: `scripts/eval_chat_routing.ts`.

Known issues: questions are long (often several paragraphs) and often touch more than one topic, while the tag gives only one, so some "misses" are reasonable answers. The notes were written before any CounselChat question was read.

## Feedback from people using the app

When someone changes the mood of a journal entry ("Not quite right? This entry felt: ..."), the entry text, the app's mood and emotions, and the chosen mood are saved in the browser (IndexedDB, `services/feedback.ts`). Nothing is sent anywhere. "Download my mood feedback" on the Insights page saves them as `mindbalance-feedback.json`; a person can choose to share that file. `ml/train.py --feedback mindbalance-feedback.json` adds them to the mood head's training set only, so test numbers stay comparable between retrains.

## Rebuilding

```bash
uv venv ml/.venv --python 3.12 && uv pip install --python ml/.venv/bin/python -r ml/requirements.txt
ml/.venv/bin/python ml/download.py            # datasets + MiniLM, checks SHA-256, writes ml/data_manifest.json
ml/.venv/bin/python ml/prepare.py             # labelled tables and the CounselChat split
node scripts/extract_features.ts              # MiniLM features for the classifier comparison (~2 min)
ml/.venv/bin/python ml/train.py               # pick on val, test once, write public/models/emotion-heads.json and ml/reports/emotion.*
node scripts/eval_chat_routing.ts             # Companion retrieval on CounselChat -> ml/reports/chat_routing.json
npx vite-node scripts/eval_feeling_words.ts   # feeling-word check on GoEmotions val -> ml/reports/feeling_words.json
```
