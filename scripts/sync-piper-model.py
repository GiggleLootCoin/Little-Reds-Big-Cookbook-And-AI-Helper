#!/usr/bin/env python3
"""Fetch and verify the open Piper Cori English (UK) medium voice model."""
from __future__ import annotations

import hashlib
import tempfile
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "models"
URL = "https://github.com/Community-Access/quill/releases/download/assets-v1/piper-voice-en_GB-cori-medium.zip"
EXPECTED_SHA256 = "e804e7720914817496a5e9bdd6f43b4ef65694cc1ff498e19f55d459ed07a506"
VOICE_FILE = "en_GB-cori-medium.onnx"
CONFIG_FILE = "en_GB-cori-medium.onnx.json"


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temp_dir:
        archive = Path(temp_dir) / "piper-cori.zip"
        request = urllib.request.Request(URL, headers={"User-Agent": "LittleRedsCookbook-PiperModelSync/1.0"})
        with urllib.request.urlopen(request, timeout=180) as response, archive.open("wb") as output:
            while True:
                chunk = response.read(1024 * 1024)
                if not chunk:
                    break
                output.write(chunk)

        actual = sha256(archive)
        if actual != EXPECTED_SHA256:
            raise RuntimeError(f"Piper model archive checksum mismatch: {actual}")

        with zipfile.ZipFile(archive) as zipped:
            names = zipped.namelist()
            model_name = next((name for name in names if name.endswith(VOICE_FILE)), None)
            config_name = next((name for name in names if name.endswith(CONFIG_FILE)), None)
            card_name = next((name for name in names if name.endswith("MODEL_CARD")), None)
            if not model_name or not config_name:
                raise RuntimeError("Verified archive did not contain both the ONNX model and its JSON config.")
            for source_name, target_name in (
                (model_name, VOICE_FILE),
                (config_name, CONFIG_FILE),
            ):
                target = OUTPUT / target_name
                with zipped.open(source_name) as source, target.open("wb") as output:
                    while True:
                        chunk = source.read(1024 * 1024)
                        if not chunk:
                            break
                        output.write(chunk)
            if card_name:
                (OUTPUT / "piper-cori-model-card.txt").write_bytes(zipped.read(card_name))

    notice = (
        "Voice: en_GB-cori-medium (Piper, English UK)\n"
        "Source archive: " + URL + "\n"
        "Archive SHA-256: " + EXPECTED_SHA256 + "\n"
        "Model file: " + VOICE_FILE + "\n"
        "Model configuration: " + CONFIG_FILE + "\n"
        "No audio/video content is included; this is a public neural voice model.\n"
    )
    (OUTPUT / "piper-cori-source.txt").write_text(notice, encoding="utf-8")
    print("Verified and installed Piper Cori model files in public/models.")


if __name__ == "__main__":
    main()
