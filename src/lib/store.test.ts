import { beforeEach, describe, expect, it } from 'vitest';
import { applyReview, newCard } from './srs';
import { todayKey } from './dates';
import { SONG_BY_ID } from '../data/songs';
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

const { store, XP_SONG } = await import('./store');

const SONG = SONG_BY_ID['sg-way-maker'];
const ANCHOR_ID = 'song:sg-way-maker';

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

describe("store — renforcement SRS à l'échec d'un quiz de chanson (§11.4)", () => {
  it("un échec crée la carte d'ancrage song:<id>, due le jour même", async () => {
    expect(store.cards).toHaveLength(0);
    await store.reinforceSong(SONG);
    const card = store.cards.find((c) => c.id === ANCHOR_ID);
    expect(card).toBeTruthy();
    expect(card?.kind).toBe('expression');
    expect(card?.en).toContain('Way Maker');
    expect(card?.box).toBe(0);
    expect(card?.dueAt).toBe(todayKey());
  });

  it('un échec repasse une carte déjà acquise en boîte 0 (lapses +1, contenu intact)', async () => {
    const base = newCard(ANCHOR_ID, {
      en: 'Way Maker — Sinach',
      fr: 'Réécoute et chante « Way Maker »',
      lessonId: SONG.id,
    });
    const acquired = applyReview(applyReview(base, 'ok'), 'ok'); // boîte 2
    store.cards = [acquired];
    await store.reinforceSong(SONG);
    expect(store.cards).toHaveLength(1);
    const updated = store.cards[0];
    expect(updated.box).toBe(0);
    expect(updated.lapses).toBe(1);
    expect(updated.reviews).toBe(3);
    expect(updated.en).toBe(acquired.en);
    expect(updated.fr).toBe(acquired.fr);
  });

  it('compléter la chanson crée la même carte d\'ancrage (une seule fois, sans échec)', async () => {
    await store.reinforceSong(SONG);
    await store.completeSong(SONG);
    expect(store.cards.filter((c) => c.id === ANCHOR_ID)).toHaveLength(1);
    expect(store.progress.songsCompleted?.[SONG.id]).toBeTruthy();
    expect(store.progress.xp).toBe(XP_SONG);
  });

  it('un échec ne rapporte aucun XP et ne touche pas au streak', async () => {
    await store.reinforceSong(SONG);
    expect(store.progress.xp).toBe(0);
    expect(store.progress.lastActiveDay).toBe('');
  });
});

describe('store — recalage manuel des lignes clés (§11.2)', () => {
  it('mémorise un recollage par texte de ligne, sans écraser les autres chansons', async () => {
    await store.setSongLineAt(SONG.id, 'I worship You, I worship You', 66);
    await store.setSongLineAt(SONG.id, 'Way maker, miracle worker', 112);
    await store.setSongLineAt('sg-peru', 'Peru, Peru', 40);
    expect(store.progress.songLineAt?.[SONG.id]?.['I worship You, I worship You']).toBe(66);
    expect(store.progress.songLineAt?.[SONG.id]?.['Way maker, miracle worker']).toBe(112);
    expect(store.progress.songLineAt?.['sg-peru']?.['Peru, Peru']).toBe(40);
  });

  it('clearSongLineAt supprime les recollages de la chanson seulement', async () => {
    await store.setSongLineAt(SONG.id, 'I worship You, I worship You', 66);
    await store.setSongLineAt('sg-peru', 'Peru, Peru', 40);
    await store.clearSongLineAt(SONG.id);
    expect(store.progress.songLineAt?.[SONG.id]).toBeUndefined();
    expect(store.progress.songLineAt?.['sg-peru']?.['Peru, Peru']).toBe(40);
  });

  it('clearSongLineAt est sans effet si aucun recollage', async () => {
    await store.clearSongLineAt(SONG.id);
    expect(store.progress.songLineAt).toBeUndefined();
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
