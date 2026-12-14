"""Download everything the ML pipeline needs, at pinned revisions, and check SHA-256.

  Datasets -> ml/data/raw/            (git-ignored, ~5 MB)
    goemotions/    GoEmotions "simplified" (official train/validation/test splits), 54,263 Reddit comments,
                   27 emotions + neutral. Apache-2.0 (Google Research).
    counsel-chat/  CounselChat questions with topic labels, used only to test the companion's topic routing.
                   MIT (nbertagnolli/counsel-chat).
  Models -> public/models/            (committed; this just re-creates them)
    minilm/        Xenova/all-MiniLM-L6-v2 (sentence-transformers, Apache-2.0), int8 ONNX

Resumable: files that already exist with the right size are skipped. Hub files are checked against their LFS SHA-256.
Usage (from the repo root): ml/.venv/bin/python ml/download.py
"""
import hashlib
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "ml" / "data" / "raw"
MODELS = ROOT / "public" / "models"
UA = {"User-Agent": "mindbalance-ml/1.0"}

DATASETS = {
    "goemotions": ("google-research-datasets/go_emotions", "add492243ff905527e67aeb8b80c082af02207c3", "simplified"),
    "counsel-chat": ("nbertagnolli/counsel-chat", "17501f72697cf8018aaf496162e9dc1408a64e67", ""),
}
MODEL_FILES = {
    "minilm": ("Xenova/all-MiniLM-L6-v2", "751bff37182d3f1213fa05d7196b954e230abad9",
               ["config.json", "tokenizer.json", "tokenizer_config.json", "special_tokens_map.json", "onnx/model_quantized.onnx"]),
}


def fetch(url: str, dest: Path, size: int | None = None):
    if dest.exists() and (size is None or dest.stat().st_size == size):
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r, open(tmp, "wb") as f:
        while chunk := r.read(1 << 20):
            f.write(chunk)
    tmp.rename(dest)
    print("got", dest.relative_to(ROOT))


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while chunk := f.read(1 << 20):
            h.update(chunk)
    return h.hexdigest()


def hf_tree(repo: str, rev: str, sub: str = ""):
    url = f"https://huggingface.co/api/datasets/{repo}/tree/{rev}/{sub}"
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return {f["path"]: f for f in json.load(r) if f["type"] == "file"}


def main():
    manifest = {}
    for name, (repo, rev, sub) in DATASETS.items():
        for path, f in sorted(hf_tree(repo, rev, sub).items()):
            if path.endswith((".md", ".gitattributes")):
                continue
            dest = RAW / name / Path(path).name
            fetch(f"https://huggingface.co/datasets/{repo}/resolve/{rev}/{path}", dest, f["size"])
            digest = sha256(dest)
            if "lfs" in f and digest != f["lfs"]["oid"]:
                raise SystemExit(f"checksum mismatch: {dest}")
            manifest[f"{name}/{dest.name}"] = digest
        manifest[f"{name}@"] = f"{repo}@{rev}"
    for name, (repo, rev, files) in MODEL_FILES.items():
        for path in files:
            dest = MODELS / name / path
            fetch(f"https://huggingface.co/{repo}/resolve/{rev}/{path}", dest)
            manifest[f"models/{name}/{path}"] = sha256(dest)
    (ROOT / "ml" / "data_manifest.json").write_text(json.dumps(manifest, indent=1) + "\n")
    print("wrote ml/data_manifest.json")


if __name__ == "__main__":
    main()
