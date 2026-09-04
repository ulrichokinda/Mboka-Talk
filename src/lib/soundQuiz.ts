// Quiz de discrimination auditive (module « Sons difficiles ») :
// l'utilisateur écoute UN mot d'une paire minimale et choisit ce qu'il a
// entendu. Pas de reconnaissance vocale : pur exercice d'écoute, sans coût
// serveur.

import type { SoundFocus } from '../types';

export interface SoundQuizQuestion {
  id: string;
  /** token audio joué (mot entendu) */
  audio: string;
  /** options proposées (les deux mots de la paire) */
  options: string[];
  /** la bonne réponse = le token joué */
  answer: string;
  /** explication de la différence (français) */
  note: string;
  /** contexte métier éventuel de la paire */
  job?: string;
  pairId: string;
}

/** Construit n questions : pour chaque, une paire au hasard et un côté au hasard. */
export function buildSoundQuiz(focus: SoundFocus, n = 5): SoundQuizQuestion[] {
  const pairs = focus.pairs;
  if (pairs.length === 0) return [];
  const questions: SoundQuizQuestion[] = [];
  for (let i = 0; i < n; i++) {
    const pair = pairs[Math.floor(Math.random() * pairs.length)];
    const sideUp = Math.random() < 0.5;
    const audio = sideUp ? pair.a : pair.b;
    questions.push({
      id: `${focus.id}-q${i}`,
      audio,
      options: sideUp ? [pair.a, pair.b] : [pair.b, pair.a],
      answer: audio,
      note: pair.note,
      job: pair.job,
      pairId: pair.id,
    });
  }
  return questions;
}
