// Pont Firestore partagé (cercles §13.17.10, communauté générale §13.6).
//
// Une seule connexion pour toutes les fonctions qui parlent au nuage : le SDK
// est chargé à la demande, l'authentification est ANONYME (aucun e-mail, aucun
// numéro), et l'émulateur local est pris en compte quand
// `VITE_FIREBASE_EMULATOR=1`.
//
// Deux pièges appris à l'usage, corrigés ici une fois pour toutes :
//   • un échec n'est PAS mémorisé : ouvrir l'app hors connexion ne doit pas
//     condamner la synchronisation jusqu'au redémarrage ;
//   • chaque écriture a un délai maximal, sinon le SDK garde l'écriture en
//     attente sans jamais la refuser et la file locale ne réessaie plus.

import { firebaseEmulator, loadFirebaseApp, loadFirebaseAuth } from './firebase';

type FirestoreModule = typeof import('firebase/firestore');

export interface FirestoreHandle {
  fs: FirestoreModule;
  db: import('firebase/firestore').Firestore;
}

/** Délai au-delà duquel on considère que le réseau ne répond pas. */
export const WRITE_TIMEOUT_MS = 8000;
export const READ_TIMEOUT_MS = 8000;

/** Résout `null` au lieu de rejeter, et au plus tard après `ms`. */
export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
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

let handle: Promise<FirestoreHandle | null> | null = null;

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
 * Connexion Firestore, tentée une seule fois à la fois. `null` = pas de projet
 * configuré, connexion anonyme désactivée, ou réseau bloqué — l'appel suivant
 * retente (voir la note en tête de fichier).
 */
export async function loadFirestore(): Promise<FirestoreHandle | null> {
  if (!handle) handle = connect();
  const resolved = await handle;
  if (!resolved) handle = null;
  return resolved;
}

/**
 * Jeton d'identité Firebase courant (session anonyme comprise), pour appeler le
 * Worker du socle communauté (server/community-worker.js). `null` si pas de
 * session : l'écriture reste alors en file locale et repartira plus tard.
 */
export async function firebaseIdToken(): Promise<string | null> {
  try {
    const auth = await loadFirebaseAuth();
    if (!auth) return null;
    const authMod = await import('firebase/auth');
    if (!auth.currentUser) await authMod.signInAnonymously(auth);
    return (await withTimeout(auth.currentUser?.getIdToken() ?? Promise.resolve(null), READ_TIMEOUT_MS)) ?? null;
  } catch {
    return null;
  }
}
