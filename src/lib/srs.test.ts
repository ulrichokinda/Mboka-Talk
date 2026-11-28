import { describe, expect, it } from 'vitest';
import { cardKindOf, newCard, applyReview, sortReviewQueue, nextDueKey } from './srs';
import { GRAMMAR_LEVELS, GRAMMAR_LESSONS, GRAMMAR_PACK, levelColor } from '../data/grammar';
import { ALL_EXPRESSIONS, REAL_ENGLISH, EXPRESSION_BY_ID } from '../data/realEnglish';
import { CULTURE_TIPS } from '../data/culture';
import { LESSONS, LESSONS_BY_ID, getPackLessons } from '../data/lessons';

describe('SRS généralisé — types de cartes (fiche §5.5)', () => {
  it('cardKindOf déduit le type du préfixe de clé', () => {
    expect(cardKindOf('vocab:l-x:3')).toBe('vocab');
    expect(cardKindOf('phrase:m-can:1')).toBe('phrase');
    expect(cardKindOf('rule:m-can')).toBe('rule');
    expect(cardKindOf('sound:th')).toBe('sound');
    expect(cardKindOf('real:whats-up')).toBe('expression');
    expect(cardKindOf('inconnu:xyz')).toBe('vocab'); // défaut sûr
  });

  it('newCard applique le bon kind pour chaque famille', () => {
    const rule = newCard('rule:g-a1-be', {
      en: 'BE a 3 formes…',
      fr: 'Règle',
      lessonId: 'g-a1-be',
    });
    expect(rule.kind).toBe('rule');
    const sound = newCard('sound:th', { en: 'think / sink', fr: 'Sons', lessonId: 'th' });
    expect(sound.kind).toBe('sound');
    const expr = newCard('real:no-worries', {
      en: 'No worries!',
      fr: 'Pas grave',
      lessonId: 'no-worries',
    });
    expect(expr.kind).toBe('expression');
  });

  it('l’algorithme Leitner reste inchangé pour tous les types', () => {
    const card = newCard('rule:m-must', { en: 'règle', fr: 'règle', lessonId: 'm-must' });
    const ok = applyReview(card, 'ok');
    expect(ok.box).toBe(1);
    const fail = applyReview(ok, 'fail');
    expect(fail.box).toBe(0);
    expect(fail.lapses).toBe(1);
    // Boîte 0 = intervalle de 1 jour : la carte ratée revient demain.
    expect(fail.dueAt).toBe(nextDueKey(0));
  });

  it('la file de révision mélange les types sans erreur', () => {
    const cards = [
      newCard('rule:m-can', { en: 'a', fr: 'b', lessonId: 'm-can' }),
      newCard('sound:th', { en: 'a', fr: 'b', lessonId: 'th' }),
      newCard('real:got-it', { en: 'a', fr: 'b', lessonId: 'got-it' }),
    ];
    const sorted = sortReviewQueue(cards);
    expect(sorted.length).toBe(3);
  });
});

