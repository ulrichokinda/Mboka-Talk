// Entraînement conjugaison (fiche §9.3) : même philosophie que le quiz modaux
// (§5.2) — options mélangées, explication après chaque réponse. Les
// transformations sont corrigées localement par normalisation (insensible à la
// casse, à la ponctuation et aux apostrophes typographiques), comme le
// correcteur d'écrit (§6.2). Les échecs alimentent le SRS existant (§5.5).

import type { ConjugQuizItem, ConjugTransform, SongTransform } from '../types';
import { CONJUGATION_QUIZ, CONJUGATION_TRANSFORMS } from '../data/conjugaison';

export interface ConjugQuestion {
  kind: 'quiz' | 'transform';
  tenseId: string;
  prompt: string;
  /** QCM : options ; transformation : undefined (champ libre) */
  options?: string[];
  answer: string;
  alt?: string;
  explain: string;
  task?: string;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Normalisation pour comparer une transformation (§6.2). */
export function normalizeConjug(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[.!?]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Une session mélangée : QCM + transformations entrelacés. */
export function buildConjugSession(opts?: {
  tenseId?: string;
  quizCount?: number;
  transformCount?: number;
}): ConjugQuestion[] {
  const quizCount = opts?.quizCount ?? 8;
  const transformCount = opts?.transformCount ?? 3;

  const quizPool = opts?.tenseId
    ? CONJUGATION_QUIZ.filter((q) => q.tenseId === opts.tenseId)
    : CONJUGATION_QUIZ;
  const transformPool = opts?.tenseId
    ? CONJUGATION_TRANSFORMS.filter((t) => t.tenseId === opts.tenseId)
    : CONJUGATION_TRANSFORMS;

  const quizPart: ConjugQuestion[] = shuffle(quizPool)
    .slice(0, quizCount)
    .map((q: ConjugQuizItem) => ({
      kind: 'quiz' as const,
      tenseId: q.tenseId,
      prompt: q.prompt,
      options: shuffle([...new Set(q.options)]),
      answer: q.answer,
      explain: q.explain,
    }));
  const transformPart: ConjugQuestion[] = shuffle(transformPool)
    .slice(0, transformCount)
    .map((t: ConjugTransform) => ({
      kind: 'transform' as const,
      tenseId: t.tenseId,
      prompt: t.prompt,
      answer: t.answer,
      alt: t.alt,
      explain: t.explain,
      task: t.task,
    }));

  // Entrelace : 2 QCM, 1 transformation, 2 QCM, 1 transformation…
  const mixed: ConjugQuestion[] = [];
  let qi = 0;
  let ti = 0;
  while (qi < quizPart.length || ti < transformPart.length) {
    mixed.push(...quizPart.slice(qi, qi + 2));
    qi += 2;
    if (ti < transformPart.length) {
      mixed.push(transformPart[ti]);
      ti += 1;
    }
  }
  return mixed;
}

/**
 * Vérifie la réponse d'une transformation (normalisée, alternatives acceptées).
 * Accepte les questions de conjugaison comme celles des chansons (§11.4) —
 * la même normalisation §6.2 sert les deux modules.
 */
export function checkTransform(
  question: ConjugQuestion | SongTransform,
  input: string,
): boolean {
  const given = normalizeConjug(input);
  if (!given) return false;
  if (given === normalizeConjug(question.answer)) return true;
  if (question.alt) {
    // Plusieurs alternatives séparées par | (rare : tournures acceptées).
    return question.alt.split('|').some((a) => normalizeConjug(a) === given);
  }
  return false;
}

/** Clé de carte SRS pour un temps (préfixe conj: → kind 'rule'). */
export function conjCardId(tenseId: string): string {
  return `conj:${tenseId}`;
}
