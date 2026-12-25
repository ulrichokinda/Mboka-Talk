// Téléchargement des audios « Sons difficiles » par chapitre, stockage local
// et suppression. Les fichiers sont placés dans le même cache que le service
// worker (mboka-audio-v1) : une fois téléchargés, ils se lisent hors-ligne.

const AUDIO_CACHE = 'mboka-audio-v1';
const MANIFEST_PATH = 'audio/sounds-fiches/manifest.json';

interface AudioManifest {
  fichiers: Record<string, { octets: number; texte: string; type: string; vitesse: string; fiche: string }>;
}

let manifest: AudioManifest | null = null;
let manifestPromise: Promise<AudioManifest | null> | null = null;

function absolute(path: string): string {
  if (typeof document === 'undefined') return `/${path}`;
  return new URL(path, document.baseURI).href;
}

/** Manifest des tailles (facultatif : sert à afficher le poids avant téléchargement). */
export function loadFichesAudioManifest(): Promise<AudioManifest | null> {
  if (!manifestPromise) {
    manifestPromise = fetch(MANIFEST_PATH)
      .then((r) => (r.ok ? (r.json() as Promise<AudioManifest>) : null))
      .then((m) => {
        manifest = m;
        return m;
      })
      .catch(() => null);
  }
  return manifestPromise;
}

/** Poids total (octets) d'une liste de chemins d'après le manifest. */
function audioBytes(paths: string[]): number {
  if (!manifest?.fichiers) return 0;
  return paths.reduce((sum, p) => sum + (manifest!.fichiers[p]?.octets ?? 0), 0);
}

function cacheAvailable(): boolean {
  return typeof caches !== 'undefined';
}

export interface ChapterDownloadState {
  cached: number;
  total: number;
  bytesCached: number;
  bytesTotal: number;
  /** Fichiers présents dans le cache (utile pour supprimer / savoir ce qui est prêt). */
  ready: boolean;
}

/** État de téléchargement d'un chapitre : combien de fichiers sont déjà en cache. */
export async function chapterDownloadState(paths: string[]): Promise<ChapterDownloadState> {
  const total = paths.length;
  const bytesTotal = audioBytes(paths);
  if (!cacheAvailable() || total === 0) {
    return { cached: 0, total, bytesCached: 0, bytesTotal, ready: false };
  }
  try {
    const cache = await caches.open(AUDIO_CACHE);
    let cached = 0;
    let bytesCached = 0;
    for (const p of paths) {
      const hit = await cache.match(absolute(p));
      if (hit) {
        cached += 1;
        bytesCached += manifest?.fichiers?.[p]?.octets ?? 0;
      }
    }
    return { cached, total, bytesCached, bytesTotal, ready: total > 0 && cached === total };
  } catch {
    return { cached: 0, total, bytesCached: 0, bytesTotal, ready: false };
  }
}

export interface DownloadResult {
  downloaded: number;
  failed: number;
  total: number;
}

/**
 * Télécharge en cache tous les fichiers d'un chapitre (ignore ceux déjà là).
 * Retourne le nombre téléchargé / échoué pour afficher un bilan honnête.
 */
export async function downloadChapterAudio(
  paths: string[],
  onProgress?: (done: number, total: number) => void,
): Promise<DownloadResult> {
  const total = paths.length;
  let downloaded = 0;
  let failed = 0;
  if (!cacheAvailable()) return { downloaded: 0, failed: total, total };
  try {
    const cache = await caches.open(AUDIO_CACHE);
    let done = 0;
    for (const p of paths) {
      const url = absolute(p);
      try {
        if (await cache.match(url)) {
          downloaded += 1;
        } else {
          const res = await fetch(url);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          // On clone avant de lire le corps pour stocker une réponse intacte.
          await cache.put(url, res.clone());
          downloaded += 1;
        }
      } catch {
        failed += 1;
      }
      done += 1;
      onProgress?.(done, total);
    }
  } catch {
    failed = total - downloaded;
  }
  return { downloaded, failed, total };
}

/** Supprime du cache tous les fichiers audio d'un chapitre. */
export async function deleteChapterAudio(paths: string[]): Promise<number> {
  if (!cacheAvailable()) return 0;
  let removed = 0;
  try {
    const cache = await caches.open(AUDIO_CACHE);
    for (const p of paths) {
      if (await cache.delete(absolute(p))) removed += 1;
    }
  } catch {
    /* cache indisponible : rien à supprimer */
  }
  return removed;
}
