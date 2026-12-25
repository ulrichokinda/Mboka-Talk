// Concours hebdomadaire (fiche §13.17.11) : 10 items imposés, score immédiat.
//
// Pourquoi ce module remplace le score d'activité : compter « toute l'activité »
// ne donne aucun rendez-vous. Ici, chaque lundi, **dix questions précises** sont
// tirées du contenu déjà écrit (la banque du quiz « boîte à outils » : phrases
// utiles, adverbes, prépositions, verbes, adjectifs et pièges du francophone),
// les mêmes pour tout le monde, et on marque sur 10.
//
// Trois propriétés, chacune testée :
//   1. **Déterministe** : le tirage dépend uniquement de la semaine (« 2026-11-23 »).
//      Deux téléphones voient donc les mêmes 10 items, sans serveur pour les
//      distribuer — et le concours est rejouable à l'identique pour vérifier.
//   2. **Imposable** : le tirage est fait par l'app, pas choisi par l'apprenant ;
//      il ne peut pas tomber sur les fiches qu'il vient de voir.
//   3. **Hors-ligne** : les questions, les réponses et le score vivent sur
//      l'appareil. Le réseau ne sert qu'à publier le score (moyenne par pays).
//
// Un seul passage par semaine : c'est un concours, pas un entraînement. La
// correction (bonne réponse + explication) est révélée après chaque question —
// « score immédiat » veut dire qu'on sait tout de suite, pas à la fin.

import {
  CONTEST_SIZE,
  weekKey,
  countryBoard,
  type ChallengeEntry,
  type CountryRow,
} from './community';
import { buildContestItems, type ContestItem, type ContestLevel } from './contestQuiz';
import { normalizeText } from './lessonPath';
import { KEYS, storage } from './storage';

export { CONTEST_SIZE };
export type { ContestItem, ContestLevel };

/** Mon passage : les réponses données, question par question. */
export interface ContestAttempt {
  weekKey: string;
  /**
   * Niveau utilisé pour tirer les questions, enregistré au démarrage du
   * passage. Il ne change plus ensuite : monter de niveau en cours de semaine
   * ne change ni les questions ni le score de ce passage.
   * Absent seulement dans les anciens passages enregistrés avant ce champ.
   */
  level?: ContestLevel;
  /** itemId → réponse choisie. */
  answers: Record<string, string>;
  startedAt: string;
  /** Renseigné quand les 10 questions sont répondues : le score est figé. */
  finishedAt?: string;
}

export interface ContestState {
  /** Un passage par semaine, historique borné (4 semaines). */
  attempts: Record<string, ContestAttempt>;
}

const MAX_ATTEMPTS = 4;

// ---------------------------------------------------------------------------
// Tirage déterministe
// ---------------------------------------------------------------------------

/**
 * Générateur pseudo-aléatoire à graine (mulberry32). Déterministe, rapide, et
 * suffisant : on ne protège aucun secret, on veut seulement que tout le monde
 * obtienne les mêmes questions.
 */
