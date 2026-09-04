import { describe, expect, it } from 'vitest';
import { buildSoundQuiz } from './soundQuiz';
import { SOUNDS } from '../data/sounds';
import { tokenSlug } from './audioTokens';

const th = SOUNDS.find((s) => s.id === 'th')!;

describe('buildSoundQuiz (discrimination auditive)', () => {
  it('génère n questions de 2 options, réponse incluse', () => {
    const quiz = buildSoundQuiz(th, 5);
    expect(quiz).toHaveLength(5);
    for (const q of quiz) {
      expect(q.options).toHaveLength(2);
      expect(q.options).toContain(q.answer);
      expect(q.audio).toBe(q.answer);
      expect(q.note.length).toBeGreaterThan(0);
    }
  });

  it('pioche uniquement dans les paires du son', () => {
    const allowed = new Set(th.pairs.flatMap((p) => [p.a, p.b]));
    for (const q of buildSoundQuiz(th, 20)) {
      expect(allowed.has(q.audio)).toBe(true);
    }
  });

  it('retourne une liste vide si le son n’a pas de paires', () => {
    const empty = { ...th, id: 'vide', pairs: [] };
    expect(buildSoundQuiz(empty, 5)).toHaveLength(0);
  });

  it('slugs de fichiers stables et sûrs', () => {
    expect(tokenSlug('Thank you very much, sir.')).toBe('thank-you-very-much-sir');
    expect(tokenSlug('I’m from Dakar.')).toBe('i-m-from-dakar');
    expect(tokenSlug('l’hôtel')).toBe('l-hotel');
    expect(tokenSlug('!!!')).toBe('token');
  });
});
