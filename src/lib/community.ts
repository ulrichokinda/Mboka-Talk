// Communauté d'apprenants : le modèle (fiche §13.6, §13.16.2 et §13.17.11).
//
// Ce que cet écran est : un lieu où l'on écrit UNE phrase et où un pair la
// corrige. Pas un réseau social — donc pas de fil infini, pas de « like », pas
// de message privé, pas de photo, pas d'annuaire. Chaque règle ci-dessous est
// une borne de modération : le contenu est court, structuré et filtré, ce qui
// rend la relecture tenable par une seule personne.
//
// Trois décisions structurantes :
//   1. **Publier demande un pseudo + un pays déclaré**, jamais un nom réel ni un
//      numéro. Le pays vient d'une liste fermée (jamais de GPS, §13.9).
//   2. **Corriger, c'est éditer** : on propose une version corrigée qui change
//      au plus 5 mots, et on choisit la raison dans une liste fermée. Aucun
//      commentaire libre — c'est lui qui rend la modération impossible.
//   3. **Le défi par pays ne note personne** : le score est celui de l'activité
//      réelle déjà enregistrée par l'app (`progress.activity`), agrégé en
//      moyenne par pays. Aucun classement individuel (§13.14).
//
// Tout est pur ou stocké localement : testable sans réseau ni Firebase.

import { KEYS, storage } from './storage';

// ---------------------------------------------------------------------------
// Bornes (toutes issues de la fiche, §13.1 et §13.6)
// ---------------------------------------------------------------------------

/** Une phrase, pas un texte : au-delà, ce n'est plus corrigeable. */
export const MAX_POST_TEXT = 140;

/** Quotas par compte et par jour (§13.1) : un compte abusif produit peu. */
export const MAX_DAILY_POSTS = 5;
export const MAX_DAILY_CORRECTIONS = 3;

/** Une correction « propose une version », elle ne réécrit pas (§13.6). */
export const MAX_CHANGED_WORDS = 5;

/** Historique gardé sur l'appareil : au-delà, les plus anciens sortent. */
export const MAX_HISTORY = 200;

/** Longueur du pseudo : 3 à 20 caractères (§13.9). */
export const MIN_PSEUDO = 3;
export const MAX_PSEUDO = 20;

/** Objectif hebdomadaire du défi par pays, en actions d'apprentissage. */
export const WEEK_TARGET = 100;

/** Plafond quotidien retenu dans le score : empêche le farming (§13.17.11). */
export const DAILY_SCORE_CAP = 30;

// ---------------------------------------------------------------------------
// Pays : liste fermée, jamais déduite d'un numéro ni d'une position GPS
// ---------------------------------------------------------------------------

export interface Country {
  code: string;
  name: string;
}

/** Le Congo d'abord (fiche §13.17.3), puis l'Afrique francophone. */
export const COUNTRIES: Country[] = [
  { code: 'CG', name: 'Congo-Brazzaville' },
  { code: 'CD', name: 'RD Congo' },
  { code: 'CM', name: 'Cameroun' },
  { code: 'CI', name: 'Côte d’Ivoire' },
  { code: 'GA', name: 'Gabon' },
  { code: 'SN', name: 'Sénégal' },
  { code: 'TG', name: 'Togo' },
  { code: 'BJ', name: 'Bénin' },
  { code: 'ML', name: 'Mali' },
  { code: 'BF', name: 'Burkina Faso' },
  { code: 'NE', name: 'Niger' },
  { code: 'TD', name: 'Tchad' },
];

export function countryName(code: string): string {
  return COUNTRIES.find((c) => c.code === code)?.name ?? 'Pays non précisé';
}

export function isValidCountry(code: string): boolean {
  return COUNTRIES.some((c) => c.code === code);
}

// ---------------------------------------------------------------------------
// Salons : chacun porte une consigne du jour, jamais « parlez de tout »
// ---------------------------------------------------------------------------

export interface Salon {
  id: string;
  title: string;
  /** Ce qu'on attend dans ce salon, en une phrase. */
  purpose: string;
  /** Consignes tournantes : sept, une par jour de la semaine. */
  prompts: string[];
}

