// Échange entre téléphones (fiche §13.17.10) : Firestore, FACULTATIF.
//
// Le cercle vit sur l'appareil (src/lib/circle.ts). Ce module n'ajoute qu'une
// chose — la synchronisation entre les 2 à 5 téléphones du cercle — et
// uniquement si le projet Firebase est configuré (les mêmes variables d'env que
// les comptes, §12.1).
//
// La connexion (anonyme, avec émulateur et délais maximaux) est dans
// src/lib/firestoreBridge.ts, partagée avec la communauté générale. Ici, toutes
// les écritures sont des fusions (`arrayUnion`) : deux téléphones qui écrivent
// en même temps ne s'effacent pas, et renvoyer deux fois le même message ne
// crée pas de doublon.
//
// ⚠️ Règles Firestore à déployer avec la collection (firebase/firestore.rules).

import type { Circle } from './circle';
import {
  READ_TIMEOUT_MS,
  WRITE_TIMEOUT_MS,
  loadFirestore,
  withTimeout,
} from './firestoreBridge';

const COLLECTION = 'circles';

function toCircle(code: string, data: Record<string, unknown>): Circle {
  const asArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
  return {
    code,
    name: typeof data.name === 'string' ? data.name : `Cercle ${code}`,
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
    members: asArray(data.members) as Circle['members'],
    messages: asArray(data.messages) as Circle['messages'],
  };
}

/** L'échange entre téléphones est-il utilisable sur cet appareil ? */
export async function isCircleSyncReady(): Promise<boolean> {
  return (await loadFirestore()) !== null;
}

/**
 * Écoute le cercle distant. Renvoie la fonction d'arrêt, ou `null` si la
 * synchronisation n'est pas disponible.
 */
export async function subscribeCircle(
  code: string,
  onCircle: (circle: Circle) => void,
): Promise<(() => void) | null> {
  const loaded = await loadFirestore();
  if (!loaded) return null;
  const { fs, db } = loaded;
  return fs.onSnapshot(
    fs.doc(db, COLLECTION, code),
    (snapshot) => {
      const data = snapshot.data();
      if (data) onCircle(toCircle(code, data as Record<string, unknown>));
    },
    () => undefined,
  );
}

/** Lit un cercle une fois — sert à l'adhésion par code. */
export async function fetchCircle(code: string): Promise<Circle | null> {
  const loaded = await loadFirestore();
  if (!loaded) return null;
  const snapshot = await withTimeout(
    loaded.fs.getDoc(loaded.fs.doc(loaded.db, COLLECTION, code)),
    READ_TIMEOUT_MS,
  );
  if (!snapshot) return null;
  const data = snapshot.data();
  return data ? toCircle(code, data as Record<string, unknown>) : null;
}

/**
 * Publie l'état local du cercle (membres + messages) en fusion. Crée le
 * document au premier envoi, l'enrichit ensuite : aucune écriture destructive.
 *
 * `false` = pas encore passé (hors ligne, droits refusés, réseau lent). Dans ce
 * cas l'appelant met l'écriture en file via src/lib/outbox.ts et réessaiera.
 */
export async function publishCircle(circle: Circle): Promise<boolean> {
  const loaded = await loadFirestore();
  if (!loaded) return false;
  const { fs, db } = loaded;
  const write = fs
    .setDoc(
      fs.doc(db, COLLECTION, circle.code),
      {
        name: circle.name,
        createdAt: circle.createdAt,
        members: fs.arrayUnion(...circle.members),
        messages: fs.arrayUnion(...circle.messages),
        updatedAt: fs.serverTimestamp(),
      },
      { merge: true },
    )
    .then(() => true);
  return (await withTimeout(write, WRITE_TIMEOUT_MS)) === true;
}
