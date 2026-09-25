// Audio des histoires courtes (fiche §10.2) : un MP3 par paragraphe, voix
// africaine (pipeline §8.2), repli synthèse vocale si le fichier manque, et
// court-circuit TTS en mode économie de données (§8.3).

import { tokenSlug } from './audioTokens';
import { speak, stopSpeaking } from './tts';
import { store } from './store';

interface StoryManifest {
  version: number;
  voice: string;
  files: Record<string, Record<string, string>>; // storyId -> index -> fichier
}

let manifest: StoryManifest | null = null;
let loading: Promise<void> | null = null;
let currentAudio: HTMLAudioElement | null = null;
const listeners = new Set<() => void>();

export function subscribeStoryAudio(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function emit(): void {
  listeners.forEach((cb) => cb());
}

export function loadStoryManifest(): Promise<void> {
  loading ??= fetch('/audio/stories/manifest.json')
    .then((r) => (r.ok ? (r.json() as Promise<StoryManifest>) : null))
    .then((m) => {
      manifest = m;
      emit();
    })
    .catch(() => {
      manifest = null;
    });
  return loading;
}

/** URL du MP3 d'un paragraphe, ou null si absent du manifest. */
export function storyAudioUrl(storyId: string, paragraphIndex: number): string | null {
  const file = manifest?.files[storyId]?.[String(paragraphIndex)];
  return file ? `/audio/stories/${storyId}/${file}` : null;
}

export function stopStoryAudio(): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.onended = null;
    currentAudio = null;
  }
  stopSpeaking();
}

/**
 * Joue un paragraphe : MP3 si disponible (et pas en dataSaver), sinon TTS.
 * Retourne false si rien n'a pu être joué.
 */
export function playStoryParagraph(
  storyId: string,
  paragraphIndex: number,
  text: string,
  { onEnd }: { onEnd?: () => void } = {},
): boolean {
  stopStoryAudio();
  if (store.settings.dataSaver) {
    return speak(text, { rate: 0.9, onEnd });
  }
  const url = storyAudioUrl(storyId, paragraphIndex);
  if (url) {
    let ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      currentAudio = null;
      onEnd?.();
    };
    const a = new Audio(url);
    currentAudio = a;
    a.onended = finish;
    a.onerror = () => {
      finish();
      speak(text, { rate: 0.9, onEnd: finish });
    };
    void a.play().catch(() => {
      finish();
      speak(text, { rate: 0.9, onEnd: finish });
    });
    return true;
  }
  return speak(text, { rate: 0.9, onEnd });
}

/** Nom de fichier attendu pour un paragraphe (miroir du générateur). */
export function storyParagraphSlug(text: string, index: number): string {
  return `p${String(index + 1).padStart(2, '0')}-${tokenSlug(text).slice(0, 40)}.mp3`;
}