export const SALONS: Salon[] = [
  {
    id: 'corrige',
    title: 'Une phrase à corriger',
    purpose: 'Écris une phrase en anglais ; un pair te propose la bonne version.',
    prompts: [
      'Écris une phrase pour te présenter à un client, en anglais.',
      'Traduis : « Je travaille ici depuis deux ans. »',
      'Écris la question que tu poses à un client qui cherche une adresse.',
      'Décris en une phrase ce que tu fais dans ton métier.',
      'Écris une phrase avec « because » pour expliquer une règle.',
      'Écris une phrase au passé : ce que tu as fait hier au travail.',
      'Écris poliment un refus : « Je ne peux pas aujourd’hui. »',
    ],
  },
  {
    id: 'metier',
    title: 'Mon métier en anglais',
    purpose: 'La phrase qui sert vraiment au travail, à faire corriger.',
    prompts: [
      'La phrase que tu répètes le plus souvent au travail.',
      'Comment annonces-tu un prix ou un tarif ?',
      'Comment demandes-tu à quelqu’un d’attendre deux minutes ?',
      'Comment expliques-tu que tu n’as pas compris ?',
      'Comment proposes-tu ton aide à un client ?',
      'Comment confirmes-tu un rendez-vous ?',
      'Comment termines-tu un échange avec un client ?',
    ],
  },
  {
    id: 'son',
    title: 'Prononciation',
    purpose: 'Le son qui te bloque, décrit avec des mots simples.',
    prompts: [
      'Quel mot anglais est le plus difficile à prononcer pour toi ?',
      'Écris deux mots qui se ressemblent et que tu confonds à l’oral.',
      'Le « th » de « three » : qu’est-ce qui te bloque ?',
      'Un mot où tu ne sais pas où tombe l’accent ?',
      'Le « -ed » de « worked » : entends-tu le « d » ?',
      'Écris le mot que les gens ne comprennent pas quand tu le dis.',
      'Un mot français que tu prononces à l’anglaise sans le vouloir ?',
    ],
  },
];

export function salonById(id: string): Salon | null {
  return SALONS.find((s) => s.id === id) ?? null;
}

/** Consigne du jour : tourne sur sept, de façon déterministe (même jour = même consigne). */
export function promptOfDay(salonId: string, now: Date = new Date()): string {
  const salon = salonById(salonId);
  if (!salon) return '';
  // Jour 0 = lundi (getDay() renvoie 0 le dimanche).
  const index = (now.getDay() + 6) % 7;
  return salon.prompts[index % salon.prompts.length];
}

// ---------------------------------------------------------------------------
// Modération (fiche §13.8.2) : bornes, filtres, motifs fermés
// ---------------------------------------------------------------------------

/** Motifs de correction : une liste fermée, jamais un commentaire libre. */
export const CORRECTION_REASONS = [
  { id: 'temps', label: 'Temps du verbe' },
  { id: 'preposition', label: 'Préposition' },
  { id: 'article', label: 'Article / déterminant' },
  { id: 'orthographe', label: 'Orthographe' },
  { id: 'ordre', label: 'Ordre des mots' },
  { id: 'autre', label: 'Autre' },
] as const;

export type CorrectionReason = (typeof CORRECTION_REASONS)[number]['id'];

export function isValidReason(id: string): id is CorrectionReason {
  return CORRECTION_REASONS.some((r) => r.id === id);
}

export function reasonLabel(id: CorrectionReason | undefined): string {
  if (!id) return '';
  return CORRECTION_REASONS.find((r) => r.id === id)?.label ?? '';
}

/**
 * Petite liste d'insultes évidentes (FR/EN). Elle n'a pas vocation à être
 * exhaustive : elle attrape le spam grossier, le signalement attrape le reste
 * (§13.8.2 le dit explicitement). Comparaison après normalisation, sinon trois
 * astuces connues suffisent à la contourner.
 */
const BANNED = [
  'connard',
  'connasse',
  'salope',
  'pute',
  'encule',
  'enculer',
  'batard',
  'fdp',
  'nique',
  'bitch',
  'fuck',
  'slut',
  'asshole',
  'nigga',
];

