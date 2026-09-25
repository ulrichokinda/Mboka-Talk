// Audio du module « Sons difficiles » : fichiers préenregistrés hors-ligne
// (générés par scripts/gen-audio.mjs avec une voix anglaise) avec repli sur la
// synthèse vocale du navigateur si un fichier manque (dev sans audio généré).
//
// Le manifest.json (public/audio/sounds/manifest.json) mappe chaque token
// (mot/phrase) vers son fichier. Il est précaché par le service worker :
// tout le module est utilisable hors-ligne après la première ouverture.

import { soundAudioPath } from './audioTokens';
import { speak, stopSpeaking } from './tts';
import { store } from './store';

interface SoundManifest {
  version: number;
  voice: string;
  files: Record<string, Record<string, string>>; // focusId -> token -> fichier
}

let manifest: SoundManifest | null = null;
let loadPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

/** Chargement unique du manifest (silencieux en cas d'échec -> repli TTS). */
export function loadSoundManifest(): Promise<void> {
  if (!loadPromise) {
    loadPromise = fetch('audio/sounds/manifest.json')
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

export function subscribeSoundAudio(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** URL d'un token, ou null si le fichier n'existe pas (repli TTS). */
export function soundAudioUrl(focusId: string, token: string): string | null {
  const file = manifest?.files?.[focusId]?.[token];
  return file ? soundAudioPath(focusId, token) : null;
}

// ---------------------------------------------------------------------------
// Lecture : un seul lecteur à la fois (coupe l'audio précédent, fichier ou TTS)
// ---------------------------------------------------------------------------

let currentAudio: HTMLAudioElement | null = null;

/**
 * Joue un token : fichier préenregistré si disponible, sinon repli TTS.
 * Coupe toute lecture en cours (fichier ou synthèse vocale).
 * Retourne false si rien ne peut être joué.
 */
export function playSoundToken(
  focusId: string,
  token: string,
  { onEnd }: { onEnd?: () => void } = {},
): boolean {
  stopSpeaking();
  // Mode économie de données (fiche §8.3) : on saute le MP3, TTS direct.
  if (!import.meta.env.SSR && store.settings.dataSaver) {
    return speak(token, { onEnd });
  }
  const url = soundAudioUrl(focusId, token);
  if (url) {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.onended = null;
    }
    // Garde-fou : onEnd ne doit partir qu'une seule fois (fin naturelle, erreur
    // de fichier ou repli TTS — jamais deux callbacks en cascade).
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
      // Fichier indisponible (404 / blocage) -> repli synthèse vocale
      finish();
      speak(token, { onEnd: finish });
    });
    return true;
  }
  return speak(token, { onEnd });
}
