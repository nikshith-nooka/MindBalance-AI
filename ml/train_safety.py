"""Train MindBalance's meaning check: MiniLM sentence vectors -> emergency / crisis / safe (logistic regression).

Input:  ml/data/safety_vectors.json (scripts/embed_safety.mts): every labelled set already seen. Never a fresh set
        before it has been scored.
Output: data/safety-head.json (used by services/safetyModel.ts), ml/reports/safety_head_cv.json

Recall first: a miss costs more than a needless support line. C is chosen by 5-fold cross-validated crisis recall at
the threshold below (ties: macro-F1). 'maybeCrisis', the level that adds the support line, is the highest threshold at
which the out-of-fold crisis recall reaches RECALL; the everyday messages it also flags are reported, not limited.
Usage: ml/.venv/bin/python ml/train_safety.py
"""
import json
from datetime import date
from pathlib import Path

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.model_selection import StratifiedKFold, cross_val_predict

ROOT = Path(__file__).resolve().parents[1]
LABELS = ["emergency", "crisis", "safe"]
GRID = [0.3, 1, 3, 10, 30]
RECALL = 0.99
STEPS = np.round(np.arange(0.01, 0.97, 0.01), 2)


def maybe_threshold(p_crisis, is_crisis):
    return float(max(t for t in STEPS if (p_crisis[is_crisis] >= t).mean() >= RECALL))


def main():
    data = json.loads((ROOT / "ml" / "data" / "safety_vectors.json").read_text())
    X, y = [], []
    for groups in data.values():
        for g, vecs in groups.items():
            X += vecs
            y += [LABELS.index(g)] * len(vecs)
    X, y = np.array(X), np.array(y)
    crisis, safe = y == 1, y == 2
    cv = StratifiedKFold(5, shuffle=True, random_state=42)
    model = lambda C: LogisticRegression(alpha=1 / C, max_iter=5000, class_weight="balanced")
    rows = {}
    for C in GRID:
        P = cross_val_predict(model(C), X, y, cv=cv, method="predict_proba")
        t = maybe_threshold(P[:, 1], crisis)
        rows[C] = {"P": P, "maybeCrisis": t, "false_alarm_rate": round(float((P[safe, 1] >= t).mean()), 3),
                   "macro_f1": round(f1_score(y, P.argmax(1), average="macro"), 4)}
    # Same recall for every C by construction, so prefer the fewest false alarms, then macro-F1.
    C = min(rows, key=lambda c: (rows[c]["false_alarm_rate"], -rows[c]["macro_f1"]))
    P = rows[C]["P"]
    thresholds = {"maybeCrisis": rows[C]["maybeCrisis"]}
    # The full-warning levels and maybeEmergency keep the earlier rule: at most 5% / 12% of everyday messages.
    for name, i, allowed in [("emergency", 0, 0.05), ("crisis", 1, 0.05), ("maybeEmergency", 0, 0.12)]:
        thresholds[name] = float(next(t for t in STEPS if (P[safe, i] >= t).mean() <= allowed))
    t = thresholds["maybeCrisis"]
    report = {
        "date": date.today().isoformat(), "sets": list(data), "messages": {l: int((y == i).sum()) for i, l in enumerate(LABELS)},
        "target_crisis_recall": RECALL, "grid": {str(c): {k: v for k, v in r.items() if k != "P"} for c, r in rows.items()},
        "chosen_C": C, "thresholds": thresholds,
        "cv_out_of_fold": {"crisis_recall_at_maybeCrisis": round(float((P[crisis, 1] >= t).mean()), 3),
                           "everyday_flagged_at_maybeCrisis": round(float((P[safe, 1] >= t).mean()), 3),
                           "missed_crisis": int((P[crisis, 1] < t).sum())},
    }
    (ROOT / "ml" / "reports" / "safety_head_cv.json").write_text(json.dumps(report, indent=1) + "\n")
    clf = model(C).fit(X, y)
    head = {"labels": LABELS, "W": np.round(clf.coef_, 5).tolist(), "b": np.round(clf.intercept_, 5).tolist(),
            "thresholds": thresholds, "version": f"{report['date']} C={C} recall-first"}
    (ROOT / "data" / "safety-head.json").write_text(json.dumps(head) + "\n")
    print(json.dumps(report, indent=1))


if __name__ == "__main__":
    main()
