// Banque de questions du concours de la semaine, adaptée au niveau de
// l'apprenant (A1, A2, B1 — le niveau du test de placement, A1 par défaut).
//
// Deux formats, du plus facile au plus difficile :
//   • choice — comprendre une phrase (« Que veut dire… ? » / « Comment dit-on… ? »)
//     avec des distracteurs du MÊME thème ou du MÊME groupe ;
//   • build  — construire la phrase : les mots sont mélangés, on les remet dans
//     le bon ordre. Les phrases s'allongent au fil du concours (3-4 mots au
//     début, puis 5, 6, 7… jusqu'aux phrases longues à la fin).
//
// Le niveau change la longueur des phrases ET le choix des questions :
//   - A1 : phrases très courtes, 5 questions à choix + 5 phrases à construire ;
//   - A2 : phrases moyennes, dernière question = piège du francophone ;
//   - B1 : phrases longues, deux pièges du francophone (questions 7 et 10).
//
// Module pur (aucun DOM, aucun stockage) : le tirage est déterministe pour une
// semaine et un niveau donnés, donc rejouable et testable.

import { PHRASE_THEMES } from '../data/phrases';
import {
  ADJECTIVE_GROUPS,
  ADVERB_GROUPS,
  BE_HAVE_SECTIONS,
  PREPOSITION_GROUPS,
  VERB_GROUPS,
} from '../data/toolbox';

export type ContestLevel = 'a1' | 'a2' | 'b1';

type ContestItemKind = 'choice' | 'build';

/** Une question du concours : QCM ou construction de phrase. */
export interface ContestItem {
  /** Identifiant stable dans la semaine (clé de réponse). */
  id: string;
  /** D'où vient la question (« Adverbes · Fréquence »). */
  source: string;
  kind: ContestItemKind;
  /** Titre affiché dans « X Y Z » — « choix » / « construction » */
  prompt: string;
  /** Options QCM (kind 'choice') : 4 choix, la bonne réponse est dedans. */
  options?: string[];
  /** Mots mélangés à remettre dans l'ordre (kind 'build'). */
  words?: string[];
  /** Traduction française de la phrase à construire (kind 'build'). */
  translation?: string;
  /** Bonne réponse : phrase anglaise (build) ou mot/phrase (choice). */
  answer: string;
  explain: string;
  /** Texte anglais à écouter, quand il existe. */
  speakText?: string;
  /** Difficulté dans la semaine : 1 (la plus facile) à 10 (la plus difficile). */
  difficulty: number;
}

type Rng = () => number;

function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function tokensOf(sentence: string): string[] {
  return sentence.trim().split(/\s+/).filter(Boolean);
}

function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------------------------------------------------------------------------
// Phrases disponibles, avec leur groupe pour les distracteurs
// ---------------------------------------------------------------------------

interface Sentence {
  key: string;
  en: string;
  fr: string;
  /** Source lisible (« 👋 Saluer et prendre congé », « Adverbes · Fréquence »). */
  source: string;
  /** Groupe de distracteurs (thème, groupe de la boîte à outils, section BE/HAVE). */
  poolId: string;
  words: number;
}

interface DistractorPool {
  en: string[];
  fr: string[];
}

const sentences: Sentence[] = [];
const pools = new Map<string, DistractorPool>();
const seenEn = new Set<string>();

function addSentence(s: Omit<Sentence, 'words'>): void {
  const key = norm(s.en);
  if (seenEn.has(key)) return; // doublons exacts du corpus (2 phrases)
  seenEn.add(key);
  sentences.push({ ...s, words: tokensOf(s.en).length });
}

function addPool(poolId: string, items: { en: string; fr: string }[]): void {
  const en: string[] = [];
  const fr: string[] = [];
  for (const item of items) {
    if (!en.some((x) => norm(x) === norm(item.en))) en.push(item.en);
    if (!fr.some((x) => norm(x) === norm(item.fr))) fr.push(item.fr);
  }
  pools.set(poolId, { en, fr });
}

// 400 phrases utiles (20 thèmes).
for (const theme of PHRASE_THEMES) {
  const poolId = `phrase-${theme.id}`;
  addPool(poolId, theme.phrases);
  theme.phrases.forEach((p, i) => {
    addSentence({
      key: `ph-${theme.id}-${i}`,
      en: p.en,
      fr: p.fr,
      source: `${theme.emoji} ${theme.title}`,
      poolId,
    });
  });
}

