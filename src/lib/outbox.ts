// File d'attente des messages écrits HORS CONNEXION (fiche §13.17.10).
//
// Pourquoi ce module existe : `publishCircle` n'écrit que si le réseau répond.
// Un message tapé dans un taxi, dans un car, ou pendant une coupure doit
// survivre — il reste dans cette petite file locale et repart TOUT SEUL dès que
// la connexion revient (ou au prochain démarrage de l'app).
//
// La file ne contient que des identifiants (messages, membres) : le texte est
// déjà dans le cercle local. Une écriture réussie vide l'entrée ; une écriture
// qui échoue incrémente `attempts` et l'entrée reste. Comme l'envoi vers le
// serveur se fait en `arrayUnion` (fusion), renvoyer deux fois la même chose ne
// crée jamais de doublon.

import { KEYS, storage } from './storage';

export interface OutboxEntry {
  /** Code du cercle concerné. */
  code: string;
  /** Identifiants de messages pas encore confirmés par le serveur. */
  messages: string[];
  /** Identifiants de membres (adhésions) pas encore confirmés. */
  members: string[];
  /** Nombre de tentatives d'envoi ratées — sert à l'affichage et au diagnostic. */
  attempts: number;
  /** Première mise en attente. */
  queuedAt: string;
  /** Dernière tentative, `null` si aucune n'a encore eu lieu. */
  lastAttemptAt: string | null;
}

export type Outbox = OutboxEntry[];

function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

/** Ajoute (ou complète) une entrée pour un cercle : jamais de doublon d'id. */
export function queueEntry(
  outbox: Outbox,
  code: string,
  add: { messages?: string[]; members?: string[] },
  now: string,
): Outbox {
  const existing = outbox.find((entry) => entry.code === code);
  const merged: OutboxEntry = existing
    ? {
        ...existing,
        messages: unique([...existing.messages, ...(add.messages ?? [])]),
        members: unique([...existing.members, ...(add.members ?? [])]),
      }
    : {
        code,
        messages: unique(add.messages ?? []),
        members: unique(add.members ?? []),
        attempts: 0,
        queuedAt: now,
        lastAttemptAt: null,
      };
  return [...outbox.filter((entry) => entry.code !== code), merged];
}

/** Retire l'entrée d'un cercle (envoi réussi, ou cercle quitté). */
export function clearEntry(outbox: Outbox, code: string): Outbox {
  return outbox.filter((entry) => entry.code !== code);
}

/** Nombre d'éléments en attente, pour un cercle ou pour toute la file. */
export function pendingCount(outbox: Outbox, code?: string): number {
  return outbox
    .filter((entry) => code === undefined || entry.code === code)
    .reduce((total, entry) => total + entry.messages.length + entry.members.length, 0);
}

/** « 2 messages et 1 adhésion en attente » — texte prêt à afficher. */
export function pendingLabel(outbox: Outbox, code?: string): string {
  let messages = 0;
  let members = 0;
  for (const entry of outbox) {
    if (code !== undefined && entry.code !== code) continue;
    messages += entry.messages.length;
    members += entry.members.length;
  }
  const parts: string[] = [];
  if (messages > 0) parts.push(`${messages} message${messages > 1 ? 's' : ''}`);
  if (members > 0) parts.push(`${members} adhésion${members > 1 ? 's' : ''}`);
  if (parts.length === 0) return '';
  return `${parts.join(' et ')} en attente d’envoi`;
}

/**
 * Tente d'envoyer toute la file. `publish` renvoie `true` quand le serveur a
 * accepté l'écriture du cercle concerné.
 *
 * Une entrée en échec n'empêche pas les autres d'essayer : deux cercles, ou un
 * cercle supprimé d'un côté, ne doivent pas bloquer la file entière.
 */
export async function flushOutbox(
  outbox: Outbox,
  publish: (entry: OutboxEntry) => Promise<boolean>,
  now: string,
): Promise<{ outbox: Outbox; sent: number; remaining: number }> {
  const left: Outbox = [];
  let sent = 0;
  for (const entry of outbox) {
    let ok: boolean;
    try {
      ok = await publish(entry);
    } catch {
      ok = false;
    }
    if (ok) {
      sent += 1;
      continue;
    }
    left.push({ ...entry, attempts: entry.attempts + 1, lastAttemptAt: now });
  }
  return { outbox: left, sent, remaining: left.length };
}

// ---------------------------------------------------------------------------
// Persistance locale
// ---------------------------------------------------------------------------

export async function loadOutbox(): Promise<Outbox> {
  const saved = await storage.get<Outbox>(KEYS.circleOutbox, []);
  if (!Array.isArray(saved)) return [];
  return saved.filter(
    (entry): entry is OutboxEntry =>
      Boolean(entry) &&
      typeof entry.code === 'string' &&
      Array.isArray(entry.messages) &&
      Array.isArray(entry.members),
  );
}

export async function saveOutbox(outbox: Outbox): Promise<void> {
  await storage.set(KEYS.circleOutbox, outbox);
}
