import { describe, expect, it } from 'vitest';
import { FIX_TO_LEARN } from '../data/fixToLearn';
import { checkFixAttempt, pickFixExercises } from './fixToLearn';
import { checkText } from './community';

describe('corriger pour apprendre', () => {
  it('la banque est anonyme et passe le filtre de publication', () => {
    expect(FIX_TO_LEARN.length).toBeGreaterThanOrEqual(15);
    for (const item of FIX_TO_LEARN) {
      expect(checkText(item.wrong)).toBeNull();
      expect(checkText(item.fix)).toBeNull();
    }
    expect(new Set(FIX_TO_LEARN.map((i) => i.id)).size).toBe(FIX_TO_LEARN.length);
  });

  it('accepte la correction exacte, tolérante à la casse et aux espaces', () => {
    const item = FIX_TO_LEARN[0];
    expect(checkFixAttempt(item, '  i agree with you  ')).toEqual({
      ok: true,
      fix: 'I agree with you.',
      note: item.note,
    });
    expect(checkFixAttempt(item, 'I am agree').ok).toBe(false);
    expect(checkFixAttempt(item, '').ok).toBe(false);
  });

  it('accepte les variantes proposées', () => {
    const item = FIX_TO_LEARN.find((i) => i.id === 'fix-since')!;
    expect(checkFixAttempt(item, 'I have been working here for two years.').ok).toBe(true);
  });

  it('tire les mêmes exercices pour un même jour, sans doublon', () => {
    const a = pickFixExercises('2026-12-27').map((i) => i.id);
    const b = pickFixExercises('2026-12-27').map((i) => i.id);
    const c = pickFixExercises('2026-12-28').map((i) => i.id);
    expect(a).toEqual(b);
    expect(a).toHaveLength(5);
    expect(new Set(a).size).toBe(5);
    expect(c).not.toEqual(a);
  });
});
