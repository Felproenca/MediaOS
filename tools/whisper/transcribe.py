from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
from typing import Any

import torch
import whisper


def atomic_json_write(target: Path, value: dict[str, Any]) -> None:
    temporary = target.with_suffix(f"{target.suffix}.{os.getpid()}.tmp")
    temporary.write_text(
        json.dumps(value, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    temporary.replace(target)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Executa OpenAI Whisper local com timestamps por palavra."
    )
    parser.add_argument("input", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--model", default="base")
    parser.add_argument("--language")
    parser.add_argument("--task", choices=("transcribe", "translate"), default="transcribe")
    parser.add_argument(
        "--model-dir",
        type=Path,
        default=Path(__file__).resolve().parent / "models",
    )
    args = parser.parse_args()

    source = args.input.resolve()
    if not source.is_file():
        raise SystemExit(f"Arquivo de entrada não encontrado: {source}")

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.model_dir.mkdir(parents=True, exist_ok=True)
    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = whisper.load_model(
        args.model,
        device=device,
        download_root=str(args.model_dir.resolve()),
    )
    result = model.transcribe(
        str(source),
        language=args.language,
        task=args.task,
        word_timestamps=True,
        fp16=device == "cuda",
        verbose=False,
    )
    result["_mediaos"] = {
        "engine": "openai-whisper",
        "engine_version": "20250625",
        "model": args.model,
        "device": device,
        "word_timestamps": True,
    }
    atomic_json_write(args.output, result)
    print(
        json.dumps(
            {
                "language": result.get("language"),
                "device": device,
                "segments": len(result.get("segments", [])),
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()

