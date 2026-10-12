// Quiz « boîte à outils » : le test ACTIF des fiches de référence (fiche §5.2).
// La boîte à outils était consultative ; ici, 10 questions tirées des 937 fiches
// (phrases utiles, adverbes, prépositions, verbes, adjectifs, BE/HAVE et leurs
// pièges). Trois formes de questions :
//   - en2fr : « Que signifie *How much is it?* » (4 sens possibles)
//   - fr2en : « Comment dit-on *Combien ça coûte ?* » (4 formes possibles)
//   - piège : « Quelle phrase est correcte ? » — la bonne réponse contre les
//     erreurs classiques du francophone (autres fiches « pièges » du corpus)
// Les distracteurs viennent du MÊME groupe sémantique (adverbes de fréquence
// entre eux…) : choisir entre « often » et « usually » est tout l'exercice.
//
// Chaque question porte la clé SRS de sa fiche : une erreur l'envoie en révision
// espacée avec la MÊME clé que le bouton « Réviser » de la page boîte à outils
// (`tb-<groupe>-<mot>`), donc jamais de doublon entre le quiz et la page.

import {
  ADJECTIVE_GROUPS,
  ADVERB_GROUPS,
  BE_HAVE_SECTIONS,
  PHRASE_THEMES,
  PREPOSITION_GROUPS,
  VERB_GROUPS,
} from '../data/toolbox';
import type { BeHaveSection, PhraseTheme, ToolEntry, ToolGroup } from '../types';

export interface ToolboxQuizQuestion {
  /** Clé SRS de la fiche (`tb-<groupe>-<mot>`) — identique au bouton « Réviser » */
  cardId: string;
  /** Origine affichée (« Adverbes · Adverbes de fréquence ») */
  source: string;
  kind: 'en2fr' | 'fr2en' | 'piege';
  prompt: string;
  options: string[];
  answer: string;
  /** Micro-cours affiché après la réponse */
  explain: string;
  /** Texte anglais à écouter (prompt ou bonne réponse révélée) */
  speakText: string;
  /** Fiche SRS en cas d'erreur */
  en: string;
  fr: string;
}

type Rng = () => number;

/** Fisher-Yates : mélange en place une copie. */
function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 3 distracteurs distincts de la réponse + la réponse, mélangés.
 * Le pool est volontairement le groupe sémantique : les fausses réponses sont
 * des voisines du bon sens (« usually » face à « often »), jamais des absurdités.
 */
function options(answer: string, pool: readonly string[], rng: Rng): string[] {
  const seen = new Set([answer]);
  const distractors: string[] = [];
  for (const candidate of pool) {
    if (distractors.length === 3) break;
    if (seen.has(candidate)) continue;
    seen.add(candidate);
    distractors.push(candidate);
  }
  return shuffle([answer, ...distractors], rng);
}

/** Micro-cours commun aux fiches à exemple : le mode d'emploi + l'exemple bilingue. */
function entryExplain(e: ToolEntry): string {
  return [e.note ? `💡 ${e.note}` : null, `${e.example} — ${e.exampleFr}`]
    .filter(Boolean)
    .join('\n');
}

/** Une question par entrée (adverbe, préposition, verbe, adjectif), sens aléatoire. */
function entryQuestions(group: ToolGroup, family: string, rng: Rng): ToolboxQuizQuestion[] {
  const enPool = group.entries.map((e) => e.en);
  const frPool = group.entries.map((e) => e.fr);
  return group.entries.map((e) => {
    const en2fr = rng() < 0.5;
    return {
      cardId: `tb-${group.id}-${e.en}`,
      source: `${family} · ${group.title}`,
      kind: (en2fr ? 'en2fr' : 'fr2en') as 'en2fr' | 'fr2en',
      prompt: en2fr ? e.en : e.fr,
      options: options(en2fr ? e.fr : e.en, en2fr ? frPool : enPool, rng),
      answer: en2fr ? e.fr : e.en,
      explain: entryExplain(e),
      speakText: e.en,
      en: e.en,
      fr: e.fr,
    };
  });
}

/** Une question par phrase utile, sens aléatoire, distracteurs du même thème. */
function phraseQuestions(theme: PhraseTheme, rng: Rng): ToolboxQuizQuestion[] {
  const enPool = theme.phrases.map((p) => p.en);
  const frPool = theme.phrases.map((p) => p.fr);
  return theme.phrases.map((p, i) => {
    const en2fr = rng() < 0.5;
    return {
      cardId: `tb-${theme.id}-${i}`,
      source: `${theme.emoji} ${theme.title}`,
      kind: (en2fr ? 'en2fr' : 'fr2en') as 'en2fr' | 'fr2en',
      prompt: en2fr ? p.en : p.fr,
      options: options(en2fr ? p.fr : p.en, en2fr ? frPool : enPool, rng),
      answer: en2fr ? p.fr : p.en,
      explain: `Thème « ${theme.title} » — ${theme.subtitle}`,
      speakText: p.en,
      en: p.en,
      fr: p.fr,
    };
  });
}

