import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../data/curriculum';
import { GRAMMAR_LEVELS } from '../data/grammar';
import type { ProgressState } from '../types';
import { progressUnits } from './curriculum';
import {
  grammarLearnerLevel,
  learnerLevel,
  parcoursLevel,
  toLearnerLevel,
} from './learnerLevel';

function progress(partial: Partial<ProgressState> = {}): ProgressState {
  return {
    xp: 0,
    streak: 0,
    lastActiveDay: '2026-12-18',
    completedLessons: {},
    soundsCompleted: {},
    activity: {},
    listensCompleted: {},
    writingCompleted: {},
    ...partial,
  };
}

/** Map prête pour `completedLessons` à partir d'identifiants de leçons. */
function done(lessonIds: string[]): Record<string, string> {
  return Object.fromEntries(lessonIds.map((id) => [id, '2026-12-18T10:00:00.000Z']));
}

const a2Chapter = CHAPTERS.find((c) => c.level === 'A2')!;
const b1Chapter = CHAPTERS.find((c) => c.level === 'B1')!;
const a2Units = progressUnits(a2Chapter);
const b1Units = progressUnits(b1Chapter);

const a2Grammar = GRAMMAR_LEVELS.find((l) => l.id === 'a2')!;
const b1Grammar = GRAMMAR_LEVELS.find((l) => l.id === 'b1')!;

describe('niveau du concours', () => {
  it('sans placement ni avancement : A1 par défaut', () => {
    expect(learnerLevel(progress())).toBe('a1');
  });

  it('reprend le niveau du test de placement', () => {
    expect(learnerLevel(progress({ placement: { level: 'a2', date: '2026-12-01', score: 8, asked: 12 } }))).toBe('a2');
    expect(learnerLevel(progress({ placement: { level: 'b1', date: '2026-12-01', score: 10, asked: 12 } }))).toBe('b1');
  });

  it('monte au niveau d’un chapitre du parcours assez avancé (seuil 80 %)', () => {
    const allA2 = a2Units.flatMap((u) => u.lessonIds);
    expect(parcoursLevel(progress({ completedLessons: done(allA2) }))).toBe('a2');
    expect(learnerLevel(progress({ completedLessons: done(allA2) }))).toBe('a2');

    const allB1 = b1Units.flatMap((u) => u.lessonIds);
    expect(learnerLevel(progress({ completedLessons: done(allB1) }))).toBe('b1');
  });

  it('ne monte pas avec un chapitre insuffisamment terminé', () => {
    const twoOfFour = a2Units.slice(0, 2).flatMap((u) => u.lessonIds);
    const threeOfFour = a2Units.slice(0, 3).flatMap((u) => u.lessonIds);
    expect(parcoursLevel(progress({ completedLessons: done(twoOfFour) }))).toBe('a1');
    expect(parcoursLevel(progress({ completedLessons: done(threeOfFour) }))).toBe('a1');
  });

  it('monte aussi quand le test de passage du chapitre est validé', () => {
    expect(
      parcoursLevel(progress({ chaptersPassed: { [a2Chapter.id]: '2026-12-18T10:00:00.000Z' } })),
    ).toBe('a2');
    expect(
      learnerLevel(progress({ chaptersPassed: { [a2Chapter.id]: '2026-12-18T10:00:00.000Z' } })),
    ).toBe('a2');
  });

  it('monte au niveau d’un niveau de grammaire terminé à 80 %', () => {
    const n = Math.ceil(a2Grammar.lessonIds.length * 0.8);
    const justEnough = a2Grammar.lessonIds.slice(0, n);
    const below = a2Grammar.lessonIds.slice(0, n - 1);
    expect(grammarLearnerLevel(done(justEnough))).toBe('a2');
    expect(grammarLearnerLevel(done(below))).toBe('a1');
    expect(learnerLevel(progress({ completedLessons: done(justEnough) }))).toBe('a2');

    const b1Done = b1Grammar.lessonIds.slice(0, Math.ceil(b1Grammar.lessonIds.length * 0.8));
    expect(learnerLevel(progress({ completedLessons: done(b1Done) }))).toBe('b1');
  });

  it('garde toujours le niveau le plus haut des trois sources', () => {
    expect(
      learnerLevel(
        progress({
          placement: { level: 'b1', date: '2026-12-01', score: 10, asked: 12 },
          completedLessons: done(a2Units.slice(0, 3).flatMap((u) => u.lessonIds)),
        }),
      ),
    ).toBe('b1');
    expect(
      learnerLevel(
        progress({
          placement: { level: 'a1', date: '2026-12-01', score: 3, asked: 6 },
          completedLessons: done(b1Units.flatMap((u) => u.lessonIds)),
        }),
      ),
    ).toBe('b1');
  });

  it('ramène les niveaux CECR au niveau du concours (plafond B1)', () => {
    expect(toLearnerLevel('A1')).toBe('a1');
    expect(toLearnerLevel('A1+')).toBe('a1');
    expect(toLearnerLevel('A2')).toBe('a2');
    expect(toLearnerLevel('B1')).toBe('b1');
    expect(toLearnerLevel('B1+')).toBe('b1');
    expect(toLearnerLevel('B2')).toBe('b1');
    expect(toLearnerLevel('C1')).toBe('b1');
  });
});