// Exemples des groupes (adverbes, prépositions, verbes, adjectifs).
const ENTRY_GROUPS: { family: string; groups: typeof ADVERB_GROUPS }[] = [
  { family: 'Adverbes', groups: ADVERB_GROUPS },
  { family: 'Prépositions', groups: PREPOSITION_GROUPS },
  { family: 'Verbes', groups: VERB_GROUPS },
  { family: 'Adjectifs', groups: ADJECTIVE_GROUPS },
];
for (const { family, groups } of ENTRY_GROUPS) {
  for (const group of groups) {
    const poolId = `group-${group.id}`;
    const items = group.entries.map((e) => ({ en: e.example, fr: e.exampleFr }));
    addPool(poolId, items);
    group.entries.forEach((e, i) => {
      addSentence({
        key: `tb-${group.id}-${i}`,
        en: e.example,
        fr: e.exampleFr,
        source: `${family} · ${group.title}`,
        poolId,
      });
    });
  }
}

// Exemples des tables BE / HAVE.
for (const section of BE_HAVE_SECTIONS) {
  const poolId = `behave-${section.id}`;
  addPool(poolId, section.examples);
  section.examples.forEach((x, i) => {
    addSentence({
      key: `be-${section.id}-${i}`,
      en: x.en,
      fr: x.fr,
      source: `⭐ ${section.verb.toUpperCase()} — ${section.title.replace(/^(BE|HAVE) — /, '')}`,
      poolId,
    });
  });
}

// Toutes les phrases, dans les deux langues : filet de sécurité pour compléter
// les distracteurs quand un groupe compte moins de 4 phrases.
const allFr: string[] = [];
const allEn: string[] = [];
for (const s of sentences) {
  if (!allFr.some((x) => norm(x) === norm(s.fr))) allFr.push(s.fr);
  if (!allEn.some((x) => norm(x) === norm(s.en))) allEn.push(s.en);
}

// ---------------------------------------------------------------------------
// Pièges du francophone (questions difficiles des niveaux A2 / B1)
// ---------------------------------------------------------------------------

interface Trap {
  id: string;
  verb: string;
  fr: string;
  wrong: string;
  right: string;
  note: string;
}

const TRAPS: Trap[] = BE_HAVE_SECTIONS.flatMap((section) =>
  (section.traps ?? []).map((t, i) => ({
    id: `trap-${section.id}-${i}`,
    verb: section.verb.toUpperCase(),
    fr: t.fr,
    wrong: t.wrong,
    right: t.right,
    note: t.note,
  })),
);
const ALL_WRONGS = TRAPS.map((t) => t.wrong);

// ---------------------------------------------------------------------------
// Tirage
// ---------------------------------------------------------------------------

type Slot =
  | { kind: 'choice'; tier: 1 | 2 | 3 }
  | { kind: 'build'; band: 1 | 2 | 3 };

// Les 10 questions, de la plus facile (1) à la plus difficile (10).
const SLOTS: Slot[] = [
  { kind: 'choice', tier: 1 },
  { kind: 'build', band: 1 },
  { kind: 'choice', tier: 1 },
  { kind: 'build', band: 2 },
  { kind: 'choice', tier: 2 },
  { kind: 'build', band: 2 },
  { kind: 'choice', tier: 2 },
  { kind: 'build', band: 3 },
  { kind: 'build', band: 3 },
  { kind: 'choice', tier: 3 },
];

/** Longueur (en mots) des phrases à construire, par niveau et par bande. */
const BUILD_BANDS: Record<ContestLevel, [number, number][]> = {
  a1: [
    [3, 4],
    [5, 5],
    [6, 7],
  ],
  a2: [
    [4, 5],
    [6, 6],
    [7, 8],
  ],
  b1: [
    [6, 6],
    [7, 7],
    [8, 9],
  ],
};

/** Longueur (en mots) des phrases dont on demande le sens, par niveau. */
const CHOICE_TIERS: Record<ContestLevel, [number, number][]> = {
  a1: [
    [2, 4],
    [5, 5],
    [6, 8],
  ],
  a2: [
    [4, 5],
    [6, 6],
    [7, 8],
  ],
  b1: [
    [6, 6],
    [7, 7],
    [8, 9],
  ],
};

/** Au niveau A2 et B1, la dernière question est un piège du francophone. */
function usesTrapLast(level: ContestLevel): boolean {
  return level !== 'a1';
}

function optionsFor(
  answer: string,
  pool: string[],
  fallback: string[],
  rng: Rng,
): string[] {
  const seen = new Set([norm(answer)]);
  const distractors: string[] = [];
  for (const candidate of shuffle([...pool, ...fallback], rng)) {
    if (distractors.length === 3) break;
    const k = norm(candidate);
    if (seen.has(k)) continue;
    seen.add(k);
    distractors.push(candidate);
  }
  return shuffle([answer, ...distractors], rng);
}