function normalizeForFilter(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

export type TextFault = 'url' | 'email' | 'phone' | 'handle' | 'banned';

/**
 * Filtre de publication. Renvoie le motif du refus, ou `null` si le texte passe.
 * Les motifs sont neutres à l'affichage : on ne révèle jamais le mot du
 * dictionnaire (§13.8.2).
 */
export function checkText(text: string): TextFault | null {
  // L'e-mail est testé AVANT l'URL : « spam@example.com » contient « .com » et
  // serait sinon classé comme lien (les deux sont refusés, mais le message
  // affiché doit désigner la bonne chose).
  if (/\S+@\S+\.\S+/.test(text)) return 'email';
  if (/\bhttps?:\/\/|\bwww\.|\.com\b|\.net\b|\.org\b/i.test(text)) return 'url';
  // Une suite de 8 chiffres = un numéro (téléphone, mobile money).
  if (/\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d/.test(text)) {
    return 'phone';
  }
  if (/(^|\s)@[a-z0-9_]{2,}/i.test(text)) return 'handle';
  const flat = normalizeForFilter(text);
  if (BANNED.some((word) => flat.includes(word))) return 'banned';
  return null;
}

/** Message affiché quand un texte est refusé — neutre, jamais un extrait du dictionnaire. */
export function faultMessage(fault: TextFault): string {
  switch (fault) {
    case 'url':
      return 'Les liens ne sont pas acceptés ici : écris ta phrase en mots.';
    case 'email':
      return 'Les adresses e-mail ne sont pas acceptées : la communauté reste dans l’appli.';
    case 'phone':
      return 'Les numéros ne sont pas acceptés : ni téléphone, ni mobile money.';
    case 'handle':
      return 'Les identifiants d’autres réseaux ne sont pas acceptés.';
    case 'banned':
      return 'Ce message contient un mot interdit. Reformule-le sans insulte.';
  }
}

// ---------------------------------------------------------------------------
// Pseudo (fiche §13.9)
// ---------------------------------------------------------------------------

const RESERVED_PSEUDOS = ['admin', 'moderateur', 'modo', 'mboka', 'support', 'officiel'];

/** Espaces compactés, longueur bornée. */
export function cleanPseudo(input: string): string {
  return input.replace(/\s+/g, ' ').trim().slice(0, MAX_PSEUDO);
}

export type PseudoFault = 'short' | 'long' | 'chars' | 'numbers' | 'reserved';

/**
 * Pseudo valide : 3 à 20 caractères, lettres/chiffres/espaces, pas de suite de
 * 6 chiffres (un numéro déguisé), pas de mot réservé (usurpation de rôle).
 */
export function checkPseudo(input: string): PseudoFault | null {
  const pseudo = cleanPseudo(input);
  if (pseudo.length < MIN_PSEUDO) return 'short';
  if (pseudo.length > MAX_PSEUDO) return 'long';
  if (!/^[\p{L}\p{N} .'-]+$/u.test(pseudo)) return 'chars';
  if (/\d{6,}/.test(pseudo)) return 'numbers';
  if (RESERVED_PSEUDOS.includes(normalizeForFilter(pseudo))) return 'reserved';
  return null;
}

export function pseudoFaultMessage(fault: PseudoFault): string {
  switch (fault) {
    case 'short':
      return `Ton pseudo doit faire au moins ${MIN_PSEUDO} caractères.`;
    case 'long':
      return `Ton pseudo doit faire au plus ${MAX_PSEUDO} caractères.`;
    case 'chars':
      return 'Lettres, chiffres, espaces, points et tirets seulement.';
    case 'numbers':
      return 'Pas de suite de chiffres qui ressemble à un numéro de téléphone.';
    case 'reserved':
      return 'Ce pseudo est réservé à l’équipe. Choisis-en un autre.';
  }
}

// ---------------------------------------------------------------------------
// Profil local
// ---------------------------------------------------------------------------

export interface CommunityProfile {
  /** Identité locale (aucun compte requis pour participer). */
  id: string;
  pseudo: string;
  country: string;
  /** Niveau déclaré (« a1 », « a2 », « b1 »…), facultatif. */
  level?: string;
  joinedAt: string;
  /** Version des règles acceptées — un changement redemande l'accord (§13.8.3). */
  rulesVersion: number;
}

export const RULES_VERSION = 1;

// ---------------------------------------------------------------------------
// Publications
// ---------------------------------------------------------------------------

export interface CommunityPost {
  id: string;
  salonId: string;
  authorId: string;
  pseudo: string;
  country: string;
  text: string;
  at: string;
  /** Si présent : ce post est une CORRECTION du post `replyTo`. */
  replyTo?: string;
  /** Raison choisie dans la liste fermée (obligatoire pour une correction). */
  reason?: CorrectionReason;
  /** La correction a été acceptée par l'auteur de la phrase. */
  accepted?: boolean;
  /** Merci reçus (jamais un « like » public, jamais un score de popularité). */
  thanks?: string[];
  /** Masquée après signalement : visible seulement par son auteur. */
  hidden?: boolean;
}

export interface CommunityState {
  profile: CommunityProfile | null;
  posts: CommunityPost[];
  /** Fils où MON signalement a masqué un contenu (local d'abord, §13.8.4). */
  reported: string[];
}

export function emptyCommunity(): CommunityState {
  return { profile: null, posts: [], reported: [] };
}

export function sanitizePost(text: string): string {
  return text.replace(/\s+/g, ' ').trim().slice(0, MAX_POST_TEXT);
}

/** Jour `YYYY-MM-DD` en heure locale (jamais UTC : « aujourd'hui » doit être local). */
export function dayKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = `${now.getMonth() + 1}`.padStart(2, '0');
  const d = `${now.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Publications du jour par une personne donnée. */
export function postsToday(state: CommunityState, authorId: string, now = new Date()): number {
  const today = dayKey(now);
  return state.posts.filter((p) => p.authorId === authorId && !p.replyTo && dayKey(new Date(p.at)) === today)
    .length;
}

/** Corrections proposées aujourd'hui par une personne donnée. */
export function correctionsToday(
  state: CommunityState,
  authorId: string,
  now = new Date(),
): number {
  const today = dayKey(now);
  return state.posts.filter((p) => p.authorId === authorId && p.replyTo && dayKey(new Date(p.at)) === today)
    .length;
}

export type PostFailure = TextFault | 'empty' | 'too-long' | 'quota';

/** Message prêt à afficher pour un refus de publication. */
export function postFailureMessage(reason: PostFailure): string {
  switch (reason) {
    case 'empty':
      return 'Écris une phrase avant de publier.';
    case 'too-long':
      return `Une phrase, pas un texte : ${MAX_POST_TEXT} caractères maximum.`;
    case 'quota':
      return `Tu as publié ${MAX_DAILY_POSTS} phrases aujourd’hui. Reviens demain — et corrige celles des autres en attendant.`;
    default:
      return faultMessage(reason);
  }
}

export type PostResult =
  | { ok: true; post: CommunityPost }
  | { ok: false; reason: PostFailure };

function randomId(prefix: string): string {
  const c = globalThis.crypto;
  if (c?.randomUUID) return `${prefix}_${c.randomUUID()}`;
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Prépare une publication. `quota` compte les phrases déjà écrites aujourd'hui
 * (les corrections ont leur propre quota).
 */
export function createPost(input: {
  state: CommunityState;
  profile: CommunityProfile;
  salonId: string;
  text: string;
  now?: string;
  id?: string;
}): PostResult {
  const now = input.now ?? new Date().toISOString();
  const raw = input.text.trim();
  if (!raw) return { ok: false, reason: 'empty' };
  // On refuse un texte trop long, on ne le coupe pas en silence : l'apprenant
  // doit voir que sa phrase ne sera pas publiée entière.
  if (raw.replace(/\s+/g, ' ').length > MAX_POST_TEXT) {
    return { ok: false, reason: 'too-long' };
  }
  const fault = checkText(raw);
  if (fault) return { ok: false, reason: fault };
  if (postsToday(input.state, input.profile.id, new Date(now)) >= MAX_DAILY_POSTS) {
    return { ok: false, reason: 'quota' };
  }
  return {
    ok: true,
    post: {
      id: input.id ?? randomId('p'),
      salonId: input.salonId,
      authorId: input.profile.id,
      pseudo: input.profile.pseudo,
      country: input.profile.country,
      text: sanitizePost(raw),
      at: now,
    },
  };
}

// ---------------------------------------------------------------------------
// Corrections : éditer au plus 5 mots, jamais discuter (§13.6)
// ---------------------------------------------------------------------------

/** Mots normalisés pour comparer deux versions (casse et ponctuation ignorées). */
function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’']/g, "'")
    .split(/[^a-z0-9'àâäéèêëîïôöùûüçœ]+/i)
    .filter(Boolean);
}

/**
 * Nombre de mots changés entre la phrase d'origine et la correction proposée.
 *
 * Algorithme : plus longue sous-séquence commune (LCS) sur les mots. C'est ce
 * qui distingue « une correction » d'« une réécriture » : déplacer un mot ne
 * compte pas comme deux changements, et reformuler la moitié de la phrase est
 * refusé.
 */
export function changedWords(original: string, corrected: string): number {
  const a = words(original);
  const b = words(corrected);
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  const common = dp[a.length][b.length];
  return Math.max(a.length, b.length) - common;
}

export type CorrectionFailure =
  | TextFault
  | 'empty'
  | 'too-long'
  | 'own-post'
  | 'already'
  | 'unchanged'
  | 'too-many-changes'
  | 'reason'
  | 'quota'
  | 'missing';

export type CorrectionResult =
  | { ok: true; post: CommunityPost }
  | { ok: false; reason: CorrectionFailure; changed?: number };

/**
 * Propose une correction à une phrase. Règles appliquées ICI, avant tout envoi :
 *  • on ne corrige pas sa propre phrase ;
 *  • une seule proposition par personne et par phrase ;
 *  • au plus 5 mots changés (au-delà c'est une réécriture, pas une correction) ;
 *  • la raison est choisie dans la liste fermée ;
 *  • quota de 3 corrections par jour.
 */
export function createCorrection(input: {
  state: CommunityState;
  profile: CommunityProfile;
  target: CommunityPost;
  corrected: string;
  reason: string;
  now?: string;
  id?: string;
}): CorrectionResult {
  const now = input.now ?? new Date().toISOString();
  const target = input.state.posts.find((p) => p.id === input.target.id);
  if (!target) return { ok: false, reason: 'missing' };
  if (target.authorId === input.profile.id) return { ok: false, reason: 'own-post' };
  const duplicate = input.state.posts.some(
    (p) => p.replyTo === target.id && p.authorId === input.profile.id,
  );
  if (duplicate) return { ok: false, reason: 'already' };
  const rawCorrected = input.corrected.trim().replace(/\s+/g, ' ');
  if (!rawCorrected) return { ok: false, reason: 'empty' };
  if (rawCorrected.length > MAX_POST_TEXT) return { ok: false, reason: 'too-long' };
  const corrected = sanitizePost(rawCorrected);
  const fault = checkText(corrected);
  if (fault) return { ok: false, reason: fault };
  const changed = changedWords(target.text, corrected);
  if (changed === 0) return { ok: false, reason: 'unchanged', changed };
  if (changed > MAX_CHANGED_WORDS) {
    return { ok: false, reason: 'too-many-changes', changed };
  }
  if (!isValidReason(input.reason)) return { ok: false, reason: 'reason' };
  if (correctionsToday(input.state, input.profile.id, new Date(now)) >= MAX_DAILY_CORRECTIONS) {
    return { ok: false, reason: 'quota' };
  }
  return {
    ok: true,
    post: {
      id: input.id ?? randomId('c'),
      salonId: target.salonId,
      authorId: input.profile.id,
      pseudo: input.profile.pseudo,
      country: input.profile.country,
      text: corrected,
      at: now,
      replyTo: target.id,
      reason: input.reason,
    },
  };
}

export function correctionFailureMessage(
  failure: CorrectionFailure,
  changed?: number,
): string {
  switch (failure) {
    case 'own-post':
      return 'Tu ne peux pas corriger ta propre phrase : demande à un pair.';
    case 'already':
      return 'Tu as déjà proposé une correction pour cette phrase.';
    case 'unchanged':
      return 'Ta correction est identique à la phrase : rien à corriger ?';
    case 'too-many-changes':
      return `Trop de changements (${changed ?? '—'}) : propose au plus ${MAX_CHANGED_WORDS} mots modifiés.`;
    case 'reason':
      return 'Choisis la raison de ta correction.';
    case 'quota':
      return `Tu as atteint ${MAX_DAILY_CORRECTIONS} corrections aujourd'hui. Reviens demain.`;
    case 'missing':
      return 'Cette phrase n’existe plus.';
    case 'empty':
      return 'Écris la version corrigée.';
    case 'too-long':
      return `La version corrigée doit tenir en ${MAX_POST_TEXT} caractères.`;
    default:
      return faultMessage(failure);
  }
}

/**
 * Fusionne deux fils (local + distant) par identifiant : aucun doublon, aucune
 * perte. L'état d'acceptation est conservé s'il existe d'un côté ou de l'autre.
 */
export function mergePosts(local: CommunityPost[], remote: CommunityPost[]): CommunityPost[] {
  const byId = new Map<string, CommunityPost>();
  for (const post of remote) byId.set(post.id, post);
  for (const post of local) {
    const other = byId.get(post.id);
    byId.set(
      post.id,
      other
        ? {
            ...other,
            ...post,
            accepted: post.accepted || other.accepted,
            hidden: post.hidden || other.hidden,
            thanks: [...new Set([...(post.thanks ?? []), ...(other.thanks ?? [])])],
          }
        : post,
    );
  }
  return [...byId.values()].sort((a, b) => a.at.localeCompare(b.at)).slice(-MAX_HISTORY);
}

/** Accepte une correction : seul l'auteur de la phrase peut le faire. */
export function acceptCorrection(
  state: CommunityState,
  correctionId: string,
  authorId: string,
): CommunityState {
  return {
    ...state,
    posts: state.posts.map((post) => {
      if (post.id !== correctionId || !post.replyTo) return post;
      const target = state.posts.find((p) => p.id === post.replyTo);
      if (!target || target.authorId !== authorId) return post;
      return { ...post, accepted: true };
    }),
  };
}

/** Merci (une fois par personne) — pas un compteur public de popularité. */
export function thankPost(state: CommunityState, postId: string, authorId: string): CommunityState {
  return {
    ...state,
    posts: state.posts.map((post) => {
      if (post.id !== postId) return post;
      if (post.authorId === authorId) return post;
      const thanks = post.thanks ?? [];
      if (thanks.includes(authorId)) return post;
      return { ...post, thanks: [...thanks, authorId] };
    }),
  };
}

/** Signalement local : masque le contenu pour moi, tout de suite (§13.8.1). */
export function reportPost(state: CommunityState, postId: string): CommunityState {
  if (state.reported.includes(postId)) return state;
  return {
    ...state,
    reported: [...state.reported, postId],
    posts: state.posts.map((post) => (post.id === postId ? { ...post, hidden: true } : post)),
  };
}

/** Réputation = corrections acceptées (affichée sobrement, jamais classée). */
export function reputationOf(posts: CommunityPost[], authorId: string): number {
  return posts.filter((p) => p.authorId === authorId && p.replyTo && p.accepted).length;
}

// ---------------------------------------------------------------------------
// Défi hebdomadaire par pays (fiche §13.17.11)
// ---------------------------------------------------------------------------

export interface WeekScore {
  /** Lundi de la semaine, `YYYY-MM-DD`. */
  start: string;
  /** Score de la semaine en cours (plafonné par jour). */
  score: number;
  /** Score de la semaine précédente (pour la progression). */
  previous: number;
  target: number;
  /** Jours restants avant lundi prochain. */
  daysLeft: number;
}

function startOfWeek(now: Date): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const shift = (d.getDay() + 6) % 7; // lundi = 0
  d.setDate(d.getDate() - shift);
  return d;
}

