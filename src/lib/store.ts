// Store central Mboka Talk : progression + cartes de révision + réglages.
// Persisté dans IndexedDB à chaque mutation. Abonnement type useSyncExternalStore.

import { useEffect, useReducer } from 'react';
import type {
  Lesson,
  ListenExercise,
  PlacementResult,
  ProgressState,
  SrsCard,
  Settings,
  SoundFocus,
  WritingTask,
} from '../types';
import { KEYS, storage } from './storage';
import { todayKey } from './dates';
import { applyGrace, DAILY_BONUS_XP } from './daily';
import { applyReview, newCard, isDue } from './srs';
import { GRAMMAR_LEVELS } from '../data/grammar';
import { SOUNDS } from '../data/sounds';

export const XP_LESSON = 15;
export const XP_SOUND = 15;
export const XP_LISTEN = 10;
export const XP_WRITE = 10;
export const XP_PLACEMENT = 15;
export const XP_OK = 5;
export const XP_AGAIN = 2;
export const XP_FAIL = 1;

const DEFAULT_PROGRESS: ProgressState = {
  xp: 0,
  streak: 0,
  lastActiveDay: '',
  completedLessons: {},
  soundsCompleted: {},
  listensCompleted: {},
  writingCompleted: {},
  activity: {},
};

