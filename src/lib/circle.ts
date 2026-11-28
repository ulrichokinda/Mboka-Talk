// Cercles d'échange entre apprenants (fiche §13.17.10 et §13.17.12 réécrite).
//
// Décision produit : le bot WhatsApp est abandonné (coût Meta), et l'échange
// entre apprenants se fait DANS l'appli, en tout petit comité — 2 à 5 personnes
// qui se connaissent déjà — plutôt qu'un fil public. Ce module contient
// uniquement la logique pure (création, adhésion, messages, fusion) et la
// persistance locale : aucun réseau, donc testable sans Firebase.
//
// Une contrainte structure le modèle : pas de chat public, pas d'annuaire, pas
// de numéro de téléphone, pas de géolocalisation. On rejoint un cercle avec un
// code à 6 caractères, et on n'y entre que si quelqu'un l'a donné.

import { KEYS, storage } from './storage';

/** Un cercle est un petit groupe : deux personnes au minimum, cinq au maximum. */
export const MIN_MEMBERS = 2;
export const MAX_MEMBERS = 5;

/** Longueur maximale d'un message (au-delà, ce n'est plus un échange, c'est un texte). */
export const MAX_MESSAGE = 300;

/** Historique conservé sur l'appareil : les plus anciens messages sortent. */
export const MAX_HISTORY = 200;

export const MAX_CIRCLE_NAME = 30;
export const MAX_MEMBER_NAME = 24;

/**
 * Alphabet du code, sans caractères ambigus : ni 0/O, ni 1/I/L. Le code se
 * dicte au téléphone (« deux, kappa, quatre… ») et se recopie à la main.
 */
export const CIRCLE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

const CODE_LENGTH = 6;
const CODE_PATTERN = /^[2-9A-HJKMNP-Z]{6}$/;

export interface CircleMember {
  id: string;
  name: string;
  joinedAt: string;
}

export interface CircleMessage {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  at: string;
}

export interface Circle {
  code: string;
  name: string;
  createdAt: string;
  members: CircleMember[];
  messages: CircleMessage[];
}

/** État local de la communauté : mon prénom, mon identité de membre, mon cercle. */
export interface CommunityState {
  myName: string;
  myId: string;
  circle: Circle | null;
}

function randomId(prefix: string): string {
  const c = globalThis.crypto;
  if (c?.randomUUID) return `${prefix}_${c.randomUUID()}`;
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

// ---------------------------------------------------------------------------
// Code d'invitation
// ---------------------------------------------------------------------------

/** Nouveau code de cercle (6 caractères non ambigus). */
export function circleCode(random: () => number = Math.random): string {
  let out = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    const index = Math.min(
      CIRCLE_ALPHABET.length - 1,
      Math.floor(random() * CIRCLE_ALPHABET.length),
    );
    out += CIRCLE_ALPHABET[index];
  }
  return out;
}

/** Retire espaces, tirets et minuscules : « kx4-9rt » → « KX49RT ». */
export function normalizeCircleCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** Code complet et sans caractère ambigu ? */
export function isValidCircleCode(input: string): boolean {
  return CODE_PATTERN.test(normalizeCircleCode(input));
}

/** Affichage lisible : « KX49RT » → « KX4-9RT » (plus facile à dicter). */
export function formatCircleCode(code: string): string {
  const c = normalizeCircleCode(code);
  return c.length === CODE_LENGTH ? `${c.slice(0, 3)}-${c.slice(3)}` : c;
}

// ---------------------------------------------------------------------------
// Création et adhésion
// ---------------------------------------------------------------------------

/** Prénom / nom de cercle nettoyé : espaces compactés, longueur bornée. */
export function cleanName(input: string, max = MAX_MEMBER_NAME): string {
  return input.replace(/\s+/g, ' ').trim().slice(0, max);
}

export function createCircle(input: {
  name?: string;
  myName: string;
  now: string;
  code?: string;
  memberId?: string;
}): Circle {
  const myName = cleanName(input.myName) || 'Apprenant';
  const code =
    input.code && isValidCircleCode(input.code)
      ? normalizeCircleCode(input.code)
      : circleCode();
  return {
    code,
    name: cleanName(input.name ?? '', MAX_CIRCLE_NAME) || `Cercle de ${myName}`,
    createdAt: input.now,
    members: [{ id: input.memberId ?? randomId('m'), name: myName, joinedAt: input.now }],
    messages: [],
  };
}

export type JoinFailure = 'full' | 'taken' | 'invalid-name';

/**
 * Ajoute une personne au cercle. Le plafond de 5 est la règle produit : passé
 * ce nombre, ce n'est plus un échange entre pairs mais un groupe à modérer.
 *
 * `memberId` permet de conserver l'identité locale (utile quand on rejoint le
 * même cercle depuis un autre onglet/appareil de test).
 */