function sumWeek(activity: Record<string, number>, start: Date, days: number): number {
  let total = 0;
  for (let i = 0; i < days; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    total += Math.min(DAILY_SCORE_CAP, activity[dayKey(d)] ?? 0);
  }
  return total;
}

/**
 * Score de la semaine à partir de l'activité déjà enregistrée par l'app
 * (`progress.activity`). Aucun nouvel événement à instrumenter : réviser,
 * écouter ou corriger compte pareil, et le plafond quotidien empêche de
 * « farmer » une seule journée.
 */
export function weekScore(activity: Record<string, number>, now: Date = new Date()): WeekScore {
  const start = startOfWeek(now);
  const previousStart = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 7);
  const todayIndex = (now.getDay() + 6) % 7;
  return {
    start: dayKey(start),
    score: sumWeek(activity, start, 7),
    previous: sumWeek(activity, previousStart, 7),
    target: WEEK_TARGET,
    daysLeft: 6 - todayIndex,
  };
}

/** Contribution publiée pour le tableau des pays (jamais un total de pays). */
export interface ChallengeEntry {
  id: string;
  country: string;
  weekKey: string;
  score: number;
  at: string;
}

export interface CountryRow {
  country: string;
  /** Moyenne des participants — jamais un total (§13.17.11). */
  average: number;
  participants: number;
  /** Progression par rapport à la semaine précédente, en points de moyenne. */
  progress: number;
}

