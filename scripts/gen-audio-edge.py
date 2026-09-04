#!/usr/bin/env python3
"""Génère les fichiers MP3 du module « Sons difficiles » avec edge-tts.

Usage : python scripts/gen-audio-edge.py <jobs.json> <out_dir>
jobs.json : [{"text": "...", "voice": "en-US-AriaNeural", "rate": "+0%", "rel": "th/think.mp3"}]

Idempotent : les fichiers déjà générés (>= 1 Ko) sont sautés, ce qui permet de
relancer sans regénérer tout l'audio. Sortie : MP3 24 kHz mono (léger, adapté
entrée de gamme Android et faible connexion).
"""

import asyncio
import json
import os
import sys

MIN_SIZE = 1000


async def generate(job: dict, out_dir: str) -> bool:
    rel = job["rel"]
    out = os.path.join(out_dir, rel)
    if os.path.exists(out) and os.path.getsize(out) > MIN_SIZE:
        return True
    os.makedirs(os.path.dirname(out), exist_ok=True)
    try:
        import edge_tts

        kwargs = {
            "text": job["text"],
            "voice": job.get("voice", "en-US-AriaNeural"),
        }
        # rate n'existe que dans edge-tts >= 6.1 ; on s'en passe sinon
        try:
            com = edge_tts.Communicate(rate=job.get("rate", "+0%"), **kwargs)
        except TypeError:
            com = edge_tts.Communicate(**kwargs)
        await com.save(out)
        return True
    except Exception as e:  # noqa: BLE001 — rapport et continue
        print(f"ERR {rel}: {e}", file=sys.stderr)
        return False


async def main() -> int:
    if len(sys.argv) < 3:
        print("usage: python gen-audio-edge.py <jobs.json> <out_dir>", file=sys.stderr)
        return 2
    with open(sys.argv[1], encoding="utf-8") as f:
        jobs = json.load(f)
    out_dir = sys.argv[2]
    results = await asyncio.gather(*(generate(j, out_dir) for j in jobs))
    failed = [j["rel"] for j, ok in zip(jobs, results) if not ok]
    print(f"edge-tts : {sum(results)}/{len(jobs)} fichiers OK ({len(failed)} échecs)")
    for rel in failed:
        print(f"  échec : {rel}", file=sys.stderr)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))