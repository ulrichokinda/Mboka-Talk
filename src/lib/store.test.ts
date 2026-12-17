import { beforeEach, describe, expect, it } from 'vitest';
// Effet de bord nécessaire : `data/lessons` remplit LESSON_PACK_OF (table des
// prix par pack) — sans lui, `isPackUnlocked` considère tout pack comme gratuit.
import '../data/lessons';
import type { ProgressState, Purchase } from '../types';

// Environnement Node : shim localStorage (même modèle que storage.test.ts)
// pour forcer le repli hors IndexedDB.
class MemoryLocalStorage {
  private m = new Map<string, string>();
  getItem(key: string): string | null {
    return this.m.has(key) ? this.m.get(key)! : null;
  }
  setItem(key: string, value: string): void {
    this.m.set(key, value);
  }
  removeItem(key: string): void {
    this.m.delete(key);
  }
}

Object.defineProperty(globalThis, 'localStorage', {
  value: new MemoryLocalStorage(),
  configurable: true,
  writable: true,
});
Object.defineProperty(globalThis, 'indexedDB', {
  value: undefined,
  configurable: true,
  writable: true,
});

const { store } = await import('./store');

const freshProgress = (): ProgressState => ({
  xp: 0,
  streak: 0,
  lastActiveDay: '',
  completedLessons: {},
  soundsCompleted: {},
  listensCompleted: {},
  writingCompleted: {},
  activity: {},
});

beforeEach(() => {
  store.progress = freshProgress();
  store.cards = [];
  store.settings = { soundEnabled: true, autoPlay: true, unlockedPacks: [], showTranscripts: false };
  store.account = null;
  store.purchases = [];
  store.subscription = null;
});

const purchase = (over: Partial<Purchase> = {}): Purchase => ({
  id: 'tx-1',
  packId: 'abonnement',
  amountFcfa: 1799.99,
  currency: 'XOF',
  status: 'success',
  provider: 'saspay',
  createdAt: new Date().toISOString(),
  via: 'checkout',
  interval: 'month',
  ...over,
});

describe('store — nettoyage des anciennes données du module chansons', () => {
  it('init retire les cartes « song: » et les champs chansons enregistrés', async () => {
    localStorage.setItem(
      'mboka:srs',
      JSON.stringify([
        {
          id: 'song:sg-way-maker',
          kind: 'expression',
          lessonId: 'sg-way-maker',
          en: 'Way Maker — Sinach',
          fr: 'Réécoute et chante « Way Maker »',
          box: 0,
          dueAt: '2026-01-01',
          reviews: 0,
          lapses: 0,
        },
        {
          id: 'vocab:l1:0',
          kind: 'vocab',
          lessonId: 'l1',
          en: 'hello',
          fr: 'bonjour',
          box: 0,
          dueAt: '2026-01-01',
          reviews: 0,
          lapses: 0,
        },
      ]),
    );
    localStorage.setItem(
      'mboka:progress',
      JSON.stringify({ ...freshProgress(), xp: 10, songsCompleted: { 'sg-way-maker': '2026-01-01' } }),
    );
    localStorage.setItem('mboka:settings', JSON.stringify({ ...store.settings, songSpeed: 0.75 }));

    await store.init();

    expect(store.cards.map((c) => c.id)).toEqual(['vocab:l1:0']);
    expect((store.progress as unknown as Record<string, unknown>).songsCompleted).toBeUndefined();
    expect((store.settings as unknown as Record<string, unknown>).songSpeed).toBeUndefined();
  });
});

