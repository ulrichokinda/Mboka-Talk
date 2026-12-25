// Niveau de l'apprenant pour le concours de la semaine (A1, A2 ou B1).
//
// Le niveau ne vient plus seulement du test de placement : il monte aussi
// quand l'apprenant avance dans l'app.
//   • Test de placement : niveau suggéré (A1 par défaut s'il n'a pas été passé).
//   • Parcours : un chapitre est « acquis » à 80 % de ses unités de contenu
//     (même seuil que pour ouvrir le chapitre suivant) ou quand son test de
//     passage est réussi. Un chapitre A2 acquis → A2 ; un chapitre B1 (ou plus)
//     acquis → B1.
//   • Grammaire : un niveau est « acquis » à 80 % de ses leçons (même seuil que
//     pour ouvrir le niveau suivant : `isGrammarLevelUnlocked`). Un niveau A2
//     acquis → A2 ; B1 (ou plus) → B1.
// On garde toujours le niveau le plus haut des trois. Le concours s'arrête à B1,
// donc B2, C1 et C2 comptent comme B1.
//
// Module pur (aucun DOM, aucun stockage) : testable directement.

import { CHAPTERS } from '../data/curriculum';
import { GRAMMAR_LEVELS } from '../data/grammar';
import type { ProgressState } from '../types';
import { progressUnits } from './curriculum';

/** Les trois niveaux du concours. */
export type LearnerLevel = 'a1' | 'a2' | 'b1';

const RANK: Record<LearnerLevel, number> = { a1: 0, a2: 1, b1: 2 };

/** Seuil d'acquisition (aligné sur le parcours et la grammaire). */
const LEVEL_MASTERY_RATIO = 0.8;

/** Ramène un niveau CECR (A1, A1+, A2, B1, B1+, B2, C1, C2) à A1 / A2 / B1. */
export function toLearnerLevel(level: string): LearnerLevel {
  const l = level.toLowerCase();
  if (l.startsWith('b') || l.startsWith('c')) return 'b1';
  if (l.startsWith('a2')) return 'a2';
  return 'a1';
}

function higher(a: LearnerLevel, b: LearnerLevel): LearnerLevel {
  return RANK[b] > RANK[a] ? b : a;
}

/**
 * Niveau acquis par le parcours : le plus haut niveau dont un chapitre est
 * terminé à 80 % (unités de contenu) ou validé par le test de passage.
 */
export function parcoursLevel(progress: Pick<ProgressState, 'completedLessons' | 'chaptersPassed'>): LearnerLevel {
  const done = progress.completedLessons ?? {};
  const passed = progress.chaptersPassed ?? {};
  let best: LearnerLevel = 'a1';
  for (const chapter of CHAPTERS) {
    const units = progressUnits(chapter);
    const doneUnits = units.filter(
      (u) => u.lessonIds.length > 0 && u.lessonIds.every((id) => Boolean(done[id])),
    ).length;
    const mastered = Boolean(passed[chapter.id]) || (units.length > 0 && doneUnits / units.length >= LEVEL_MASTERY_RATIO);
    if (mastered) best = higher(best, toLearnerLevel(chapter.level));
  }
  return best;
}

/**
 * Niveau acquis par la grammaire : le plus haut niveau dont 80 % des leçons
 * sont terminées (borne arrondie au-dessus, comme le déblocage du niveau suivant).
 */
export function grammarLearnerLevel(completedLessons: Record<string, string> | undefined): LearnerLevel {
  const done = completedLessons ?? {};
  let best: LearnerLevel = 'a1';
  for (const level of GRAMMAR_LEVELS) {
    const total = level.lessonIds.length;
    if (total === 0) continue;
    const doneCount = level.lessonIds.filter((id) => Boolean(done[id])).length;
    if (doneCount >= Math.ceil(total * LEVEL_MASTERY_RATIO)) {
      best = higher(best, toLearnerLevel(level.id));
    }
  }
  return best;
}

/** Niveau du concours : le plus haut entre placement, parcours et grammaire. */
export function learnerLevel(progress: ProgressState): LearnerLevel {
  const placement = progress.placement?.level ?? 'a1';
  let level: LearnerLevel = toLearnerLevel(placement);
  level = higher(level, parcoursLevel(progress));
  level = higher(level, grammarLearnerLevel(progress.completedLessons));
  return level;
}
