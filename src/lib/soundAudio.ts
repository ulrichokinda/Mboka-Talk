// Audio du module « Sons difficiles » : chaque fiche porte le chemin explicite
// de ses MP3 préenregistrés (voix britannique, hors-ligne après téléchargement
// ou mise en cache). Repli sur la synthèse vocale du téléphone si le fichier
// manque ou si le mode économie de données est actif.

import { speak, stopSpeaking } from './tts';
import { store } from './store';

let currentAudio: HTMLAudioElement | null = null;

/** Coupe la lecture en cours (fichier ou synthèse vocale). */
export function stopSoundAudio(): void {
  stopSpeaking();
  if (currentAudio) {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    currentAudio = null;
  }
}

/**
 * Joue un fichier audio préenregistré. Si le fichier est absent, illisible ou
 * si le mode lite est actif, lit le texte avec la voix du téléphone.
 * Un seul audio à la fois : la lecture précédente est coupée.
 */
export function playSoundAudio(
  path: string | undefined,
  fallbackText: string,
  { onEnd }: { onEnd?: () => void } = {},
): boolean {
  stopSoundAudio();
  // Mode économie de données (ou pas de fichier) : synthèse vocale directe.
  if (!path || store.settings.dataSaver) {
    return speak(fallbackText, { onEnd });
  }
  let ended = false;
  const audio = new Audio(path);
  currentAudio = audio;
  const finish = () => {
    if (audio === currentAudio) currentAudio = null;
    if (ended) return;
    ended = true;
    onEnd?.();
  };
  const fallback = () => {
    // Fichier indisponible (hors-ligne sans téléchargement, 404) ou lecture refusée : repli TTS.
    finish();
    speak(fallbackText, { onEnd: finish });
  };
  audio.onended = finish;
  audio.onerror = fallback;
  void audio.play().catch(fallback);
  return true;
}
