import { describe, expect, it } from 'vitest';
import type { SrsCard } from '../types';
import { addDaysKey, todayKey } from './dates';
import {
  applyReview,
  BOX_INTERVALS,
  isDue,
  MAX_BOX,
  newCard,
  nextDueKey,
  sortReviewQueue,
} from './srs';

const item = { en: 'hello', fr: 'bonjour', lessonId: 'l-test' };
const NOW = new Date(2026, 0, 5, 10, 0, 0); // 5 janvier 2026

function card(over: Partial<SrsCard> = {}): SrsCard {
  return { ...newCard('vocab:l-test:0', item), ...over };
}

describe('newCard', () => {
  it('crée une carte neuve révisable le jour même', () => {
    const c = newCard('vocab:l-test:0', item);
    expect(c.box).toBe(0);
    expect(c.reviews).toBe(0);
    expect(c.lapses).toBe(0);
    expect(c.dueAt).toBe(todayKey());
  });

  it('distingue vocabulaire et phrase via l’identifiant', () => {
    expect(newCard('vocab:l-test:0', item).kind).toBe('vocab');
    expect(newCard('phrase:l-test:0', item).kind).toBe('phrase');
  });
});

describe('applyReview', () => {
  it('« ok » fait monter la carte d’une boîte et recule l’échéance', () => {
    const updated = applyReview(card({ box: 1 }), 'ok', NOW);
    expect(updated.box).toBe(2);
    expect(updated.dueAt).toBe(addDaysKey(BOX_INTERVALS[2], NOW));
    expect(updated.reviews).toBe(1);
  });

  it('« ok » sur une carte neuve l’envoie en boîte 1 (échéance +2 jours)', () => {
    const updated = applyReview(card({ box: 0 }), 'ok', NOW);
    expect(updated.box).toBe(1);
    expect(updated.dueAt).toBe(addDaysKey(2, NOW));
  });

  it('plafonne à la boîte maximale', () => {
    const updated = applyReview(card({ box: MAX_BOX }), 'ok', NOW);
    expect(updated.box).toBe(MAX_BOX);
    expect(updated.dueAt).toBe(nextDueKey(MAX_BOX, NOW));
  });

  it('« fail » renvoie en boîte 0 et compte un oubli', () => {
    const updated = applyReview(card({ box: 3, lapses: 1 }), 'fail', NOW);
    expect(updated.box).toBe(0);
    expect(updated.lapses).toBe(2);
    expect(updated.dueAt).toBe(nextDueKey(0, NOW));
  });

  it('« again » fait redescendre d’une boîte sans repartir à zéro', () => {
    const updated = applyReview(card({ box: 3 }), 'again', NOW);
    expect(updated.box).toBe(2);
  });

  it('« again » sur la boîte 0 reste en boîte 0', () => {
    const updated = applyReview(card({ box: 0 }), 'again', NOW);
    expect(updated.box).toBe(0);
  });

  it('incrémente toujours le nombre de révisions', () => {
    for (const grade of ['ok', 'again', 'fail'] as const) {
      const updated = applyReview(card({ reviews: 4 }), grade, NOW);
      expect(updated.reviews).toBe(5);
    }
  });
});

describe('isDue', () => {
  it('une carte échue aujourd’hui est due', () => {
    expect(isDue(card({ dueAt: todayKey() }))).toBe(true);
  });
  it('une carte échue demain n’est pas due', () => {
    expect(isDue(card({ dueAt: addDaysKey(1) }))).toBe(false);
  });
});

describe('sortReviewQueue', () => {
  it('trie par date puis par boîte (les plus anciennes d’abord)', () => {
    const a = card({ id: 'a', dueAt: '2026-01-06', box: 1 });
    const b = card({ id: 'b', dueAt: '2026-01-04', box: 3 });
    const c = card({ id: 'c', dueAt: '2026-01-04', box: 0 });
    expect(sortReviewQueue([a, b, c]).map((x) => x.id)).toEqual(['c', 'b', 'a']);
  });

  it('ne mute pas le tableau d’entrée', () => {
    const input = [card({ id: 'a', dueAt: '2026-01-06' }), card({ id: 'b', dueAt: '2026-01-04' })];
    const sorted = sortReviewQueue(input);
    expect(input[0].id).toBe('a');
    expect(sorted[0].id).toBe('b');
  });
});
