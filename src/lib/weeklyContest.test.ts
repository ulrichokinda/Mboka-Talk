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
  newAttempt,
  seededRng,
  withAttempt,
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

  it('chaque question est répondable : options non vides, bonne réponse incluse', () => {
    for (const item of items) {
      expect(item.prompt.length).toBeGreaterThan(0);
      expect(item.options.length).toBeGreaterThanOrEqual(2);
      expect(item.options).toContain(item.answer);
      expect(new Set(item.options).size).toBe(item.options.length);
      expect(item.explain.length).toBeGreaterThan(0);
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
  const wrong = (i: number) => items[i].options.find((o) => o !== items[i].answer) as string;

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

describe('persistance', () => {
  it('range un passage par semaine et le retrouve', () => {
    const attempt = newAttempt(WEEK, NOW);
    const state = withAttempt(emptyContest(), attempt);
    expect(attemptFor(state, WEEK)).toEqual(attempt);
    expect(attemptFor(state, '2026-11-30')).toBeNull();
  });
});
