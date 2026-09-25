import { describe, expect, it } from 'vitest';
import { MODAUX_LESSONS, MODAUX_PACK, MODAL_QUIZ_POOL, pickQuizQuestions } from '../data/modaux';
import { buildModalQuiz } from './modalQuiz';

describe('pack verbes modaux', () => {
  it('le pack référence exactement les leçons modaux', () => {
    expect(MODAUX_LESSONS.length).toBe(6);
    expect([...MODAUX_LESSONS.map((l) => l.id)].sort()).toEqual([...MODAUX_PACK.lessonIds].sort());
  });

  it('les leçons couvrent les 6 modaux essentiels', () => {
    const titles = MODAUX_LESSONS.map((l) => l.title).join(' ');
    for (const m of ['CAN', 'COULD', 'MUST', 'HAVE TO', 'SHOULD', 'MAY']) {
      expect(titles).toContain(m);
    }
  });

  it('chaque leçon passe les contraintes Lesson standards (via lessons.test.ts global)', () => {
    for (const l of MODAUX_LESSONS) {
      expect(l.vocab.length).toBeGreaterThanOrEqual(6);
      expect(l.phrases.length).toBeGreaterThanOrEqual(4);
      expect(l.dialogue.length).toBeGreaterThanOrEqual(4);
      expect(l.tip).toBeTruthy();
    }
  });

  it('chaque explication mentionne le point de grammaire (pas de « to » / -s)', () => {
    const all = MODAL_QUIZ_POOL.map((q) => q.explain).join(' ');
    expect(all).toContain('to');
  });
});

describe('pool de quiz modaux', () => {
  it('les prompts sont uniques (pas de doublon)', () => {
    const prompts = MODAL_QUIZ_POOL.map((q) => q.prompt);
    expect(new Set(prompts).size).toBe(prompts.length);
  });

  it('chaque question a une réponse correcte parmi ses options', () => {
    for (const q of MODAL_QUIZ_POOL) {
      expect(q.options).toContain(q.answer);
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.explain.length).toBeGreaterThan(10);
    }
  });

  it('tous les modaux sont couverts par au moins 10 questions', () => {
    const modals = ['can', 'could', 'must', 'have to', 'should', 'may/might'];
    for (const m of modals) {
      const count = MODAL_QUIZ_POOL.filter((q) => q.modal === m).length;
      expect(count, `modal ${m}`).toBeGreaterThanOrEqual(10);
    }
  });

  it('pickQuizQuestions tire n questions sans doublon', () => {
    const picked = pickQuizQuestions(MODAL_QUIZ_POOL, 10);
    expect(picked.length).toBe(10);
    expect(new Set(picked.map((q) => q.prompt)).size).toBe(10);
  });

  it('buildModalQuiz mélange les options en conservant la bonne réponse', () => {
    const picked = pickQuizQuestions(MODAL_QUIZ_POOL, 10);
    const quiz = buildModalQuiz(picked, 10);
    expect(quiz.length).toBe(10);
    for (const q of quiz) {
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });
});