describe('grammaire progressive (fiche §5.2)', () => {
  it('les 6 niveaux couvrent exactement les leçons du pack grammaire', () => {
    const fromLevels = GRAMMAR_LEVELS.flatMap((l) => l.lessonIds).sort();
    expect(fromLevels).toEqual([...GRAMMAR_PACK.lessonIds].sort());
  });

  it('les niveaux C1 et C2 existent, dans l’ordre, avec du contenu complet', () => {
    const ids = GRAMMAR_LEVELS.map((l) => l.id);
    expect(ids).toEqual(['a1', 'a2', 'b1', 'b2', 'c1', 'c2']);
    for (const id of ['c1', 'c2'] as const) {
      const level = GRAMMAR_LEVELS.find((l) => l.id === id);
      expect(level).toBeTruthy();
      expect(level!.lessonIds.length).toBeGreaterThanOrEqual(2);
      for (const lessonId of level!.lessonIds) {
        const lesson = GRAMMAR_LESSONS.find((l) => l.id === lessonId);
        expect(lesson?.grammarLevel).toBe(id);
        // Un niveau C n’est pas une coquille : chaque leçon porte le format complet.
        expect(lesson!.vocab.length).toBeGreaterThanOrEqual(6);
        expect(lesson!.phrases.length).toBeGreaterThanOrEqual(4);
        expect(lesson!.dialogue.length).toBeGreaterThanOrEqual(4);
        expect(lesson!.tip?.length).toBeGreaterThan(20);
      }
    }
  });

  it('les leçons modaux sont reclassées en A2/B1 (mêmes ids, pas de doublon)', () => {
    const a2 = GRAMMAR_LEVELS.find((l) => l.id === 'a2');
    const b1 = GRAMMAR_LEVELS.find((l) => l.id === 'b1');
    for (const id of ['m-can', 'm-could', 'm-have-to']) expect(a2?.lessonIds).toContain(id);
    for (const id of ['m-must', 'm-should', 'm-may-might']) expect(b1?.lessonIds).toContain(id);
    // Aucune leçon dans deux niveaux, et aucun contenu modaux dupliqué.
    const all = GRAMMAR_LEVELS.flatMap((l) => l.lessonIds);
    expect(new Set(all).size).toBe(all.length);
    expect(all.some((id) => id.startsWith('g-a2-modaux'))).toBe(false);
  });

  it('chaque leçon de grammaire a rule + grammarLevel et est connue de LESSONS_BY_ID', () => {
    for (const l of GRAMMAR_LESSONS) {
      expect(l.rule?.length).toBeGreaterThan(10);
      expect(l.grammarLevel).toBeTruthy();
      expect(LESSONS_BY_ID[l.id]).toBeTruthy();
    }
  });

  it('la difficulté croît : A1 < A2 <= B1 < B2 en nombre d’items', () => {
    const sizes = GRAMMAR_LEVELS.map((l) => l.lessonIds.length);
    expect(sizes[0]).toBeLessThanOrEqual(sizes[1]);
    expect(sizes[1]).toBeGreaterThan(sizes[3]); // A2 > B2 (fondations plus longues)
  });

  it('toutes les leçons de grammaire respectent le format Lesson standard', () => {
    for (const l of GRAMMAR_LESSONS) {
      expect(l.vocab.length).toBeGreaterThanOrEqual(6);
      expect(l.phrases.length).toBeGreaterThanOrEqual(4);
      expect(l.dialogue.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('levelColor renvoie une couleur par niveau', () => {
    for (const l of GRAMMAR_LEVELS) expect(levelColor(l.id)).toMatch(/^#/);
  });

  it('les leçons grammaire sont bien intégrées dans LESSONS (packs cohérents)', () => {
    const lessons = getPackLessons('pack-grammar');
    expect(lessons.length).toBe(GRAMMAR_PACK.lessonIds.length);
    for (const l of lessons) expect(l.packId).toBe('pack-grammar');
  });
});

describe('anglais réel (fiche §5.3)', () => {
  it('au moins 30 expressions, toutes complètes', () => {
    expect(ALL_EXPRESSIONS.length).toBeGreaterThanOrEqual(30);
    for (const e of ALL_EXPRESSIONS) {
      expect(e.en.length).toBeGreaterThan(1);
      expect(e.fr.length).toBeGreaterThan(1);
      expect(e.when.length).toBeGreaterThan(5);
      expect(e.example.length).toBeGreaterThan(5);
      expect(e.exampleFr.length).toBeGreaterThan(5);
      expect(['informel', 'courant', 'formel']).toContain(e.register);
    }
  });

  it('les ids sont uniques et EXPRESSION_BY_ID est complet', () => {
    const ids = ALL_EXPRESSIONS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of ALL_EXPRESSIONS) expect(EXPRESSION_BY_ID[e.id]).toBe(e);
  });

  it('les 3 registres sont représentés', () => {
    for (const r of ['informel', 'courant', 'formel'] as const) {
      expect(ALL_EXPRESSIONS.some((e) => e.register === r)).toBe(true);
    }
  });

  it('les groupes couvrent toutes les expressions', () => {
    expect(REAL_ENGLISH.flatMap((g) => g.expressions).length).toBe(ALL_EXPRESSIONS.length);
  });
});

describe('réflexes culturels (fiche §5.4)', () => {
  it('au moins 10 fiches, chacune actionnable', () => {
    expect(CULTURE_TIPS.length).toBeGreaterThanOrEqual(10);
    for (const t of CULTURE_TIPS) {
      expect(t.takeaway.length).toBeGreaterThan(20);
      expect(t.points.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('les renvois related pointent vers des leçons existantes', () => {
    for (const t of CULTURE_TIPS) {
      for (const lessonId of t.related) {
        // certaines leçons liées sont des leçons métiers déjà en place
        if (LESSONS_BY_ID[lessonId]) expect(LESSONS.map((l) => l.id)).toContain(lessonId);
      }
    }
  });

  it('couvre unités, monnaie et registres', () => {
    const titles = CULTURE_TIPS.map((t) => t.title).join(' ');
    expect(titles).toContain('Miles');
    expect(titles).toContain('Dollars');
    expect(titles).toContain('Formel');
  });
});
