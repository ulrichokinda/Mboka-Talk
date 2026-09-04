// Store central Mboka Talk : progression + cartes de révision + réglages.
// Persisté dans IndexedDB à chaque mutation. Abonnement type useSyncExternalStore.

import { useEffect, useReducer } from 'react';
import type { Lesson, ProgressState, SrsCard, Settings } from '../types';
import { KEYS, storage } from './storage';
import { todayKey } from './dates';
import { applyReview, newCard, isDue } from './srs';

export const XP_LESSON = 15;
export const XP_SOUND = 15;
export const XP_OK = 5;
export const XP_AGAIN = 2;
export const XP_FAIL = 1;

const DEFAULT_PROGRESS: ProgressState = {
  xp: 0,
  streak: 0,
  lastActiveDay: '',
  completedLessons: {},
  soundsCompleted: {},
  activity: {},
};

const DEFAULT_SETTINGS: Settings = {
  soundEnabled: true,
  autoPlay: true,
  unlockedPacks: [],
};

class MbokaStore {
  progress: ProgressState = DEFAULT_PROGRESS;
  cards: SrsCard[] = [];
  settings: Settings = DEFAULT_SETTINGS;
  ready = false;
  private listeners = new Set<() => void>();

  subscribe = (cb: () => void): (() => void) => {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  };

  private emit(): void {
    this.listeners.forEach((cb) => cb());
  }

  private async persist(): Promise<void> {
    await Promise.all([
      storage.set(KEYS.progress, this.progress),
      storage.set(KEYS.srs, this.cards),
      storage.set(KEYS.settings, this.settings),
    ]);
  }

  async init(): Promise<void> {
    const [progress, cards, settings] = await Promise.all([
      storage.get<ProgressState>(KEYS.progress, DEFAULT_PROGRESS),
      storage.get<SrsCard[]>(KEYS.srs, []),
      storage.get<Settings>(KEYS.settings, DEFAULT_SETTINGS),
    ]);
    this.progress = { ...DEFAULT_PROGRESS, ...progress };
    this.cards = Array.isArray(cards) ? cards : [];
    this.settings = { ...DEFAULT_SETTINGS, ...settings };
    this.ready = true;
    this.emit();
  }

  // ---- activité / streak ----

  private touchActivity(): void {
    const day = todayKey();
    const p = this.progress;
    let streak = p.streak;
    if (p.lastActiveDay !== day) {
      const yesterday = todayKey(new Date(Date.now() - 86_400_000));
      streak = p.lastActiveDay === yesterday ? p.streak + 1 : 1;
    }
    this.progress = {
      ...p,
      streak,
      lastActiveDay: day,
      activity: { ...p.activity, [day]: (p.activity[day] ?? 0) + 1 },
    };
  }

  /**
   * Marque une leçon comme terminée : XP (leçon + bonus exercices) + création des cartes.
   * Le bonus n'est attribué qu'à la première complétion (pas de « farm » en rejouant).
   */
  async completeLesson(lesson: Lesson, bonusXp = 0): Promise<void> {
    if (!this.progress.completedLessons[lesson.id]) {
      this.touchActivity();
      this.progress = {
        ...this.progress,
        xp: this.progress.xp + XP_LESSON + bonusXp,
        completedLessons: {
          ...this.progress.completedLessons,
          [lesson.id]: new Date().toISOString(),
        },
      };
    }
    // Crée les cartes de vocabulaire + phrases (si pas déjà présentes).
    const existing = new Set(this.cards.map((c) => c.id));
    const newCards: SrsCard[] = [];
    const push = (item: {
      id: string;
      en: string;
      fr: string;
      example?: string;
      exampleFr?: string;
    }) => {
      if (!existing.has(item.id)) {
        const card = newCard(item.id, {
          en: item.en,
          fr: item.fr,
          example: item.example,
          exampleFr: item.exampleFr,
          lessonId: lesson.id,
        });
        newCards.push(card);
        existing.add(item.id);
      }
    };
    lesson.vocab.forEach((v, i) =>
      push({
        id: `vocab:${lesson.id}:${i}`,
        en: v.en,
        fr: v.fr,
        example: v.example,
        exampleFr: v.exampleFr,
      }),
    );
    lesson.phrases.forEach((p, i) => push({ id: `phrase:${lesson.id}:${i}`, en: p.en, fr: p.fr }));
    if (newCards.length > 0) this.cards = [...this.cards, ...newCards];
    await this.persist();
    this.emit();
  }

