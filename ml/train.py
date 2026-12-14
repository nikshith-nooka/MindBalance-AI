"""Train the journal emotion and mood heads, pick settings on val, test once, export.

Inputs:  ml/data/goemotions.csv (ml/prepare.py), ml/data/features.f32 (scripts/extract_features.ts)
Outputs: public/models/emotion-heads.json   the heads the app loads (services/emotion.ts)
         ml/reports/emotion.json, .md       candidates, selection, test metrics

Candidates are compared on val only:
  tfidf-N  word 1-2 gram TF-IDF (N = vocabulary size: 10k, 20k, 50k) + logistic regression
  minilm   frozen all-MiniLM-L6-v2 int8 sentence embeddings + logistic regression
For each: emotion head = 28 one-vs-rest logistic regressions, C from a grid, then a per-emotion threshold chosen
on val to maximise that emotion's F1; mood head = 3-class multinomial logistic regression, C from a grid.
The val score is the mean of emotion macro-F1 and mood macro-F1. The smallest candidate within 0.005 of the best
val score is exported (smaller file, same quality). The weights are stored as int8 with one scale per class; the
thresholds are picked on val with those int8 weights, and the test split is scored once with exactly the exported
weights, after every choice is made.

--feedback FILE adds mood corrections exported from the app (Insights -> "Download my mood feedback"). Each has the
entry text and the mood the person chose; they go into the mood head's train set only, so test numbers stay
comparable between retrains.

Usage (from the repo root): ml/.venv/bin/python ml/train.py [--feedback mindbalance-feedback.json]
"""
import argparse
import json
import warnings
from datetime import date
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score

from prepare import EMOTIONS

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "ml" / "data"
REPORTS = ROOT / "ml" / "reports"
MOODS = ["Positive", "Neutral", "Negative"]
C_GRID = [0.1, 0.3, 1.0, 3.0, 10.0]
SEED = 42
warnings.filterwarnings("ignore", category=FutureWarning)


def multi_hot(col):
    return np.array([[e in s.split() for e in EMOTIONS] for s in col], dtype=int)


def fit_emotions(Xtr, Ytr, C):
    return [LogisticRegression(C=C, max_iter=2000, random_state=SEED).fit(Xtr, Ytr[:, j]) for j in range(len(EMOTIONS))]


def proba(models, X):
    return np.stack([m.predict_proba(X)[:, 1] for m in models], axis=1)


def best_thresholds(P, Y):
    th = []
    for j in range(Y.shape[1]):
        grid = np.arange(0.05, 0.95, 0.025)
        f = [f1_score(Y[:, j], P[:, j] >= t, zero_division=0) for t in grid]
        th.append(round(float(grid[int(np.argmax(f))]), 3))
    return np.array(th)


def emotion_scores(P, Y, th):
    pred = P >= th
    return {"macro_f1": round(f1_score(Y, pred, average="macro", zero_division=0), 4),
            "micro_f1": round(f1_score(Y, pred, average="micro", zero_division=0), 4)}


