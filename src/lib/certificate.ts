// Certificat de niveau (fiche §13.17.8, palier V1.5) : un document que
// l'apprenant peut montrer à un employeur, généré **localement** à partir du
// test de niveau déjà existant (§6.3) — aucun backend, aucune donnée envoyée.
//
// Le code de vérification est un **condensé de 8 caractères** des données du
// certificat (niveau, date, score, nom). La page de vérification le recalcule
// à partir du lien : impossible de retoucher un niveau ou une date sans
// invalider le code. Limite assumée et affichée dans l'app : un tiers peut
// *régénérer* un certificat avec l'app, il ne peut pas *maquiller* celui-ci.
// Ce n'est ni une signature d'identité, ni une certification CEFR officielle.

import type { PlacementResult } from '../types';
import { todayKey } from './dates';
import { KEYS, storage } from './storage';

export const CERTIFICATE_CODE_LENGTH = 8;
export const CERTIFICATE_VALID_MONTHS = 12;
export const DEFAULT_CERTIFICATE_NAME = 'Apprenant Mboka Talk';
export const MAX_CERTIFICATE_NAME = 40;

/** Alphabet sans caractères ambigus à l'oral (ni 0/O, ni 1/I/L). */
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const SALT = 'mboka-talk/certificat/v1';

export interface Certificate {
  /** Code court, vérifiable, ex. « K7M2Q9XA » (affiché « K7M2-Q9XA ») */
  id: string;
  level: PlacementResult['level'];
  /** Jour du test, AAAA-MM-JJ (heure locale) */
  date: string;
  score: number;
  asked: number;
  /** Nom affiché : pseudo par défaut, jamais imposé */
  name: string;
}

export type CertificateLevel = PlacementResult['level'];

export type CertificateCheck = 'ok' | 'mismatch' | 'expired' | 'incomplete';

const LEVEL_TITLE: Record<CertificateLevel, string> = {
  a1: 'Débutant',
  a2: 'Élémentaire',
  b1: 'Intermédiaire',
};

const LEVEL_HINT: Record<CertificateLevel, string> = {
  a1: 'Les bases sont là : se présenter, compter, demander son chemin.',
  a2: 'Se débrouille au quotidien : achats, déplacements, petits échanges.',
  b1: 'À l’aise dans les situations courantes, y compris au travail.',
};

export function certificateLevelTitle(level: CertificateLevel): string {
  return LEVEL_TITLE[level];
}

export function certificateLevelHint(level: CertificateLevel): string {
  return LEVEL_HINT[level];
}

/** Jour local d'un ISO (le test renvoie un instant, on certifie un jour). */
export function certificateDay(iso: string): string {
  const day = iso.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : todayKey();
}

/** Nom nettoyé : espaces compactés, longueur bornée, repli sur le pseudo. */
export function certificateName(input: string): string {
  const clean = input.replace(/\s+/g, ' ').trim().slice(0, MAX_CERTIFICATE_NAME).trim();
  return clean.length >= 2 ? clean : DEFAULT_CERTIFICATE_NAME;
}