  /** Note une carte de révision et met à jour XP/streak. */
  async rateCard(cardId: string, grade: 'fail' | 'again' | 'ok'): Promise<void> {
    const idx = this.cards.findIndex((c) => c.id === cardId);
    if (idx === -1) return;
    const updated = applyReview(this.cards[idx], grade);
    this.cards = [...this.cards.slice(0, idx), updated, ...this.cards.slice(idx + 1)];
    this.touchActivity();
    const xp = grade === 'ok' ? XP_OK : grade === 'again' ? XP_AGAIN : XP_FAIL;
    this.progress = { ...this.progress, xp: this.progress.xp + xp };
    await this.persist();
    this.emit();
  }

  /** Marque un focus « sons difficiles » comme travaillé (XP une seule fois). */
  async completeSound(focusId: string): Promise<void> {
    if (this.progress.soundsCompleted[focusId]) return;
    this.touchActivity();
    this.progress = {
      ...this.progress,
      xp: this.progress.xp + XP_SOUND,
      soundsCompleted: {
        ...this.progress.soundsCompleted,
        [focusId]: new Date().toISOString(),
      },
    };
    await this.persist();
    this.emit();
  }

  isSoundDone(focusId: string): boolean {
    return Boolean(this.progress.soundsCompleted[focusId]);
  }

  async unlockPack(packId: string): Promise<void> {
    if (this.settings.unlockedPacks.includes(packId)) return;
    this.settings = { ...this.settings, unlockedPacks: [...this.settings.unlockedPacks, packId] };
    this.touchActivity();
    await this.persist();
    this.emit();
  }

  async setSettings(patch: Partial<Settings>): Promise<void> {
    this.settings = { ...this.settings, ...patch };
    await this.persist();
    this.emit();
  }

  /** Remet tout à zéro (utilisé dans Progression > Réinitialiser). */
  async resetAll(): Promise<void> {
    this.progress = DEFAULT_PROGRESS;
    this.cards = [];
    this.settings = DEFAULT_SETTINGS;
    await Promise.all([
      storage.del(KEYS.progress),
      storage.del(KEYS.srs),
      storage.del(KEYS.settings),
    ]);
    this.emit();
  }

  // ---- requêtes dérivées ----

  isLessonDone(lessonId: string): boolean {
    return Boolean(this.progress.completedLessons[lessonId]);
  }

  isPackUnlocked(packId: string): boolean {
    const pack = LESSON_PACK_OF[packId];
    return !pack?.priceFcfa || this.settings.unlockedPacks.includes(packId);
  }

  /**
   * Une leçon est accessible si son pack est gratuit/débloqué, OU si c'est la
   * première leçon du pack (leçon d'essai gratuite de chaque module payant).
   */
  isLessonUnlocked(lesson: { packId: string; order: number }): boolean {
    if (this.isPackUnlocked(lesson.packId)) return true;
    return lesson.order === 1;
  }

  dueCards(): SrsCard[] {
    const today = todayKey();
    return this.cards.filter((c) => isDue(c, today));
  }

  /** Prochaine leçon suggérée : première leçon non terminée d'un pack débloqué. */
  nextLesson(allLessons: Lesson[]): Lesson | null {
    const ordered = [...allLessons].sort((a, b) => {
      const pa = LESSON_PACK_OF[a.id]?.index ?? 0;
      const pb = LESSON_PACK_OF[b.id]?.index ?? 0;
      return pa !== pb ? pa - pb : a.order - b.order;
    });
    return ordered.find((l) => !this.isLessonDone(l.id) && this.isPackUnlocked(l.packId)) ?? null;
  }
}

// index des packs (évite l'import circulaire avec data/lessons)
export const LESSON_PACK_OF: Record<string, { priceFcfa?: number; index: number }> = {};

export const store = new MbokaStore();

/** Hook de souscription : re-rend le composant à chaque mutation du store. */
export function useMboka(): MbokaStore {
  const [, rerender] = useReducer((x: number) => x + 1, 0);
  useEffect(() => store.subscribe(rerender), []);
  return store;
}

/** Niveau calculé à partir de l'XP (100 XP par niveau). */
export function levelFromXp(xp: number): { level: number; into: number; needed: number } {
  const level = Math.floor(xp / 100) + 1;
  const into = xp % 100;
  return { level, into, needed: 100 };
}