const DEFAULT_SETTINGS: Settings = {
  soundEnabled: true,
  autoPlay: true,
  unlockedPacks: [],
  showTranscripts: false,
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
    // Jour de grâce (fiche §4.2) : au démarrage, si hier est manquant et que la
    // grâce hebdomadaire est disponible, le streak est conservé (jamais vindicatif).
    const grace = applyGrace(this.progress);
    if (
      grace.streak !== this.progress.streak ||
      grace.graceWeek !== this.progress.graceWeek
    ) {
      this.progress = {
        ...this.progress,
        streak: grace.streak,
        graceWeek: grace.graceWeek,
      };
    }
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
      if (p.lastActiveDay === yesterday) {
        streak = p.streak + 1;
      } else if (p.streak === 0) {
        streak = 1;
      } else {
        // Hier manquant : la grâce a déjà été consommée au démarrage (applyGrace
        // a remis le streak à 0 si elle était épuisée) → nouveau départ à 1.
        streak = 1;
      }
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
    // Carte « règle » (fiche §5.5) : une par leçon de grammaire (champ rule).
    if (lesson.rule) {
      push({
        id: `rule:${lesson.id}`,
        en: lesson.rule,
        fr: `Règle — ${lesson.title}`,
      });
    }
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
  async completeSound(focusId: string, card?: { en: string; fr: string }): Promise<void> {
    if (!this.progress.soundsCompleted[focusId]) {
      this.touchActivity();
      this.progress = {
        ...this.progress,
        xp: this.progress.xp + XP_SOUND,
        soundsCompleted: {
          ...this.progress.soundsCompleted,
          [focusId]: new Date().toISOString(),
        },
      };
    }
    // Carte SRS « son » (fiche §5.5) : le focus rejoint la révision long terme.
    if (card && !this.cards.some((c) => c.id === `sound:${focusId}`)) {
      this.cards = [
        ...this.cards,
        newCard(`sound:${focusId}`, { ...card, lessonId: focusId }),
      ];
    }
    await this.persist();
    this.emit();
  }

  /** Ajoute une carte « expression anglaise réelle » si absente (fiche §5.5). */
  async addExpressionCard(expression: {
    id: string;
    en: string;
    fr: string;
  }): Promise<void> {
    const id = `real:${expression.id}`;
    if (this.cards.some((c) => c.id === id)) return;
    this.cards = [...this.cards, newCard(id, { ...expression, lessonId: expression.id })];
    await this.persist();
    this.emit();
  }

  // ---- écoute progressive (fiche §6.1) ----

  /** Marque un dialogue d'écoute comme travaillé (XP une seule fois) + carte SRS. */
  async completeListen(exercise: ListenExercise, _goodRatio = true): Promise<void> {
    void _goodRatio;
    if (!this.progress.listensCompleted[exercise.id]) {
      this.touchActivity();
      this.progress = {
        ...this.progress,
        xp: this.progress.xp + XP_LISTEN,
        listensCompleted: {
          ...this.progress.listensCompleted,
          [exercise.id]: new Date().toISOString(),
        },
      };
    }
    // Carte SRS « listen: » : le dialogue rejoint la révision long terme.
    if (!this.cards.some((c) => c.id === `listen:${exercise.id}`)) {
      this.cards = [
        ...this.cards,
        newCard(`listen:${exercise.id}`, {
          en: exercise.title,
          fr: `Réécoute ce dialogue (${exercise.lines.length} répliques)`,
          lessonId: exercise.id,
        }),
      ];
    }
    await this.persist();
    this.emit();
  }

  /** Ajoute un mot/phrase d'un dialogue (transcription) à la révision. */
  async addListenKeyword(
    dialogueId: string,
    en: string,
    fr: string,
  ): Promise<void> {
    const id = `listen:${dialogueId}:kw:${en}`;
    if (this.cards.some((c) => c.id === id)) return;
    this.cards = [...this.cards, newCard(id, { en, fr, lessonId: dialogueId })];
    await this.persist();
    this.emit();
  }

  // ---- écrit guidé (fiche §6.2) ----

  /** Marque une mission d'écrit comme complétée (XP une seule fois) + carte SRS. */
  async completeWriting(task: WritingTask): Promise<void> {
    if (!this.progress.writingCompleted[task.id]) {
      this.touchActivity();
      this.progress = {
        ...this.progress,
        xp: this.progress.xp + XP_WRITE,
        writingCompleted: {
          ...this.progress.writingCompleted,
          [task.id]: new Date().toISOString(),
        },
      };
    }
    // Carte SRS « write: » : le message modèle devient une phrase de révision.
    if (!this.cards.some((c) => c.id === `write:${task.id}`)) {
      this.cards = [
        ...this.cards,
        newCard(`write:${task.id}`, {
          en: task.model.en,
          fr: task.model.fr,
          lessonId: task.id,
        }),
      ];
    }
    await this.persist();
    this.emit();
  }

  // ---- test de niveau initial (fiche §6.3) ----

  /** Enregistre le résultat du placement (une fois) + XP de bienvenue. */
  async savePlacement(result: PlacementResult): Promise<void> {
    if (this.progress.placement) return;
    this.touchActivity();
    this.progress = {
      ...this.progress,
      xp: this.progress.xp + XP_PLACEMENT,
      placement: result,
    };
    await this.persist();
    this.emit();
  }

  /** L'utilisateur a passé son tour (« Passer » au 1er lancement). */
  async skipPlacement(): Promise<void> {
    if (this.progress.placement || this.progress.placementSkipped) return;
    this.progress = { ...this.progress, placementSkipped: true };
    await this.persist();
    this.emit();
  }

  /**
   * Plan de démarrage suggéré après le placement (fiche §6.3) : quelques
   * leçons du tronc adaptées au niveau + un son + une écoute.
   */
  startPlan(allLessons: Lesson[]): {
    lessons: Lesson[];
    sound?: SoundFocus;
    listen?: { id: string; title: string };
  } {
    const level = this.progress.placement?.level ?? 'a1';
    const count = level === 'b1' ? 1 : level === 'a2' ? 2 : 3;
    const lessons = allLessons
      .filter((l) => l.packId === 'pack-debut' && !this.isLessonDone(l.id))
      .sort((a, b) => a.order - b.order)
      .slice(0, count);
    const sound = SOUNDS.find((s) => !this.isSoundDone(s.id));
    return { lessons, sound };
  }

  // ---- défi quotidien (fiche §4.3) ----

  /** Récompense du défi du jour : +5 XP, une seule fois par jour. */
  async claimDailyBonus(): Promise<boolean> {
    const day = todayKey();
    if (this.progress.dailyDone === day) return false;
    this.touchActivity();
    this.progress = {
      ...this.progress,
      xp: this.progress.xp + DAILY_BONUS_XP,
      dailyDone: day,
    };
    await this.persist();
    this.emit();
    return true;
  }

  // ---- niveaux de grammaire (fiche §5.2) ----

  /** Nombre de leçons terminées d'un niveau. */
  grammarLevelDone(levelId: string): number {
    const level = GRAMMAR_LEVELS.find((l) => l.id === levelId);
    if (!level) return 0;
    return level.lessonIds.filter((id) => this.isLessonDone(id)).length;
  }

  /**
   * Un niveau est accessible si c'est le premier, ou si le précédent est
   * terminé à 80 % (règle de séquençage de la fiche §5.2).
   */
  isGrammarLevelUnlocked(levelIndex: number): boolean {
    if (levelIndex <= 0) return true;
    const prev = GRAMMAR_LEVELS[levelIndex - 1];
    return this.grammarLevelDone(prev.id) >= Math.ceil(prev.lessonIds.length * 0.8);
  }

  isSoundDone(focusId: string): boolean {
    return Boolean(this.progress.soundsCompleted[focusId]);
  }

  isListenDone(exerciseId: string): boolean {
    return Boolean(this.progress.listensCompleted?.[exerciseId]);
  }

  isWritingDone(taskId: string): boolean {
    return Boolean(this.progress.writingCompleted?.[taskId]);
  }

  /** Ajoute de l'XP (quiz, bonus) et marque le jour comme actif (streak). */
  async addXp(amount: number): Promise<void> {
    if (amount <= 0) return;
    this.touchActivity();
    this.progress = { ...this.progress, xp: this.progress.xp + amount };
    await this.persist();
    this.emit();
  }

  /**
   * Enregistre le score du jeu de quiz « verbes modaux ».
   * Retourne true si c'est un nouveau record (meilleur score conservé).
   */
  async recordModalQuizScore(correct: number): Promise<boolean> {
    const best = this.progress.modalQuizBest ?? 0;
    if (correct <= best) return false;
    this.progress = { ...this.progress, modalQuizBest: correct };
    await this.persist();
    this.emit();
    return true;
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