function makeChoice(
  slotIndex: number,
  level: ContestLevel,
  tier: 1 | 2 | 3,
  rng: Rng,
  used: Set<string>,
): ContestItem {
  const [min, max] = CHOICE_TIERS[level][tier - 1];
  const candidates = sentences.filter(
    (s) => !used.has(s.key) && s.words >= min && s.words <= max,
  );
  const picked = shuffle(candidates, rng)[0] ?? shuffle(sentences, rng)[0];
  used.add(picked.key);
  const en2fr = rng() < 0.5;
  const pool = pools.get(picked.poolId);
  const options = en2fr
    ? optionsFor(picked.fr, pool?.fr ?? [], allFr, rng)
    : optionsFor(picked.en, pool?.en ?? [], allEn, rng);
  return {
    id: `cq-${slotIndex}-${picked.key}-${en2fr ? 'e2f' : 'f2e'}`,
    kind: 'choice',
    source: picked.source,
    prompt: en2fr
      ? `Que veut dire : « ${picked.en} » ?`
      : `Comment dit-on : « ${picked.fr} » ?`,
    options,
    answer: en2fr ? picked.fr : picked.en,
    explain: `« ${picked.en} » — ${picked.fr}\n📚 ${picked.source}`,
    speakText: picked.en,
    difficulty: slotIndex + 1,
  };
}

function makeBuild(
  slotIndex: number,
  level: ContestLevel,
  band: 1 | 2 | 3,
  rng: Rng,
  used: Set<string>,
): ContestItem {
  const [min, max] = BUILD_BANDS[level][band - 1];
  const candidates = sentences.filter(
    (s) => !used.has(s.key) && s.words >= min && s.words <= max,
  );
  const picked = shuffle(candidates, rng)[0] ?? shuffle(sentences, rng)[0];
  used.add(picked.key);

  const words = tokensOf(picked.en);
  let mixed = shuffle(words, rng);
  // Un mélange déjà dans le bon ordre n'apprend rien : on décale d'un mot.
  if (words.length > 1 && mixed.join(' ') === words.join(' ')) {
    mixed = [...mixed.slice(1), mixed[0]];
  }
  return {
    id: `cq-${slotIndex}-${picked.key}-build`,
    kind: 'build',
    source: `🧱 Construction · ${picked.source}`,
    prompt: `Remets les mots dans l’ordre : « ${picked.fr} »`,
    words: mixed,
    translation: picked.fr,
    answer: picked.en,
    explain: `✅ ${picked.en}\n${picked.fr}`,
    speakText: picked.en,
    difficulty: slotIndex + 1,
  };
}

function makeTrap(slotIndex: number, rng: Rng, used: Set<string>): ContestItem {
  const free = TRAPS.filter((t) => !used.has(t.id));
  const trap = shuffle(free.length > 0 ? free : TRAPS, rng)[0];
  used.add(trap.id);

  const wrongs = shuffle(
    ALL_WRONGS.filter((w) => norm(w) !== norm(trap.wrong) && norm(w) !== norm(trap.right)),
    rng,
  ).slice(0, 2);
  const options: string[] = [];
  for (const candidate of [trap.right, trap.wrong, ...wrongs]) {
    if (!options.some((o) => norm(o) === norm(candidate))) options.push(candidate);
  }
  return {
    id: `cq-${slotIndex}-${trap.id}`,
    kind: 'choice',
    source: `⭐ Piège du francophone · ${trap.verb}`,
    prompt: `Quelle phrase est correcte pour dire « ${trap.fr} » ?`,
    options: shuffle(options, rng),
    answer: trap.right,
    explain: `❌ ${trap.wrong}\n✅ ${trap.right}\n${trap.note}`,
    speakText: trap.right,
    difficulty: slotIndex + 1,
  };
}

/**
 * Les 10 questions du concours pour un niveau donné, de la plus facile à la
 * plus difficile. `rng` injectable (déterministe) : deux téléphones du même
 * niveau recoivent exactement les mêmes questions la même semaine.
 */
export function buildContestItems(level: ContestLevel, rng: Rng): ContestItem[] {
  const used = new Set<string>();
  const items: ContestItem[] = [];
  SLOTS.forEach((slot, index) => {
    const last = index === SLOTS.length - 1;
    if (slot.kind === 'build') {
      items.push(makeBuild(index, level, slot.band, rng, used));
    } else if (last && slot.tier === 3 && usesTrapLast(level)) {
      items.push(makeTrap(index, rng, used));
    } else {
      items.push(makeChoice(index, level, slot.tier, rng, used));
    }
  });
  return items;
}

/** Niveau lisible (« A1 », « A2 », « B1 »). */
export function contestLevelLabel(level: ContestLevel): string {
  return level.toUpperCase();
}
