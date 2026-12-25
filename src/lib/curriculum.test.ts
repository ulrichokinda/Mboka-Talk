import { describe, expect, it } from 'vitest';
import {
  CHAPTERS,
  CHAPTERS_BY_ID,
  CURRICULUM_LESSON_IDS,
  chapterForPlacement,
} from '../data/curriculum';
import { LESSONS_BY_ID, PACKS } from '../data/lessons';
import {
  buildChapterTest,
  chapterStats,
  chapterTestPassMark,
  chapterUnlocked,
  currentChapter,
  nextUnit,
  progressUnits,
  unitUnlocked,
} from './curriculum';

const ch1 = CHAPTERS_BY_ID.c1;
const ch2 = CHAPTERS_BY_ID.c2;

/** `isDone` factice : vrai seulement pour les leçons listées. */
const doneFor = (ids: string[]) => (id: string) => ids.includes(id);

/** Les leçons des N premières unités d’un chapitre (part arrondie). */
const progressAt = (chapter: (typeof CHAPTERS)[number], share: number) => {
  const units = progressUnits(chapter);
  const count = Math.max(1, Math.ceil(units.length * share));
  return units.slice(0, count).flatMap((u) => u.lessonIds);
};

describe('parcours — contenu', () => {
  it('chaque leçon référencée existe réellement', () => {
    expect(CURRICULUM_LESSON_IDS.length).toBe(56);
    for (const id of CURRICULUM_LESSON_IDS) {
      expect(LESSONS_BY_ID[id], `leçon inconnue : ${id}`).toBeTruthy();
    }
  });

  it('chaque chapitre a au moins 4 leçons', () => {
    for (const chapter of CHAPTERS) {
      const ids = progressUnits(chapter).flatMap((u) => u.lessonIds);
      expect(ids.length, chapter.id).toBeGreaterThanOrEqual(4);
    }
  });

  it('chaque chapitre et unité a une image et un exemple du quotidien', () => {
    for (const chapter of CHAPTERS) {
      expect(chapter.image, chapter.id).toBeTruthy();
      expect(chapter.example?.en, chapter.id).toBeTruthy();
      expect(chapter.example?.fr, chapter.id).toBeTruthy();
      for (const unit of progressUnits(chapter)) {
        expect(unit.image, unit.id).toBeTruthy();
        expect(unit.example?.en, unit.id).toBeTruthy();
        expect(unit.example?.fr, unit.id).toBeTruthy();
      }
    }
  });

  it('chaque leçon du parcours a un exemple illustré', () => {
    for (const id of CURRICULUM_LESSON_IDS) {
      expect(LESSONS_BY_ID[id].phrases.some((p) => p.image), id).toBe(true);
    }
  });

  it('aucune leçon du parcours n’apparaît dans un pack visible', () => {
    const visiblePackLessonIds = new Set(
      PACKS.filter((p) => p.section !== 'parcours').flatMap((p) => p.lessonIds),
    );
    for (const id of CURRICULUM_LESSON_IDS) {
      expect(visiblePackLessonIds.has(id), `leçon partagée avec Packs : ${id}`).toBe(false);
    }
  });

  it('les parcours thématiques ajoutés sont complets et cohérents', () => {
    const vie = CHAPTERS_BY_ID.c13;
    const argent = CHAPTERS_BY_ID.c14;
    expect(vie.access).toBe('free');
    expect(vie.prerequisiteId).toBe('c1');
    expect(progressUnits(vie)).toHaveLength(4);
    expect(argent.access).toBe('paid');
    expect(argent.prerequisiteId).toBe('c2');
    expect(progressUnits(argent)).toHaveLength(4);

    for (const id of [...vie.units, ...argent.units].flatMap((u) => u.lessonIds)) {
      expect(LESSONS_BY_ID[id], `leçon inconnue : ${id}`).toBeTruthy();
    }
    expect(buildChapterTest(vie, LESSONS_BY_ID)).toHaveLength(8);
    expect(buildChapterTest(argent, LESSONS_BY_ID)).toHaveLength(8);

    // La vie pratique est gratuite et s’ouvre dès le chapitre 1 réussi.
    expect(chapterUnlocked(vie, CHAPTERS, LESSONS_BY_ID, () => false, (id) => id === 'c1')).toBe(
      true,
    );
    // L’argent reste payant et suit la bifurcation du chapitre 2.
    expect(chapterUnlocked(argent, CHAPTERS, LESSONS_BY_ID, () => false, () => false)).toBe(false);
  });

  it('les unités de révision ne comptent pas dans la progression', () => {
    expect(ch1.units.filter((u) => u.kind === 'review')).toHaveLength(1);
    expect(progressUnits(ch1).length).toBe(ch1.units.length - 1);
  });

  it('la progression se dérive des unités terminées', () => {
    // La progression compte des UNITÉS terminées (chaque unité = toutes ses leçons).
    const total = progressUnits(ch1).length;
    expect(chapterStats(ch1, LESSONS_BY_ID, () => false)).toEqual({
      done: 0,
      total,
      percent: 0,
    });
    const all = progressUnits(ch1).flatMap((u) => u.lessonIds);
    expect(chapterStats(ch1, LESSONS_BY_ID, doneFor(all))).toEqual({
      done: total,
      total,
      percent: 100,
    });
  });
});

