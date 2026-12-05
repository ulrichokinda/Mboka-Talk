// Logique pure du parcours (chapitres → unités → leçons).
//
// Aucune dépendance au store : on reçoit des prédicats (`isDone`,
// `isPassed`) pour rester testable et utilisable hors React. La progression est
// DÉRIVÉE des leçons déjà terminées (`completedLessons`) : les apprenants
// existants retrouvent donc leur avancement sans migration.

import { CHAPTERS, type CurriculumChapter, type CurriculumUnit } from '../data/curriculum';
import type { Lesson } from '../types';

/** Seuil de déblocage du chapitre suivant (et de réussite du test). */
export const CHAPTER_UNLOCK_RATIO = 0.8;

export interface ChapterStats {
  done: number;
  total: number;
  percent: number;
}

export function isReviewUnit(unit: CurriculumUnit): boolean {
  return unit.kind === 'review';
}

/** Unités qui comptent dans la progression (les révisions n'en font pas partie). */
export function progressUnits(chapter: CurriculumChapter): CurriculumUnit[] {
  return chapter.units.filter((u) => !isReviewUnit(u));
}

export function unitLessons(
  unit: CurriculumUnit,
  lessonsById: Record<string, Lesson>,
): Lesson[] {
  return unit.lessonIds.map((id) => lessonsById[id]).filter(Boolean);
}

/** Titre de l'unité : explicite, sinon le titre de sa première leçon. */
export function unitTitle(unit: CurriculumUnit, lessonsById: Record<string, Lesson>): string {
  if (unit.title) return unit.title;
  return unitLessons(unit, lessonsById)[0]?.title ?? unit.id;
}

export function unitDone(
  unit: CurriculumUnit,
  lessonsById: Record<string, Lesson>,
  isDone: (lessonId: string) => boolean,
): boolean {
  const lessons = unitLessons(unit, lessonsById);
  return lessons.length > 0 && lessons.every((l) => isDone(l.id));
}

export function chapterStats(
  chapter: CurriculumChapter,
  lessonsById: Record<string, Lesson>,
  isDone: (lessonId: string) => boolean,
): ChapterStats {
  const units = progressUnits(chapter);
  const done = units.filter((u) => unitDone(u, lessonsById, isDone)).length;
  const total = units.length;
  return { done, total, percent: total === 0 ? 100 : Math.round((done / total) * 100) };
}

/** Une unité est-elle encore à faire ? (révision exclue) */
export function nextUnit(
  chapter: CurriculumChapter,
  lessonsById: Record<string, Lesson>,
  isDone: (lessonId: string) => boolean,
): CurriculumUnit | null {
  return progressUnits(chapter).find((u) => !unitDone(u, lessonsById, isDone)) ?? null;
}

/**
 * Index du chapitre de départ suggéré par le test de niveau, ou -1 quand il
 * n'y en a pas (test passé / ignoré, ou chapitre inconnu).
 */
export function startChapterIndex(
  startChapterId: string | undefined,
  chapters: CurriculumChapter[] = CHAPTERS,
): number {
  if (!startChapterId) return -1;
  return chapters.findIndex((c) => c.id === startChapterId);
}

/**
 * Chapitre qui conditionne l'ouverture de celui-ci : prérequis explicite
 * (bifurcation métier, ex. chapitre 7 → chapitre 2) ou chapitre précédent.
 */
export function requiredChapter(
  chapter: CurriculumChapter,
  chapters: CurriculumChapter[],
): CurriculumChapter | undefined {
  const index = chapters.findIndex((c) => c.id === chapter.id);
  const requiredId = chapter.prerequisiteId ?? (index > 0 ? chapters[index - 1].id : undefined);
  return chapters.find((c) => c.id === requiredId);
}

/**
 * Chapitre ouvert ? Le premier l'est toujours ; les suivants s'ouvrent à 80 %
 * du prérequis, ou immédiatement si son test de passage a été réussi. Le test
 * de niveau ouvre en plus le chapitre de placement et tous ceux d'avant
 * (`startChapterId`) : un apprenant placé en A2 ne repart pas du chapitre 1.
 */
export function chapterUnlocked(
  chapter: CurriculumChapter,
  chapters: CurriculumChapter[],
  lessonsById: Record<string, Lesson>,
  isDone: (lessonId: string) => boolean,
  isPassed: (chapterId: string) => boolean,
  startChapterId?: string,
): boolean {
  const index = chapters.findIndex((c) => c.id === chapter.id);
  if (index <= 0) return true;
  if (index <= startChapterIndex(startChapterId, chapters)) return true;
  const required = requiredChapter(chapter, chapters);
  if (!required) return true;
  if (isPassed(required.id)) return true;
  return chapterStats(required, lessonsById, isDone).percent >= CHAPTER_UNLOCK_RATIO * 100;
}