def run_candidate(name, Xtr, Xva, Ytr, Yva, mtr, mva, df_tr_mood, df_va_mood):
    sel = {"emotion": {}, "mood": {}}
    best_e = None
    for C in C_GRID:
        models = fit_emotions(Xtr, Ytr, C)
        Pva = proba(models, Xva)
        th = best_thresholds(Pva, Yva)
        s = emotion_scores(Pva, Yva, th)
        sel["emotion"][str(C)] = s
        print(f"{name:6} emotion C={C:<4} val {s}")
        if best_e is None or s["macro_f1"] > best_e[0]["macro_f1"]:
            best_e = (s, C, models, th)
    best_m = None
    for C in C_GRID:
        clf = LogisticRegression(C=C, max_iter=3000, random_state=SEED).fit(Xtr[mtr], df_tr_mood)
        p = clf.predict(Xva[mva])
        s = {"macro_f1": round(f1_score(df_va_mood, p, average="macro"), 4), "accuracy": round(accuracy_score(df_va_mood, p), 4)}
        sel["mood"][str(C)] = s
        print(f"{name:6} mood    C={C:<4} val {s}")
        if best_m is None or s["macro_f1"] > best_m[0]["macro_f1"]:
            best_m = (s, C, clf)
    score = (best_e[0]["macro_f1"] + best_m[0]["macro_f1"]) / 2
    return {"val_score": round(score, 4), "selection": sel, "chosen_C": {"emotion": best_e[1], "mood": best_m[1]},
            "emotion": best_e, "mood": best_m}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--feedback", type=Path)
    args = ap.parse_args()

    df = pd.read_csv(DATA / "goemotions.csv", keep_default_na=False)
    meta = json.loads((DATA / "features.json").read_text())
    E = np.fromfile(DATA / "features.f32", dtype=np.float32).reshape(meta["rows"], meta["dim"])
    assert len(df) == len(E), "goemotions.csv and features.f32 are out of sync; re-run extract_features"
    tr, va, te = ((df.split == s).values for s in ("train", "val", "test"))
    Y = multi_hot(df.emotions)
    mood = df.mood.values

    fb_texts, fb_moods = [], []
    if args.feedback:
        fb = [f for f in json.loads(args.feedback.read_text()) if f.get("correctedMood") in MOODS and f.get("text")]
        fb_texts, fb_moods = [f["text"] for f in fb], [f["correctedMood"] for f in fb]

    report = {"date": date.today().isoformat(), "split_sizes": {s: int((df.split == s).sum()) for s in ("train", "val", "test")},
              "feedback_rows": len(fb_texts), "candidates": {}}

    vecs = {f"tfidf-{n // 1000}k": TfidfVectorizer(ngram_range=(1, 2), min_df=2, max_features=n, sublinear_tf=True).fit(df.text[tr])
            for n in (10000, 20000, 50000)}
    feats = {**{k: v.transform(df.text) for k, v in vecs.items()}, "minilm": E}
    results = {}
    for name, X in feats.items():
        Xtr, Xva = X[tr], X[va]
        mtr, mva = mood[tr] != "", mood[va] != ""
        r = run_candidate(name, Xtr, Xva, Y[tr], Y[va], mtr, mva, mood[tr][mtr], mood[va][mva])
        results[name] = r
        report["candidates"][name] = {k: r[k] for k in ("val_score", "selection", "chosen_C")}
    best = max(r["val_score"] for r in results.values())
    size = {"tfidf-10k": 1, "tfidf-20k": 2, "tfidf-50k": 5, "minilm": 9}  # rough shipped size order
    chosen = min((n for n in results if results[n]["val_score"] >= best - 0.005), key=size.get)
    report["chosen"] = chosen
    print("chosen:", chosen)
    if not chosen.startswith("tfidf"):
        raise SystemExit("MiniLM won on val; the app only has the TF-IDF runtime. Add a MiniLM head runtime before exporting.")
    vec, X = vecs[chosen], feats[chosen]
    r = results[chosen]
    emo_models, mood_clf = r["emotion"][2], r["mood"][2]
    if fb_texts:  # refit the mood head with feedback rows in train (same C)
        mtr = mood[tr] != ""
        from scipy.sparse import vstack
        mood_clf = LogisticRegression(C=r["mood"][1], max_iter=3000, random_state=SEED).fit(
            vstack([X[tr][mtr], vec.transform(fb_texts)]), np.concatenate([mood[tr][mtr], fb_moods]))

    # Quantise: int8 per class row, scale = max|w| / 127.
    We = np.stack([m.coef_[0] for m in emo_models]); be = np.array([m.intercept_[0] for m in emo_models])
    order = [list(mood_clf.classes_).index(m) for m in MOODS]
    Wm, bm = mood_clf.coef_[order], mood_clf.intercept_[order]
    qe, se = quantise(We); qm, sm = quantise(Wm)
    deq = lambda q, sc: q.astype(np.float32) * sc[:, None]
    sig = lambda z: 1 / (1 + np.exp(-z))
    Pva = sig(X[va] @ deq(qe, se).T + be)
    th = best_thresholds(Pva, Y[va])
    report["val_with_int8"] = emotion_scores(Pva, Y[va], th)

    # Test, once, with the exported weights.
    Pte = sig(X[te] @ deq(qe, se).T + be)
    mte = mood[te] != ""
    pm = np.array(MOODS)[np.asarray(X[te][mte] @ deq(qm, sm).T + bm).argmax(1)]
    per = f1_score(Y[te], Pte >= th, average=None, zero_division=0)
    report["test"] = {
        "comments": int(te.sum()),
        "emotion": emotion_scores(Pte, Y[te], th),
        "emotion_f1": dict(zip(EMOTIONS, [round(float(v), 3) for v in per])),
        "mood_comments": int(mte.sum()),
        "mood_accuracy": round(accuracy_score(mood[te][mte], pm), 4),
        "mood_macro_f1": round(f1_score(mood[te][mte], pm, average="macro"), 4),
        "mood_f1": dict(zip(MOODS, [round(float(v), 3) for v in f1_score(mood[te][mte], pm, labels=MOODS, average=None)])),
        "mood_confusion": {"labels": MOODS, "matrix": pd.crosstab(pd.Categorical(mood[te][mte], MOODS), pd.Categorical(pm, MOODS), dropna=False).values.tolist()},
    }
    print("test:", {k: v for k, v in report["test"].items() if not isinstance(v, dict) or k == "emotion"})

    vocab = sorted(vec.vocabulary_, key=vec.vocabulary_.get)
    heads = {"vocab": vocab, "idf": np.round(vec.idf_, 5).tolist(),
             "emotion": {"labels": EMOTIONS, "q": b64(qe), "scale": se.tolist(), "b": np.round(be, 5).tolist(), "threshold": th.tolist()},
             "mood": {"labels": MOODS, "q": b64(qm), "scale": sm.tolist(), "b": np.round(bm, 5).tolist()}}
    (ROOT / "public" / "models" / "emotion-heads.json").write_text(json.dumps(heads, separators=(",", ":"), ensure_ascii=False) + "\n")
    # Parity fixture: the app's TypeScript must give the same numbers for these val texts.
    idx = np.where(va)[0][:25]
    fixture = [{"text": df.text[i], "emotion": np.round(sig(X[i] @ deq(qe, se).T + be).ravel(), 5).tolist(),
                "moodLogits": np.round(np.asarray(X[i] @ deq(qm, sm).T + bm).ravel(), 5).tolist()} for i in idx]
    (ROOT / "tests" / "fixtures").mkdir(parents=True, exist_ok=True)
    (ROOT / "tests" / "fixtures" / "emotion-parity.json").write_text(json.dumps(fixture, ensure_ascii=False) + "\n")
    REPORTS.mkdir(exist_ok=True)
    (REPORTS / "emotion.json").write_text(json.dumps(report, indent=1) + "\n")
    write_md(report)
    print("wrote public/models/emotion-heads.json, tests/fixtures/emotion-parity.json and ml/reports/emotion.*")