export function joinCircle(
  circle: Circle,
  input: { name: string; now: string; memberId?: string },
): { ok: true; circle: Circle; member: CircleMember } | { ok: false; reason: JoinFailure } {
  const name = cleanName(input.name);
  if (!name) return { ok: false, reason: 'invalid-name' };
  if (circle.members.length >= MAX_MEMBERS) return { ok: false, reason: 'full' };
  const duplicate = circle.members.some(
    (m) => m.name.toLowerCase() === name.toLowerCase(),
  );
  if (duplicate) return { ok: false, reason: 'taken' };
  const member: CircleMember = {
    id: input.memberId ?? randomId('m'),
    name,
    joinedAt: input.now,
  };
  return { ok: true, circle: { ...circle, members: [...circle.members, member] }, member };
}

export function circleIsFull(circle: Circle): boolean {
  return circle.members.length >= MAX_MEMBERS;
}

/** « 3/5 apprenants » — le plafond est visible, jamais une surprise. */
export function memberCountLabel(circle: Circle): string {
  return `${circle.members.length}/${MAX_MEMBERS} apprenants`;
}

export function removeMember(circle: Circle, memberId: string): Circle {
  return { ...circle, members: circle.members.filter((m) => m.id !== memberId) };
}

/** Message d'invitation copié par l'utilisateur (aucun envoi automatique). */
export function circleInviteText(circle: Circle): string {
  return `Rejoins mon cercle « ${circle.name} » sur Mboka Talk. Code : ${formatCircleCode(circle.code)} (on est ${circle.members.length}, ${MAX_MEMBERS} max).`;
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

/** Espaces compactés + longueur bornée ; vide si le message est vide. */
export function sanitizeMessage(text: string): string {
  return text.replace(/\s+/g, ' ').trim().slice(0, MAX_MESSAGE);
}

export function createMessage(input: {
  authorId: string;
  authorName: string;
  text: string;
  now: string;
  id?: string;
}): CircleMessage | null {
  const text = sanitizeMessage(input.text);
  if (!text) return null;
  return {
    id: input.id ?? randomId('msg'),
    authorId: input.authorId,
    authorName: input.authorName,
    text,
    at: input.now,
  };
}

function byDate(a: { at: string }, b: { at: string }): number {
  return a.at.localeCompare(b.at);
}

export function appendMessage(circle: Circle, message: CircleMessage): Circle {
  return {
    ...circle,
    messages: [...circle.messages, message].sort(byDate).slice(-MAX_HISTORY),
  };
}

/**
 * Fusionne l'état reçu du nuage dans l'état local : adhésions et messages sont
 * réunis par identifiant (aucun doublon, aucun message perdu), puis l'historique
 * est borné. Sans cette fusion, deux téléphones qui écrivent en même temps
 * s'écraseraient mutuellement.
 */
export function mergeCircle(local: Circle, remote: Circle): Circle {
  const members = [...local.members];
  for (const member of remote.members) {
    if (!members.some((m) => m.id === member.id)) members.push(member);
  }
  const messages = [...local.messages];
  for (const message of remote.messages) {
    if (!messages.some((m) => m.id === message.id)) messages.push(message);
  }
  return {
    ...local,
    name: local.name || remote.name,
    members: members.slice(0, MAX_MEMBERS),
    messages: messages.sort(byDate).slice(-MAX_HISTORY),
  };
}

// ---------------------------------------------------------------------------
// Affichage
// ---------------------------------------------------------------------------

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

function two(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/** Heure courte d'un message : « 14:32 », « hier 14:32 », « 12 nov. ». */
export function messageTimeLabel(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const time = `${two(date.getHours())}:${two(date.getMinutes())}`;
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  if (sameDay) return time;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();
  if (isYesterday) return `hier ${time}`;
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

// ---------------------------------------------------------------------------
// Persistance locale
// ---------------------------------------------------------------------------

export function emptyCommunity(): CommunityState {
  return { myName: '', myId: '', circle: null };
}

export async function loadCommunity(): Promise<CommunityState> {
  const saved = await storage.get<CommunityState>(KEYS.community, emptyCommunity());
  if (!saved || typeof saved !== 'object') return emptyCommunity();
  const circle = saved.circle && isValidCircleCode(saved.circle.code) ? saved.circle : null;
  return {
    myName: typeof saved.myName === 'string' ? saved.myName : '',
    myId: typeof saved.myId === 'string' ? saved.myId : '',
    circle,
  };
}

export async function saveCommunity(state: CommunityState): Promise<void> {
  await storage.set(KEYS.community, state);
}