/**
 * Chapitre où reprendre : le premier non terminé à partir du chapitre de
 * placement (ou du chapitre 1 sans placement), sinon le dernier.
 */
export function currentChapter(
  chapters: CurriculumChapter[],
  lessonsById: Record<string, Lesson>,
  isDone: (lessonId: string) => boolean,
  isPassed: (chapterId: string) => boolean,
  startChapterId?: string,
): CurriculumChapter {
  const start = Math.max(0, startChapterIndex(startChapterId, chapters));
  for (let i = start; i < chapters.length; i++) {
    const chapter = chapters[i];
    if (!chapterUnlocked(chapter, chapters, lessonsById, isDone, isPassed, startChapterId)) break;
    if (chapterStats(chapter, lessonsById, isDone).percent < 100) return chapter;
  }
  return chapters[chapters.length - 1] ?? CHAPTERS[0];
}

/**
 * Une unité est-elle ouverte ? Chapitre gratuit : toutes ses leçons sont
 * accessibles. Chapitre payant : il faut l'abonnement, sauf l'unité d'essai
 * (la première), qui reste ouverte comme la 1re leçon d'un pack payant.
 */
export function unitUnlocked(
  unit: CurriculumUnit,
  chapter: CurriculumChapter,
  lessonsById: Record<string, Lesson>,
  isLessonUnlocked: (lesson: Lesson) => boolean,
  subscribed: boolean,
): boolean {
  if (isReviewUnit(unit)) return true;
  const lessons = unitLessons(unit, lessonsById);
  if (!lessons.length) return false;
  if (chapter.access === 'free') return lessons.every((l) => isLessonUnlocked(l));
  if (subscribed) return true;
  return chapter.units[0]?.id === unit.id && lessons.every((l) => isLessonUnlocked(l));
}

// ---------------------------------------------------------------------------
// Test de passage du chapitre
// ---------------------------------------------------------------------------

export interface ChapterQuestion {
  /** Identifiant stable (sert de clé React et de graine) */
  id: string;
  /** Question posée en français */
  prompt: string;
  /** Réponse attendue, en anglais */
  answer: string;
  /** Quatre propositions (la bonne est incluse) */
  options: string[];
  lessonId: string;
}

export const CHAPTER_TEST_SIZE = 8;

function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Test de chapitre : 8 questions tirées du vocabulaire des leçons du chapitre,
 * les mêmes pour tout le monde (déterministe), sans serveur.
 */
export function buildChapterTest(
  chapter: CurriculumChapter,
  lessonsById: Record<string, Lesson>,
  allLessons: Lesson[] = Object.values(lessonsById),
  size = CHAPTER_TEST_SIZE,
  /** Numéro de tentative : chaque essai tire un jeu différent (même difficulté) */
  attempt = 0,
): ChapterQuestion[] {
  const chapterUnits = progressUnits(chapter);
  const chapterLessons = chapterUnits.flatMap((u) => unitLessons(u, lessonsById));

  const pool = chapterLessons.flatMap((lesson) =>
    (lesson.vocab ?? []).map((v) => ({ en: v.en, fr: v.fr, lessonId: lesson.id })),
  );
  const fallback = allLessons.flatMap((lesson) =>
    (lesson.vocab ?? []).map((v) => ({ en: v.en, fr: v.fr, lessonId: lesson.id })),
  );

  const unique = new Map<string, { en: string; fr: string; lessonId: string }>();
  for (const entry of [...pool, ...fallback]) {
    if (!unique.has(entry.en)) unique.set(entry.en, entry);
  }
  const entries = [...unique.values()];
  if (entries.length < 4) return [];

  const random = rng(hashString(attempt > 0 ? `${chapter.id}#${attempt}` : chapter.id));
  const ordered = entries
    .map((entry) => ({ entry, rank: random() }))
    .sort((a, b) => a.rank - b.rank)
    .map((x) => x.entry);

  const questions: ChapterQuestion[] = [];
  for (const entry of ordered.slice(0, Math.min(size, ordered.length))) {
    const decoys = entries
      .filter((e) => e.en !== entry.en)
      .map((e) => ({ en: e.en, rank: random() }))
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 3)
      .map((d) => d.en);

    const options = [entry.en, ...decoys]
      .map((value) => ({ value, rank: random() }))
      .sort((a, b) => a.rank - b.rank)
      .map((o) => o.value);

    questions.push({
      id: `${chapter.id}-q${questions.length + 1}`,
      prompt: `Comment dit-on « ${entry.fr} » ?`,
      answer: entry.en,
      options,
      lessonId: entry.lessonId,
    });
  }
  return questions;
}

/** Score de réussite : 80 % des questions (arrondi supérieur). */
export function chapterTestPassMark(size: number, ratio = CHAPTER_UNLOCK_RATIO): number {
  return Math.ceil(size * ratio);
}
