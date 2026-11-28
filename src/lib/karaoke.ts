// Karaoké synchronisé + niveaux de difficulté des chansons (fiche §11.2/§11.3).
//
// Ce module est le cœur « LingoClip / Sounter » du module chansons :
//
// 1. SYNCHRONISATION. Les lignes clés portent un horodatage de début (`at`).
//    Le moteur en déduit un intervalle par ligne (début → début de la suivante),
//    puis la position de chaque MOT dans cet intervalle, au prorata de sa
//    longueur : le karaoké surligne donc la ligne, puis mot à mot, sans exiger
//    un horodatage par mot (données légères, hors-ligne, aucune API externe).
// 2. DIFFICULTÉ. L'utilisateur choisit son palier ; le palier décide du nombre
//    de mots masqués dans la ligne à travailler et de la façon de les retrouver
//    (choix multiple, saisie, ou traduction). C'est le réglage demandé par
//    l'utilisateur : c'est LUI qui décide de la difficulté, à tout moment.
// 3. BLANCS. Les mots masqués sont stables pour un même palier et une même
//    ligne (tirage déterministe par graine) : une partie peut être rejouée à
//    l'identique, et les tests sont reproductibles.
//
// Aucune dépendance au DOM : tout est testable en Vitest (src/lib/karaoke.test.ts).

import type { Song, SongLine } from '../types';

// ---------------------------------------------------------------------------
// Difficulté
// ---------------------------------------------------------------------------

export type SongDifficulty = 'debutant' | 'intermediaire' | 'avance' | 'expert';

export interface SongDifficultyDef {
  id: SongDifficulty;
  /** Nom affiché */
  label: string;
  /** Ce qui change concrètement (une phrase) */
  hint: string;
  /** Nombre de mots masqués dans la ligne à travailler */
  blanks: number;
  /** Comment on retrouve les mots masqués */
  mode: 'choice' | 'type' | 'translate';
}

/**
 * Les 4 paliers, du plus simple au plus exigeant (même esprit que LingoClip :
 * « Beginner → Expert » = de plus en plus de mots retirés).
 *   - débutant      : 1 mot, choix multiple          → on entend, on reconnaît
 *   - intermédiaire : 2 mots, saisie au clavier      → on entend, on écrit
 *   - avancé        : 3 mots, saisie au clavier      → l'oreille seule
 *   - expert        : 2 mots, on donne la traduction → on traduit en chantant
 */
export const SONG_DIFFICULTIES: readonly SongDifficultyDef[] = [
  {
    id: 'debutant',
    label: 'Débutant',
    hint: '1 mot à retrouver, avec le choix de la réponse',
    blanks: 1,
    mode: 'choice',
  },
  {
    id: 'intermediaire',
    label: 'Intermédiaire',
    hint: '2 mots à écrire',
    blanks: 2,
    mode: 'type',
  },
  {
    id: 'avance',
    label: 'Avancé',
    hint: '3 mots à écrire, à l’oreille',
    blanks: 3,
    mode: 'type',
  },
  {
    id: 'expert',
    label: 'Expert',
    hint: '2 mots à donner depuis la traduction française',
    blanks: 2,
    mode: 'translate',
  },
] as const;

export const DEFAULT_SONG_DIFFICULTY: SongDifficulty = 'debutant';

/** Palier par défaut si la valeur stockée est inconnue (robuste au stockage). */
export function normalizeSongDifficulty(value: unknown): SongDifficulty {
  const found = SONG_DIFFICULTIES.find((d) => d.id === value);
  return found ? found.id : DEFAULT_SONG_DIFFICULTY;
}

export function difficultyDef(value: unknown): SongDifficultyDef {
  const id = normalizeSongDifficulty(value);
  return SONG_DIFFICULTIES.find((d) => d.id === id) as SongDifficultyDef;
}

// ---------------------------------------------------------------------------
// Découpage des lignes en mots (position des mots pour la synchronisation)
// ---------------------------------------------------------------------------

export interface SongToken {
  /** Index dans la ligne (tous tokens confondus) */
  index: number;
  /** Texte affiché, tel quel */
  text: string;
  /** Forme comparable (minuscules, sans ponctuation) — vide pour une espace */
  norm: string;
  /** C'est une espace : elle n'est jamais masquée ni surlignée */
  space: boolean;
}

/**
 * Découpe une ligne en tokens : un mot = une suite de lettres/chiffres (avec
 * apostrophes internes : « don't » reste un mot), le reste (espaces, virgules,
 * tirets) devient un token séparé, jamais masqué.
 */
export function tokenizeLine(text: string): SongToken[] {
  const tokens: SongToken[] = [];
  // Un mot : lettres/chiffres, apostrophes internes (« don't », « mom's »).
  const re = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*|[^\p{L}\p{N}]+/gu;
  let index = 0;
  for (const match of text.matchAll(re)) {
    const raw = match[0];
    const isWord = /[\p{L}\p{N}]/u.test(raw);
    tokens.push({
      index: index++,
      text: raw,
      norm: isWord ? normalizeWord(raw) : '',
      space: !isWord,
    });
  }
  return tokens;
}

