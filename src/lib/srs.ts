// Répétition espacée simple, style boîtes de Leitner.
// 6 boîtes (0..5) ; une carte passe à la boîte suivante si l'utilisateur
// se souvient, et revient à la boîte 0 en cas d'échec.
// Intervalle (en jours) avant le prochain passage : boîte -> délai.
//
// Généralisé (fiche §5.5) : le même algorithme sert les types vocab/phrase
// (existant) et rule/sound/expression (grammaire, sons, anglais réel).

import type { ReviewResult, SrsBox, SrsCard } from '../types';
import { addDaysKey, todayKey } from './dates';

const BOX_INTERVALS: number[] = [1, 2, 4, 7, 15, 30];
const MAX_BOX: SrsBox = 5;

/** Préfixes de clés des familles de cartes révisables (fiche §5.5 + §6). */
const CARD_KIND_BY_PREFIX = {
  'vocab:': 'vocab',
  'phrase:': 'phrase',
  'rule:': 'rule',
  'sound:': 'sound',
  // Mots/paires ratés dans une fiche « Sons difficiles » (révision espacée)
  'sounditem:': 'sound',
  'real:': 'expression',
  'listen:': 'listen',
  'write:': 'write',
  'conj:': 'rule',
  'story:': 'expression',
} as const;

export type CardKind = (typeof CARD_KIND_BY_PREFIX)[keyof typeof CARD_KIND_BY_PREFIX];

/** Déduit le type de carte de sa clé (`rule:m-should`, `sound:th`…). */
export function cardKindOf(id: string): CardKind {
  const prefix = Object.keys(CARD_KIND_BY_PREFIX).find((p) => id.startsWith(p));
  return prefix ? CARD_KIND_BY_PREFIX[prefix as keyof typeof CARD_KIND_BY_PREFIX] : 'vocab';
}

export function nextDueKey(box: SrsBox, from = new Date()): string {
  const days = BOX_INTERVALS[Math.min(box, MAX_BOX)];
  return addDaysKey(days, from);
}

/** Renvoie l'état initial d'une carte pour une fiche de révision. */
export function newCard(
  id: string,
  item: { en: string; fr: string; example?: string; exampleFr?: string; lessonId: string },
): SrsCard {
  return {
    id,
    kind: cardKindOf(id),
    lessonId: item.lessonId,
    en: item.en,
    fr: item.fr,
    example: item.example,
    exampleFr: item.exampleFr,
    box: 0,
    // Les cartes fraîches d'une leçon sont révisables le jour même
    // (contrairement aux cartes plus anciennes, elles suivent la boîte 0).
    dueAt: todayKey(),
    reviews: 0,
    lapses: 0,
  };
}

/** Applique le résultat d'une révision et renvoie la carte mise à jour. */
export function applyReview(
  card: SrsCard,
  grade: ReviewResult['grade'],
  now = new Date(),
): SrsCard {
  let box = card.box;
  let lapses = card.lapses;
  if (grade === 'fail') {
    box = 0;
    lapses += 1;
  } else if (grade === 'again') {
    box = Math.max(0, box - 1) as SrsBox;
  } else {
    box = Math.min(MAX_BOX, box + 1) as SrsBox;
  }
  return {
    ...card,
    box,
    dueAt: nextDueKey(box, now),
    reviews: card.reviews + 1,
    lapses,
  };
}

export function isDue(card: SrsCard, today = todayKey()): boolean {
  return card.dueAt <= today;
}

/** Ordre de révision : d'abord les cartes les plus anciennes / les plus faciles à oublier. */
export function sortReviewQueue(cards: SrsCard[]): SrsCard[] {
  return [...cards].sort((a, b) => {
    if (a.dueAt !== b.dueAt) return a.dueAt < b.dueAt ? -1 : 1;
    return a.box - b.box;
  });
}
