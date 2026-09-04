import { describe, expect, it } from 'vitest';
import { LESSONS } from '../data/lessons';
import { buildExercises } from './exercises';

const lesson = LESSONS.find((l) => l.id === 'l-se-presenter');
if (!lesson) throw new Error('Leçon de test introuvable');

describe('buildExercises', () => {
  it('produit exactement 6 exercices pour une leçon complète', () => {
    const ex = buildExercises(lesson, 6);
    expect(ex).toHaveLength(6);
  });

  it('chaque exercice a la bonne réponse dans ses options', () => {
    for (let run = 0; run < 30; run++) {
      for (const e of buildExercises(lesson, 6)) {
        expect(e.options).toContain(e.answer);
      }
    }
  });

  it('ne propose jamais deux options identiques (pas de doublon)', () => {
    for (let run = 0; run < 30; run++) {
      for (const e of buildExercises(lesson, 6)) {
        expect(new Set(e.options).size).toBe(e.options.length);
        expect(e.options.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('garde un audio uniquement pour les exercices d’écoute', () => {
    for (let run = 0; run < 20; run++) {
      for (const e of buildExercises(lesson, 6)) {
        if (e.kind === 'listen') {
          expect(e.audio).toBeTruthy();
        } else {
          expect(e.audio).toBeUndefined();
        }
      }
    }
  });

  it('ne mélange pas plusieurs types d’exercices au détriment des autres', () => {
    for (let run = 0; run < 20; run++) {
      const kinds = new Set(buildExercises(lesson, 6).map((e) => e.kind));
      expect(kinds.has('quiz')).toBe(true);
      expect(kinds.has('listen')).toBe(true);
      expect(kinds.has('match')).toBe(true);
    }
  });
});
