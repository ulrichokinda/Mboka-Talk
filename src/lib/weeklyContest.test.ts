import { describe, expect, it } from 'vitest';
import { CONTEST_SIZE, weekKey, type ChallengeEntry } from './community';
import {
  answerItem,
  answeredCount,
  attemptFor,
  attemptScore,
  boardWithMine,
  challengeEntryFor,
  contestId,
  contestItems,
  daysLeft,
  emptyContest,
  isFinished,
  itemVerdict,
  itemsForAttempt,
  newAttempt,
  seededRng,
  withAttempt,
  type ContestLevel,
} from './weeklyContest';

// Mercredi 25 novembre 2026 → semaine du lundi 23.
const WEEK = '2026-11-23';
const NOW = new Date(2026, 10, 25, 12, 0);

describe('tirage des 10 items', () => {
  const items = contestItems(WEEK);

  it('donne exactement 10 questions, toutes différentes', () => {
    expect(items).toHaveLength(CONTEST_SIZE);
    expect(new Set(items.map((i) => i.id)).size).toBe(CONTEST_SIZE);
  });

  it('chaque question est répondable : QCM ou phrase à reconstruire', () => {
    for (const item of items) {
      expect(item.prompt.length).toBeGreaterThan(0);
      expect(item.explain.length).toBeGreaterThan(0);
      if (item.kind === 'build') {
        expect(item.words?.length).toBeGreaterThanOrEqual(2);
        expect([...item.words!].sort()).toEqual([...item.answer.split(/\s+/)].sort());
      } else {
        expect(item.options?.length).toBeGreaterThanOrEqual(2);
        expect(item.options).toContain(item.answer);
        expect(new Set(item.options).size).toBe(item.options?.length);
      }
    }
  });

  it('est déterministe : deux appels, deux téléphones, mêmes questions', () => {
    const again = contestItems(WEEK);
    expect(again.map((i) => i.id)).toEqual(items.map((i) => i.id));
    expect(again.map((i) => i.options)).toEqual(items.map((i) => i.options));
    // Un autre tirage de la même semaine repart de la même graine.
    const rngA = seededRng(WEEK);
    const rngB = seededRng(WEEK);
    expect([rngA(), rngA(), rngA()]).toEqual([rngB(), rngB(), rngB()]);
  });

  it('change de questions d’une semaine à l’autre', () => {
    const next = contestItems('2026-11-30');
    expect(next).toHaveLength(CONTEST_SIZE);
    expect(next.map((i) => i.id).join('|')).not.toBe(items.map((i) => i.id).join('|'));
  });

  it('porte le numéro de semaine comme identifiant', () => {
    expect(contestId(WEEK)).toBe('contest-2026-11-23');
    expect(contestId()).toBe(`contest-${weekKey()}`);
  });

  it('compte les jours restants jusqu’à lundi', () => {
    expect(daysLeft(NOW)).toBe(4);
    expect(daysLeft(new Date(2026, 10, 29, 23, 0))).toBe(0);
    expect(daysLeft(new Date(2026, 10, 23, 0, 30))).toBe(6);
  });
});

describe('passage et score', () => {
  const items = contestItems(WEEK);
  const right = (i: number) => items[i].answer;
  const wrong = (i: number) => {
    const item = items[i];
    if (item.options) return item.options.find((o) => o !== item.answer) as string;
    return `x ${[...(item.words ?? [])].reverse().join(' ')}`;
  };

  it('démarre vide et non terminé', () => {
    const attempt = newAttempt(WEEK, NOW);
    expect(answeredCount(attempt)).toBe(0);
    expect(attemptScore(attempt, items)).toBe(0);
    expect(isFinished(attempt, items)).toBe(false);
  });

  it('score immédiat : chaque bonne réponse compte tout de suite', () => {
    let attempt = newAttempt(WEEK, NOW);
    attempt = answerItem(attempt, items, items[0].id, right(0), NOW);
    expect(attemptScore(attempt, items)).toBe(1);
    expect(itemVerdict(attempt, items[0])).toBe('correct');

    attempt = answerItem(attempt, items, items[1].id, wrong(1), NOW);
    expect(attemptScore(attempt, items)).toBe(1);
    expect(itemVerdict(attempt, items[1])).toBe('wrong');
    expect(itemVerdict(attempt, items[2])).toBe('unanswered');
  });

  it('une réponse donnée ne peut pas être changée', () => {
    let attempt = answerItem(newAttempt(WEEK, NOW), items, items[0].id, wrong(0), NOW);
    attempt = answerItem(attempt, items, items[0].id, right(0), NOW);
    expect(attempt.answers[items[0].id]).toBe(wrong(0));
    expect(attemptScore(attempt, items)).toBe(0);
  });

  it('se fige quand les 10 items sont répondus', () => {
    let attempt = newAttempt(WEEK, NOW);
    items.forEach((item, i) => {
      attempt = answerItem(attempt, items, item.id, right(i), new Date(2026, 10, 25, 12, i));
    });
    expect(answeredCount(attempt)).toBe(CONTEST_SIZE);
    expect(isFinished(attempt, items)).toBe(true);
    expect(attemptScore(attempt, items)).toBe(CONTEST_SIZE);
    expect(attempt.finishedAt).toBeTruthy();

    // Après la fin, plus aucune réponse n'est acceptée (concat : concours, pas entraînement).
    const after = answerItem(attempt, items, 'inconnu', 'x', NOW);
    expect(after.answers).toEqual(attempt.answers);
  });

  it('produit une contribution avec le score sur 10, sans détail des réponses', () => {
    let attempt = newAttempt(WEEK, NOW);
    items.slice(0, 3).forEach((item, i) => {
      attempt = answerItem(attempt, items, item.id, i === 2 ? wrong(i) : right(i), NOW);
    });
    const entry = challengeEntryFor(attempt, { id: 'u1', country: 'CG' }, items, NOW);
    expect(entry).toEqual({
      id: 'u1',
      country: 'CG',
      weekKey: WEEK,
      score: 2,
      at: NOW.toISOString(),
    });
  });
});

