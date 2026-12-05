import { describe, expect, it } from 'vitest';
import type { Lesson } from '../types';
import { applyGrace, dailyChallenge, DAILY_BONUS_XP, isDailyDone, weekKey } from './daily';
import { todayKey } from './dates';
import { SOUNDS } from '../data/sounds';

// Mercredi 15 janvier 2025 (semaine lundi 13 → dimanche 19).
const WED = new Date(2025, 0, 15, 12, 0, 0);
const SAT = new Date(2025, 0, 18, 12, 0, 0);
const SUN = new Date(2025, 0, 19, 12, 0, 0);

const lesson = (id: string, packId: string, order: number): Lesson => ({
  id,
  packId,
  order,
  title: `Leçon ${id}`,
  durationMin: 5,
  goal: 'objectif',
  intro: 'intro',
  vocab: [],
  phrases: [],
  dialogue: [],
  speakers: { a: 'A', b: 'B' },
});

const LESSONS_TEST = [lesson('l1', 'pack-debut', 1), lesson('l2', 'pack-debut', 2), lesson('l3', 'pro-vente', 3)];

describe('jour de grâce (fiche §4.2)', () => {
  it('weekKey est ancrée sur le lundi de la semaine', () => {
    expect(weekKey(WED)).toBe('2025-01-13');
    expect(weekKey(new Date(2025, 0, 13, 8, 0, 0))).toBe('2025-01-13');
    expect(weekKey(SUN)).toBe('2025-01-13');
    expect(weekKey(new Date(2025, 0, 20, 8, 0, 0))).toBe('2025-01-20'); // lundi suivant
  });

  it('hier actif, aujourd’hui actif ou streak 0 : la grâce ne bouge rien', () => {
    const yesterday = todayKey(new Date(WED.getTime() - 86_400_000));
    expect(applyGrace({ streak: 3, lastActiveDay: yesterday }, WED)).toEqual({
      streak: 3,
      graceWeek: undefined,
      usedGrace: false,
    });
    expect(applyGrace({ streak: 5, lastActiveDay: todayKey(WED) }, WED)).toEqual({
      streak: 5,
      graceWeek: undefined,
      usedGrace: false,
    });
    expect(applyGrace({ streak: 0, lastActiveDay: '2024-01-01' }, WED)).toEqual({
      streak: 0,
      graceWeek: undefined,
      usedGrace: false,
    });
  });

  it('hier manquant, grâce disponible → streak conservé, grâce consommée', () => {
    // Lundi actif, mardi manquant, on arrive mercredi : la grâce rattrape mardi.
    expect(applyGrace({ streak: 4, lastActiveDay: '2025-01-13' }, WED)).toEqual({
      streak: 4,
      graceWeek: '2025-01-13',
      usedGrace: true,
    });
  });

  it('grâce déjà consommée cette semaine + hier manquant → streak cassé (0)', () => {
    expect(applyGrace({ streak: 4, lastActiveDay: '2025-01-13', graceWeek: '2025-01-13' }, WED)).toEqual({
      streak: 0,
      graceWeek: '2025-01-13',
      usedGrace: false,
    });
  });

  it('un trou de plusieurs jours ne consomme pas la grâce par magie', () => {
    // Dernière activité vendredi 10, mercredi 15 : hier (14) est manquant mais
    // la grâce de CETTE semaine est déjà consommée → rupture, streak à 0.
    expect(applyGrace({ streak: 2, lastActiveDay: '2025-01-10', graceWeek: '2025-01-13' }, WED)).toEqual({
      streak: 0,
      graceWeek: '2025-01-13',
      usedGrace: false,
    });
  });
});

