"""Re-score the shipped journal mood head on the GoEmotions test split, next to two baselines, and write metrics.json.

Inputs:  ml/data/goemotions.csv (ml/prepare.py, official GoEmotions splits), public/models/emotion-heads.json (the
         weights the app loads, from ml/train.py)
Output:  ml/reports/metrics.json

Baselines (fit on train only, scored on the same test comments):
  majority   always the most common train mood
  naive-bayes  multinomial Naive Bayes on word counts (a standard text baseline)
No retraining of the shipped model: this checks that the exported weights still give the reported numbers.

Usage (from the repo root): ml/.venv/bin/python ml/eval_metrics.py
"""
import base64
import json
from datetime import date
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import CountVectorizer, TfidfVectorizer
from sklearn.metrics import accuracy_score, f1_score
from sklearn.naive_bayes import MultinomialNB

ROOT = Path(__file__).resolve().parents[1]
MOODS = ["Positive", "Neutral", "Negative"]


def scores(y, p):
    return {"accuracy": round(accuracy_score(y, p), 4), "macro_f1": round(f1_score(y, p, average="macro", labels=MOODS), 4)}


def main():
    df = pd.read_csv(ROOT / "ml" / "data" / "goemotions.csv", keep_default_na=False)
    heads = json.loads((ROOT / "public" / "models" / "emotion-heads.json").read_text())
    tr = (df.split == "train").values & (df.mood != "").values
    te = (df.split == "test").values & (df.mood != "").values
    y_tr, y_te = df.mood[tr].values, df.mood[te].values

    # The shipped head: same vocabulary; idf re-fitted on the same train text must equal the exported idf.
    vec = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, vocabulary=heads["vocab"]).fit(df.text[df.split == "train"])
    assert np.allclose(vec.idf_, heads["idf"], atol=1e-4), "idf differs from the exported model"
    m = heads["mood"]
    q = np.frombuffer(base64.b64decode(m["q"]), dtype=np.int8).reshape(len(m["labels"]), -1).astype(np.float32)
    W = q * np.array(m["scale"], dtype=np.float32)[:, None]
    pred = np.array(m["labels"])[np.asarray(vec.transform(df.text[te]) @ W.T + np.array(m["b"])).argmax(1)]

    majority = pd.Series(y_tr).mode()[0]
    cv = CountVectorizer(min_df=2)
    nb = MultinomialNB().fit(cv.fit_transform(df.text[tr]), y_tr)

    out = {
        "date": date.today().isoformat(),
        "task": "journal mood (Positive / Neutral / Negative) from GoEmotions labels, ml/prepare.py",
        "dataset": "GoEmotions (google-research-datasets/go_emotions, simplified, Apache-2.0), official train/validation/test splits",
        "split": {"train": int(tr.sum()), "test": int(te.sum()), "seed": "official splits; model seed 42 (ml/train.py)"},
        "model": {"name": "TF-IDF word 1-2 grams (10k) + logistic regression, int8 weights (public/models/emotion-heads.json)", **scores(y_te, pred)},
        "baselines": {
            "majority": {"name": f"always '{majority}'", **scores(y_te, np.full(len(y_te), majority))},
            "naive_bayes": {"name": "multinomial Naive Bayes on word counts", **scores(y_te, nb.predict(cv.transform(df.text[te])))},
        },
    }
    (ROOT / "ml" / "reports" / "metrics.json").write_text(json.dumps(out, indent=1) + "\n")
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