def quantise(W):
    scale = np.abs(W).max(axis=1) / 127
    return np.round(W / scale[:, None]).astype(np.int8), np.round(scale, 8)


def b64(q):
    import base64
    return base64.b64encode(q.tobytes()).decode()


def write_md(r):
    L = [f"# Journal emotion and mood heads: report ({r['date']})", "",
         f"GoEmotions official splits: {r['split_sizes']}. Feedback rows in train: {r['feedback_rows']}.", "",
         "## Candidates (val only)", "", "| candidate | best emotion macro-F1 (val) | best mood macro-F1 (val) | val score | chosen C |", "|---|---|---|---|---|"]
    for n, c in r["candidates"].items():
        e = max(v["macro_f1"] for v in c["selection"]["emotion"].values())
        m = max(v["macro_f1"] for v in c["selection"]["mood"].values())
        L.append(f"| {n} | {e} | {m} | {c['val_score']} | {c['chosen_C']} |")
    t = r["test"]
    L += ["", f"Chosen: **{r['chosen']}** (smallest within 0.005 of the best val score). Val with the int8 weights: {r['val_with_int8']}.", "", "## Test (scored once)", "",
          f"- Emotions ({t['comments']} comments, 28 labels): macro-F1 {t['emotion']['macro_f1']}, micro-F1 {t['emotion']['micro_f1']}",
          f"- Mood ({t['mood_comments']} comments): accuracy {t['mood_accuracy']}, macro-F1 {t['mood_macro_f1']}",
          "", "Mood F1: " + ", ".join(f"{k} {v}" for k, v in t["mood_f1"].items()),
          "", "| true \\ predicted | " + " | ".join(MOODS) + " |", "|---|---|---|---|"]
    L += [f"| {lab} | " + " | ".join(map(str, row)) + " |" for lab, row in zip(MOODS, t["mood_confusion"]["matrix"])]
    L += ["", "Emotion F1 (sorted): " + ", ".join(f"{k} {v}" for k, v in sorted(t["emotion_f1"].items(), key=lambda kv: -kv[1]))]
    (REPORTS / "emotion.md").write_text("\n".join(L) + "\n")


if __name__ == "__main__":
    main()