/**
 * Tableau des pays : moyenne des participants, trié par PROGRESSION (pour qu'un
 * petit pays puisse gagner), puis par moyenne. Aucun classement individuel.
 */
export function countryBoard(
  current: ChallengeEntry[],
  previous: ChallengeEntry[],
): CountryRow[] {
  const group = (entries: ChallengeEntry[]): Map<string, { total: number; n: number }> => {
    const map = new Map<string, { total: number; n: number }>();
    for (const entry of entries) {
      if (!isValidCountry(entry.country)) continue;
      const row = map.get(entry.country) ?? { total: 0, n: 0 };
      row.total += Math.max(0, Math.min(WEEK_TARGET, entry.score));
      row.n += 1;
      map.set(entry.country, row);
    }
    return map;
  };
  const now = group(current);
  const before = group(previous);
  return [...now.entries()]
    .map(([country, row]) => {
      const average = Math.round(row.total / row.n);
      const old = before.get(country);
      const oldAverage = old ? Math.round(old.total / old.n) : 0;
      return {
        country,
        average,
        participants: row.n,
        progress: average - oldAverage,
      };
    })
    .sort((a, b) => b.progress - a.progress || b.average - a.average);
}

/** Clé de semaine commune (lundi, `YYYY-MM-DD`) : sert d'identifiant de document. */
export function weekKey(now: Date = new Date()): string {
  return dayKey(startOfWeek(now));
}

