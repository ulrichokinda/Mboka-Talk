// Audio de l'écoute progressive (fiche §6.1) : fichiers préenregistrés par
// scripts/gen-audio.mjs (un MP3 par réplique), repli synthèse vocale si un
// fichier manque (dev sans audio généré). Même mécanique que soundAudio.ts :
// manifest précaché par le service worker, lecture hors-ligne après 1re ouverture.

import { tokenSlug } from './audioTokens';
import { speak, stopSpeaking } from './tts';
import { store } from './store';

interface ListenManifest {
  version: number;
  voice: string;
  files: Record<string, Record<string, string>>; // dialogueId -> texte -> fichier
}

let manifest: ListenManifest | null = null;
let loadPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

/** Chargement unique du manifest (silencieux en cas d'échec → repli TTS). */
export function loadListenManifest(): Promise<void> {
  if (!loadPromise) {
    loadPromise = fetch('audio/listening/manifest.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => {
        manifest = m;
      })
      .catch(() => {
        manifest = null;
      })
      .finally(() => {
        listeners.forEach((cb) => cb());
      });
  }
  return loadPromise;
}

export function subscribeListenAudio(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** URL d'une réplique, ou null si le fichier n'existe pas (repli TTS). */
export function listenAudioUrl(dialogueId: string, text: string): string | null {
  const file = manifest?.files?.[dialogueId]?.[text];
  return file ? `audio/listening/${dialogueId}/${file}` : null;
}

// ---------------------------------------------------------------------------
// Lecture : un seul lecteur à la fois (coupe l'audio précédent, fichier ou TTS)
// ---------------------------------------------------------------------------

let currentAudio: HTMLAudioElement | null = null;

/** Coupe toute lecture en cours (fichier ou synthèse vocale). */
export function stopListenAudio(): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio = null;
  }
  stopSpeaking();
}

/**
 * Joue une réplique d'un dialogue : fichier préenregistré si disponible, sinon
 * repli TTS. Coupe toute lecture en cours. Retourne false si rien ne peut être
 * joué. Rate : un peu plus lent que la normale pour la compréhension.
 */
export function playListenLine(
  dialogueId: string,
  text: string,
  { rate = 0.85, onEnd }: { rate?: number; onEnd?: () => void } = {},
): boolean {
  stopListenAudio();
  // Mode économie de données (fiche §8.3) : on saute le MP3, TTS direct.
  if (store.settings.dataSaver) {
    return speak(text, { rate, onEnd });
  }
  const url = listenAudioUrl(dialogueId, text);
  if (url) {
    // Garde-fou : onEnd ne part qu'une seule fois (fin, erreur ou repli TTS).
    let ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      onEnd?.();
    };
    const a = new Audio(url);
    currentAudio = a;
    a.onended = finish;
    a.onerror = finish;
    void a.play().catch(() => {
      // Fichier indisponible (404 / blocage) → repli synthèse vocale
      finish();
      speak(text, { rate, onEnd: finish });
    });
    return true;
  }
  return speak(text, { rate, onEnd });
}

/** Nom de fichier attendu pour une réplique (miroir du générateur). */
export function listenLineSlug(text: string): string {
  return tokenSlug(text);
}