describe('store — abonnement mensuel & achats (§12)', () => {
  it('un paiement confirmé active l’abonnement et débloque TOUS les packs', async () => {
    await store.addPurchase(purchase());
    expect(store.hasActiveSubscription()).toBe(true);
    expect(store.isPackUnlocked('pack-voyage')).toBe(true);
    expect(store.isPackUnlocked('pro-chauffeur')).toBe(true);
    expect(store.hasPurchased('abonnement')).toBe(true);
    expect(store.purchases).toHaveLength(1);
    // Rejouer le même reçu (idempotence par id) ne crée pas de doublon.
    await store.addPurchase(purchase());
    expect(store.purchases).toHaveLength(1);
  });

  it('un paiement en attente ou échoué n’active rien', async () => {
    await store.addPurchase(purchase({ id: 'tx-p', status: 'pending' }));
    await store.addPurchase(purchase({ id: 'tx-f', status: 'failed' }));
    expect(store.hasActiveSubscription()).toBe(false);
    expect(store.isPackUnlocked('pack-voyage')).toBe(false);
    expect(store.hasPurchased('abonnement')).toBe(false);
    expect(store.purchaseList()).toHaveLength(2);
  });

  it('l’abonnement expire après 30 jours (vérification hors-ligne)', () => {
    const past = new Date(Date.now() - 31 * 86_400_000);
    store.subscription = {
      status: 'active',
      startedAt: past.toISOString(),
      expiresAt: past.toISOString(),
    };
    expect(store.hasActiveSubscription()).toBe(false);
    expect(store.isPackUnlocked('pack-voyage')).toBe(false);
  });

  it('un renouvellement prolonge depuis l’échéance en cours (le mois non consommé compte)', async () => {
    await store.addPurchase(purchase({ id: 'tx-1' }));
    const firstExpiry = store.subscription!.expiresAt;
    // Deuxième paiement le jour même : on part de l’échéance, pas de maintenant.
    await store.addPurchase(purchase({ id: 'tx-2' }));
    expect(new Date(store.subscription!.expiresAt).getTime()).toBe(
      new Date(firstExpiry).getTime() + 30 * 86_400_000,
    );
    expect(store.purchases).toHaveLength(2);
  });

  it('la résiliation coupe l’accès mais conserve les reçus', async () => {
    await store.addPurchase(purchase());
    await store.cancelSubscription();
    expect(store.hasActiveSubscription()).toBe(false);
    expect(store.isPackUnlocked('pack-voyage')).toBe(false);
    expect(store.purchases).toHaveLength(1);
  });

  it('restaure les entitlements depuis les reçus (reconnexion, autre appareil)', async () => {
    store.purchases = [purchase()];
    store.subscription = null;
    store.settings = { ...store.settings, unlockedPacks: [] };
    const added = await store.restoreEntitlements();
    expect(added).toBe(1);
    expect(store.hasActiveSubscription()).toBe(true);
    expect(store.isPackUnlocked('pack-voyage')).toBe(true);
    // Deuxième appel : rien de plus à restaurer.
    expect(await store.restoreEntitlements()).toBe(0);
  });

  it('un reçu ancien de plus de 30 jours ne relance PAS l’abonnement', async () => {
    const old = new Date(Date.now() - 60 * 86_400_000).toISOString();
    store.purchases = [purchase({ createdAt: old })];
    store.subscription = null;
    const added = await store.restoreEntitlements();
    expect(added).toBe(0);
    expect(store.hasActiveSubscription()).toBe(false);
  });

  it('un code d’accès débloque son pack SANS activer l’abonnement', async () => {
    const result = await store.redeemAccessCode('MBOKA-VOYAGE-2026');
    expect(result).toEqual({ status: 'ok', packId: 'pack-voyage' });
    expect(store.isPackUnlocked('pack-voyage')).toBe(true);
    expect(store.isPackUnlocked('pro-chauffeur')).toBe(false);
    expect(store.hasActiveSubscription()).toBe(false);
    const receipt = store.purchases.find((p) => p.via === 'access-code');
    expect(receipt?.packId).toBe('pack-voyage');
    expect(receipt?.amountFcfa).toBe(0);
  });

  it('un code invalide ne débloque rien', async () => {
    const result = await store.redeemAccessCode('CODE-BIDON');
    expect(result).toEqual({ status: 'invalid' });
    expect(store.purchases).toHaveLength(0);
  });

  it('la remise à zéro efface la progression mais CONSERVE le compte et l’abonnement', async () => {
    await store.addPurchase(purchase());
    store.progress = { ...freshProgress(), xp: 250 };
    await store.resetAll();
    expect(store.progress.xp).toBe(0);
    expect(store.purchases).toHaveLength(1);
    expect(store.hasActiveSubscription()).toBe(true);
    // Les packs restent ouverts : on ne re-verrouille pas ce qui a été payé.
    expect(store.isPackUnlocked('pack-voyage')).toBe(true);
  });

  it('le compte est indépendant de la progression', async () => {
    await store.setAccount({
      uid: 'u1',
      email: 'a@b.co',
      provider: 'local',
      createdAt: new Date().toISOString(),
    });
    expect(store.isSignedIn()).toBe(true);
    await store.resetAll();
    expect(store.isSignedIn()).toBe(true);
    await store.setAccount(null);
    expect(store.isSignedIn()).toBe(false);
  });
});
