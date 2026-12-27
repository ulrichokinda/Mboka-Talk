// Phrase du jour COMMUNUNAUTAIRE (fiche §13.16, rang 2) : le sujet existe
// avant les participants, donc la communauté n'est jamais vide.
//
// La banque est celle qui existe déjà (`src/data/dailyPhrases.ts`, 90 phrases
// dérivées des leçons, aucune invention) : une seule source de contenu, zéro
// travail éditorial quotidien. Ce module ne fait que choisir la phrase du jour
// de façon déterministe et reconnaître une réponse proche du modèle.

import { DAILY_PHRASES, type DailyPhrase } from '../data/dailyPhrases';
import { normalizeForCompare } from './writingCheck';

/** Un jour = un index entier, en heure locale (même jour = même phrase). */
export function communityDayIndex(now: Date = new Date()): number {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const epoch = new Date(1970, 0, 1);
  return Math.floor((start.getTime() - epoch.getTime()) / 86_400_000);
}

/** Phrase du jour : cycle sur la banque, jamais de répétition avant 90 jours. */
export function communityPhraseOfDay(now: Date = new Date()): DailyPhrase | null {
  if (DAILY_PHRASES.length === 0) return null;
  const index = ((communityDayIndex(now) % DAILY_PHRASES.length) + DAILY_PHRASES.length) % DAILY_PHRASES.length;
  return DAILY_PHRASES[index];
}

/** Clé de jour locale `YYYY-MM-DD` (suit le jour de l'appareil). */
export function communityDayKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = `${now.getMonth() + 1}`.padStart(2, '0');
  const d = `${now.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * La réponse écrite ressemble-t-elle au modèle ? Comparaison en mots
 * normalisés : au moins 70 % des mots du modèle présents dans la réponse.
 * Tolérant sur la ponctuation et la casse, stricte sur le vocabulaire.
 */
export function looksLikeModel(text: string, model: string): boolean {
  const answer = new Set(normalizeForCompare(text).split(' ').filter(Boolean));
  const expected = normalizeForCompare(model).split(' ').filter(Boolean);
  if (expected.length === 0) return false;
  const found = expected.filter((word) => answer.has(word)).length;
  return found / expected.length >= 0.7;
}

/** Ai-je déjà répondu à la phrase du jour dans mes publications ? */
export function hasAnsweredDaily(
  posts: { authorId: string; text: string; at: string; replyTo?: string }[],
  authorId: string,
  phrase: DailyPhrase,
  now: Date = new Date(),
): boolean {
  const today = communityDayKey(now);
  return posts.some(
    (p) =>
      p.authorId === authorId &&
      !p.replyTo &&
      communityDayKey(new Date(p.at)) === today &&
      looksLikeModel(p.text, phrase.model),
  );
}
