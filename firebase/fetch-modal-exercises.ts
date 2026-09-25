// Fetch des exercices « verbes modaux » depuis Firestore + sélection aléatoire
// d'une session de quiz (5 questions).
//
// Ce module est la voie connectée (Phase 3 de la fiche projet). La V1 de l'app
// reste 100 % hors-ligne : le contenu local (src/data/modaux.ts) est la source
// active, ce module s'y substitue derrière un simple flag quand Firebase est
// branché (voir firebase/README.md). La persistance offline de Firestore
// (enableIndexedDbPersistence) conserve l'esprit offline-first.
//
// Dépendance (installer au moment de brancher) : `npm i firebase`
// Les imports sont documentés mais volontairement dynamiques pour ne pas alourdir
// le bundle de la V1 qui n'utilise pas encore Firebase.

import type { ModalQuizQuestion } from '../src/lib/modalQuiz';

// ---- Types alignés sur le schéma firebase/README.md -----------------------

export type ModalDifficulty = 'beginner' | 'intermediate' | 'advanced';
export type ExerciseType = 'mcq' | 'fill' | 'match';

export interface FirestoreExercise {
  id: string;
  type: ExerciseType;
  difficulty: ModalDifficulty;
  question: string;
  options: string[];
  correct_answer: string;
  hint: string;
  explanation_fr: string;
  /** type "match" uniquement */
  matches?: {
    left: string;
    left_fr: string;
    right: string;
    right_fr: string;
  }[];
}

export interface FirestoreModalVerb {
  id: string;
  title: string;
  ipa: string;
  difficulty: ModalDifficulty;
  order: number;
  lesson: {
    rule_en: string;
    rule_fr: string;
    cases: {
      fn: string;
      label_fr: string;
      examples: { en: string; fr: string }[];
    }[];
    tip_fr: string;
  };
  exercises: FirestoreExercise[];
}

// ---- Fetch -----------------------------------------------------------------

const MODAL_VERBS_COLLECTION = 'modal_verbs';

/**
 * Récupère tous les modaux (leçons + exercices), triés par `order`.
 * Lit la collection en une requête — 1 document par modal.
 */
export async function fetchModalVerbs(db: unknown): Promise<FirestoreModalVerb[]> {
  const { collection, getDocs, query, orderBy } = await import('firebase/firestore');
  const snap = await getDocs(
    query(collection(db as never, MODAL_VERBS_COLLECTION), orderBy('order', 'asc')),
  );
  return snap.docs.map((d) => ({ ...(d.data() as FirestoreModalVerb), id: d.id }));
}

/**
 * Récupère un seul modal (leçon + exercices) — 1 lecture document.
 */
export async function fetchModalVerb(
  db: unknown,
  verbId: string,
): Promise<FirestoreModalVerb | null> {
  const { doc, getDoc } = await import('firebase/firestore');
  const snap = await getDoc(doc(db as never, MODAL_VERBS_COLLECTION, verbId));
  return snap.exists() ? { ...(snap.data() as FirestoreModalVerb), id: snap.id } : null;
}

// ---- Sélection aléatoire (côté client, zéro lecture supplémentaire) --------

/** Fisher-Yates : mélange impartial, O(n), sans mutation de l'entrée. */
export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Convertit un exercice Firestore au format de quiz de l'app.
 * Les types mcq/fill mappent directement ; le type match devient une question
 * sur la première paire (l'UI d'association dédiée arrive avec la phase 3).
 */
export function exerciseToQuizQuestion(
  ex: FirestoreExercise,
  verbTitle: string,
): ModalQuizQuestion {
  return {
    modal: verbTitle,
    prompt: ex.question,
    options: ex.options.length > 0 ? ex.options : [ex.correct_answer],
    answer: ex.correct_answer,
    explain: ex.explanation_fr,
  };
}

/**
 * Prépare une session de quiz : récupère les modaux, aplatit tous les exercices
 * (avec le titre du modal pour l'étiquette), puis en sélectionne `count` au
 * hasard — mélange global Fisher-Yates puis découpe. Les doublons d'id sont
 * écartés par sécurité.
 */
export async function buildQuizSession(db: unknown, count = 5): Promise<ModalQuizQuestion[]> {
  const verbs = await fetchModalVerbs(db);
  const seen = new Set<string>();
  const pool = verbs
    .flatMap((v) => v.exercises.map((ex) => ({ ex, verbTitle: v.title })))
    .filter(({ ex }) => {
      if (seen.has(ex.id)) return false;
      seen.add(ex.id);
      return true;
    });
  return shuffle(pool)
    .slice(0, count)
    .map(({ ex, verbTitle }) => exerciseToQuizQuestion(ex, verbTitle));
}

/**
 * Variante locale (aucune dépendance Firebase) : sélectionne n questions depuis
 * le pool JSON d'import — utile pour les tests, la démo et le mode hors-ligne.
 */
export function buildQuizSessionFromJson(
  verbs: FirestoreModalVerb[],
  count = 5,
): ModalQuizQuestion[] {
  const pool = verbs.flatMap((v) => v.exercises.map((ex) => ({ ex, verbTitle: v.title })));
  return shuffle(pool)
    .slice(0, count)
    .map(({ ex, verbTitle }) => exerciseToQuizQuestion(ex, verbTitle));
}
