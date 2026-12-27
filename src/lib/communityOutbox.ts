// File d'attente HORS CONNEXION de la communauté (fiche §13.10, §13.16 rang 4).
//
// Pourquoi : l'app promet le hors-ligne. Une phrase écrite dans le car ou
// pendant une coupure ne doit pas être perdue. La publication locale reste
// immédiate (l'écran l'affiche) ; l'envoi vers le serveur échoue → on met
// l'écriture en file ; dès que le réseau revient, elle repart toute seule.
//
// Idempotence : la file envoie les identifiants et le contenu déjà présents
// dans l'état local. Un renvoi répété ne crée pas de doublon :
//   • côté salon, la fusion se fait par identifiant (et le Worker refuse les
//     identifiants déjà écrits) ;
//   • côté défi, la ligne du compte est remplacée, jamais cumulée.

import type { ChallengeEntry, CommunityPost } from './community';
import { KEYS, storage } from './storage';

export interface CommunityOutboxEntry {
  /** Identité de l'entrée : `salon:<salonId>` ou `challenge:<weekKey>`. */
  id: string;
  kind: 'salon' | 'challenge';
  salonId?: string;
  posts: CommunityPost[];
  accepted: string[];
  challenge?: ChallengeEntry;
  attempts: number;
  queuedAt: string;
  lastAttemptAt: string | null;
}

export type CommunityOutbox = CommunityOutboxEntry[];

function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

function mergePosts(existing: CommunityPost[], added: CommunityPost[]): CommunityPost[] {
  const byId = new Map(existing.map((p) => [p.id, p]));
  for (const p of added) byId.set(p.id, p);
  return [...byId.values()];
}

/** Met en attente une écriture de salon (fusion par identifiant). */
export function queueSalon(
  outbox: CommunityOutbox,
  salonId: string,
  payload: { posts?: CommunityPost[]; accepted?: string[] },
  now: string,
): CommunityOutbox {
  const posts = payload.posts ?? [];
  const accepted = payload.accepted ?? [];
  if (posts.length === 0 && accepted.length === 0) return outbox;
  const id = `salon:${salonId}`;
  const existing = outbox.find((e) => e.id === id);
  const merged: CommunityOutboxEntry = existing
    ? {
        ...existing,
        posts: mergePosts(existing.posts, posts),
        accepted: unique([...existing.accepted, ...accepted]),
      }
    : {
        id,
        kind: 'salon',
        salonId,
        posts,
        accepted,
        attempts: 0,
        queuedAt: now,
        lastAttemptAt: null,
      };
  return [...outbox.filter((e) => e.id !== id), merged];
}

/** Met en attente une contribution de défi (la plus récente remplace l'ancienne). */
export function queueChallenge(
  outbox: CommunityOutbox,
  entry: ChallengeEntry,
  now: string,
): CommunityOutbox {
  const id = `challenge:${entry.weekKey}`;
  const existing = outbox.find((e) => e.id === id);
  const merged: CommunityOutboxEntry = existing
    ? { ...existing, challenge: entry }
    : {
        id,
        kind: 'challenge',
        posts: [],
        accepted: [],
        challenge: entry,
        attempts: 0,
        queuedAt: now,
        lastAttemptAt: null,
      };
  return [...outbox.filter((e) => e.id !== id), merged];
}

/** Nombre d'éléments en attente d'envoi (pour l'affichage). */
export function pendingCommunity(outbox: CommunityOutbox): number {
  return outbox.reduce(
    (total, e) => total + e.posts.length + e.accepted.length + (e.challenge ? 1 : 0),
    0,
  );
}

/** « 2 éléments en attente d’envoi » — ou chaîne vide. */
export function pendingCommunityLabel(outbox: CommunityOutbox): string {
  const n = pendingCommunity(outbox);
  if (n === 0) return '';
  return `${n} élément${n > 1 ? 's' : ''} en attente d’envoi`;
}

/**
 * Tente d'envoyer toute la file. Une entrée qui échoue reste (avec `attempts`
 * incrémenté) et n'empêche pas les autres d'essayer.
 */
export async function flushCommunityOutbox(
  outbox: CommunityOutbox,
  publish: (entry: CommunityOutboxEntry) => Promise<boolean>,
  now: string,
): Promise<{ outbox: CommunityOutbox; sent: number; remaining: number }> {
  const left: CommunityOutbox = [];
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

export async function loadCommunityOutbox(): Promise<CommunityOutbox> {
  const saved = await storage.get<CommunityOutbox>(KEYS.communityOutbox, []);
  if (!Array.isArray(saved)) return [];
  return saved.filter(
    (e): e is CommunityOutboxEntry =>
      Boolean(e) &&
      typeof e.id === 'string' &&
      (e.kind === 'salon' || e.kind === 'challenge') &&
      Array.isArray(e.posts) &&
      Array.isArray(e.accepted),
  );
}

export async function saveCommunityOutbox(outbox: CommunityOutbox): Promise<void> {
  await storage.set(KEYS.communityOutbox, outbox);
}
