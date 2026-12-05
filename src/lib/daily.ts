// Défi quotidien + jour de grâce (fiche projet §4.2 / §4.3).
// 100 % local : dérive de lastActiveDay + activity (déjà persistés), zéro serveur.
//
// - Jour de grâce : 1 jour manquant par semaine calendaire (lundi → dimanche)
//   ne casse pas le streak. Le compteur de grâce vit dans progress.graceWeek.
// - Défi du jour : UNE seule chose à faire, piochée dans le contenu existant —
//   lun-ven : prochaine leçon non terminée · sam : leçon terminée à rejouer ·
//   dim : un focus sons. Récompensé une seule fois par jour (+5 XP).

import type { Lesson } from '../types';
import { todayKey } from './dates';
import { SOUNDS } from '../data/sounds';

export const DAILY_BONUS_XP = 5;

/** Clé de la semaine calendaire (lundi) au format YYYY-MM-DD. */
export function weekKey(d = new Date()): string {
  const date = new Date(d);
  const day = (date.getDay() + 6) % 7; // lundi = 0
  date.setDate(date.getDate() - day);
  return todayKey(date);
}

/**
 * Recalcule le streak avec tolérance « jour de grâce » : si hier est manquant
 * mais que la grâce de la semaine n'est pas encore consommée, le streak est
 * conservé (et la grâce consommée). Retourne le streak corrigé + l'état de grâce.
 */
export function applyGrace(
  progress: { streak: number; lastActiveDay: string; graceWeek?: string },
  today = new Date(),
): { streak: number; graceWeek?: string; usedGrace: boolean } {
  if (!progress.lastActiveDay || progress.streak === 0) {
    return { streak: progress.streak, graceWeek: progress.graceWeek, usedGrace: false };
  }
  const yesterday = todayKey(new Date(today.getTime() - 86_400_000));
  if (progress.lastActiveDay === yesterday || progress.lastActiveDay === todayKey(today)) {
    // Rien à pardonner : hier (ou aujourd'hui) est déjà actif.
    return { streak: progress.streak, graceWeek: progress.graceWeek, usedGrace: false };
  }
  const wk = weekKey(today);
  const graceAvailable = progress.graceWeek !== wk;
  if (graceAvailable) {
    // Hier manquant : on consomme la grâce de la semaine, le streak survit.
    // (le jour manquant devient le jour de grâce ; aujourd'hui compte s'il est actif)
    return { streak: progress.streak, graceWeek: wk, usedGrace: true };
  }
  // Grâce déjà consommée cette semaine : rupture, le streak repartira à 1
  // au prochain jour actif — jamais de remise à zéro vindicative ici.
  return { streak: 0, graceWeek: progress.graceWeek, usedGrace: false };
}

export type DailyChallenge =
  | { kind: 'lesson'; lesson: Lesson; label: string; replay: boolean }
  | { kind: 'sound'; focusId: string; title: string; label: string };

/** Contexte facultatif : aligne le défi sur le parcours et sur l'accès réel. */
export interface DailyOptions {
  /**
   * Prochaine leçon du parcours (chapitre de placement ou chapitre courant).
   * Prioritaire sur le catalogue : le défi suit ce que l'apprenant est en
   * train d'étudier, pas l'ordre des packs.
   */
  parcoursLesson?: Lesson | null;
  /** Leçons auxquelles l'apprenant a droit (défaut : toutes). */
  isUnlocked?: (lessonId: string) => boolean;
}

/**
 * Le défi du jour : une seule chose à faire (fiche §4.3).
 * `allLessons` = toutes les leçons (LESSONS), dans n'importe quel ordre.
 */
export function dailyChallenge(
  allLessons: Lesson[],
  progress: {
    completedLessons: Record<string, string>;
    soundsCompleted: Record<string, string>;
  },
  day = new Date(),
  options: DailyOptions = {},
): DailyChallenge | null {
  const dow = day.getDay(); // 0 = dimanche
  const doneLessons = allLessons.filter((l) => progress.completedLessons[l.id]);
  const isSunday = dow === 0;
  const isSaturday = dow === 6;

  // Dimanche : un focus sons non travaillé (ou déjà travaillé s'ils sont tous faits).
  if (isSunday) {
    const focus = SOUNDS.find((s) => !progress.soundsCompleted[s.id]) ?? SOUNDS[0];
    if (!focus) return null;
    return {
      kind: 'sound',
      focusId: focus.id,
      title: focus.title,
      label: 'Entraîne ton oreille (5 min)',
    };
  }

  // Samedi : une leçon déjà terminée, à rejouer (consolidation, sans re-gain d'XP).
  if (isSaturday && doneLessons.length > 0) {
    const idx = day.getDate() % doneLessons.length;
    const lesson = doneLessons[idx];
    return {
      kind: 'lesson',
      lesson,
      replay: true,
      label: 'Rejoue une leçon pour ancrer',
    };
  }

  // Lundi-vendredi : la prochaine leçon DU PARCOURS (chapitre de placement ou
  // courant) d'abord — jamais une leçon verrouillée — puis le catalogue.
  const parcoursLesson =
    options.parcoursLesson &&
    !progress.completedLessons[options.parcoursLesson.id] &&
    (!options.isUnlocked || options.isUnlocked(options.parcoursLesson.id))
      ? options.parcoursLesson
      : null;
  const next =
    parcoursLesson ?? nextUnlockedLesson(allLessons, progress.completedLessons, options.isUnlocked);
  if (next) return { kind: 'lesson', lesson: next, replay: false, label: 'Ta leçon du jour' };
  // Tout est fini (et débloqué) : consolidation.
  if (doneLessons.length > 0) {
    const idx = day.getDate() % doneLessons.length;
    const lesson = doneLessons[idx];
    return { kind: 'lesson', lesson, replay: true, label: 'Rejoue une leçon pour ancrer' };
  }
  return null;
}

/**
 * Première leçon non terminée accessible : tronc d'abord, puis ordre du
 * catalogue. `isUnlocked` filtre les leçons payantes non ouvertes (sinon le
 * défi peut proposer une leçon que l'apprenant ne peut pas ouvrir).
 */
function nextUnlockedLesson(
  allLessons: Lesson[],
  completed: Record<string, string>,
  isUnlocked?: (lessonId: string) => boolean,
): Lesson | null {
  // Ordre de parcours : tronc (« pack-debut ») d'abord, puis packs dans l'ordre du tableau.
  const order = (packId: string): number => (packId === 'pack-debut' ? -1 : 0);
  return (
    [...allLessons]
      .sort((a, b) => {
        const pa = order(a.packId);
        const pb = order(b.packId);
        return pa !== pb ? pa - pb : a.order - b.order;
      })
      .find((l) => !completed[l.id] && (isUnlocked ? isUnlocked(l.id) : true)) ?? null
  );
}

/** Le défi du jour est-il déjà réussi ? (une seule récompense par jour) */
export function isDailyDone(progress: { dailyDone?: string }, day = new Date()): boolean {
  return progress.dailyDone === todayKey(day);
}