/** Lundi de la semaine précédente, pour mesurer la progression. */
export function previousWeekKey(start = weekKey()): string {
  const d = new Date(`${start}T12:00:00`);
  d.setDate(d.getDate() - 7);
  return weekKey(d);
}

// ---------------------------------------------------------------------------
// Persistance locale
// ---------------------------------------------------------------------------

export async function loadCommunityState(): Promise<CommunityState> {
  const saved = await storage.get<CommunityState>(KEYS.communityHub, emptyCommunity());
  if (!saved || typeof saved !== 'object') return emptyCommunity();
  return {
    profile: saved.profile && typeof saved.profile.id === 'string' ? saved.profile : null,
    posts: Array.isArray(saved.posts) ? saved.posts : [],
    reported: Array.isArray(saved.reported) ? saved.reported : [],
  };
}

export async function saveCommunityState(state: CommunityState): Promise<void> {
  await storage.set(KEYS.communityHub, state);
}

export function newProfile(input: {
  pseudo: string;
  country: string;
  level?: string;
  now?: string;
}): CommunityProfile {
  return {
    id: randomId('u'),
    pseudo: cleanPseudo(input.pseudo),
    country: input.country,
    level: input.level,
    joinedAt: input.now ?? new Date().toISOString(),
    rulesVersion: RULES_VERSION,
  };
}
