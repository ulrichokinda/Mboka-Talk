import { describe, expect, it } from 'vitest';
import { LESSONS } from '../data/lessons';
import {
  buildLessonPath,
  checkPractice,
  hasCumulativeReview,
  isPractice,
  normalizeText,
  pathMessageKeys,
  practiceCount,
  practiceSteps,
  type PracticeStep,
} from './lessonPath';
import { fr } from '../i18n/fr';
import { ln } from '../i18n/ln';

const lesson =
  LESSONS.find((l) => l.id === 'l-se-presenter') ?? LESSONS[0];

describe('buildLessonPath — méthode Wlingua', () => {
  it('commence par l’objectif et finit par le bilan, pour toutes les leçons', () => {
    for (const l of LESSONS) {
      const path = buildLessonPath(l);
      expect(path[0].kind, l.id).toBe('goal');
      expect(path[path.length - 1].kind, l.id).toBe('done');
      expect(practiceCount(path), l.id).toBeGreaterThanOrEqual(8);
    }
  });

  it('enseigne puis fait pratiquer IMMÉDIATEMENT ce qu’on vient de voir', () => {
    const path = buildLessonPath(lesson);
    path.forEach((step, i) => {
      if (step.kind === 'teach' && step.block !== 'dialogue') {
        const next = path[i + 1];
        expect(isPractice(next), `${step.id} doit être suivi d’une question`).toBe(true);
      }
    });
  });

  it('alterne les formats (choix, saisie, trous, ordre, écoute)', () => {
    const kinds = new Set(practiceSteps(buildLessonPath(lesson)).map((s) => s.kind));
    for (const kind of ['choice', 'type', 'blank', 'order', 'listen'] as const) {
      expect(kinds.has(kind), kind).toBe(true);
    }
  });

  it('contient une révision cumulative, placée après les blocs enseignés', () => {
    const path = buildLessonPath(lesson);
    expect(hasCumulativeReview(path)).toBe(true);
    const firstReview = path.findIndex((s) => isPractice(s) && s.review);
    expect(firstReview).toBeGreaterThan(3);
  });

  it('produit le même parcours à chaque construction (rejouable)', () => {
    const a = buildLessonPath(lesson);
    const b = buildLessonPath(lesson);
    expect(a.map((s) => s.id)).toEqual(b.map((s) => s.id));
    expect(practiceSteps(a).map((s) => s.answer)).toEqual(
      practiceSteps(b).map((s) => s.answer),
    );
  });
});

describe('questions générées', () => {
  const all = LESSONS.flatMap((l) => practiceSteps(buildLessonPath(l)));

  it('chaque question a une réponse non vide', () => {
    for (const step of all) {
      expect(step.answer.trim().length, step.id).toBeGreaterThan(0);
    }
  });

  it('les options contiennent la bonne réponse, sans doublon', () => {
    for (const step of all) {
      if (step.options) {
        expect(step.options, step.id).toContain(step.answer);
        expect(new Set(step.options.map(normalizeText)).size, step.id).toBe(step.options.length);
        expect(step.options.length, step.id).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('une remise en ordre utilise exactement les mots de la phrase, mélangés', () => {
    for (const step of all) {
      if (step.kind !== 'order') continue;
      expect(step.words, step.id).toBeTruthy();
      expect([...step.words!].sort()).toEqual(step.answer.split(/\s+/).sort());
      expect(step.words!.join(' '), step.id).not.toBe(step.answer);
    }
  });

  it('un texte à trous masque bien un mot (jamais le premier)', () => {
    for (const step of all) {
      if (step.kind !== 'blank') continue;
      const sentence = step.prompt.params?.sentence as string;
      expect(sentence, step.id).toContain('___');
      expect(sentence.startsWith('___'), step.id).toBe(false);
      expect(step.audio, step.id).toBeTruthy();
    }
  });

  it('ne demande jamais d’écouter une question sans audio', () => {
    for (const step of all) {
      if (step.kind === 'listen') expect(step.audio, step.id).toBeTruthy();
    }
  });
});

describe('checkPractice', () => {
  const choice = practiceSteps(buildLessonPath(lesson)).find((s) => s.kind === 'choice') as PracticeStep;
  const order = practiceSteps(buildLessonPath(lesson)).find((s) => s.kind === 'order') as PracticeStep;

  it('accepte la réponse exacte, quelle que soit la casse ou la ponctuation', () => {
    expect(checkPractice(choice, choice.answer)).toBe(true);
    expect(checkPractice(choice, ` ${choice.answer.toUpperCase()}! `)).toBe(true);
  });

  it('refuse une réponse vide ou fausse', () => {
    expect(checkPractice(choice, '')).toBe(false);
    expect(checkPractice(choice, 'zzzz')).toBe(false);
  });

  it('vérifie la remise en ordre sur les mots choisis', () => {
    expect(checkPractice(order, order.answer.split(/\s+/))).toBe(true);
    expect(checkPractice(order, [...order.answer.split(/\s+/)].reverse())).toBe(false);
  });

  it('accepte la réponse alternative quand elle existe', () => {
    const alt = practiceSteps(buildLessonPath(lesson)).find((s) => s.alt);
    if (!alt) return;
    for (const value of alt.alt!.split('|')) {
      expect(checkPractice(alt, value), value).toBe(true);
    }
  });
});

describe('traduction des consignes', () => {
  it('chaque consigne et chaque retour existent en français ET en lingala', () => {
    for (const l of LESSONS) {
      for (const key of pathMessageKeys(buildLessonPath(l))) {
        expect(fr[key], `fr:${key}`).toBeTruthy();
        expect(ln[key], `ln:${key}`).toBeTruthy();
      }
    }
  });
});