describe('défi quotidien (fiche §4.3)', () => {
  it('DAILY_BONUS_XP vaut 5', () => {
    expect(DAILY_BONUS_XP).toBe(5);
  });

  it('lundi-vendredi : la prochaine leçon non terminée, tronc d’abord', () => {
    const done = { l1: '2025-01-15T10:00:00.000Z' };
    const c = dailyChallenge(LESSONS_TEST, { completedLessons: done, soundsCompleted: {} }, WED);
    expect(c?.kind).toBe('lesson');
    if (c?.kind === 'lesson') {
      expect(c.lesson.id).toBe('l2');
      expect(c.replay).toBe(false);
    }
    // Tronc fini → prochaine leçon hors tronc, jamais un son en semaine.
    const c2 = dailyChallenge(
      LESSONS_TEST,
      { completedLessons: { l1: 'x', l2: 'x' }, soundsCompleted: {} },
      WED,
    );
    expect(c2?.kind).toBe('lesson');
    if (c2?.kind === 'lesson') expect(c2.lesson.id).toBe('l3');
  });

  it('suit le parcours : la leçon de l’unité en cours passe avant le catalogue', () => {
    const parcours = lesson('l3', 'pro-vente', 3);
    const c = dailyChallenge(LESSONS_TEST, { completedLessons: {}, soundsCompleted: {} }, WED, {
      parcoursLesson: parcours,
    });
    expect(c?.kind).toBe('lesson');
    if (c?.kind === 'lesson') {
      expect(c.lesson.id).toBe('l3');
      expect(c.replay).toBe(false);
    }
  });

  it('ne propose jamais une leçon verrouillée', () => {
    const c = dailyChallenge(
      LESSONS_TEST,
      { completedLessons: { l1: 'x' }, soundsCompleted: {} },
      WED,
      { isUnlocked: (id) => id !== 'l2' },
    );
    expect(c?.kind).toBe('lesson');
    if (c?.kind === 'lesson') expect(c.lesson.id).toBe('l3');
  });

  it('une leçon de parcours verrouillée ne devient pas le défi', () => {
    const c = dailyChallenge(
      LESSONS_TEST,
      { completedLessons: {}, soundsCompleted: {} },
      WED,
      {
        parcoursLesson: lesson('l3', 'pro-vente', 3),
        isUnlocked: (id) => id === 'l3' ? false : true,
      },
    );
    expect(c?.kind).toBe('lesson');
    if (c?.kind === 'lesson') expect(c.lesson.id).toBe('l1');
  });

  it('ignore une leçon de parcours déjà terminée', () => {
    const c = dailyChallenge(
      LESSONS_TEST,
      { completedLessons: { l2: 'x' }, soundsCompleted: {} },
      WED,
      { parcoursLesson: lesson('l2', 'pack-debut', 2) },
    );
    expect(c?.kind).toBe('lesson');
    if (c?.kind === 'lesson') expect(c.lesson.id).toBe('l1');
  });

  it('samedi : une leçon terminée à rejouer (consolidation)', () => {
    const done = { l1: 'x', l2: 'x', l3: 'x' };
    const c = dailyChallenge(LESSONS_TEST, { completedLessons: done, soundsCompleted: {} }, SAT);
    expect(c?.kind).toBe('lesson');
    if (c?.kind === 'lesson') expect(c.replay).toBe(true);
  });

  it('samedi sans leçon terminée → la prochaine leçon à faire (pas de replay vide)', () => {
    const c = dailyChallenge(LESSONS_TEST, { completedLessons: {}, soundsCompleted: {} }, SAT);
    expect(c?.kind).toBe('lesson');
    if (c?.kind === 'lesson') expect(c.replay).toBe(false);
  });

  it('dimanche : un focus sons non travaillé', () => {
    const c = dailyChallenge(LESSONS_TEST, { completedLessons: {}, soundsCompleted: {} }, SUN);
    expect(c?.kind).toBe('sound');
    if (c?.kind === 'sound') {
      expect(SOUNDS.length).toBeGreaterThan(0);
      expect(SOUNDS.some((s) => s.id === c.focusId)).toBe(true);
    }
  });

  it('isDailyDone compare à la clé du jour', () => {
    const today = todayKey(WED);
    expect(isDailyDone({ dailyDone: today }, WED)).toBe(true);
    expect(isDailyDone({ dailyDone: '2025-01-14' }, WED)).toBe(false);
    expect(isDailyDone({}, WED)).toBe(false);
  });
});