describe('parcours — déblocage', () => {
  const all = progressUnits(ch1).flatMap((u) => u.lessonIds);

  it('le chapitre 1 est toujours ouvert', () => {
    expect(chapterUnlocked(ch1, CHAPTERS, LESSONS_BY_ID, () => false, () => false)).toBe(true);
  });

  it('le chapitre 2 ne s’ouvre qu’à 80 % du chapitre 1', () => {
    const eighty = progressAt(ch1, 0.8);
    const justUnder: string[] = [];
    expect(chapterStats(ch1, LESSONS_BY_ID, doneFor(justUnder)).percent).toBeLessThan(80);
    expect(
      chapterUnlocked(ch2, CHAPTERS, LESSONS_BY_ID, doneFor(justUnder), () => false),
    ).toBe(false);

    expect(
      chapterUnlocked(ch2, CHAPTERS, LESSONS_BY_ID, doneFor(eighty), () => false),
    ).toBe(true);
  });

  it('un test de passage réussi ouvre le chapitre suivant', () => {
    expect(chapterUnlocked(ch2, CHAPTERS, LESSONS_BY_ID, () => false, (id) => id === 'c1')).toBe(
      true,
    );
    expect(chapterUnlocked(ch2, CHAPTERS, LESSONS_BY_ID, doneFor(all), () => false)).toBe(true);
  });

  it('propose la prochaine unité non terminée', () => {
    expect(nextUnit(ch1, LESSONS_BY_ID, () => false)?.id).toBe('c1-plus');
    const firstUnitLessons = ch1.units[0].lessonIds;
    expect(nextUnit(ch1, LESSONS_BY_ID, doneFor(firstUnitLessons))?.id).toBe('c1-plus2');
    const allUnits = progressUnits(ch1).flatMap((u) => u.lessonIds);
    expect(nextUnit(ch1, LESSONS_BY_ID, doneFor(allUnits))).toBeNull();
  });

  it('le chapitre courant est le premier non terminé', () => {
    expect(currentChapter(CHAPTERS, LESSONS_BY_ID, () => false, () => false).id).toBe('c1');
    const all = progressUnits(ch1).flatMap((u) => u.lessonIds);
    expect(currentChapter(CHAPTERS, LESSONS_BY_ID, doneFor(all), () => false).id).toBe('c2');
  });

  it('un chapitre payant n’ouvre que sa première unité sans abonnement', () => {
    const trial = ch2.units[0];
    const second = { id: 'c2-second', title: 'Seconde unité', lessonIds: ['px-c3-hotel'] };
    const chapterWithTwo = { ...ch2, units: [trial, second] };
    const anyLesson = () => true;
    expect(unitUnlocked(trial, chapterWithTwo, LESSONS_BY_ID, anyLesson, false)).toBe(true);
    expect(unitUnlocked(second, chapterWithTwo, LESSONS_BY_ID, anyLesson, false)).toBe(false);
    expect(unitUnlocked(second, chapterWithTwo, LESSONS_BY_ID, anyLesson, true)).toBe(true);
  });

  it('le test de niveau place sans verrouiller', () => {
    expect(chapterForPlacement('a1')).toBe('c1');
    expect(chapterForPlacement('a2')).toBe('c2');
    expect(chapterForPlacement('b1')).toBe('c3');
    expect(chapterForPlacement(undefined)).toBe('c1');
  });

  it('les parcours métiers bifurquent au chapitre 2, sans attendre la fin du tronc', () => {
    const c7 = CHAPTERS_BY_ID.c7;
    // Chapitre 2 vide : le métier reste fermé, même si les chapitres 3-6 sont vierges.
    expect(chapterUnlocked(c7, CHAPTERS, LESSONS_BY_ID, () => false, () => false)).toBe(false);
    // Chapitre 2 à 80 % : le métier ouvre, sans toucher aux chapitres 3 à 6.
    const eighty = progressAt(ch2, 0.8);
    expect(
      chapterUnlocked(c7, CHAPTERS, LESSONS_BY_ID, doneFor(eighty), () => false),
    ).toBe(true);
    // Le chapitre 8 suit la même bifurcation.
    expect(
      chapterUnlocked(CHAPTERS_BY_ID.c8, CHAPTERS, LESSONS_BY_ID, doneFor(eighty), () => false),
    ).toBe(true);
    expect(c7.prerequisiteId).toBe('c2');
  });

  it('le chapitre de placement ouvre la chaîne jusqu’à lui', () => {
    const c3 = CHAPTERS_BY_ID.c3;
    const c4 = CHAPTERS_BY_ID.c4;
    // A2 → chapitre 2 : ouverts et précédents compris
    expect(chapterUnlocked(ch2, CHAPTERS, LESSONS_BY_ID, () => false, () => false, 'c2')).toBe(
      true,
    );
    expect(chapterUnlocked(c3, CHAPTERS, LESSONS_BY_ID, () => false, () => false, 'c2')).toBe(
      false,
    );
    // B1 → chapitre 3 : ouvert, et le chapitre 4 reste à mériter
    expect(chapterUnlocked(c3, CHAPTERS, LESSONS_BY_ID, () => false, () => false, 'c3')).toBe(
      true,
    );
    expect(chapterUnlocked(c4, CHAPTERS, LESSONS_BY_ID, () => false, () => false, 'c3')).toBe(
      false,
    );
    // Sans placement, rien ne change : le chapitre 3 reste fermé au départ
    expect(chapterUnlocked(c3, CHAPTERS, LESSONS_BY_ID, () => false, () => false)).toBe(false);
  });

  it('met en avant le chapitre de placement comme chapitre courant', () => {
    expect(currentChapter(CHAPTERS, LESSONS_BY_ID, () => false, () => false, 'c2').id).toBe('c2');
    expect(currentChapter(CHAPTERS, LESSONS_BY_ID, () => false, () => false, 'c3').id).toBe('c3');
    expect(currentChapter(CHAPTERS, LESSONS_BY_ID, () => false, () => false).id).toBe('c1');
  });

  it('passe au chapitre suivant une fois le chapitre de placement terminé', () => {
    const c3 = CHAPTERS_BY_ID.c3;
    const all = progressUnits(c3).flatMap((u) => u.lessonIds);
    expect(currentChapter(CHAPTERS, LESSONS_BY_ID, doneFor(all), () => false, 'c3').id).toBe('c4');
  });
});

describe('parcours — test de chapitre', () => {
  it('construit 8 questions déterministes à 4 propositions', () => {
    const a = buildChapterTest(ch1, LESSONS_BY_ID);
    const b = buildChapterTest(ch1, LESSONS_BY_ID);
    expect(a.length).toBe(8);
    expect(a).toEqual(b);
    for (const q of a) {
      expect(q.options).toHaveLength(4);
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(4);
      expect(q.prompt).toContain('«');
    }
    expect(new Set(a.map((q) => q.answer)).size).toBe(8);
  });

  it('demande 7 bonnes réponses sur 8 (80 %)', () => {
    expect(chapterTestPassMark(8)).toBe(7);
    expect(chapterTestPassMark(10)).toBe(8);
  });
});
