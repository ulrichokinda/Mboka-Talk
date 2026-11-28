#!/usr/bin/env python3
"""Génère les MP3 : sons difficiles, écoutes progressives et histoires courtes.

Usage : python scripts/gen-audio-edge.py <jobs.json> <out_dir_sounds> <out_dir_listening> [out_dir_stories]
jobs.json : [{"text": "...", "voice": "en-US-AriaNeural", "rate": "+0%", "rel": "th/think.mp3", "root": "sounds"}]

Le champ « root » (« sounds », « listening » ou « stories ») choisit le dossier
de sortie ; « sounds » est le repli pour compatibilité avec les anciens jobs.json.

Idempotent : les fichiers déjà générés (>= 1 Ko) sont sautés, ce qui permet de
relancer sans regénérer tout l'audio. Sortie : MP3 24 kHz mono (léger, adapté
entrée de gamme Android et faible connexion).
"""

import asyncio
import json
import os
import sys

MIN_SIZE = 1000

# Le service de synthèse limite le débit : envoyer les 350 requêtes à la fois
# renvoie des 403 « Invalid response status » en masse. On borne la concurrence
# et on réessaie avec une attente croissante (les erreurs sont transitoires).
MAX_CONCURRENT = int(os.environ.get("MBOKA_AUDIO_CONCURRENCY", "4"))
RETRIES = int(os.environ.get("MBOKA_AUDIO_RETRIES", "4"))

_sem = asyncio.Semaphore(MAX_CONCURRENT)


async def _synthesise(job: dict, out_dirs: dict) -> bool:
    """Une tentative. True si le fichier est présent et valide."""
    rel = job["rel"]
    root = job.get("root", "sounds")
    out_dir = out_dirs.get(root)
    if out_dir is None:
        print(f"ERR {rel}: root inconnu « {root} »", file=sys.stderr)
        return False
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
        # Un fichier tronqué (0 octet) ne doit pas passer pour un succès.
        return os.path.exists(out) and os.path.getsize(out) > MIN_SIZE
    except Exception as e:  # noqa: BLE001 — rapport et continue
        print(f"ERR {rel}: {e}", file=sys.stderr)
        if os.path.exists(out) and os.path.getsize(out) <= MIN_SIZE:
            os.remove(out)
        return False


async def generate(job: dict, out_dirs: dict) -> bool:
    async with _sem:
        for attempt in range(RETRIES):
            if await _synthesise(job, out_dirs):
                return True
            if attempt < RETRIES - 1:
                await asyncio.sleep(2 ** attempt)  # 1 s, 2 s, 4 s…
        return False


async def main() -> int:
    if len(sys.argv) < 4:
        print("usage: python gen-audio-edge.py <jobs.json> <out_dir_sounds> <out_dir_listening>", file=sys.stderr)
        return 2
    with open(sys.argv[1], encoding="utf-8") as f:
        jobs = json.load(f)
    out_dirs = {"sounds": sys.argv[2], "listening": sys.argv[3]}
    if len(sys.argv) > 4:
        out_dirs["stories"] = sys.argv[4]
    results = await asyncio.gather(*(generate(j, out_dirs) for j in jobs))
    failed = [j["rel"] for j, ok in zip(jobs, results) if not ok]
    print(f"edge-tts : {sum(results)}/{len(jobs)} fichiers OK ({len(failed)} échecs)")
    for rel in failed:
        print(f"  échec : {rel}", file=sys.stderr)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))