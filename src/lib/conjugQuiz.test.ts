import { describe, expect, it } from 'vitest';
import {
  CONJUGATION_QUIZ,
  CONJUGATION_TENSES,
  CONJUGATION_TRANSFORMS,
  CONJ_TENSE_BY_ID,
  IRREGULAR_VERBS,
  conjugationOfLesson,
} from '../data/conjugaison';
import {
  buildConjugSession,
  checkTransform,
  conjCardId,
  normalizeConjug,
} from './conjugQuiz';
import { cardKindOf } from './srs';
import { GRAMMAR_LESSONS } from '../data/grammar';
import { LESSONS_BY_ID as ALL_LESSONS } from '../data/lessons';

describe('module conjugaison — données (fiche §9.1)', () => {
  it('8 temps, ids uniques, les 2 groupes couverts (A1→B2)', () => {
    expect(CONJUGATION_TENSES).toHaveLength(8);
    const ids = CONJUGATION_TENSES.map((t) => t.id);
    expect(new Set(ids).size).toBe(8);
    for (const id of ['pres-simple', 'past-simple', 'future', 'present-perfect', 'cond-0-1']) {
      expect(CONJ_TENSE_BY_ID[id]).toBeTruthy();
    }
  });

  it('chaque fiche est complète : règle, exception, tableau 5 formes, exemples sourcés', () => {
    for (const t of CONJUGATION_TENSES) {
      expect(t.rule.length, t.id).toBeGreaterThan(20);
      expect(t.exception.length, t.id).toBeGreaterThan(10);
      expect(t.table.forms.length, t.id).toBeGreaterThanOrEqual(5);
      expect(t.table.negative.examples.length, t.id).toBeGreaterThanOrEqual(1);
      expect(t.table.question.examples.length, t.id).toBeGreaterThanOrEqual(1);
      expect(t.examples.length, t.id).toBeGreaterThanOrEqual(2);
      for (const ex of t.examples) {
        expect(ex.en.length, t.id).toBeGreaterThan(5);
        expect(ex.fr.length, t.id).toBeGreaterThan(5);
      }
      expect(t.srsFront, t.id).toBeTruthy();
      expect(t.srsBack, t.id).toBeTruthy();
    }
  });

  it('chaque fiche déclare une leçon-mère existante (renvoi croisé §9.4)', () => {
    for (const t of CONJUGATION_TENSES) {
      if (t.lessonId) {
        expect(ALL_LESSONS[t.lessonId], `${t.id} → ${t.lessonId}`).toBeTruthy();
        expect(GRAMMAR_LESSONS.some((l) => l.id === t.lessonId)).toBe(true);
      }
    }
    // Les temps majeurs sont rattachés à la grammaire progressive.
    expect(CONJ_TENSE_BY_ID['past-simple']?.lessonId).toBe('g-a2-past-simple');
    expect(CONJ_TENSE_BY_ID['future']?.lessonId).toBe('g-a2-future');
    expect(CONJ_TENSE_BY_ID['present-perfect']?.lessonId).toBe('g-b1-present-perfect');
  });

  it('le renvoi inverse fonctionne : leçon → fiche', () => {
    expect(conjugationOfLesson('g-a2-past-simple')?.id).toBe('past-simple');
    expect(conjugationOfLesson('g-a1-questions')).toBeUndefined();
  });

  it('20 verbes irréguliers, formes cohérentes, tous issus du corpus de l\'app', () => {
    expect(IRREGULAR_VERBS).toHaveLength(20);
    for (const v of IRREGULAR_VERBS) {
      expect(v.base.length).toBeGreaterThan(1);
      expect(v.past.length).toBeGreaterThan(1);
      expect(v.participle.length).toBeGreaterThan(1);
      expect(v.fr.length).toBeGreaterThan(1);
      expect(v.source.length).toBeGreaterThan(3);
    }
    // Quelques irréguliers essentiels vérifiés un à un.
    const byBase = Object.fromEntries(IRREGULAR_VERBS.map((v) => [v.base, v]));
    expect(byBase['pay']?.past).toBe('paid');
    expect(byBase['go']?.past).toBe('went');
    expect(byBase['take']?.participle).toBe('taken');
  });
});

describe('module conjugaison — exercices (fiche §9.3)', () => {
  it('le pool de QCM couvre tous les temps, réponses présentes dans les options', () => {
    for (const q of CONJUGATION_QUIZ) {
      expect(CONJ_TENSE_BY_ID[q.tenseId], q.prompt).toBeTruthy();
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.explain.length).toBeGreaterThan(10);
    }
    // Volume annoncé : ~40 QCM.
    expect(CONJUGATION_QUIZ.length).toBeGreaterThanOrEqual(35);
  });

  it('les transformations ont une réponse et une explication, temps connus', () => {
    for (const t of CONJUGATION_TRANSFORMS) {
      expect(CONJ_TENSE_BY_ID[t.tenseId], t.prompt).toBeTruthy();
      expect(t.task.length).toBeGreaterThan(5);
      expect(t.answer.length).toBeGreaterThan(1);
      expect(t.explain.length).toBeGreaterThan(10);
    }
    expect(CONJUGATION_TRANSFORMS.length).toBeGreaterThanOrEqual(24);
  });

  it('buildConjugSession entrelace QCM et transformations, options mélangées', () => {
    const session = buildConjugSession();
    expect(session.length).toBe(11); // 8 QCM + 3 transformations
    expect(session.some((q) => q.kind === 'quiz')).toBe(true);
    expect(session.some((q) => q.kind === 'transform')).toBe(true);
    // Pas de doublon de prompt.
    expect(new Set(session.map((q) => q.prompt)).size).toBe(session.length);
    // Session filtrée par temps.
    const one = buildConjugSession({ tenseId: 'past-simple' });
    expect(one.every((q) => q.tenseId === 'past-simple')).toBe(true);
  });

  it('checkTransform est tolérant (casse, ponctuation, apostrophes) et strict sur le fond', () => {
    const q = CONJUGATION_TRANSFORMS[0];
    expect(checkTransform({ kind: 'transform', tenseId: q.tenseId, prompt: '', answer: q.answer, explain: '' }, q.answer.toUpperCase())).toBe(true);
    expect(checkTransform({ kind: 'transform', tenseId: q.tenseId, prompt: '', answer: q.answer, explain: '' }, q.answer.replace("'", '’'))).toBe(true);
    expect(
      checkTransform(
        { kind: 'transform', tenseId: q.tenseId, prompt: '', answer: q.answer, explain: '' },
        'WRONG SENTENCE.',
      ),
    ).toBe(false);
    // Alternatives séparées par |.
    const multi = { kind: 'transform' as const, tenseId: 'x', prompt: '', answer: 'a', alt: 'b|c', explain: '' };
    expect(checkTransform(multi, 'c')).toBe(true);
    expect(checkTransform(multi, 'd')).toBe(false);
  });

  it('normalizeConjug gomme casse, ponctuation finale et apostrophes typographiques', () => {
    expect(normalizeConjug('  Does she WORK here? ')).toBe('does she work here');
    expect(normalizeConjug("I don't know")).toBe(normalizeConjug('I don’t know'));
  });

  it('les cartes conj: sont des cartes de type rule dans le SRS (§9.3 / §5.5)', () => {
    expect(cardKindOf(conjCardId('pres-simple'))).toBe('rule');
    expect(cardKindOf('conj:cond-2')).toBe('rule');
  });
});
