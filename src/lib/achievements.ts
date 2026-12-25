// Badges : des paliers visibles qui donnent une raison de finir. Calculés à la
// volée depuis la progression déjà stockée — aucune donnée nouvelle.

import type { ProgressState } from '../types';

export interface Achievement {
  id: string;
  emoji: string;
  title: string;
  detail: string;
  earned: boolean;
}

export interface AchievementInput {
  progress: Pick<
    ProgressState,
    'completedLessons' | 'streak' | 'streakBest' | 'conversationsDone'
  >;
  /** Mots appris (cartes SRS en boîte ≥ 1). */
  words: number;
  /** Chapitres validés (test de passage ou certificat). */
  chaptersPassed: number;
}

export function buildAchievements({
  progress,
  words,
  chaptersPassed,
}: AchievementInput): Achievement[] {
  const lessons = Object.keys(progress.completedLessons ?? {}).length;
  const talks = Object.keys(progress.conversationsDone ?? {}).length;
  const best = Math.max(progress.streakBest ?? 0, progress.streak ?? 0);

  const rules: { id: string; emoji: string; title: string; detail: string; earned: boolean }[] = [
    {
      id: 'first-lesson',
      emoji: '🌱',
      title: 'Premier pas',
      detail: 'Terminer 1 leçon',
      earned: lessons >= 1,
    },
    {
      id: 'lessons-5',
      emoji: '📘',
      title: 'En route',
      detail: 'Terminer 5 leçons',
      earned: lessons >= 5,
    },
    {
      id: 'lessons-20',
      emoji: '🏅',
      title: 'Bon élève',
      detail: 'Terminer 20 leçons',
      earned: lessons >= 20,
    },
    {
      id: 'words-50',
      emoji: '🧠',
      title: '50 mots en tête',
      detail: 'Avoir 50 mots appris',
      earned: words >= 50,
    },
    {
      id: 'streak-3',
      emoji: '🔥',
      title: '3 jours de suite',
      detail: 'Revenir 3 jours de suite',
      earned: best >= 3,
    },
    {
      id: 'streak-7',
      emoji: '⚡',
      title: 'Une semaine',
      detail: 'Revenir 7 jours de suite',
      earned: best >= 7,
    },
    {
      id: 'chapter-1',
      emoji: '🎓',
      title: 'Chapitre validé',
      detail: 'Réussir 1 test de chapitre',
      earned: chaptersPassed >= 1,
    },
    {
      id: 'talk-1',
      emoji: '🗣️',
      title: 'Je parle',
      detail: 'Terminer 1 conversation',
      earned: talks >= 1,
    },
    {
      id: 'talk-5',
      emoji: '🎤',
      title: 'À l’aise',
      detail: 'Terminer les 6 conversations',
      earned: talks >= 6,
    },
  ];

  return rules.map(({ id, emoji, title, detail, earned }) => ({ id, emoji, title, detail, earned }));
}

/** Prochain badge à gagner (null si tous sont gagnés). */
export function nextAchievement(list: Achievement[]): Achievement | null {
  return list.find((a) => !a.earned) ?? null;
}
