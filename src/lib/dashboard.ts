// Tableau de bord de progression (fiche §7.2) : de la clarté, pas de
// gamification. Quatre chiffres calculés à la volée depuis l'état existant
// (aucune donnée nouvelle), une mini-série d'activité 14 jours et une phrase
// de contexte arithmétique — jamais de jugement, jamais de classement.

import type { Lesson, ProgressState, SrsCard } from '../types';
import { todayKey } from './dates';

export interface DashboardStats {
  /** Mots appris : cartes SRS uniques en boîte ≥ 1 (acquises, pas juste créées). */
  words: number;
  /** Leçons terminées. */
  lessons: number;
  /** Total de leçons du catalogue. */
  lessonsTotal: number;
  /** Niveau suggéré du placement (§6.3) ou 'a1' par défaut. */
  level: 'a1' | 'a2' | 'b1';
  /** Streak actuel. */
  streak: number;
  /** Record de streak (streak actuel si meilleur). */
  streakBest: number;
  /** Activité des 14 derniers jours (index 0 = il y a 13 jours, 13 = aujourd'hui). */
  activity14: { day: string; count: number }[];
  /** Phrase de contexte (ou null si trop peu de données). */
  contextSentence: string | null;
}

export function buildDashboard(
  progress: ProgressState,
  cards: SrsCard[],
  allLessons: Lesson[],
  now = new Date(),
): DashboardStats {
  const words = cards.filter((c) => c.box >= 1).length;
  const lessons = Object.keys(progress.completedLessons ?? {}).length;
  const level = progress.placement?.level ?? 'a1';
  const streak = progress.streak;
  const streakBest = Math.max(progress.streakBest ?? 0, streak);

  const activity14: { day: string; count: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const day = todayKey(new Date(now.getTime() - i * 86_400_000));
    activity14.push({ day, count: progress.activity[day] ?? 0 });
  }

  return {
    words,
    lessons,
    lessonsTotal: allLessons.length,
    level,
    streak,
    streakBest,
    activity14,
    contextSentence: contextSentence(progress, allLessons, words, activity14),
  };
}

/**
 * Phrase de contexte : estimation arithmétique (mots/jour moyens sur les
 * 14 derniers jours → temps restant du tronc commun). Ton factuel, jamais
 * culpabilisant ; null si les données sont trop minces pour estimer.
 */
function contextSentence(
  progress: ProgressState,
  allLessons: Lesson[],
  words: number,
  activity14: { day: string; count: number }[],
): string | null {
  const activeDays = activity14.filter((d) => d.count > 0).length;
  if (words === 0 || activeDays < 3) {
    return words > 0
      ? `${words} mot${words > 1 ? 's' : ''} appris${words > 1 ? 's' : ''} — continue, la régularité fait le reste.`
      : null;
  }
  // Mots rencontrés par jour actif (moyenne sur la fenêtre).
  const wordsPerDay = words / activeDays;
  // Mots restants dans les packs non commencés (proxy du « chemin restant »).
  const completed = progress.completedLessons ?? {};
  const remainingLessons = allLessons.filter((l) => !completed[l.id]);
  const remainingWords = remainingLessons.reduce((n, l) => n + l.vocab.length, 0);
  const daysLeft = Math.round(remainingWords / Math.max(wordsPerDay, 1));
  if (!Number.isFinite(daysLeft) || daysLeft <= 0) return null;
  const weeks = Math.max(1, Math.round(daysLeft / 7));
  return `Au rythme d’aujourd’hui, tu couvres le catalogue restant dans ~${weeks} semaine${weeks > 1 ? 's' : ''}.`;
}

/** Libellé du niveau pour le tableau de bord (aligné sur le placement §6.3). */
export function dashboardLevelLabel(level: DashboardStats['level']): string {
  return level === 'b1'
    ? 'B1 — modules métiers à portée'
    : level === 'a2'
      ? 'A2 — le tronc te sert déjà'
      : 'A1 — base solide en construction';
}
