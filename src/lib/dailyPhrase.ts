// Phrase du jour (fiche §13.16, rang 2) — sélection déterministe + réponse
// écrite conservée sur l'appareil. Aucun réseau, aucun compte : la brique
// fonctionne dès le premier lancement, hors-ligne, pour un seul utilisateur.

import { DAILY_PHRASES, type DailyPhrase } from '../data/dailyPhrases';
import { todayKey } from './dates';
import { KEYS, storage } from './storage';
import { normalizeForCompare } from './writingCheck';

/** Nombre de jours écoulés depuis l'époque Unix, en heure locale (pas d'heure). */
export function dayNumber(day = new Date()): number {
  return Math.floor(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86_400_000);
}

/**
 * La phrase d'un jour donné. L'index avance de 1 par jour et boucle sur la
 * banque : la même date donne toujours la même phrase, quelle que soit l'heure
 * à laquelle on ouvre l'app, et un cycle complet dure 90 jours.
 */
export function phraseForDay(
  day = new Date(),
  bank: DailyPhrase[] = DAILY_PHRASES,
): DailyPhrase | null {
  if (bank.length === 0) return null;
  const index = ((dayNumber(day) % bank.length) + bank.length) % bank.length;
  return bank[index];
}

export type AnswerVerdict = 'empty' | 'exact' | 'close' | 'different';

/**
 * Comparaison locale, volontairement grossière (mêmes règles de normalisation
 * que l'écrit guidé : casse, accents, ponctuation). Elle ne note pas l'anglais :
 * elle dit seulement si la phrase est identique au modèle ou très proche, et
 * laisse l'apprenant comparer lui-même dans les autres cas.
 */
export function compareAnswer(text: string, model: string): AnswerVerdict {
  const answer = normalizeForCompare(text);
  const target = normalizeForCompare(model);
  if (!answer) return 'empty';
  if (answer === target) return 'exact';
  const targetWords = target.split(' ').filter(Boolean);
  if (targetWords.length === 0) return 'different';
  const answerWords = new Set(answer.split(' ').filter(Boolean));
  const common = targetWords.filter((word) => answerWords.has(word)).length;
  return common / targetWords.length >= 0.7 ? 'close' : 'different';
}

export interface DailyAnswer {
  phraseId: string;
  text: string;
  /** Date ISO de l'enregistrement */
  savedAt: string;
}

/** On garde 30 jours de réponses : assez pour revenir en arrière, borné en taille. */
export const MAX_SAVED_ANSWERS = 30;

async function readAnswers(): Promise<Record<string, DailyAnswer>> {
  const raw = await storage.get<Record<string, DailyAnswer>>(KEYS.dailyPhraseAnswers, {});
  return raw && typeof raw === 'object' ? raw : {};
}

/** La réponse enregistrée pour un jour (null si rien n'a été écrit). */
export async function loadAnswer(dayKey: string = todayKey()): Promise<DailyAnswer | null> {
  const answers = await readAnswers();
  return answers[dayKey] ?? null;
}

/** Enregistre la réponse du jour et élague les plus anciennes. */
export async function saveAnswer(
  text: string,
  phrase: DailyPhrase,
  dayKey: string = todayKey(),
  now = new Date(),
): Promise<DailyAnswer> {
  const answer: DailyAnswer = {
    phraseId: phrase.id,
    text: text.trim(),
    savedAt: now.toISOString(),
  };
  const answers = await readAnswers();
  answers[dayKey] = answer;

  const kept = Object.keys(answers)
    .sort()
    .slice(-MAX_SAVED_ANSWERS);
  const pruned: Record<string, DailyAnswer> = {};
  for (const key of kept) pruned[key] = answers[key];
  await storage.set(KEYS.dailyPhraseAnswers, pruned);
  return answer;
}
