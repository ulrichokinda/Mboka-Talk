// Quiz « boîte à outils » : on vérifie les INVARIANTS du jeu, pas un tirage
// particulier — un rng déterministe rejoue la même session pour la lecture.

import { describe, expect, it } from 'vitest';
import { buildToolboxQuiz, toolboxQuizPoolSize } from './toolboxQuiz';
import { TOOLBOX_COUNTS, TOOLBOX_INDEX_SIZE } from '../data/toolbox';
import { TOOLBOX_SUMMARY } from '../data/toolboxSummary';

/** rng déterministe (mulberry32) : la même session à chaque test. */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('quiz boîte à outils — construction d’une session', () => {
  it('10 questions valides : 4 options uniques, réponse dedans, micro-cours non vide', () => {
    const qs = buildToolboxQuiz(10, seeded(42));
    expect(qs).toHaveLength(10);
    for (const q of qs) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size, q.prompt).toBe(4);
      expect(q.options).toContain(q.answer);
      expect(q.explain.length, q.prompt).toBeGreaterThan(10);
      expect(q.speakText.length).toBeGreaterThan(0);
      expect(q.source.length).toBeGreaterThan(0);
      expect(['en2fr', 'fr2en', 'piege']).toContain(q.kind);
    }
  });

  it('aucune question en double dans une session', () => {
    const qs = buildToolboxQuiz(10, seeded(7));
    const ids = qs.map((q) => q.cardId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('les 10 questions couvrent plusieurs familles (pas 10 phrases au hasard)', () => {
    const qs = buildToolboxQuiz(10, seeded(2024));
    const families = new Set(qs.map((q) => q.source.split(' ·')[0]));
    expect(families.size).toBeGreaterThanOrEqual(5);
  });

  it('les distracteurs ne sont jamais la réponse ni un doublon', () => {
    for (let seed = 1; seed <= 25; seed++) {
      for (const q of buildToolboxQuiz(10, seeded(seed))) {
        const wrongs = q.options.filter((o) => o !== q.answer);
        expect(wrongs).toHaveLength(3);
        expect(new Set(q.options).size).toBe(4);
      }
    }
  });

  it('le pool compte bien toutes les fiches : phrases + entrées + BE/HAVE + pièges', () => {
    expect(toolboxQuizPoolSize()).toBe(
      TOOLBOX_COUNTS.phrases +
        TOOLBOX_COUNTS.entries +
        TOOLBOX_COUNTS.beHave +
        TOOLBOX_COUNTS.beHaveTraps,
    );
    expect(toolboxQuizPoolSize()).toBe(TOOLBOX_INDEX_SIZE + TOOLBOX_COUNTS.beHaveTraps);
    // Le chiffre affiché sur la carte Grammaire (résumé léger) ne doit pas dériver.
    expect(toolboxQuizPoolSize()).toBe(TOOLBOX_SUMMARY.quizPool);
  });
});

describe('quiz boîte à outils — les pièges du francophone', () => {
  it('une session contient au moins une question « piège » si le corpus en a', () => {
    const qs = buildToolboxQuiz(10, seeded(99));
    const pieges = qs.filter((q) => q.kind === 'piege');
    expect(pieges.length).toBeGreaterThanOrEqual(1);
    for (const p of pieges) {
      expect(p.options).toHaveLength(4);
      expect(p.options).toContain(p.answer);
      // L’explication du piège montre les deux formes côte à côte.
      expect(p.explain).toContain('❌');
      expect(p.explain).toContain('✅');
    }
  });

  it('chaque question piège a une réponse grammaticalement correcte du corpus', () => {
    // Rejoue plusieurs sessions : toutes les questions piège possibles passent.
    const seen = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      for (const q of buildToolboxQuiz(10, seeded(seed))) {
        if (q.kind !== 'piege' || seen.has(q.cardId)) continue;
        seen.add(q.cardId);
        expect(q.answer.startsWith('tb-')).toBe(false);
        expect(q.en).toBe(q.answer); // la fiche SRS retient la bonne forme
      }
    }
    expect(seen.size).toBeGreaterThanOrEqual(10);
  });
});

describe('quiz boîte à outils — clés SRS cohérentes avec la page boîte à outils', () => {
  it('les clés suivent le schéma tb-<groupe>-<mot> (mêmes clés que le bouton Réviser)', () => {
    for (let seed = 1; seed <= 30; seed++) {
      for (const q of buildToolboxQuiz(10, seeded(seed))) {
        expect(q.cardId.startsWith('tb-'), q.cardId).toBe(true);
      }
    }
  });

  it('une session plus large reste entièrement valide (pool suffisant)', () => {
    const qs = buildToolboxQuiz(60, seeded(3));
    expect(qs).toHaveLength(60);
    expect(new Set(qs.map((q) => q.cardId)).size).toBe(60);
  });

  it('deux sessions avec le même rng sont identiques (rejouable en test)', () => {
    const a = buildToolboxQuiz(10, seeded(123));
    const b = buildToolboxQuiz(10, seeded(123));
    expect(a.map((q) => q.cardId)).toEqual(b.map((q) => q.cardId));
  });

  it('deux sessions avec des rng différents diffèrent (variété réelle)', () => {
    const a = buildToolboxQuiz(10, seeded(1));
    const b = buildToolboxQuiz(10, seeded(2));
    expect(a.map((q) => q.cardId).join()).not.toBe(b.map((q) => q.cardId).join());
  });
});
