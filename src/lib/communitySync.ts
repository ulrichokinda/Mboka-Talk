// Communauté générale : synchronisation Firestore, FACULTATIF (§13.6, §13.17.11).
//
// Le fil vit sur l'appareil (src/lib/community.ts) et fonctionne seul : on peut
// écrire, corriger et accepter sans aucun réseau. Ce module n'ajoute que
// l'échange entre téléphones, et seulement si le projet Firebase est configuré.
//
// Deux documents seulement, et aucune écriture destructive :
//   • `communitySalons/{salonId}`  → `posts: CommunityPost[]`  (arrayUnion)
//   • `communityChallenges/{lundi}` → `entries: { [uid]: { country, score, at } }`
//
// Pourquoi une carte `entries` et non un tableau : un tableau accumulerait les
// contributions du MÊME compte à chaque envoi (le score d'un apprenant compte
// une fois, pas dix). Une carte indexée par uid est naturellement idempotente :
// réécrire sa ligne remplace la précédente.
//
// ⚠️ Règles Firestore : firebase/firestore.rules (écriture réservée aux comptes
// authentifiés, lecture ouverte aux comptes authentifiés).

import type { ChallengeEntry, CommunityPost } from './community';
import {
  READ_TIMEOUT_MS,
  WRITE_TIMEOUT_MS,
  loadFirestore,
  withTimeout,
} from './firestoreBridge';

const SALONS = 'communitySalons';
const CHALLENGES = 'communityChallenges';

/** La communauté est-elle utilisable sur cet appareil (comptes anonymes) ? */
export async function isCommunitySyncReady(): Promise<boolean> {
  return (await loadFirestore()) !== null;
}

function asArray(value: unknown): CommunityPost[] {
  return Array.isArray(value) ? (value as CommunityPost[]) : [];
}

function asEntries(value: unknown): ChallengeEntry[] {
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value as Record<string, unknown>)
    .map(([id, raw]) => {
      const row = (raw ?? {}) as Record<string, unknown>;
      if (typeof row.country !== 'string' || typeof row.score !== 'number') return null;
      return {
        id,
        country: row.country,
        weekKey: typeof row.weekKey === 'string' ? row.weekKey : '',
        score: row.score,
        at: typeof row.at === 'string' ? row.at : '',
      } satisfies ChallengeEntry;
    })
    .filter((row): row is ChallengeEntry => row !== null);
}

/** Ce qu'un salon apporte du serveur : les publications et les acceptations. */
export interface SalonRemote {
  posts: CommunityPost[];
  /** Identifiants des corrections acceptées par leur auteur. */
  accepted: string[];
}

function asStrings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

/**
 * Écoute un salon. Renvoie la fonction d'arrêt, ou `null` si la synchronisation
 * n'est pas disponible (l'écran continue alors en local, sans erreur).
 */
export async function subscribeSalon(
  salonId: string,
  onData: (remote: SalonRemote) => void,
): Promise<(() => void) | null> {
  const loaded = await loadFirestore();
  if (!loaded) return null;
  const { fs, db } = loaded;
  return fs.onSnapshot(
    fs.doc(db, SALONS, salonId),
    (snapshot) => {
      const data = snapshot.data() as Record<string, unknown> | undefined;
      if (data) onData({ posts: asArray(data.posts), accepted: asStrings(data.accepted) });
    },
    () => undefined,
  );
}

/**
 * Publie des publications et/ou des acceptations, en fusion. `false` = pas
 * encore passé (hors ligne, droits refusés, réseau lent) : l'appelant réessaiera.
 *
 * Les acceptations voyagent séparément parce qu'`arrayUnion` ne sait pas
 * modifier un élément déjà écrit : une correction ne peut pas être réécrite sur
 * le serveur, mais son identifiant peut y être ajouté une fois acceptée.
 */
export async function publishSalon(
  salonId: string,
  payload: { posts?: CommunityPost[]; accepted?: string[] },
): Promise<boolean> {
  const posts = payload.posts ?? [];
  const accepted = payload.accepted ?? [];
  if (posts.length === 0 && accepted.length === 0) return true;
  const loaded = await loadFirestore();
  if (!loaded) return false;
  const { fs, db } = loaded;
  const body: Record<string, unknown> = { updatedAt: fs.serverTimestamp() };
  if (posts.length > 0) body.posts = fs.arrayUnion(...posts);
  if (accepted.length > 0) body.accepted = fs.arrayUnion(...accepted);
  const write = fs.setDoc(fs.doc(db, SALONS, salonId), body, { merge: true }).then(() => true);
  return (await withTimeout(write, WRITE_TIMEOUT_MS)) === true;
}

/** Lit les contributions d'une semaine (lundi `YYYY-MM-DD`). */
export async function fetchChallenge(week: string): Promise<ChallengeEntry[]> {
  const loaded = await loadFirestore();
  if (!loaded) return [];
  const snapshot = await withTimeout(
    loaded.fs.getDoc(loaded.fs.doc(loaded.db, CHALLENGES, week)),
    READ_TIMEOUT_MS,
  );
  if (!snapshot) return [];
  return asEntries((snapshot.data() as Record<string, unknown> | undefined)?.entries);
}

/**
 * Publie MA contribution de la semaine. Réécrire sa ligne la remplace : le
 * score d'un apprenant compte une fois, jamais en cumul de renvois.
 */
export async function publishChallengeEntry(
  entry: ChallengeEntry,
): Promise<boolean> {
  const loaded = await loadFirestore();
  if (!loaded) return false;
  const { fs, db } = loaded;
  const write = fs
    .setDoc(
      fs.doc(db, CHALLENGES, entry.weekKey),
      { entries: { [entry.id]: { ...entry } }, updatedAt: fs.serverTimestamp() },
      { merge: true },
    )
    .then(() => true);
  return (await withTimeout(write, WRITE_TIMEOUT_MS)) === true;
}
