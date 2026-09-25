import { describe, expect, it } from 'vitest';
import type { Lesson } from '../types';
import { buildDashboard, dashboardLevelLabel } from './dashboard';
import { todayKey } from './dates';

const NOW = new Date(2025, 0, 15, 12, 0, 0);
const day = (offset: number) => todayKey(new Date(NOW.getTime() - offset * 86_400_000));

const lesson = (id: string, vocabCount: number): Lesson => ({
  id,
  packId: 'pack-debut',
  order: 1,
  title: id,
  durationMin: 5,
  goal: 'objectif',
  intro: 'intro',
  vocab: Array.from({ length: vocabCount }, (_, i) => ({ en: `w${i}`, fr: `m${i}` })),
  phrases: [],
  dialogue: [],
  speakers: { a: 'A', b: 'B' },
});

const card = (id: string, box: number) => ({
  id,
  kind: 'vocab' as const,
  lessonId: 'x',
  en: 'a',
  fr: 'b',
  box: box as 0 | 1 | 2 | 3 | 4 | 5,
  dueAt: '2025-01-01',
  reviews: 1,
  lapses: 0,
});

describe('tableau de bord (fiche §7.2)', () => {
  it('les 4 indicateurs viennent de l’état existant, sans donnée nouvelle', () => {
    const stats = buildDashboard(
      {
        streak: 4,
        streakBest: 9,
        completedLessons: { l1: 'x', l2: 'x' },
        placement: { level: 'a2', date: 'x', score: 5, asked: 6 },
        activity: { [day(0)]: 3, [day(1)]: 1 },
      } as never,
      [card('a', 0), card('b', 1), card('c', 3)],
      [lesson('l1', 6), lesson('l2', 6), lesson('l3', 6)],
      NOW,
    );
    expect(stats.words).toBe(2); // boîte ≥ 1 uniquement
    expect(stats.lessons).toBe(2);
    expect(stats.lessonsTotal).toBe(3);
    expect(stats.level).toBe('a2');
    expect(stats.streak).toBe(4);
    expect(stats.streakBest).toBe(9);
  });

  it('le record de streak suit le streak courant', () => {
    const stats = buildDashboard(
      { streak: 12, completedLessons: {}, activity: {} } as never,
      [],
      [],
      NOW,
    );
    expect(stats.streakBest).toBe(12);
  });

  it('activity14 couvre exactement 14 jours, du plus ancien à aujourd’hui', () => {
    const stats = buildDashboard({ activity: { [day(0)]: 2, [day(13)]: 5 } } as never, [], [], NOW);
    expect(stats.activity14).toHaveLength(14);
    expect(stats.activity14[0]).toEqual({ day: day(13), count: 5 });
    expect(stats.activity14[13]).toEqual({ day: day(0), count: 2 });
    expect(stats.activity14[7].count).toBe(0);
  });

  it('phrase de contexte : estimation en semaines quand les données suffisent', () => {
    // 30 mots sur 6 jours actifs = 5 mots/jour ; 6 mots restants → ~1 semaine.
    const stats = buildDashboard(
      {
        streak: 2,
        completedLessons: { l1: 'x', l2: 'x' },
        activity: Object.fromEntries(
          Array.from({ length: 6 }, (_, i) => [day(i), 5]),
        ),
      } as never,
      Array.from({ length: 30 }, (_, i) => card(`c${i}`, 1)),
      [lesson('l1', 0), lesson('l2', 0), lesson('l3', 6)],
      NOW,
    );
    expect(stats.contextSentence).toMatch(/~1 semaine/);
  });

  it('phrase de contexte : null ou encourageante quand il y a trop peu de données', () => {
    const empty = buildDashboard({ activity: {} } as never, [], [lesson('l1', 6)], NOW);
    expect(empty.contextSentence).toBeNull();
    const started = buildDashboard({ activity: {} } as never, [card('a', 2)], [], NOW);
    expect(started.contextSentence).toContain('1 mot appris');
  });

  it('libellés de niveau distincts et factuels', () => {
    const labels = new Set(['a1', 'a2', 'b1'].map((l) => dashboardLevelLabel(l as 'a1')));
    expect(labels.size).toBe(3);
    expect(dashboardLevelLabel('b1')).toContain('B1');
  });
});
