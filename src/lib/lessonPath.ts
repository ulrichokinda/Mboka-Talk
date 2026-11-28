// Parcours de leçon « méthode Wlingua » (fiche §5) — le remplaçant du couple
// « page de vocabulaire puis test final » :
//
//  1. MICRO-ÉTAPES. On n'enseigne jamais tout puis on n'interroge : on montre
//     2-3 mots, puis on les fait pratiquer TOUT DE SUITE, un par un. C'est le
//     cœur de la méthode Wlingua : explication courte → exercice immédiat.
//  2. FORMATS VARIÉS. Chaque élément revient sous une forme différente :
//     choix multiple, saisie libre, texte à trous, remise en ordre, écoute.
//     L'apprenant ne peut pas « apprendre la position de la bonne réponse ».
//  3. RÉVISION CUMULATIVE. Après chaque bloc, une question reprend un élément
//     des blocs précédents — et la dernière partie de la leçon est une révision
//     mélangée de tout ce qui a été vu.
//  4. TOUT SE TRADUIT. Les consignes ne sont pas des chaînes figées : chaque
//     étape porte une clé i18n + ses paramètres (fr/ln). Le contenu anglais à
//     apprendre reste évidemment en anglais, sa traduction française est
//     toujours affichée.
//
// Module pur (aucun DOM, aucun stockage) → testé dans lessonPath.test.ts.

import type { DialogueLine, Lesson, PhraseItem, VocabItem } from '../types';

// ---------------------------------------------------------------------------
// Messages localisés (clé i18n + paramètres)
// ---------------------------------------------------------------------------

interface Msg {
  key: string;
  params?: Record<string, string | number>;
}

// ---------------------------------------------------------------------------
// Étapes
// ---------------------------------------------------------------------------

type TeachBlock = 'vocab' | 'phrases' | 'dialogue';

interface GoalStep {
  kind: 'goal';
  id: string;
}

export interface TeachStep {
  kind: 'teach';
  id: string;
  block: TeachBlock;
  /** Bloc n° (1-based) parmi les blocs de même nature */
  part: number;
  total: number;
  vocab?: VocabItem[];
  phrases?: PhraseItem[];
  dialogue?: DialogueLine[];
  rule?: string;
}

type PracticeKind = 'choice' | 'type' | 'order' | 'blank' | 'listen';

export interface PracticeStep {
  kind: PracticeKind;
  id: string;
  /** Consigne localisée */
  prompt: Msg;
  /** Texte anglais à écouter (écoute, trous, ordre) */
  audio?: string;
  /** Options (choix, écoute, trous) — la bonne réponse est incluse */
  options?: string[];
  /** Réponse attendue */
  answer: string;
  /** Réponse alternative acceptée (saisie libre) */
  alt?: string;
  /** Mots mélangés (remise en ordre) */
  words?: string[];
  /** Explication affichée après la réponse */
  feedback: Msg;
  /** Question de révision cumulative (reprend un bloc précédent) */
  review?: boolean;
}

interface DoneStep {
  kind: 'done';
  id: string;
}

export type LessonPathStep = GoalStep | TeachStep | PracticeStep | DoneStep;

export function isPractice(step: LessonPathStep): step is PracticeStep {
  return (
    step.kind === 'choice' ||
    step.kind === 'type' ||
    step.kind === 'order' ||
    step.kind === 'blank' ||
    step.kind === 'listen'
  );
}

/** Toutes les questions du parcours (pour le score et la barre de progression). */
export function practiceSteps(path: LessonPathStep[]): PracticeStep[] {
  return path.filter(isPractice);
}

// ---------------------------------------------------------------------------
// Aléatoire déterministe (même leçon = même parcours, tests reproductibles)
// ---------------------------------------------------------------------------

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

type Rng = () => number;

