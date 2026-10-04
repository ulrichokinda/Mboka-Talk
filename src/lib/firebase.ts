// Initialisation Firebase (fiche §12.1) — chargée PARESSEUSEMENT.
//
// L'app est offline-first : Firebase ne doit jamais peser sur le démarrage ni
// sur quelqu'un qui n'utilise pas de compte. C'est pourquoi :
//   1. la configuration est lue depuis les variables d'env (Vite l'inline au
//      build : absent = `undefined`, donc aucun risque de clé en dur) ;
//   2. le SDK est importé dynamiquement (`import()`), ce qui le place dans un
//      chunk séparé téléchargé SEULEMENT au premier usage d'un compte ;
//   3. si la configuration est absente, `loadFirebaseAuth` renvoie `null` et
//      l'app bascule sur les comptes locaux de démonstration (`src/lib/auth.ts`).
//
// ⚠️ Les clés Firebase web (apiKey, projectId…) sont PUBLIQUES par nature :
// la sécurité vient des règles Firebase, pas du secret. Rien ici ne doit
// contenir de secret serveur (la clé SasPay reste côté backend, §12.2).

export interface FirebaseConfig {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

export const FIREBASE_CONFIG: FirebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

/**
 * Firebase est-il utilisable ? apiKey + authDomain + projectId suffisent à
 * l'authentification par e-mail/mot de passe et par téléphone.
 */
export function isFirebaseConfigured(config: FirebaseConfig = FIREBASE_CONFIG): boolean {
  return Boolean(config.apiKey && config.authDomain && config.projectId);
}

/**
 * Charge le SDK Firebase et renvoie l'instance `Auth`, ou `null` si Firebase
 * n'est pas configuré (repli local) ou si le chargement échoue (hors-ligne,
 * blocage réseau) — jamais d'exception remontée à l'UI.
 */
export async function loadFirebaseAuth(): Promise<import('firebase/auth').Auth | null> {
  if (!isFirebaseConfigured()) return null;
  try {
    const [{ initializeApp, getApps, getApp }, authMod] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
    ]);
    const app = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG as Required<FirebaseConfig>);
    const auth = authMod.getAuth(app);
    // Persistance locale explicite (PWA §12.1) : la session survit au
    // redémarrage et reste disponible hors-ligne.
    try {
      await authMod.setPersistence(auth, authMod.browserLocalPersistence);
    } catch {
      /* navigateur sans IndexedDB : la session reste en mémoire */
    }
    return auth;
  } catch {
    return null;
  }
}
