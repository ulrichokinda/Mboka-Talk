#!/usr/bin/env python3
"""Synthèse locale des audios « Sons difficiles » (accent britannique).

Moteur : Kokoro-82M (licence Apache 2.0, usage commercial autorisé), voix
britannique `bf_emma` (en-GB). Tout tourne sur la machine, aucun service tiers.

Usage :
  python scripts/gen-sound-fiches-kokoro.py <jobs.json> <racine_public>

jobs.json : [{"text": "ship", "voice": "bf_emma", "speed": 1.0,
              "out": "audio/sounds-fiches/ship-sheep/son_ship-sheep_ship_gb.mp3"}]

Variables d'environnement :
  KOKORO_MODEL   chemin du modèle onnx (défaut : %TEMP%/kokoro/kokoro-v1.0.onnx)
  KOKORO_VOICES  chemin de voices-v1.0.bin (défaut : %TEMP%/kokoro/voices-v1.0.bin)
  MBOKA_AUDIO_FORCE=1  régénère les fichiers déjà présents

Sortie : MP3 mono 24 kHz, 40 kbit/s (léger pour Android d'entrée de gamme).
Idempotent : un fichier déjà présent (> 500 octets) est sauté.
"""

import json
import os
import sys
import tempfile
import time

MIN_SIZE = 500
BITRATE = 40  # kbit/s, mono parole


def encode_mp3(samples, sr: int) -> bytes:
    """float32 [-1..1] -> MP3 mono 24 kHz bas débit (lameenc)."""
    import lameenc
    import numpy as np

    peak = float(np.max(np.abs(samples))) if samples.size else 0.0
    if peak > 0:
        samples = samples / peak * 0.9
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype("<i2").tobytes()
    enc = lameenc.Encoder()
    enc.set_bit_rate(BITRATE)
    enc.set_in_sample_rate(sr)
    enc.set_out_sample_rate(24000)
    enc.set_channels(1)
    enc.set_quality(5)
    return bytes(enc.encode(pcm) + enc.flush())


def main() -> int:
    if len(sys.argv) < 3:
        print("usage: gen-sound-fiches-kokoro.py <jobs.json> <racine_public>", file=sys.stderr)
        return 2
    jobs_path, public_root = sys.argv[1], sys.argv[2]
    with open(jobs_path, encoding="utf-8") as f:
        jobs = json.load(f)

    force = os.environ.get("MBOKA_AUDIO_FORCE") == "1"
    todo = []
    for job in jobs:
        out = os.path.join(public_root, job["out"])
        if not force and os.path.exists(out) and os.path.getsize(out) > MIN_SIZE:
            continue
        todo.append(job)
    print(f"kokoro : {len(todo)} fichier(s) à générer sur {len(jobs)}")
    if not todo:
        return 0

    temp = tempfile.gettempdir()
    model_path = os.environ.get("KOKORO_MODEL", os.path.join(temp, "kokoro", "kokoro-v1.0.onnx"))
    voices_path = os.environ.get("KOKORO_VOICES", os.path.join(temp, "kokoro", "voices-v1.0.bin"))
    if not os.path.exists(model_path) or not os.path.exists(voices_path):
        print(
            "Modèle Kokoro introuvable.\n"
            f"  Télécharge kokoro-v1.0.onnx et voices-v1.0.bin dans {os.path.join(temp, 'kokoro')}\n"
            "  https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0",
            file=sys.stderr,
        )
        return 1

    from kokoro_onnx import Kokoro

    kokoro = Kokoro(model_path, voices_path)
    # Langue « en-gb » : prononciation britannique (RP / standard).
    lang = "en-gb"
    started = time.time()
    failed = []
    for i, job in enumerate(todo, 1):
        out = os.path.join(public_root, job["out"])
        try:
            os.makedirs(os.path.dirname(out), exist_ok=True)
            samples, sr = kokoro.create(
                job["text"],
                voice=job.get("voice", "bf_emma"),
                speed=float(job.get("speed", 1.0)),
                lang=lang,
            )
            with open(out, "wb") as f:
                f.write(encode_mp3(samples, sr))
            if os.path.getsize(out) <= MIN_SIZE:
                raise RuntimeError("fichier trop petit")
        except Exception as e:  # noqa: BLE001 — on rapporte et on continue
            if os.path.exists(out) and os.path.getsize(out) <= MIN_SIZE:
                os.remove(out)
            failed.append((job["out"], str(e)))
            print(f"ERR {job['out']}: {e}", file=sys.stderr)
        if i % 25 == 0 or i == len(todo):
            print(f"  {i}/{len(todo)} ({time.time() - started:.0f} s)")

    print(f"kokoro : {len(todo) - len(failed)}/{len(todo)} fichiers OK ({len(failed)} échecs)")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
