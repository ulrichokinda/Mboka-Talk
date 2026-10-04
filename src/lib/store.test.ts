import { beforeEach, describe, expect, it } from 'vitest';
import { applyReview, newCard } from './srs';
import { todayKey } from './dates';
import { SONG_BY_ID } from '../data/songs';
import type { ProgressState } from '../types';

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