describe('tableau des pays', () => {
  const entry = (id: string, country: string, score: number, week: string): ChallengeEntry => ({
    id,
    country,
    weekKey: week,
    score,
    at: '2026-11-25T10:00:00.000Z',
  });

  it('agrège en moyenne sur 10 et trie par progression', () => {
    const board = boardWithMine(
      [entry('a', 'CG', 8, WEEK), entry('b', 'CD', 3, WEEK)],
      [entry('a', 'CG', 4, '2026-11-16'), entry('b', 'CD', 9, '2026-11-16')],
      entry('me', 'CG', 6, WEEK),
      entry('me', 'CG', 5, '2026-11-16'),
    );
    // Congo : (8 + 6) / 2 = 7 cette semaine, (4 + 5) / 2 = 4,5 → 5 la semaine passée.
    const congo = board.find((row) => row.country === 'CG');
    expect(congo).toEqual({ country: 'CG', average: 7, participants: 2, progress: 2 });
    // RD Congo : 3 contre 9 → −6, donc derrière le Congo malgré sa moyenne plus faible.
    expect(board[0].country).toBe('CG');
    expect(board[1].progress).toBe(-6);
  });

  it('n’affiche pas deux fois la même personne', () => {
    const board = boardWithMine(
      [entry('me', 'CG', 10, WEEK), entry('a', 'CG', 2, WEEK)],
      [],
      entry('me', 'CG', 4, WEEK),
      null,
    );
    const congo = board.find((row) => row.country === 'CG');
    // Ma contribution locale REMPLACE celle déjà publiée (4), elle ne s'y ajoute pas.
    expect(congo?.participants).toBe(2);
    expect(congo?.average).toBe(3);
  });

  it('plafonne un score aberrant au maximum du concours', () => {
    const board = boardWithMine([], [], entry('me', 'CG', 999, WEEK), null);
    expect(board[0].average).toBe(CONTEST_SIZE);
  });
});

describe('niveau enregistré au démarrage du passage', () => {
  it('enregistre le niveau dans le passage', () => {
    expect(newAttempt(WEEK, NOW, 'a2').level).toBe('a2');
    expect(newAttempt(WEEK, NOW).level).toBe('a1');
  });

  it('les questions et le score ne changent pas si le niveau monte en cours de semaine', () => {
    // Démarre en A1.
    const started = newAttempt(WEEK, NOW, 'a1');
    const itemsAtStart = itemsForAttempt(started, WEEK, 'a1');

    // Répond aux 10 questions du niveau A1 : score parfait.
    let attempt = started;
    itemsAtStart.forEach((item, i) => {
      attempt = answerItem(attempt, itemsAtStart, item.id, item.answer, new Date(2026, 10, 25, 12, i));
    });
    expect(attemptScore(attempt, itemsAtStart)).toBe(CONTEST_SIZE);

    // L'apprenant monte de niveau après avoir commencé (parcours / grammaire → B1).
    const raisedLevel: ContestLevel = 'b1';

    // Le passage garde son niveau A1 : mêmes questions, même score.
    expect(attempt.level).toBe('a1');
    const itemsNow = itemsForAttempt(attempt, WEEK, raisedLevel);
    expect(itemsNow).toBe(itemsAtStart);
    expect(itemsNow.map((i) => i.id)).toEqual(itemsAtStart.map((i) => i.id));
    expect(attemptScore(attempt, itemsNow)).toBe(CONTEST_SIZE);
    expect(isFinished(attempt, itemsNow)).toBe(true);

    // Les questions du niveau B1 auraient été différentes si le niveau avait été relu.
    expect(contestItems(WEEK, raisedLevel).map((i) => i.id)).not.toEqual(
      itemsAtStart.map((i) => i.id),
    );
  });

  it('un ancien passage sans niveau enregistré retombe sur le niveau fourni', () => {
    const legacy = { ...newAttempt(WEEK, NOW), level: undefined };
    expect(itemsForAttempt(legacy, WEEK, 'a2').map((i) => i.id)).toEqual(
      contestItems(WEEK, 'a2').map((i) => i.id),
    );
  });
});

