// Vitesse de la prononciation (Réglages → Son & audio).
//
// Module volontairement sans dépendance : le store y écrit le choix de
// l'utilisateur, et tts.ts le lit au moment de parler. Aucun import croisé,
// donc aucun risque de cycle store ⇄ tts.

/** Vitesses proposées dans les réglages. */
export const SPEECH_SPEEDS = [0.5, 1, 2] as const;
export type SpeechSpeed = (typeof SPEECH_SPEEDS)[number];

/** Toute valeur inconnue (ancienne sauvegarde, saisie libre) retombe sur 1×. */
export function normalizeSpeechSpeed(value: unknown): SpeechSpeed {
  return value === 0.5 || value === 2 ? value : 1;
}

let current: SpeechSpeed = 1;

/** Applique la vitesse choisie (appelé par le store). */
export function setSpeechSpeed(value: unknown): void {
  current = normalizeSpeechSpeed(value);
}

/** Vitesse courante (1× par défaut). */
export function speechSpeed(): SpeechSpeed {
  return current;
}

/**
 * Débit réel passé à la synthèse : un débit de base (posé) multiplié par la
 * vitesse choisie, borné à ce que les moteurs (navigateur et Android)
 * supportent proprement.
 */
export function speechRate(base: number): number {
  const rate = base * current;
  return Math.min(2, Math.max(0.4, Math.round(rate * 100) / 100));
}

/** Libellé affiché : « 0,5× », « 1× », « 2× ». */
export function speedLabel(value: number): string {
  return `${value === 0.5 ? '0,5' : value}×`;
}
