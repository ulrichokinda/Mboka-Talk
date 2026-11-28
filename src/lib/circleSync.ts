// Échange entre téléphones (fiche §13.17.10) : Firestore, FACULTATIF.
//
// Le cercle vit sur l'appareil (src/lib/circle.ts). Ce module n'ajoute qu'une
// chose — la synchronisation entre les 2 à 5 téléphones du cercle — et
// uniquement si le projet Firebase est configuré (les mêmes variables d'env que
// les comptes, §12.1).
//
// Trois garde-fous :
//   1. le SDK est importé dynamiquement → aucun poids au démarrage ;
//   2. la connexion est ANONYME (aucun e-mail, aucun numéro) ;
//   3. toutes les écritures sont des fusions (`arrayUnion`) : deux téléphones
//      qui écrivent en même temps ne s'effacent pas, et renvoyer deux fois le
//      même message ne crée pas de doublon.
//
// Deux pièges corrigés ici, appris à l'usage :
//   • un échec de connexion n'est plus mémorisé pour toujours — sans ça, ouvrir
//     l'app hors connexion condamnait la synchronisation jusqu'au redémarrage ;
//   • chaque écriture a un délai maximal. Hors ligne, le SDK Firestore garde
//     l'écriture en attente sans jamais la refuser : sans délai, la file
//     d'attente (src/lib/outbox.ts) resterait bloquée au lieu de réessayer.
//
// ⚠️ Règles Firestore à déployer avec la collection (firebase/firestore.rules).

import type { Circle } from './circle';
import { firebaseEmulator, loadFirebaseApp, loadFirebaseAuth } from './firebase';

const COLLECTION = 'circles';

/** Au-delà, on considère que le réseau ne répond pas et on réessaiera. */
const WRITE_TIMEOUT_MS = 8000;
const READ_TIMEOUT_MS = 8000;

type FirestoreModule = typeof import('firebase/firestore');

interface FirestoreHandle {
  fs: FirestoreModule;
  db: import('firebase/firestore').Firestore;
}

let handle: Promise<FirestoreHandle | null> | null = null;

/** Résout `null` au lieu de rejeter, et au plus tard après `ms`. */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      () => {
        clearTimeout(timer);
        resolve(null);
      },
    );
  });
}

async function connect(): Promise<FirestoreHandle | null> {
  try {
    const app = await loadFirebaseApp();
    if (!app) return null;
    const auth = await loadFirebaseAuth();
    if (!auth) return null;
    const authMod = await import('firebase/auth');
    const emulator = firebaseEmulator();
    if (emulator) {
      // Test local (firebase emulators:start) : jamais utilisé en production.
      try {
        authMod.connectAuthEmulator(auth, `http://${emulator.host}:${emulator.authPort}`, {
          disableWarnings: true,
        });
      } catch {
        /* déjà connecté */
      }
    }
    if (!auth.currentUser) await authMod.signInAnonymously(auth);
    const fs = await import('firebase/firestore');
    const db = fs.getFirestore(app);
    if (emulator) {
      try {
        fs.connectFirestoreEmulator(db, emulator.host, emulator.firestorePort);
      } catch {
        /* déjà connecté */
      }
    }
    return { fs, db };
  } catch {
    return null;
  }
}

/**
 * Charge Firestore une seule fois (et connecte l'appareil anonymement).
 * Renvoie `null` si Firebase n'est pas configuré, si la connexion anonyme est
 * désactivée dans la console, ou si le réseau bloque — MAIS l'échec n'est pas
 * définitif : l'appel suivant retente. C'est ce qui permet à l'échange de
 * repartir tout seul quand la connexion revient.
 */
async function load(): Promise<FirestoreHandle | null> {
  if (!handle) handle = connect();
  const resolved = await handle;
  if (!resolved) handle = null;
  return resolved;
}

/** L'échange entre téléphones est-il utilisable sur cet appareil ? */
export async function isCircleSyncReady(): Promise<boolean> {
  return (await load()) !== null;
}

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

/**
 * Écoute le cercle distant. Renvoie la fonction d'arrêt, ou `null` si la
 * synchronisation n'est pas disponible.
 */
export async function subscribeCircle(
  code: string,
  onCircle: (circle: Circle) => void,
): Promise<(() => void) | null> {
  const loaded = await load();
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
  const loaded = await load();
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
  const loaded = await load();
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
