import { describe, expect, it } from 'vitest';
import { WRITING_TASKS as WRITING, WRITING_BY_ID } from '../data/writing';
import { LESSONS_BY_ID } from '../data/lessons';
import type { WritingTask } from '../types';
import {
  analyzeWriting,
  checkFragmentOrder,
  normalizeForCompare,
  similarityToModel,
} from './writingCheck';

const TASK: WritingTask = {
  id: 'test-mission',
  channel: 'sms',
  level: 'a1',
  packId: 'pack-debut',
  title: 'Mission de test',
  brief: 'Écris un message de test.',
  required: [
    { key: 'politesse', label: 'Dire merci', patterns: [/thank you/i] },
    { key: 'quand', label: 'Dire demain', patterns: [/tomorrow/i] },
  ],
  traps: [{ pattern: /\bi will send to you\b/i, fix: 'I will send you…', note: 'Pas de « to » après send + destinataire.' }],
  fragments: [
    { text: 'Hello,', ok: true },
    { text: ' how are you?', ok: true },
    { text: 'Banana split', ok: false },
  ],
  correctOrder: ['Hello,', ' how are you?'],
  model: { en: 'Hello, thank you. See you tomorrow.', fr: 'Bonjour, merci. À demain.' },
};

describe('correcteur d\u2019écrit (fiche §6.2)', () => {
  it('analyzeWriting coche la checklist et compte les mots', () => {
    const a = analyzeWriting('I will send the files tomorrow, thank you.', TASK);
    expect(a.allRequiredOk).toBe(true);
    expect(a.traps).toHaveLength(0);
    expect(a.checklist).toEqual([
      { key: 'politesse', label: 'Dire merci', ok: true },
      { key: 'quand', label: 'Dire demain', ok: true },
    ]);
    expect(a.words).toBe(8);
  });

  it('analyzeWriting détecte les pièges du francophone', () => {
    const a = analyzeWriting('I will send to you the files tomorrow, thank you.', TASK);
    expect(a.allRequiredOk).toBe(true);
    expect(a.traps).toHaveLength(1);
    expect(a.traps[0].fix).toBe('I will send you…');
  });

  it('checkFragmentOrder valide l\u2019ordre, signale le mauvais et l\u2019incomplet', () => {
    expect(checkFragmentOrder(['Hello,', ' how are you?'], TASK)).toEqual({
      correctCount: 2,
      complete: true,
    });
    // Mauvais ordre : rien ne « s'enchaîne ».
    expect(checkFragmentOrder([' how are you?', 'Hello,'], TASK)).toEqual({
      correctCount: 0,
      complete: false,
    });
    // Partiel : le premier bloc est bon.
    expect(checkFragmentOrder(['Hello,'], TASK)).toEqual({ correctCount: 1, complete: false });
    // Le leurre ne valide jamais.
    expect(checkFragmentOrder(['Banana split'], TASK).correctCount).toBe(0);
  });

  it('normalizeForCompare gomme ponctuation, casse et apostrophes typographiques', () => {
    expect(normalizeForCompare('Hello,  World!')).toBe('hello world');
    expect(normalizeForCompare('I\u2019m fine')).toBe(normalizeForCompare("I'm fine"));
    expect(normalizeForCompare('Prix\u00a0: 2\u00a0000 F')).toBe('prix 2 000 f');
  });

  it('similarityToModel : 1 pour le modèle lui-même, 0 pour du hors-sujet', () => {
    expect(similarityToModel('Hello, thank you. See you tomorrow.', TASK)).toBe(1);
    expect(similarityToModel('Banana potato umbrella', TASK)).toBe(0);
    expect(similarityToModel('', TASK)).toBe(0);
  });
});

describe('les 18 missions d\u2019écrit (fiche §6.2)', () => {
  it('18 missions, ids uniques, 6 par canal et les 3 niveaux couverts', () => {
    expect(WRITING).toHaveLength(18);
    const ids = WRITING.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const channel of ['sms', 'whatsapp', 'email'] as const) {
      expect(WRITING.filter((t) => t.channel === channel)).toHaveLength(6);
    }
    for (const level of ['a1', 'a2', 'b1'] as const) {
      expect(WRITING.some((t) => t.level === level)).toBe(true);
    }
    for (const t of WRITING) expect(WRITING_BY_ID[t.id]).toBe(t);
  });

  it('chaque mission a ses fragments ok alignés sur correctOrder (+ au moins un leurre)', () => {
    for (const t of WRITING) {
      const okFrags = t.fragments.filter((f) => f.ok).map((f) => normalizeForCompare(f.text));
      expect(okFrags).toEqual(t.correctOrder.map(normalizeForCompare));
      expect(t.fragments.some((f) => !f.ok)).toBe(true);
    }
  });

  it('le modèle satisfait tous les required et ne déclenche aucun piège', () => {
    for (const t of WRITING) {
      for (const r of t.required) {
        expect(r.patterns.some((p) => p.test(t.model.en))).toBe(true);
      }
      for (const trap of t.traps) {
        expect(trap.pattern.test(t.model.en)).toBe(false);
      }
    }
  });

  it('les modèles tiennent en 60 mots max (contrainte SMS/WhatsApp)', () => {
    for (const t of WRITING) {
      const words = t.model.en.trim().split(/\s+/).filter(Boolean).length;
      expect(words).toBeLessThanOrEqual(60);
    }
  });

  it('les renvois lessonIds pointent vers des leçons existantes', () => {
    for (const t of WRITING) {
      for (const lessonId of t.lessonIds ?? []) {
        expect(LESSONS_BY_ID[lessonId]).toBeTruthy();
      }
    }
  });
});