function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function chunk<T>(items: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

function uniqueBy<T>(items: T[], key: (item: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const k = key(item);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

// ---------------------------------------------------------------------------
// Normalisation / correction (même esprit que §6.2 : casse et ponctuation
// ignorées, apostrophes typographiques unifiées)
// ---------------------------------------------------------------------------

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[^a-z0-9' ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Vérifie une réponse (chaîne, ou tableau de mots pour la remise en ordre). */
export function checkPractice(step: PracticeStep, given: string | string[]): boolean {
  const value = Array.isArray(given) ? given.join(' ') : given;
  const normalized = normalizeText(value);
  if (!normalized) return false;
  if (normalized === normalizeText(step.answer)) return true;
  if (step.alt) {
    return step.alt.split('|').some((a) => normalizeText(a) === normalized);
  }
  return false;
}

// ---------------------------------------------------------------------------
// Fabrique des questions
// ---------------------------------------------------------------------------

/** Leurres : des mots anglais de la leçon, jamais deux fois le même. */
function wordOptions(answer: string, pool: readonly string[], rng: Rng, count = 4): string[] {
  const seen = new Set([normalizeText(answer)]);
  const distractors: string[] = [];
  for (const word of shuffled(uniqueBy([...pool], (w) => normalizeText(w)), rng)) {
    const norm = normalizeText(word);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    distractors.push(word);
    if (distractors.length === count - 1) break;
  }
  return shuffled([answer, ...distractors], rng);
}

function phraseOptions(answer: string, pool: readonly string[], rng: Rng, count = 4): string[] {
  const seen = new Set([normalizeText(answer)]);
  const distractors: string[] = [];
  for (const phrase of shuffled(uniqueBy([...pool], (p) => normalizeText(p)), rng)) {
    const norm = normalizeText(phrase);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    distractors.push(phrase);
    if (distractors.length === count - 1) break;
  }
  return shuffled([answer, ...distractors], rng);
}

/** Masque un mot d'une phrase (de préférence un mot long, jamais le premier). */
function maskWord(sentence: string, rng: Rng): { masked: string; answer: string } | null {
  const parts = sentence.split(/(\s+)/);
  const candidates = parts
    .map((text, i) => ({ text, i }))
    .filter(({ text, i }) => i > 0 && /[\p{L}\p{N}]/u.test(text) && text.replace(/[^\p{L}\p{N}]/gu, '').length >= 3);
  if (candidates.length === 0) return null;
  const picked = candidates[Math.floor(rng() * candidates.length)];
  const answer = picked.text.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  if (!answer) return null;
  const masked = parts
    .map((text, i) => (i === picked.i ? text.replace(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/u, '___') : text))
    .join('');
  return { masked, answer };
}

/** Mots d'une phrase anglaise, ponctuation détachée du dernier mot. */
function sentenceWords(sentence: string): string[] {
  return sentence.trim().split(/\s+/).filter(Boolean);
}

/** Marque une question comme révision cumulative (nouvel id si fourni). */
function asReview(step: PracticeStep, id?: string): PracticeStep {
  return Object.assign({}, step, { review: true, ...(id ? { id } : {}) }) as PracticeStep;
}

function vocabPool(lesson: Lesson): string[] {
  return lesson.vocab.map((v) => v.en);
}

function phraseFrPool(lesson: Lesson): string[] {
  return lesson.phrases.map((p) => p.fr);
}

function wordFeedback(item: VocabItem): Msg {
  return { key: 'lesson.feedback.word', params: { fr: item.fr, en: item.en } };
}

function phraseFeedback(item: PhraseItem): Msg {
  return { key: 'lesson.feedback.phrase', params: { en: item.en, fr: item.fr } };
}

// ---- Questions sur le vocabulaire -----------------------------------------

function vocabChoice(item: VocabItem, lesson: Lesson, rng: Rng, id: string): PracticeStep {
  return {
    kind: 'choice',
    id,
    prompt: { key: 'lesson.q.choice', params: { fr: item.fr } },
    options: wordOptions(item.en, vocabPool(lesson), rng),
    answer: item.en,
    feedback: wordFeedback(item),
  };
}

function vocabType(item: VocabItem, id: string): PracticeStep {
  return {
    kind: 'type',
    id,
    prompt: { key: 'lesson.q.type', params: { fr: item.fr } },
    answer: item.en,
    // « I am / I'm » : les deux formes sont acceptées.
    alt: item.en.includes('/') ? item.en.split('/').map((s) => s.trim()).join('|') : undefined,
    feedback: wordFeedback(item),
  };
}

function vocabBlank(item: VocabItem, lesson: Lesson, rng: Rng, id: string): PracticeStep | null {
  const source = item.example;
  if (!source) return null;
  const masked = maskWord(source, rng);
  if (!masked) return null;
  return {
    kind: 'blank',
    id,
    prompt: { key: 'lesson.q.blank', params: { sentence: masked.masked } },
    audio: source,
    options: wordOptions(masked.answer, vocabPool(lesson), rng),
    answer: masked.answer,
    feedback: {
      key: 'lesson.feedback.example',
      params: { en: source, fr: item.exampleFr ?? item.fr },
    },
  };
}

/**
 * Pratique immédiate d'un mot : le format tourne (choix → saisie → trous) pour
 * que le même mot ne soit jamais travaillé deux fois de la même façon.
 * Le trous retombe sur un choix multiple si le mot n'a pas d'exemple.
 */
function vocabPractice(item: VocabItem, lesson: Lesson, rng: Rng, index: number): PracticeStep {
  const id = `vocab-${index}`;
  const format = index % 3;
  if (format === 1) return vocabType(item, id);
  if (format === 2) {
    const blank = vocabBlank(item, lesson, rng, id);
    if (blank) return blank;
  }
  return vocabChoice(item, lesson, rng, id);
}

// ---- Questions sur les phrases --------------------------------------------

function phraseOrder(item: PhraseItem, rng: Rng, id: string): PracticeStep {
  const words = sentenceWords(item.en);
  let mixed = shuffled(words, rng);
  // Une remise en ordre déjà dans le bon ordre n'apprend rien : on re-mélange.
  if (mixed.length > 1 && mixed.join(' ') === words.join(' ')) {
    mixed = [...mixed.slice(1), mixed[0]];
  }
  return {
    kind: 'order',
    id,
    prompt: { key: 'lesson.q.order', params: { fr: item.fr } },
    audio: item.en,
    words: mixed,
    answer: item.en,
    feedback: phraseFeedback(item),
  };
}

function phraseBlank(item: PhraseItem, lesson: Lesson, rng: Rng, id: string): PracticeStep | null {
  const masked = maskWord(item.en, rng);
  if (!masked) return null;
  return {
    kind: 'blank',
    id,
    prompt: { key: 'lesson.q.blank', params: { sentence: masked.masked } },
    audio: item.en,
    options: wordOptions(masked.answer, vocabPool(lesson), rng),
    answer: masked.answer,
    feedback: phraseFeedback(item),
  };
}

function phraseListen(item: PhraseItem, lesson: Lesson, rng: Rng, id: string): PracticeStep {
  return {
    kind: 'listen',
    id,
    prompt: { key: 'lesson.q.listen', params: {} },
    audio: item.en,
    options: phraseOptions(item.fr, phraseFrPool(lesson), rng),
    answer: item.fr,
    feedback: phraseFeedback(item),
  };
}

function phrasePractice(item: PhraseItem, lesson: Lesson, rng: Rng, index: number): PracticeStep {
  const id = `phrase-${index}`;
  const format = index % 3;
  if (format === 0) return phraseListen(item, lesson, rng, id);
  if (format === 1) return phraseOrder(item, rng, id);
  return phraseBlank(item, lesson, rng, id) ?? phraseOrder(item, rng, id);
}

// ---------------------------------------------------------------------------
// Construction du parcours
// ---------------------------------------------------------------------------

const VOCAB_CHUNK = 3;
const PHRASE_CHUNK = 3;

/**
 * Construit le parcours complet d'une leçon :
 *   objectif → [3 mots → exercices immédiats (+ révision)] → [phrases →
 *   exercices] → dialogue → révision finale mélangée → bilan.
 */
export function buildLessonPath(lesson: Lesson): LessonPathStep[] {
  const rng = mulberry32(hashString(lesson.id));
  const steps: LessonPathStep[] = [{ kind: 'goal', id: 'goal' }];

  const seenVocab: VocabItem[] = [];
  const seenPhrases: PhraseItem[] = [];

  // ---- Vocabulaire : petits blocs, pratique immédiate --------------------
  const vocabChunks = chunk(lesson.vocab, VOCAB_CHUNK);
  vocabChunks.forEach((items, blockIndex) => {
    steps.push({
      kind: 'teach',
      id: `teach-vocab-${blockIndex}`,
      block: 'vocab',
      part: blockIndex + 1,
      total: vocabChunks.length,
      vocab: items,
    });

    items.forEach((item, i) => {
      const globalIndex = blockIndex * VOCAB_CHUNK + i;
      steps.push(vocabPractice(item, lesson, rng, globalIndex));
      seenVocab.push(item);
    });

    // Révision cumulative : un mot d'un bloc PRÉCÉDENT, sous un autre format.
    if (blockIndex > 0 && seenVocab.length > VOCAB_CHUNK) {
      const older = seenVocab.slice(0, -items.length);
      const item = older[Math.floor(rng() * older.length)];
      steps.push(
        asReview(vocabPractice(item, lesson, rng, blockIndex * 100 + 7), `review-vocab-${blockIndex}`),
      );
    }
  });

  // ---- Phrases : écoute → remise en ordre → trous ------------------------
  const phraseChunks = chunk(lesson.phrases, PHRASE_CHUNK);
  phraseChunks.forEach((items, blockIndex) => {
    steps.push({
      kind: 'teach',
      id: `teach-phrases-${blockIndex}`,
      block: 'phrases',
      part: blockIndex + 1,
      total: phraseChunks.length,
      phrases: items,
    });

    items.forEach((item, i) => {
      const globalIndex = blockIndex * PHRASE_CHUNK + i;
      steps.push(phrasePractice(item, lesson, rng, globalIndex));
      seenPhrases.push(item);
    });
  });

  // ---- Dialogue : la scène complète, à écouter et répéter ----------------
  if (lesson.dialogue.length > 0) {
    steps.push({
      kind: 'teach',
      id: 'teach-dialogue',
      block: 'dialogue',
      part: 1,
      total: 1,
      dialogue: lesson.dialogue,
      rule: lesson.rule,
    });
  }

  // ---- Révision finale : tout mélangé, formats variés --------------------
  const reviewItems: PracticeStep[] = [];

  seenVocab.forEach((item, i) => {
    if (i % 2 === 0) {
      reviewItems.push(asReview(vocabChoice(item, lesson, rng, `final-vocab-${i}`)));
    } else {
      const blank = vocabBlank(item, lesson, rng, `final-vocab-${i}`);
      reviewItems.push(asReview(blank ?? vocabType(item, `final-vocab-${i}`)));
    }
  });

  seenPhrases.forEach((item, i) => {
    const step =
      i % 3 === 0
        ? phraseListen(item, lesson, rng, `final-phrase-${i}`)
        : i % 3 === 1
          ? phraseOrder(item, rng, `final-phrase-${i}`)
          : (phraseBlank(item, lesson, rng, `final-phrase-${i}`) ??
            phraseOrder(item, rng, `final-phrase-${i}`));
    reviewItems.push(asReview(step));
  });

  // 6 questions maximum, prises en alternance vocabulaire / phrases.
  const mixed: PracticeStep[] = [];
  const vocabOnly = reviewItems.filter((s) => s.id.startsWith('final-vocab'));
  const phraseOnly = reviewItems.filter((s) => s.id.startsWith('final-phrase'));
  let vi = 0;
  let pi = 0;
  while (mixed.length < 6 && (vi < vocabOnly.length || pi < phraseOnly.length)) {
    if (vi < vocabOnly.length) mixed.push(vocabOnly[vi++]);
    if (mixed.length < 6 && pi < phraseOnly.length) mixed.push(phraseOnly[pi++]);
  }
  // Filet de sécurité pour une leçon très courte (moins de 6 éléments).
  for (const step of reviewItems) {
    if (mixed.length >= 6) break;
    if (!mixed.some((m) => m.id === step.id)) mixed.push(step);
  }
  steps.push(...mixed);

  steps.push({ kind: 'done', id: 'done' });
  return steps;
}

/** Nombre total de questions d'un parcours (score final). */
export function practiceCount(path: LessonPathStep[]): number {
  return practiceSteps(path).length;
}

/** Le parcours contient-il une révision cumulative ? (contrat de la méthode) */
export function hasCumulativeReview(path: LessonPathStep[]): boolean {
  return practiceSteps(path).some((s) => s.review);
}

/** Clés i18n utilisées par un parcours (garde-fou de traduction). */
export function pathMessageKeys(path: LessonPathStep[]): string[] {
  const keys = new Set<string>();
  for (const step of path) {
    if (isPractice(step)) {
      keys.add(step.prompt.key);
      keys.add(step.feedback.key);
    }
  }
  return [...keys];
}
