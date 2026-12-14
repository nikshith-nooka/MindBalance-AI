"""Turn the raw GoEmotions parquet files into one labelled table for training.

Input:  ml/data/raw/goemotions/{train,validation,test}-*.parquet   (official GoEmotions splits, kept as they are)
Output: ml/data/goemotions.csv   columns: split, text, emotions (space-separated names), mood
        ml/data/texts.json       the texts alone, same order, for scripts/extract_features.ts
        ml/data/moods.json       [split, mood] per row, same order, for scripts/eval_feeling_words.ts

Mood follows the GoEmotions authors' sentiment grouping: a comment whose emotions are all positive is Positive,
all negative is Negative, and neutral or only "ambiguous" emotions (surprise, curiosity, confusion, realization)
is Neutral. Comments that mix positive and negative emotions get no mood label (mood = "") and only train the
emotion head.

CounselChat (only for testing the companion chat): one row per question (title + text, topic), split 50/50 into
val and test by question id (seed 42). Val chooses the chat's retrieval method and "not sure" threshold; test is
scored once. Output: ml/data/counselchat.json

Usage (from the repo root): ml/.venv/bin/python ml/prepare.py
"""
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "ml" / "data" / "raw" / "goemotions"

EMOTIONS = ["admiration", "amusement", "anger", "annoyance", "approval", "caring", "confusion", "curiosity", "desire",
            "disappointment", "disapproval", "disgust", "embarrassment", "excitement", "fear", "gratitude", "grief",
            "joy", "love", "nervousness", "optimism", "pride", "realization", "relief", "remorse", "sadness",
            "surprise", "neutral"]
POSITIVE = {"amusement", "excitement", "joy", "love", "desire", "optimism", "caring", "pride", "admiration",
            "gratitude", "relief", "approval"}
NEGATIVE = {"fear", "nervousness", "remorse", "embarrassment", "disappointment", "sadness", "grief", "disgust",
            "anger", "annoyance", "disapproval"}


def mood_of(emotions: list[str]) -> str:
    pos, neg = any(e in POSITIVE for e in emotions), any(e in NEGATIVE for e in emotions)
    if pos and neg:
        return ""
    return "Positive" if pos else "Negative" if neg else "Neutral"


def main():
    parts = []
    for split, name in [("train", "train"), ("val", "validation"), ("test", "test")]:
        df = pd.read_parquet(next(RAW.glob(f"{name}-*.parquet")))
        names = df["labels"].map(lambda ls: [EMOTIONS[i] for i in ls])
        parts.append(pd.DataFrame({"split": split, "text": df["text"], "emotions": names.map(" ".join), "mood": names.map(mood_of)}))
    out = pd.concat(parts, ignore_index=True)
    out.to_csv(ROOT / "ml" / "data" / "goemotions.csv", index=False)
    out["text"].to_json(ROOT / "ml" / "data" / "texts.json", orient="values", force_ascii=False)
    out[["split", "mood"]].to_json(ROOT / "ml" / "data" / "moods.json", orient="values")
    print(out.groupby("split").size().to_dict())
    print("mood:", out.groupby(["split", "mood"]).size().unstack().to_dict("index"))


def counselchat():
    df = pd.read_csv(ROOT / "ml" / "data" / "raw" / "counsel-chat" / "20220401_counsel_chat.csv").drop_duplicates("questionID")
    df = df.dropna(subset=["questionTitle", "topic"]).sample(frac=1, random_state=42).reset_index(drop=True)
    df["split"] = ["val" if i % 2 == 0 else "test" for i in range(len(df))]
    df["questionText"] = df["questionText"].fillna("")
    out = df[["questionID", "questionTitle", "questionText", "topic", "split"]].rename(
        columns={"questionID": "id", "questionTitle": "title", "questionText": "text"})
    out.to_json(ROOT / "ml" / "data" / "counselchat.json", orient="records", force_ascii=False)
    print("counselchat:", out.groupby("split").size().to_dict())


if __name__ == "__main__":
    counselchat()
    main()
