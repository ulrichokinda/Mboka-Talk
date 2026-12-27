// Liens croisés inverses (fiche §2.5, V2) : depuis une leçon du parcours,
// retrouver la ou les fiches « Sons difficiles » du chapitre.
//
// Source unique : le parcours (src/data/curriculum.ts) et les fiches
// (src/data/sounds.ts). Aucun contenu n'est dupliqué.

import { CHAPTERS } from '../data/curriculum';
import { SOUNDS, soundsForChapter } from '../data/sounds';
import type { SoundFocus } from '../types';

/** Fiches « Sons difficiles » rattachées à une leçon (via son unité / chapitre). */
export function soundsForLesson(lessonId: string): SoundFocus[] {
  const found = new Map<string, SoundFocus>();
  for (const chapter of CHAPTERS) {
    const inChapter = chapter.units.some((unit) => unit.lessonIds.includes(lessonId));
    if (!inChapter) continue;
    // 1. Son explicitement porté par l'unité de la leçon.
    for (const unit of chapter.units) {
      if (!unit.lessonIds.includes(lessonId) || !unit.soundId) continue;
      const fiche = SOUNDS.find((s) => s.id === unit.soundId);
      if (fiche) found.set(fiche.id, fiche);
    }
    // 2. Sinon, les fiches du chapitre (1 ou 2) : c'est le lien déjà affiché
    //    dans le parcours, on le rend aussi accessible depuis la leçon.
    if (found.size === 0) {
      for (const fiche of soundsForChapter(chapter.id)) found.set(fiche.id, fiche);
    }
  }
  return [...found.values()];
}