export function seededRng(seed: string): () => number {
  // FNV-1a 32 bits : la même chaîne donne toujours le même entier.
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Le tirage est gardé en mémoire par (semaine, niveau) : sinon chaque rendu de
// l'écran recalculerait la banque entière.
const cache = new Map<string, ContestItem[]>();

/**
 * Les 10 items imposés d'une semaine pour un niveau donné. `week` est le lundi
 * (`YYYY-MM-DD`, voir `weekKey`) ; `level` est le niveau de l'apprenant (A1 par
 * défaut). Même semaine + même niveau = mêmes questions pour tout le monde.
 */
export function contestItems(
  week: string = weekKey(),
  level: ContestLevel = 'a1',
): ContestItem[] {
  const key = `${week}:${level}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const items = buildContestItems(level, seededRng(key));
  cache.set(key, items);
  return items;
}

/**
 * Vérifie une réponse : exacte pour un QCM, insensible à la casse et à la
 * ponctuation pour une phrase reconstruite (comme la remise en ordre des leçons).
 */
function isCorrectAnswer(item: ContestItem, given: string | undefined): boolean {
  if (given === undefined) return false;
  if (item.kind === 'build') return normalizeText(given) === normalizeText(item.answer);
  return given === item.answer;
}

/** Identifiant du concours : la semaine, tout simplement. */
export function contestId(week: string = weekKey()): string {
  return `contest-${week}`;
}

/** Jours restants avant lundi prochain (0 = dernier jour). */
export function daysLeft(now: Date = new Date()): number {
  return 6 - ((now.getDay() + 6) % 7);
}

// ---------------------------------------------------------------------------
// Passage et score
// ---------------------------------------------------------------------------

export function emptyContest(): ContestState {
  return { attempts: {} };
}

export function newAttempt(
  week: string = weekKey(),
  now: Date = new Date(),
  level: ContestLevel = 'a1',
): ContestAttempt {
  return { weekKey: week, level, answers: {}, startedAt: now.toISOString() };
}

/**
 * Les 10 questions d'un passage : celles du niveau enregistré à son démarrage
 * (et de sa semaine). Si le passage est ancien et n'a pas de niveau, on retombe
 * sur `fallbackLevel`.
 */
export function itemsForAttempt(
  attempt: ContestAttempt | null,
  week: string,
  fallbackLevel: ContestLevel = 'a1',
): ContestItem[] {
  return contestItems(attempt?.weekKey ?? week, attempt?.level ?? fallbackLevel);
}

/** Nombre de bonnes réponses déjà données. */
export function attemptScore(attempt: ContestAttempt, items: ContestItem[]): number {
  return items.reduce(
    (total, item) => (isCorrectAnswer(item, attempt.answers[item.id]) ? total + 1 : total),
    0,
  );
}

export function answeredCount(attempt: ContestAttempt): number {
  return Object.keys(attempt.answers).length;
}

export function isFinished(attempt: ContestAttempt, items: ContestItem[]): boolean {
  return Boolean(attempt.finishedAt) || items.every((item) => attempt.answers[item.id] !== undefined);
}

/**
 * Enregistre une réponse. Une réponse déjà donnée ne peut pas être changée :
 * c'est ce qui fait du concours un score et non un essai illimité.
 * Renvoie le passage à jour (figé quand les 10 items sont répondus).
 */
export function answerItem(
  attempt: ContestAttempt,
  items: ContestItem[],
  itemId: string,
  choice: string,
  now: Date = new Date(),
): ContestAttempt {
  if (attempt.answers[itemId] !== undefined) return attempt;
  if (attempt.finishedAt) return attempt;
  const answers = { ...attempt.answers, [itemId]: choice };
  const complete = items.every((item) => answers[item.id] !== undefined);
  return {
    ...attempt,
    answers,
    finishedAt: complete ? now.toISOString() : undefined,
  };
}

/** Verdict d'une question, pour l'affichage immédiat. */
export function itemVerdict(
  attempt: ContestAttempt,
  item: ContestItem,
): 'unanswered' | 'correct' | 'wrong' {
  const given = attempt.answers[item.id];
  if (given === undefined) return 'unanswered';
  return isCorrectAnswer(item, given) ? 'correct' : 'wrong';
}

/** Contribution à publier : le score sur 10, jamais un détail des réponses. */
export function challengeEntryFor(
  attempt: ContestAttempt,
  profile: { id: string; country: string },
  items: ContestItem[],
  now: Date = new Date(),
): ChallengeEntry {
  return {
    id: profile.id,
    country: profile.country,
    weekKey: attempt.weekKey,
    score: attemptScore(attempt, items),
    at: now.toISOString(),
  };
}

/** Tableau des pays à partir des contributions publiées et de la mienne. */
export function boardWithMine(
  current: ChallengeEntry[],
  previous: ChallengeEntry[],
  mine: ChallengeEntry,
  mineBefore: ChallengeEntry | null,
): CountryRow[] {
  const withMine = [...current.filter((entry) => entry.id !== mine.id), mine];
  const withMineBefore = mineBefore
    ? [...previous.filter((entry) => entry.id !== mineBefore.id), mineBefore]
    : previous;
  return countryBoard(withMine, withMineBefore);
}

// ---------------------------------------------------------------------------
// Persistance locale
// ---------------------------------------------------------------------------

export async function loadContest(): Promise<ContestState> {
  const saved = await storage.get<ContestState>(KEYS.weeklyContest, emptyContest());
  if (!saved || typeof saved !== 'object' || !saved.attempts) return emptyContest();
  return { attempts: saved.attempts };
}

export async function saveContest(state: ContestState): Promise<void> {
  // On ne garde que les passages les plus récents : au-delà, inutile.
  const entries = Object.entries(state.attempts).sort((a, b) => b[0].localeCompare(a[0]));
  await storage.set(KEYS.weeklyContest, {
    attempts: Object.fromEntries(entries.slice(0, MAX_ATTEMPTS)),
  } satisfies ContestState);
}

/** Le passage de cette semaine, s'il existe. */
export function attemptFor(state: ContestState, week: string = weekKey()): ContestAttempt | null {
  return state.attempts[week] ?? null;
}

/** Enregistre (ou remplace) le passage d'une semaine. */
export function withAttempt(state: ContestState, attempt: ContestAttempt): ContestState {
  return { ...state, attempts: { ...state.attempts, [attempt.weekKey]: attempt } };
}

export type { CountryRow };
