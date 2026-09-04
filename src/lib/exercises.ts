// Génération automatique d'exercices à partir du contenu d'une leçon :
//  - quiz  : « Comment dit-on X en anglais ? » (choix multiple)
//  - listen: « Qu'as-tu entendu ? » (audio TTS, choix multiple)
//  - match : « Trouve la traduction de X » (choix parmi les mots de la leçon)

import type { Lesson } from '../types';
import { LESSONS } from '../data/lessons';

export interface Exercise {
  kind: 'quiz' | 'listen' | 'match';
  /** Question affichée en français */
  prompt: string;
  /** Texte anglais à jouer (listen) */
  audio?: string;
  /** Options proposées (affichées telles quelles) */
  options: string[];
  /** Bonne réponse (présente dans options) */
  answer: string;
  /** Phrase de retour après réponse */
  feedback: string;
}

// Pools globaux dédupliqués : un même mot (« price ») existe dans plusieurs
// leçons, on n'en garde qu'une copie pour éviter des options d'exercice en double.
function uniqueBy<T>(items: T[], key: (item: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const k = key(item);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

const allVocab = uniqueBy(
  LESSONS.flatMap((l) => l.vocab.map((v) => ({ en: v.en, fr: v.fr }))),
  (v) => v.en,
);
const allPhrases = uniqueBy(
  LESSONS.flatMap((l) => l.phrases.map((p) => ({ en: p.en, fr: p.fr }))),
  (p) => p.en,
);

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Construit N options dont la bonne, en puisant des leurres dans le contenu global. */
function withOptions(
  correct: string,
  pool: string[],
  count = 4,
): { options: string[]; answer: string } {
  const distractors = shuffle(pool.filter((x) => x !== correct)).slice(0, count - 1);
  return { options: shuffle([correct, ...distractors]), answer: correct };
}

export function buildExercises(lesson: Lesson, count = 6): Exercise[] {
  const quizPool = lesson.vocab.map((v) => ({ en: v.en, fr: v.fr })).filter((v) => v.fr && v.en);
  const matchPool = quizPool;
  const listenPool = lesson.phrases.filter((p) => p.en && p.fr);

  const poolForQuiz = allVocab.map((v) => v.en);
  const poolForListen = allPhrases.map((p) => p.fr);
  const poolForMatch = allVocab.map((v) => v.en);

  const out: Exercise[] = [];

  // 2 questions quiz (fr -> en)
  for (const item of shuffle(quizPool).slice(0, 2)) {
    const { options, answer } = withOptions(item.en, poolForQuiz);
    out.push({
      kind: 'quiz',
      prompt: `Comment dit-on « ${item.fr} » en anglais ?`,
      options,
      answer,
      feedback: `« ${item.fr} » se dit « ${item.en} » en anglais.`,
    });
  }

  // 2 questions « écoute et choisis » (TTS)
  for (const item of shuffle(listenPool).slice(0, 2)) {
    const { options, answer } = withOptions(item.fr, poolForListen);
    out.push({
      kind: 'listen',
      prompt: 'Écoute et choisis la phrase que tu as entendue :',
      audio: item.en,
      options,
      answer,
      feedback: `Tu as entendu : « ${item.en} » = ${item.fr}.`,
    });
  }

  // 2 questions association (fr -> en, uniquement voc de la leçon)
  for (const item of shuffle(matchPool).slice(0, 2)) {
    const { options, answer } = withOptions(item.en, poolForMatch);
    out.push({
      kind: 'match',
      prompt: `Quel mot anglais correspond à « ${item.fr} » ?`,
      options,
      answer,
      feedback: `« ${item.fr} » = « ${item.en} ».`,
    });
  }

  return shuffle(out).slice(0, count);
}
