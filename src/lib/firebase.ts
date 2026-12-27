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

/**
 * Mode test local : `VITE_FIREBASE_EMULATOR=1` fait pointer Auth et Firestore
 * vers les émulateurs Firebase (127.0.0.1), avec un faux projet `demo-mboka`.
 * Utile pour essayer l'échange entre deux appareils sans créer de projet.
 * Jamais activé par défaut, jamais présent dans un build de production.
 */
const EMULATOR_ENABLED = import.meta.env.VITE_FIREBASE_EMULATOR === '1';

const FIREBASE_CONFIG: FirebaseConfig = {
  apiKey: EMULATOR_ENABLED ? 'demo-key' : import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: EMULATOR_ENABLED
    ? 'demo-mboka.firebaseapp.com'
    : import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: EMULATOR_ENABLED
    ? import.meta.env.VITE_FIREBASE_PROJECT_ID || 'demo-mboka'
    : import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: EMULATOR_ENABLED ? 'demo-app' : import.meta.env.VITE_FIREBASE_APP_ID,
};

/** Ports des émulateurs Firebase (voir firebase/firebase.json). */
export interface EmulatorConfig {
  host: string;
  authPort: number;
  firestorePort: number;
}

export function firebaseEmulator(): EmulatorConfig | null {
  if (!EMULATOR_ENABLED) return null;
  return { host: '127.0.0.1', authPort: 9099, firestorePort: 8080 };
}

// ---------------------------------------------------------------------------
// App Check (fiche §13.16 rang 1) — FACULTATIF côté client, activé par la clé
// reCAPTCHA v3 (VITE_FIREBASE_APPCHECK_KEY). L'exigence réelle (refus des
// requêtes sans jeton) se règle dans la console Firebase, pas ici.
// ---------------------------------------------------------------------------

const APP_CHECK_KEY = EMULATOR_ENABLED ? '' : (import.meta.env.VITE_FIREBASE_APPCHECK_KEY ?? '');

function appCheckConfigured(): boolean {
  return APP_CHECK_KEY.length > 0;
}

let appCheckReady: Promise<import('firebase/app-check').AppCheck | null> | null = null;

/** Initialise App Check une seule fois (jamais bloquant, jamais d'exception). */
function initAppCheck(
  app: import('firebase/app').FirebaseApp,
): Promise<import('firebase/app-check').AppCheck | null> {
  if (!appCheckConfigured()) return Promise.resolve(null);
  if (!appCheckReady) {
    appCheckReady = (async () => {
      try {
        const appCheckMod = await import('firebase/app-check');
        return appCheckMod.initializeAppCheck(app, {
          provider: new appCheckMod.ReCaptchaV3Provider(APP_CHECK_KEY),
          isTokenAutoRefreshEnabled: true,
        });
      } catch {
        return null;
      }
    })();
  }
  return appCheckReady;
}

/** Jeton App Check courant (en-tête X-Firebase-AppCheck du Worker), ou null. */
export async function loadAppCheckToken(): Promise<string | null> {
  const appCheck = appCheckReady ? await appCheckReady : null;
  if (!appCheck) return null;
  try {
    const mod = await import('firebase/app-check');
    const result = await mod.getToken(appCheck, false);
    return result?.token ?? null;
  } catch {
    return null;
  }
}

/**
 * Firebase est-il utilisable ? apiKey + authDomain + projectId suffisent à
 * l'authentification par e-mail/mot de passe et par téléphone.
 */
export function isFirebaseConfigured(config: FirebaseConfig = FIREBASE_CONFIG): boolean {
  if (EMULATOR_ENABLED) return true;
  return Boolean(config.apiKey && config.authDomain && config.projectId);
}

/**
 * Instance Firebase partagée (Auth, Firestore…), chargée à la demande.
 * `null` si Firebase n'est pas configuré ou si le SDK ne se charge pas.
 */
export async function loadFirebaseApp(): Promise<import('firebase/app').FirebaseApp | null> {
  if (!isFirebaseConfigured()) return null;
  try {
    const { initializeApp, getApps, getApp } = await import('firebase/app');
    return getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG as Required<FirebaseConfig>);
  } catch {
    return null;
  }
}

/**
 * Charge le SDK Firebase et renvoie l'instance `Auth`, ou `null` si Firebase
 * n'est pas configuré (repli local) ou si le chargement échoue (hors-ligne,
 * blocage réseau) — jamais d'exception remontée à l'UI.
 */
export async function loadFirebaseAuth(): Promise<import('firebase/auth').Auth | null> {
  if (!isFirebaseConfigured()) return null;
  try {
    const [app, authMod] = await Promise.all([loadFirebaseApp(), import('firebase/auth')]);
    if (!app) return null;
    await initAppCheck(app);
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