/** Forme comparable d'un mot : minuscules, apostrophes typographiques unifiées. */
function normalizeWord(word: string): string {
  return word.trim().toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9']/g, '');
}

/** Forme affichée d'un mot masqué : le vrai mot (accents et apostrophes conservés). */
function wordOf(token: SongToken): string {
  return token.text.replace(/[^\p{L}\p{N}'’]/gu, '');
}

// ---------------------------------------------------------------------------
// Position des mots dans le temps (synchronisation du karaoké)
// ---------------------------------------------------------------------------

/**
 * Intervalle [début, fin] d'une ligne. La fin est le début de la ligne suivante,
 * ou `lineEndFallback` secondes après le début pour la dernière ligne (ou si la
 * suivante commence au même instant).
 */
export function lineSpan(lines: SongLine[], index: number, lineEndFallback = 6): [number, number] {
  const start = lines[index]?.at ?? 0;
  const next = lines[index + 1]?.at;
  const end = next !== undefined && next > start ? next : start + lineEndFallback;
  return [start, end];
}

/**
 * Instant de début du mot `tokenIndex` (index dans le tableau de tokens) :
 * chaque token occupe une part de l'intervalle proportionnelle à sa longueur.
 * Permet un surlignage mot à mot sans horodatage par mot.
 */
export function tokenStartAt(
  tokens: SongToken[],
  index: number,
  span: [number, number],
): number {
  const [start, end] = span;
  const total = tokens.reduce((n, t) => n + t.text.length, 0);
  if (total <= 0) return start;
  let before = 0;
  for (let i = 0; i < index && i < tokens.length; i++) before += tokens[i].text.length;
  return start + ((end - start) * before) / total;
}

/** Index du mot en cours de chant à l'instant `t` (-1 avant le premier mot). */
export function activeWordIndex(
  tokens: SongToken[],
  t: number,
  span: [number, number],
): number {
  let active = -1;
  for (let i = 0; i < tokens.length; i++) {
    if (tokenStartAt(tokens, i, span) <= t) active = i;
    else break;
  }
  return active;
}

// ---------------------------------------------------------------------------
// Blancs (mots masqués) — déterministes par (chanson, ligne, palier)
// ---------------------------------------------------------------------------

/** Graine stable : même chanson + même ligne + même palier = mêmes blancs. */
export function blankSeed(songId: string, lineIndex: number, difficulty: SongDifficulty): number {
  let h = 2166136261;
  const key = `${songId}#${lineIndex}#${difficulty}`;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
function seededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Indices (dans le tableau de tokens) des mots masqués pour une ligne.
 * Aucun mot répété n'est masqué deux fois ; l'ordre suit la ligne.
 */
export function blankTokenIndexes(
  line: SongLine,
  count: number,
  seed: number,
): number[] {
  const tokens = tokenizeLine(line.en);
  const candidates = tokens.filter((t) => !t.space && t.norm.length > 1);
  if (candidates.length === 0 || count <= 0) return [];
  const rng = seededRng(seed);
  const picked: SongToken[] = [];
  const seen = new Set<string>();
  // Tirage sans remise ; si le tirage échoue (doublons), on complète dans l'ordre.
  const remaining = [...candidates];
  while (picked.length < Math.min(count, candidates.length) && remaining.length > 0) {
    const i = Math.floor(rng() * remaining.length);
    const [token] = remaining.splice(i, 1);
    if (seen.has(token.norm)) continue;
    seen.add(token.norm);
    picked.push(token);
  }
  return picked.map((t) => t.index).sort((a, b) => a - b);
}

// ---------------------------------------------------------------------------
// Le karaoké d'une chanson : lignes × palier → questions prêtes à jouer
// ---------------------------------------------------------------------------

export interface KaraokeLine {
  /** Index de la ligne dans la chanson (lignes triées chronologiquement) */
  lineIndex: number;
  line: SongLine;
  tokens: SongToken[];
  /** Intervalle de la ligne dans la vidéo */
  span: [number, number];
  /** Indices (dans `tokens`) des mots masqués */
  blanks: number[];
  /** Mots à retrouver, dans l'ordre de la ligne */
  answers: string[];
  /** La ligne entière (EN), pour l'écoute et la révélation */
  full: string;
  /** Traduction de la ligne (palier « expert ») */
  fr: string;
}

/**
 * Prépare le karaoké : chaque ligne devient un exercice dont les blancs
 * dépendent du palier choisi. Les lignes sont celles déjà résolues (recalage
 * manuel appliqué par l'appelant via `resolveLines`).
 */
export function buildKaraoke(
  song: Song,
  lines: SongLine[],
  difficulty: SongDifficulty,
): KaraokeLine[] {
  const def = difficultyDef(difficulty);
  return lines.map((line, lineIndex) => {
    const tokens = tokenizeLine(line.en);
    const blanks = blankTokenIndexes(line, def.blanks, blankSeed(song.id, lineIndex, def.id));
    const answers = blanks.map((i) => wordOf(tokens[i]));
    return {
      lineIndex,
      line,
      tokens,
      span: lineSpan(lines, lineIndex),
      blanks,
      answers,
      full: line.en,
      fr: line.fr,
    };
  });
}

// ---------------------------------------------------------------------------
// Correction (même philosophie que §6.2 / §11.4 : normalisation, insensible
// à la casse et à la ponctuation)
// ---------------------------------------------------------------------------

/** Normalise un mot saisi pour la comparaison. */
export function normalizeAnswer(input: string): string {
  return input.trim().toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]/g, '').replace(/\s+/g, ' ');
}

/** Le mot saisi correspond-il au mot attendu ? */
export function checkBlank(expected: string, given: string): boolean {
  const e = normalizeAnswer(expected);
  const g = normalizeAnswer(given);
  return e.length > 0 && e === g;
}

/** Tous les mots d'une ligne sont-ils retrouvés ? */
export function lineSolved(line: KaraokeLine, given: string[]): boolean {
  return line.answers.every((a, i) => checkBlank(a, given[i] ?? ''));
}

/** Nombre de mots trouvés dans une ligne. */
export function lineHits(line: KaraokeLine, given: string[]): number {
  return line.answers.reduce((n, a, i) => n + (checkBlank(a, given[i] ?? '') ? 1 : 0), 0);
}

/**
 * Leurres du palier « débutant » : des mots de la MÊME chanson (donc du même
 * registre) — jamais des mots absurdes, comme le quiz boîte à outils.
 */
export function blankChoices(
  line: KaraokeLine,
  targetIndex: number,
  songWords: readonly string[],
  seed: number,
  count = 4,
): string[] {
  const answer = line.answers[targetIndex] ?? '';
  const rng = seededRng(seed + targetIndex);
  const pool: string[] = [];
  const seen = new Set([normalizeAnswer(answer)]);
  for (const word of songWords) {
    const norm = normalizeAnswer(word);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    pool.push(word);
  }
  const distractors: string[] = [];
  const remaining = [...pool];
  while (distractors.length < count - 1 && remaining.length > 0) {
    const i = Math.floor(rng() * remaining.length);
    distractors.push(remaining.splice(i, 1)[0]);
  }
  const options = [answer, ...distractors];
  // Mélange déterministe : une partie rejouée propose les mêmes options.
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}

/** Tous les mots d'une chanson (pour les leurres et le vocabulaire). */
export function songWords(song: Song, lines?: SongLine[]): string[] {
  const source = lines ?? song.lines;
  const words: string[] = [];
  for (const line of source) {
    for (const token of tokenizeLine(line.en)) {
      if (!token.space && token.norm.length > 1) words.push(wordOf(token));
    }
  }
  return words;
}

// ---------------------------------------------------------------------------
// Score (esprit LingoClip : on gagne des points, on en perd en écoutant trop)
// ---------------------------------------------------------------------------

export interface KaraokeScoreState {
  score: number;
  hits: number;
  fails: number;
  /** Écoutes « en plus » de la ligne courante (rejouer coûte des points) */
  replays: number;
}

const KARAOKE_POINTS_PER_HIT = 10;
const KARAOKE_PENALTY_REPLAY = 2;
const KARAOKE_PENALTY_FAIL = 3;

export const initialKaraokeScore = (): KaraokeScoreState => ({
  score: 0,
  hits: 0,
  fails: 0,
  replays: 0,
});

/** Une ligne réussie : +10 par mot trouvé. */
export function scoreHit(state: KaraokeScoreState, words = 1): KaraokeScoreState {
  return { ...state, score: state.score + KARAOKE_POINTS_PER_HIT * words, hits: state.hits + 1 };
}

/** Une ligne ratée : −3 et une erreur au compteur. */
export function scoreFail(state: KaraokeScoreState): KaraokeScoreState {
  return {
    ...state,
    score: Math.max(0, state.score - KARAOKE_PENALTY_FAIL),
    fails: state.fails + 1,
  };
}

/** Réécouter la ligne : −2 (écouter fait partie du jeu, mais n'est pas gratuit). */
export function scoreReplay(state: KaraokeScoreState): KaraokeScoreState {
  return {
    ...state,
    score: Math.max(0, state.score - KARAOKE_PENALTY_REPLAY),
    replays: state.replays + 1,
  };
}

/** Bonus de fin : proportion de lignes réussies (0..1), arrondi au centième. */
export function accuracy(state: KaraokeScoreState): number {
  const total = state.hits + state.fails;
  return total === 0 ? 0 : Math.round((state.hits / total) * 100) / 100;
}
