// Stockage local 100% hors-ligne : IndexedDB (avec repli mémoire/localStorage).
// Toute la progression vit sur l'appareil, jamais sur un serveur.

const DB_NAME = 'mboka-talk';
const DB_VERSION = 1;
const STORE = 'kv';

const memory = new Map<string, unknown>();

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbGet(db: IDBDatabase, key: string): Promise<unknown | undefined> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbSet(db: IDBDatabase, key: string, value: unknown): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function idbDel(db: IDBDatabase, key: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

let dbPromise: Promise<IDBDatabase> | null = null;

export const storage = {
  async get<T>(key: string, fallback: T): Promise<T> {
    try {
      if (typeof indexedDB === 'undefined') {
        const raw = localStorage.getItem(`mboka:${key}`);
        return raw === null ? fallback : (JSON.parse(raw) as T);
      }
      dbPromise ??= openDb();
      const db = await dbPromise;
      const value = await idbGet(db, key);
      if (value === undefined) return fallback;
      memory.set(key, value);
      return value as T;
    } catch {
      const cached = memory.get(key);
      if (cached !== undefined) return cached as T;
      try {
        const raw = localStorage.getItem(`mboka:${key}`);
        return raw === null ? fallback : (JSON.parse(raw) as T);
      } catch {
        return fallback;
      }
    }
  },

  async set(key: string, value: unknown): Promise<void> {
    memory.set(key, value);
    try {
      if (typeof indexedDB === 'undefined') {
        localStorage.setItem(`mboka:${key}`, JSON.stringify(value));
        return;
      }
      dbPromise ??= openDb();
      const db = await dbPromise;
      await idbSet(db, key, value);
    } catch {
      try {
        localStorage.setItem(`mboka:${key}`, JSON.stringify(value));
      } catch {
        /* stockage plein ou bloqué : on ignore, la session continue */
      }
    }
  },

  async del(key: string): Promise<void> {
    memory.delete(key);
    try {
      if (typeof indexedDB === 'undefined') {
        localStorage.removeItem(`mboka:${key}`);
        return;
      }
      dbPromise ??= openDb();
      const db = await dbPromise;
      await idbDel(db, key);
    } catch {
      /* ignore */
    }
  },
};

export const KEYS = {
  progress: 'progress',
  srs: 'srs',
  settings: 'settings',
  // Comptes & paiements (fiche §12) : session du compte courant + reçus d'achat.
  account: 'account',
  purchases: 'purchases',
  /** Abonnement mensuel unique (fiche §12.2) */
  subscription: 'subscription',
  /** Comptes locaux de démonstration (utilisés seulement sans Firebase, §12.1) */
  localAccounts: 'localAccounts',
  /** Réponses à la phrase du jour, par date (fiche §13.16, rang 2) */
  dailyPhraseAnswers: 'dailyPhraseAnswers',
  /** Certificat de niveau émis sur l'appareil (fiche §13.17.8) */
  certificate: 'certificate',
  /** Certificats de chapitre conservés (un par chapitre, le dernier émis) */
  chapterCertificates: 'chapterCertificates',
  /** Cercle d'échange de 2 à 5 apprenants (fiche §13.17.10) */
  community: 'community',
  /** Messages écrits hors connexion, à renvoyer au retour du réseau (§13.17.10) */
  circleOutbox: 'circleOutbox',
  /** Communauté générale : profil (pseudo + pays), salons et corrections (§13.6) */
  communityHub: 'communityHub',
  /** Contributions au défi hebdomadaire par pays (§13.17.11) */
  communityChallenge: 'communityChallenge',
  /** Passage du concours de la semaine (10 items imposés, §13.17.11) */
  weeklyContest: 'weeklyContest',
  /** Console de modération : signalements, journal, pseudos masqués (§13.16 rang 5) */
  moderation: 'moderation',
  /** Écritures communauté hors connexion à renvoyer (§13.16 rang 4) */
  communityOutbox: 'communityOutbox',
} as const;
