// Mesure locale de l'apprentissage : activation, rétention, avancement,
// conversion. Aucun envoi, aucun service d'analytics — on lit la progression
// déjà stockée sur l'appareil. Sert à piloter les suites (parcours, rappels)
// avec des chiffres réels au lieu d'impressions.

import type { ProgressState } from '../types';
import { todayKey } from './dates';

export interface LearningMetrics {
  /** Au moins une leçon terminée : l'apprenant a réellement démarré. */
  activated: boolean;
  /** Premier jour d'activité observé (AAAA-MM-JJ), ou null. */
  firstDay: string | null;
  /** Jours d'activité distincts. */
  activeDays: number;
  /**
   * Rétention J7 (cohorte) : l'apprenant a été actif **dans la semaine qui suit
   * sa première semaine**, c'est-à-dire entre J+7 et J+13 après son premier
   * jour d'activité. Un retour trois mois plus tard ne compte pas : c'est un
   * retour tardif, pas une rétention à 7 jours.
   */
  retainedJ7: boolean;
  /**
   * Mesure glissante, complémentaire de la cohorte : l'apprenant a été actif
   * au moins un jour dans les 7 derniers jours (aujourd'hui inclus). Elle
   * redevient vraie après une longue pause — contrairement à la cohorte, qui
   * reste ancrée sur la première activité.
   */
  activeLast7Days: boolean;
  /** Nombre de jours actifs dans cette fenêtre glissante (0 à 7). */
  activeDaysLast7: number;
  lessonsDone: number;
  chaptersPassed: number;
  chaptersTotal: number;
  subscribed: boolean;
}

/** Millisecondes d'une clé AAAA-MM-JJ (UTC : on compare des jours, pas des heures). */
function dayMs(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  if (!y || !m || !d) return NaN;
  return Date.UTC(y, m - 1, d);
}

/** Fenêtre de rétention : du 7e au 13e jour après le premier jour d'activité. */
export const RETENTION_WINDOW_START_DAYS = 7;
export const RETENTION_WINDOW_END_DAYS = 13;

export function learningMetrics(input: {
  progress: Pick<ProgressState, 'activity' | 'completedLessons' | 'chaptersPassed'>;
  chaptersTotal: number;
  subscribed: boolean;
  /** Jour de référence (tests) ; par défaut, aujourd'hui. */
  now?: Date;
}): LearningMetrics {
  const activity = input.progress.activity ?? {};
  const days = Object.keys(activity)
    .filter((day) => (activity[day] ?? 0) > 0 && !Number.isNaN(dayMs(day)))
    .sort();
  const firstDay = days[0] ?? null;
  const firstMs = firstDay ? dayMs(firstDay) : NaN;
  // Jour décalé depuis la première activité (0 = jour du démarrage).
  const dayOffset = (day: string): number => Math.round((dayMs(day) - firstMs) / 86_400_000);
  const retainedJ7 =
    firstDay !== null &&
    days.some((day) => {
      const offset = dayOffset(day);
      return offset >= RETENTION_WINDOW_START_DAYS && offset <= RETENTION_WINDOW_END_DAYS;
    });

  // Fenêtre glissante : 7 derniers jours, aujourd'hui inclus (J-6 → J).
  const todayMs = dayMs(todayKey(input.now ?? new Date()));
  const activeDaysLast7 = days.filter((day) => {
    const offset = Math.round((todayMs - dayMs(day)) / 86_400_000);
    return offset >= 0 && offset <= 6;
  }).length;

  return {
    activated: Object.keys(input.progress.completedLessons ?? {}).length > 0,
    firstDay,
    activeDays: days.length,
    retainedJ7,
    activeLast7Days: activeDaysLast7 > 0,
    activeDaysLast7,
    lessonsDone: Object.keys(input.progress.completedLessons ?? {}).length,
    chaptersPassed: Object.keys(input.progress.chaptersPassed ?? {}).length,
    chaptersTotal: input.chaptersTotal,
    subscribed: input.subscribed,
  };
}