/** Une question par exemple des tables BE / HAVE, sens aléatoire. */
function beHaveQuestions(section: BeHaveSection, rng: Rng): ToolboxQuizQuestion[] {
  const enPool = section.examples.map((x) => x.en);
  const frPool = section.examples.map((x) => x.fr);
  return section.examples.map((x, i) => {
    const en2fr = rng() < 0.5;
    return {
      cardId: `tb-${section.id}-${i}`,
      source: `⭐ ${section.verb.toUpperCase()} — ${section.title.replace(/^(BE|HAVE) — /, '')}`,
      kind: (en2fr ? 'en2fr' : 'fr2en') as 'en2fr' | 'fr2en',
      prompt: en2fr ? x.en : x.fr,
      options: options(en2fr ? x.fr : x.en, en2fr ? frPool : enPool, rng),
      answer: en2fr ? x.fr : x.en,
      explain: `📌 ${section.rule}`,
      speakText: x.en,
      en: x.en,
      fr: x.fr,
    };
  });
}

/**
 * Une question par piège BE/HAVE : la phrase du francophone (son erreur
 * exacte) contre la bonne réponse, plus deux erreurs d'autres sections.
 * Toutes les options sont des phrases construites : deviner « la fausse »
 * demande de comprendre la règle, pas de repérer l'absurdité.
 */
function trapQuestions(
  section: BeHaveSection,
  allWrongs: readonly string[],
  rng: Rng,
): ToolboxQuizQuestion[] {
  return (section.traps ?? []).map((trap, i) => {
    const otherWrongs = shuffle(
      allWrongs.filter((w) => w !== trap.wrong),
      rng,
    ).slice(0, 2);
    return {
      cardId: `tb-${section.id}-trap-${i}`,
      source: `⭐ ${section.verb.toUpperCase()} — piège du francophone`,
      kind: 'piege' as const,
      prompt: `Quelle phrase est correcte pour dire « ${trap.fr} » ?`,
      options: shuffle([trap.right, trap.wrong, ...otherWrongs], rng),
      answer: trap.right,
      explain: `❌ ${trap.wrong}\n✅ ${trap.right}\n${trap.note}`,
      speakText: trap.right,
      en: trap.right,
      fr: trap.fr,
    };
  });
}

/**
 * Construit une session : chaque famille contribue à tour de rôle (une question
 * par famille par tour) pour qu'10 questions couvrent vraiment la boîte à
 * outils, plutôt que 10 phrases au hasard sur 400.
 * `rng` injectable : les tests rejouent une session exacte.
 */
export function buildToolboxQuiz(n = 10, rng: Rng = Math.random): ToolboxQuizQuestion[] {
  const allWrongs = BE_HAVE_SECTIONS.flatMap((s) => (s.traps ?? []).map((t) => t.wrong));
  // Chaque famille est mélangée EN INTERNE (sinon le tirage à tour de rôle
  // reprendrait toujours la première fiche du corpus — même question, chaque partie).
  const buckets: ToolboxQuizQuestion[][] = shuffle(
    [
      PHRASE_THEMES.flatMap((theme) => phraseQuestions(theme, rng)),
      ADVERB_GROUPS.flatMap((g) => entryQuestions(g, 'Adverbes', rng)),
      PREPOSITION_GROUPS.flatMap((g) => entryQuestions(g, 'Prépositions', rng)),
      VERB_GROUPS.flatMap((g) => entryQuestions(g, 'Verbes', rng)),
      ADJECTIVE_GROUPS.flatMap((g) => entryQuestions(g, 'Adjectifs', rng)),
      BE_HAVE_SECTIONS.flatMap((s) => beHaveQuestions(s, rng)),
      BE_HAVE_SECTIONS.flatMap((s) => trapQuestions(s, allWrongs, rng)),
    ].map((bucket) => shuffle(bucket, rng)),
    rng,
  );

  const session: ToolboxQuizQuestion[] = [];
  for (let i = 0; session.length < n; i++) {
    const taken = buckets.reduce((count, bucket) => {
      if (i >= bucket.length || session.length >= n) return count;
      session.push(bucket[i]);
      return count + 1;
    }, 0);
    if (taken === 0) break; // toutes les familles épuisées
  }
  return session;
}

/** Taille du pool complet (affichée dans l'interface, vérifiée par les tests). */
export function toolboxQuizPoolSize(): number {
  return (
    PHRASE_THEMES.reduce((n, t) => n + t.phrases.length, 0) +
    [ADVERB_GROUPS, PREPOSITION_GROUPS, VERB_GROUPS, ADJECTIVE_GROUPS].reduce(
      (n, groups) => n + groups.reduce((m, g) => m + g.entries.length, 0),
      0,
    ) +
    // BE/HAVE : les exemples ET les pièges sont des questions
    BE_HAVE_SECTIONS.reduce((n, s) => n + s.examples.length + (s.traps?.length ?? 0), 0)
  );
}
