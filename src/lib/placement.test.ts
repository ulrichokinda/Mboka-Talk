import { describe, expect, it } from 'vitest';
import { PLACEMENT_POOL } from '../data/placement';
import {
  buildPlacementTest,
  placementLevelLabel,
  scorePlacement,
} from './placement';
import type { PlacementQuestion } from '../types';

const makeQ = (hard: boolean, kind: PlacementQuestion['kind'] = 'listen'): PlacementQuestion => ({
  kind,
  q: 'Test',
  options: ['a', 'b'],
  answer: 'a',
  explain: 'explication',
  hard,
});

describe('test de niveau initial (fiche §6.3)', () => {
  it('buildPlacementTest : 6 calibrage (2 par bloc) + 6 hard, jamais de doublon', () => {
    const test = buildPlacementTest();
    expect(test).toHaveLength(12);
    const calibration = test.slice(0, 6);
    expect(calibration.every((q) => !q.hard)).toBe(true);
    for (const kind of ['listen', 'vocab', 'read'] as const) {
      expect(calibration.filter((q) => q.kind === kind)).toHaveLength(2);
    }
    const advanced = test.slice(6);
    expect(advanced.every((q) => q.hard)).toBe(true);
    expect(advanced.filter((q) => q.kind === 'listen')).toHaveLength(2);
    expect(advanced.filter((q) => q.kind === 'vocab')).toHaveLength(2);
    expect(advanced.filter((q) => q.kind === 'read')).toHaveLength(2);
    // Aucune question répétée dans le même test.
    expect(new Set(test).size).toBe(12);
  });

  it('le pool fournit assez de questions non-hard et hard par bloc', () => {
    for (const kind of ['listen', 'vocab', 'read'] as const) {
      expect(PLACEMENT_POOL.filter((q) => q.kind === kind && !q.hard).length).toBeGreaterThanOrEqual(2);
      expect(PLACEMENT_POOL.filter((q) => q.kind === kind && q.hard).length).toBeGreaterThanOrEqual(2);
    }
    // Chaque question : la réponse est bien parmi les options, sans doublon.
    for (const q of PLACEMENT_POOL) {
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });

  it('calibrage faible (1/6) → stop, 6 posées, A1 assuré', () => {
    const answers = Array.from({ length: 6 }, (_, i) => ({
      question: makeQ(false),
      ok: i < 1,
    }));
    const r = scorePlacement(answers);
    expect(r.asked).toBe(6);
    expect(r.score).toBe(1);
    expect(r.level).toBe('a1');
  });

  it('calibrage moyen (4/6) → stop à 6, A1 (oriente, ne surclasse pas)', () => {
    const answers = Array.from({ length: 6 }, (_, i) => ({
      question: makeQ(false),
      ok: i < 4,
    }));
    const r = scorePlacement(answers);
    expect(r.asked).toBe(6);
    expect(r.level).toBe('a1');
  });

  it('calibrage 5/6 + 2/6 hard → 12 posées, score 7 → A2', () => {
    const answers = [
      ...Array.from({ length: 6 }, (_, i) => ({ question: makeQ(false), ok: i < 5 })),
      ...Array.from({ length: 6 }, (_, i) => ({ question: makeQ(true), ok: i < 2 })),
    ];
    const r = scorePlacement(answers);
    expect(r.asked).toBe(12);
    expect(r.score).toBe(7);
    expect(r.level).toBe('a2');
  });

  it('calibrage 6/6 + 3/6 hard → 9/12 → B1', () => {
    const answers = [
      ...Array.from({ length: 6 }, () => ({ question: makeQ(false), ok: true })),
      ...Array.from({ length: 6 }, (_, i) => ({ question: makeQ(true), ok: i < 3 })),
    ];
    expect(scorePlacement(answers).level).toBe('b1');
  });

  it('calibrage moyen + hard mitigées → A2 dès que le ratio atteint 0.75', () => {
    const answers = [
      ...Array.from({ length: 6 }, (_, i) => ({ question: makeQ(false), ok: i < 4 })),
      ...Array.from({ length: 6 }, (_, i) => ({ question: makeQ(true), ok: i < 5 })),
    ];
    // 9/12 = 0.75 → A2 (calibrage 4 : la branche « ratio » s'applique).
    expect(scorePlacement(answers).level).toBe('a2');
  });

  it('calibrage moyen + score global faible → A1 (oriente, ne surclasse pas)', () => {
    // 12 réponses dont 8 ok (ratio 0.67 < 0.75) : impossible dans le vrai flux
    // (le calibrage < 5 arrête le test), la fonction reste défensive.
    const answers = [
      ...Array.from({ length: 6 }, (_, i) => ({ question: makeQ(false), ok: i < 4 })),
      ...Array.from({ length: 6 }, (_, i) => ({ question: makeQ(true), ok: i < 4 })),
    ];
    expect(scorePlacement(answers).level).toBe('a1');
  });

  it('placementLevelLabel donne un libellé différent par niveau', () => {
    const labels = new Set(
      (['a1', 'a2', 'b1'] as const).map((l) => placementLevelLabel(l)),
    );
    expect(labels.size).toBe(3);
  });
});
