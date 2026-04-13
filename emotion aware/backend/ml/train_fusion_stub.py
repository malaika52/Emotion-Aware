from __future__ import annotations

import json
from pathlib import Path

import numpy as np

EMOTIONS = ["Depressed", "Stressed", "Happy", "Sad", "Surprised", "Recovering"]


def compute_bias_from_counts(counts: dict[str, float]) -> list[float]:
    vector = np.array([counts.get(label, 1.0) for label in EMOTIONS], dtype=np.float32)
    vector /= np.sum(vector)
    return vector.round(4).tolist()


def main() -> None:
    dataset_stats = {
        "face_bias": compute_bias_from_counts({"Happy": 1.6, "Recovering": 1.1, "Sad": 0.9, "Stressed": 0.8, "Depressed": 0.7, "Surprised": 0.6}),
        "voice_bias": compute_bias_from_counts({"Sad": 1.3, "Stressed": 1.2, "Happy": 1.1, "Recovering": 1.0, "Depressed": 0.8, "Surprised": 0.7}),
        "history_bias": compute_bias_from_counts({"Recovering": 1.7, "Depressed": 1.1, "Sad": 1.0, "Stressed": 0.9, "Happy": 0.8, "Surprised": 0.5}),
    }
    output_path = Path("models") / "fusion_config.json"
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(dataset_stats, indent=2), encoding="utf-8")
    print(f"Saved fusion config to {output_path}")


if __name__ == "__main__":
    main()
