// Enregistrements vocaux du shadowing : stockés LOCALEMENT (IndexedDB), sur
// le téléphone uniquement. Rien n'est envoyé sur un serveur, aucune analyse IA.

const DB_NAME = 'mboka-talk-recordings';
const STORE = 'clips';

const memory = new Map<string, Blob>();

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function hasIdb(): boolean {
  return typeof indexedDB !== 'undefined';
}

/** Clé stable d'un enregistrement (une prise par phrase et par fiche). */
export function recordingKey(ficheId: string, lineId: string): string {
  return `${ficheId}:${lineId}`;
}

export async function saveRecording(key: string, blob: Blob): Promise<void> {
  memory.set(key, blob);
  if (!hasIdb()) return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    /* stockage local plein ou bloqué : la prise reste en mémoire pour la session */
  }
}

export async function loadRecording(key: string): Promise<Blob | null> {
  if (memory.has(key)) return memory.get(key)!;
  if (!hasIdb()) return null;
  try {
    const db = await openDb();
    const blob = await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
    if (blob) memory.set(key, blob);
    return blob;
  } catch {
    return null;
  }
}

export async function deleteRecording(key: string): Promise<void> {
  memory.delete(key);
  if (!hasIdb()) return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    /* ignore */
  }
}