describe('questions par niveau et construction de phrases', () => {
  const LEVELS: ContestLevel[] = ['a1', 'a2', 'b1'];

  it('chaque niveau a 10 questions valides, uniques, de difficulté croissante 1 → 10', () => {
    for (const level of LEVELS) {
      const items = contestItems(WEEK, level);
      expect(items).toHaveLength(CONTEST_SIZE);
      expect(new Set(items.map((i) => i.id)).size).toBe(CONTEST_SIZE);
      expect(items.map((i) => i.difficulty)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      expect(items.some((i) => i.kind === 'build')).toBe(true);
      expect(items.some((i) => i.kind === 'choice')).toBe(true);
      for (const item of items) {
        if (item.kind === 'build') {
          expect(item.words?.length).toBeGreaterThanOrEqual(3);
          expect(item.words!.join(' ')).not.toBe(item.answer); // mots mélangés
          expect([...item.words!].sort()).toEqual([...item.answer.split(/\s+/)].sort());
          expect(item.translation?.length).toBeGreaterThan(0);
        } else {
          expect(item.options).toHaveLength(4);
          expect(new Set(item.options).size).toBe(4);
          expect(item.options).toContain(item.answer);
        }
      }
    }
  });

  it('les phrases à construire s’allongent au fil du concours (facile → difficile)', () => {
    for (const level of LEVELS) {
      const lengths = contestItems(WEEK, level)
        .filter((i) => i.kind === 'build')
        .map((i) => i.words!.length);
      expect(lengths.length).toBeGreaterThanOrEqual(4);
      for (let i = 1; i < lengths.length; i++) {
        expect(lengths[i]).toBeGreaterThanOrEqual(lengths[i - 1]);
      }
    }
  });

  it('le niveau change les questions : A1, A2 et B1 sont différents', () => {
    const ids = LEVELS.map((level) =>
      contestItems(WEEK, level)
        .map((i) => i.id)
        .join('|'),
    );
    expect(new Set(ids).size).toBe(LEVELS.length);
  });

  it('les phrases du niveau B1 sont plus longues que celles du niveau A1', () => {
    const avg = (level: ContestLevel) => {
      const builds = contestItems(WEEK, level).filter((i) => i.kind === 'build');
      return builds.reduce((n, i) => n + i.words!.length, 0) / builds.length;
    };
    expect(avg('b1')).toBeGreaterThan(avg('a2'));
    expect(avg('a2')).toBeGreaterThan(avg('a1'));
  });

  it('est déterministe pour un même niveau et une même semaine', () => {
    for (const level of LEVELS) {
      expect(contestItems(WEEK, level).map((i) => i.id)).toEqual(
        contestItems(WEEK, level).map((i) => i.id),
      );
    }
  });

  it('les niveaux A2 et B1 finissent par un piège du francophone', () => {
    for (const level of ['a2', 'b1'] as const) {
      const last = contestItems(WEEK, level)[CONTEST_SIZE - 1];
      expect(last.source).toContain('Piège du francophone');
    }
  });

  it('une phrase reconstruite est corrigée sans tenir compte de la casse ni de la ponctuation', () => {
    const items = contestItems(WEEK);
    const build = items.find((i) => i.kind === 'build')!;
    let attempt = newAttempt(WEEK, NOW);
    const typed = `  ${build.answer.toLowerCase().replace(/\./g, '')}  `;
    attempt = answerItem(attempt, items, build.id, typed, NOW);
    expect(itemVerdict(attempt, build)).toBe('correct');
    expect(attemptScore(attempt, items)).toBe(1);
  });
});

describe('persistance', () => {
  it('range un passage par semaine et le retrouve', () => {
    const attempt = newAttempt(WEEK, NOW);
    const state = withAttempt(emptyContest(), attempt);
    expect(attemptFor(state, WEEK)).toEqual(attempt);
    expect(attemptFor(state, '2026-11-30')).toBeNull();
  });
});
