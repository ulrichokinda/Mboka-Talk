// Audio préenregistré du tronc et des conversations guidées (fiche §3.4, §8.2).
//
// Un MP3 par phrase clé, produit par scripts/gen-core-audio.mjs (Kokoro-82M,
// voix bf_emma). L'app joue le fichier s'il est dans le manifest, sinon elle
// retombe sur la voix du téléphone (TTS) : aucune régression si un audio
// manque ou si le mode économie de données est actif.
//
// Le service worker met en cache /audio/**/*.mp3 (CacheFirst) : un son déjà
// écouté reste disponible hors-ligne.

import { speak, stopSpeaking } from './tts';
import { store } from './store';

interface CoreManifest {
  version: number;
  voice: string;
  files: Record<string, string>; // texte (normalisé espaces) -> fichier sous audio/core/
}

let manifest: CoreManifest | null = null;
let loadPromise: Promise<void> | null = null;
let currentAudio: HTMLAudioElement | null = null;

/** Chargement unique du manifest (silencieux en cas d'échec → repli TTS). */
function loadCoreManifest(): Promise<void> {
  if (!loadPromise) {
    loadPromise = fetch('audio/core/manifest.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => {
        manifest = m;
      })
      .catch(() => {
        manifest = null;
      });
  }
  return loadPromise;
}

function cleanText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** URL d'une phrase préenregistrée, ou null (repli TTS). */
function coreAudioUrl(text: string): string | null {
  const rel = manifest?.files?.[cleanText(text)];
  return rel ? `audio/core/${rel}` : null;
}

/** Coupe la lecture en cours (fichier ou synthèse vocale). */
function stopCoreAudio(): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  stopSpeaking();
}

/**
 * Joue une phrase clé : MP3 préenregistré si disponible, sinon TTS. Coupe toute
 * lecture en cours. Retourne false si rien ne peut être joué.
 */
export function playCoreAudio(
  text: string,
  { rate = 0.95, onEnd }: { rate?: number; onEnd?: () => void } = {},
): boolean {
  stopCoreAudio();
  // Mode économie de données : on saute le MP3, TTS direct.
  if (store.settings.dataSaver) return speak(text, { rate, onEnd });
  const url = coreAudioUrl(text);
  if (url) {
    let ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      if (currentAudio) currentAudio = null;
      onEnd?.();
    };
    const a = new Audio(url);
    currentAudio = a;
    a.onended = finish;
    a.onerror = finish;
    void a.play().catch(() => {
      // Fichier indisponible (404 / blocage) → repli synthèse vocale.
      finish();
      speak(text, { rate, onEnd: finish });
    });
    return true;
  }
  return speak(text, { rate, onEnd });
}

// Préchargement discret du manifest au premier import (une requête légère,
// silencieuse en cas d'échec) : le premier appui joue déjà le MP3.
void loadCoreManifest();
