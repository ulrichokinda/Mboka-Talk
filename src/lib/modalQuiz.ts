// Jeu de quiz « verbes modaux » : QCM à 4 options avec explication pédagogique.
// Les options fausses sont les erreurs CLASSIQUES du francophone (cans, can to,
// don't can…) : chaque question est un micro-cours, pas un simple test.

import type { ModalQuizItem } from '../data/modaux';

export interface ModalQuizQuestion {
  modal: string;
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

/** Mélange les options en conservant la bonne réponse identifiable par valeur. */
function shuffleOptions(q: ModalQuizItem): ModalQuizQuestion {
  const unique = [...new Set(q.options)];
  const sorted = [...unique].sort(() => Math.random() - 0.5);
  return { ...q, options: sorted };
}

/** Construit une session : items choisis, options mélangées. */
export function buildModalQuiz(pool: ModalQuizItem[], n = 10): ModalQuizQuestion[] {
  return pool.slice(0, n).map(shuffleOptions);
}