function fnv1a(input: string, seed = 0x811c9dc5): number {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function baseN(value: number, length: number): string {
  let out = '';
  let rest = value >>> 0;
  for (let i = 0; i < length; i++) {
    out += ALPHABET[rest % ALPHABET.length];
    rest = Math.floor(rest / ALPHABET.length);
  }
  return out;
}

function payload(cert: Omit<Certificate, 'id'>): string {
  return [SALT, cert.level, cert.date, cert.score, cert.asked, cert.name].join('|');
}

/** Code de vérification : deux passes FNV-1a (64 bits) → 8 caractères. */
export function certificateCode(cert: Omit<Certificate, 'id'>): string {
  const data = payload(cert);
  return baseN(fnv1a(`a|${data}`), 4) + baseN(fnv1a(`b|${data}`, 0x01000193), 4);
}

/** Construit le certificat à partir du résultat du test existant. */
export function buildCertificate(
  result: PlacementResult,
  name: string = DEFAULT_CERTIFICATE_NAME,
): Certificate {
  const asked = Math.max(1, Math.round(result.asked));
  const data = {
    level: result.level,
    date: certificateDay(result.date),
    score: Math.min(Math.max(0, Math.round(result.score)), asked),
    asked,
    name: certificateName(name),
  };
  return { ...data, id: certificateCode(data) };
}

/** « K7M2Q9XA » → « K7M2-Q9XA » (lisible et dictable). */
export function formatCertificateCode(code: string): string {
  const clean = normalizeCertificateCode(code);
  return clean.length === CERTIFICATE_CODE_LENGTH
    ? `${clean.slice(0, 4)}-${clean.slice(4)}`
    : clean;
}

export function normalizeCertificateCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function isValidCertificateCode(input: string): boolean {
  return new RegExp(`^[2-9A-HJKMNP-Z]{${CERTIFICATE_CODE_LENGTH}}$`).test(
    normalizeCertificateCode(input),
  );
}

/**
 * Paramètres du lien de vérification. Volontairement courts : `n`iveau,
 * `d`ate, `s`core, `q`uestion posées, `m` (nom). Aucune donnée sensible.
 */
export function certificateParams(cert: Certificate): URLSearchParams {
  const params = new URLSearchParams();
  params.set('n', cert.level);
  params.set('d', cert.date);
  params.set('s', String(cert.score));
  params.set('q', String(cert.asked));
  params.set('m', cert.name);
  return params;
}

/** Base de l'app, utilisable en PWA comme en APK (fichier local). */
export function appBaseUrl(): string {
  if (typeof window === 'undefined') return '';
  const { origin, pathname } = window.location;
  return `${origin}${pathname}`.replace(/index\.html?$/, '');
}

export function certificateVerifyUrl(cert: Certificate): string {
  return `${appBaseUrl()}#/certificat/${cert.id}?${certificateParams(cert).toString()}`;
}

export function certificateExpiry(cert: Pick<Certificate, 'date'>): string {
  const [y, m, d] = cert.date.split('-').map(Number);
  const expiry = new Date(y, m - 1 + CERTIFICATE_VALID_MONTHS, d);
  return todayKey(expiry);
}

export function isCertificateExpired(cert: Pick<Certificate, 'date'>, now = new Date()): boolean {
  return certificateExpiry(cert) < todayKey(now);
}

/** Message de partage WhatsApp (texte + lien vérifiable). */
export function certificateShareMessage(cert: Certificate, verifyUrl = certificateVerifyUrl(cert)): string {
  return (
    `Mon niveau d’anglais estimé sur Mboka Talk : ${cert.level.toUpperCase()} ✅\n` +
    `Certificat vérifiable (code ${formatCertificateCode(cert.id)}) :\n${verifyUrl}`
  );
}

/** Reconstruit un certificat depuis le lien de vérification. */
export function certificateFromParams(
  params: URLSearchParams,
): { certificate: Certificate | null; incomplete: boolean } {
  const level = params.get('n') ?? '';
  const date = params.get('d') ?? '';
  const name = params.get('m') ?? '';
  const score = Number(params.get('s'));
  const asked = Number(params.get('q'));

  const levelOk = level === 'a1' || level === 'a2' || level === 'b1';
  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(date);
  const numbersOk =
    Number.isInteger(score) &&
    Number.isInteger(asked) &&
    asked >= 1 &&
    asked <= 12 &&
    score >= 0 &&
    score <= asked;

  if (!levelOk || !dateOk || !numbersOk || !name) return { certificate: null, incomplete: true };

  const data = { level: level as CertificateLevel, date, score, asked, name: certificateName(name) };
  return { certificate: { ...data, id: certificateCode(data) }, incomplete: false };
}

/**
 * Vérifie un code contre les données du lien. Sans serveur : on recalcule le
 * condensé et on le compare. `expired` reste un certificat valide, périmé.
 */
export function verifyCertificate(
  id: string,
  params: URLSearchParams,
  now = new Date(),
): { status: CertificateCheck; certificate: Certificate | null } {
  const { certificate, incomplete } = certificateFromParams(params);
  if (incomplete || !certificate) return { status: 'incomplete', certificate: null };
  if (normalizeCertificateCode(id) !== certificate.id) {
    return { status: 'mismatch', certificate };
  }
  if (isCertificateExpired(certificate, now)) {
    return { status: 'expired', certificate };
  }
  return { status: 'ok', certificate };
}

export async function loadCertificate(): Promise<Certificate | null> {
  const saved = await storage.get<Certificate | null>(KEYS.certificate, null);
  if (!saved || typeof saved !== 'object' || !saved.id) return null;
  return isValidCertificateCode(saved.id) ? saved : null;
}

export async function saveCertificate(cert: Certificate): Promise<void> {
  await storage.set(KEYS.certificate, cert);
}

/** Le certificat enregistré correspond-il toujours à ce résultat de test ? */
export function certificateMatches(cert: Certificate | null, result: PlacementResult | null): boolean {
  if (!cert || !result) return false;
  const fresh = buildCertificate(result, cert.name);
  return (
    cert.level === fresh.level &&
    cert.date === fresh.date &&
    cert.score === fresh.score &&
    cert.asked === fresh.asked
  );
}

// ---------------------------------------------------------------------------
// Certificat de chapitre (parcours)
//
// Même mécanique que le certificat de niveau — code calculé sur l'appareil,
// vérifiable par recalcul, aucun serveur — avec un autre périmètre : niveau du
// chapitre, unités validées, date. Le paramètre `k=chapter` du lien permet à la
// page de vérification de savoir quel type de certificat elle recalcule.
// ---------------------------------------------------------------------------

export const CHAPTER_CERTIFICATE_SALT = 'mboka-talk/certificat-chapitre/v1';

export const CHAPTER_LEVELS = ['A1', 'A1+', 'A2', 'B1', 'B1+', 'B2', 'C1'] as const;
export type ChapterCertificateLevel = (typeof CHAPTER_LEVELS)[number];

const CHAPTER_LEVEL_TITLE: Record<ChapterCertificateLevel, string> = {
  A1: 'Débutant',
  'A1+': 'Débutant avancé',
  A2: 'Élémentaire',
  B1: 'Intermédiaire',
  'B1+': 'Intermédiaire avancé',
  B2: 'Avancé',
  C1: 'Autonome',
};

export function chapterLevelTitle(level: string): string {
  return CHAPTER_LEVEL_TITLE[level as ChapterCertificateLevel] ?? `Niveau ${level}`;
}

export interface ChapterCertificate {
  id: string;
  chapterId: string;
  chapterTitle: string;
  level: ChapterCertificateLevel;
  unitsDone: number;
  unitsTotal: number;
  /** Jour de validation, AAAA-MM-JJ (heure locale) */
  date: string;
  name: string;
}

export interface ChapterCertificateInput {
  chapterId: string;
  chapterTitle: string;
  level: string;
  unitsDone: number;
  unitsTotal: number;
  /** AAAA-MM-JJ ; par défaut, aujourd'hui (jour local) */
  date?: string;
  name?: string;
}

function chapterPayload(cert: Omit<ChapterCertificate, 'id'>): string {
  return [
    CHAPTER_CERTIFICATE_SALT,
    cert.chapterId,
    cert.chapterTitle,
    cert.level,
    cert.unitsDone,
    cert.unitsTotal,
    cert.date,
    cert.name,
  ].join('|');
}

/** Code 8 caractères, deux passes FNV-1a — même alphabet que le certificat de niveau. */
export function chapterCertificateCode(cert: Omit<ChapterCertificate, 'id'>): string {
  const data = chapterPayload(cert);
  return baseN(fnv1a(`a|${data}`), 4) + baseN(fnv1a(`b|${data}`, 0x01000193), 4);
}

function isChapterLevel(level: string): level is ChapterCertificateLevel {
  return (CHAPTER_LEVELS as readonly string[]).includes(level);
}

/** Construit le certificat d'un chapitre validé (test de passage réussi). */
export function buildChapterCertificate(input: ChapterCertificateInput): ChapterCertificate {
  const unitsTotal = Math.max(1, Math.round(input.unitsTotal));
  const data: Omit<ChapterCertificate, 'id'> = {
    chapterId: input.chapterId,
    chapterTitle: input.chapterTitle.trim(),
    level: isChapterLevel(input.level) ? input.level : 'A1',
    unitsDone: Math.min(Math.max(0, Math.round(input.unitsDone)), unitsTotal),
    unitsTotal,
    date: /^\d{4}-\d{2}-\d{2}$/.test(input.date ?? '') ? (input.date as string) : todayKey(),
    name: certificateName(input.name ?? DEFAULT_CERTIFICATE_NAME),
  };
  return { ...data, id: chapterCertificateCode(data) };
}

export function chapterCertificateExpiry(cert: ChapterCertificate): string {
  return certificateExpiry(cert);
}

export function isChapterCertificateExpired(cert: ChapterCertificate, now = new Date()): boolean {
  return isCertificateExpired(cert, now);
}

/** Le lien porte-t-il un certificat de chapitre ? */
export function isChapterCertificateParams(params: URLSearchParams): boolean {
  return params.get('k') === 'chapter';
}

/** Paramètres du lien : `k=chapter`, chapitre, niveau, unités, date, nom. */
export function chapterCertificateParams(cert: ChapterCertificate): URLSearchParams {
  const params = new URLSearchParams();
  params.set('k', 'chapter');
  params.set('c', cert.chapterId);
  params.set('ti', cert.chapterTitle);
  params.set('n', cert.level);
  params.set('u', String(cert.unitsDone));
  params.set('t', String(cert.unitsTotal));
  params.set('d', cert.date);
  params.set('m', cert.name);
  return params;
}

export function chapterCertificateVerifyUrl(cert: ChapterCertificate): string {
  return `${appBaseUrl()}#/certificat/${cert.id}?${chapterCertificateParams(cert).toString()}`;
}

/** Message de partage WhatsApp (texte + lien vérifiable). */
export function chapterCertificateShareMessage(
  cert: ChapterCertificate,
  verifyUrl = chapterCertificateVerifyUrl(cert),
): string {
  return (
    `Chapitre validé sur Mboka Talk : « ${cert.chapterTitle} » (${cert.level}, ` +
    `${cert.unitsDone}/${cert.unitsTotal} unités) ✅\n` +
    `Certificat vérifiable (code ${formatCertificateCode(cert.id)}) :\n${verifyUrl}`
  );
}

/** Reconstruit un certificat de chapitre depuis le lien de vérification. */
export function chapterCertificateFromParams(
  params: URLSearchParams,
): { certificate: ChapterCertificate | null; incomplete: boolean } {
  const chapterId = params.get('c') ?? '';
  const chapterTitle = params.get('ti') ?? '';
  const level = params.get('n') ?? '';
  const date = params.get('d') ?? '';
  const name = params.get('m') ?? '';
  const unitsDone = Number(params.get('u'));
  const unitsTotal = Number(params.get('t'));

  const chapterOk = /^[a-z0-9-]{2,20}$/i.test(chapterId);
  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(date);
  const numbersOk =
    Number.isInteger(unitsDone) &&
    Number.isInteger(unitsTotal) &&
    unitsTotal >= 1 &&
    unitsTotal <= 30 &&
    unitsDone >= 0 &&
    unitsDone <= unitsTotal;

  if (!chapterOk || !chapterTitle || !isChapterLevel(level) || !dateOk || !numbersOk || !name) {
    return { certificate: null, incomplete: true };
  }

  const data: Omit<ChapterCertificate, 'id'> = {
    chapterId,
    chapterTitle,
    level,
    unitsDone,
    unitsTotal,
    date,
    name: certificateName(name),
  };
  return { certificate: { ...data, id: chapterCertificateCode(data) }, incomplete: false };
}

/** Vérifie un certificat de chapitre : le code est recalculé depuis le lien. */
export function verifyChapterCertificate(
  id: string,
  params: URLSearchParams,
  now = new Date(),
): { status: CertificateCheck; certificate: ChapterCertificate | null } {
  const { certificate, incomplete } = chapterCertificateFromParams(params);
  if (incomplete || !certificate) return { status: 'incomplete', certificate: null };
  if (normalizeCertificateCode(id) !== certificate.id) return { status: 'mismatch', certificate };
  if (isChapterCertificateExpired(certificate, now)) return { status: 'expired', certificate };
  return { status: 'ok', certificate };
}
