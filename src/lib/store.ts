// Store central Mboka Talk : progression + cartes de révision + réglages.
// Persisté dans IndexedDB à chaque mutation. Abonnement type useSyncExternalStore.

import { useEffect, useReducer } from 'react';
import type {
  AccountUser,
  Lesson,
  ListenExercise,
  PlacementResult,
  ProgressState,
  Purchase,
  SrsCard,
  Settings,
  SoundFicheProgress,
  SoundFocus,
  Subscription,
  WritingTask,
} from '../types';
import { resolveAccessCode, type AccessCodeResult } from './accessCodes';
import {
  isActiveSubscription,
  subscriptionExpiry,
  startSubscription,
} from './subscription';
import { KEYS, storage } from './storage';
import { todayKey } from './dates';
import { applyGrace, DAILY_BONUS_XP } from './daily';
import { applyReview, newCard, isDue } from './srs';
import { GRAMMAR_LEVELS } from '../data/grammar';
import { SOUNDS } from '../data/sounds';
import {
  recordActivityHour,
  planReminder,
  REMINDER_TEXT,
  chapterReminderText,
  nextMondayTimestamp,
  WEEKLY_CONTEST_TEXT,
} from './reminders';
import { CHAPTERS, chapterForPlacement } from '../data/curriculum';
import { currentChapter, progressUnits, unitDone } from './curriculum';
import type { ChapterCertificate } from './certificate';
import {
  DAILY_NOTIFICATION_ID,
  WEEKLY_NOTIFICATION_ID,
  cancelLocalReminder,
  nativeNotificationsAvailable,
  notificationPermissionGranted,
  requestNotificationPermission,
  scheduleLocalReminder,
} from './notifications';
import { mondayKeyOf, shouldAnnounceWeekly } from './weeklyAnnouncement';
import { setSpeechSpeed } from './speechRate';
import {
  generateReferralCode,
  canEnterReferralCode,
  sponsorRewardDue,
  REFERRAL_PACK_ID,
} from './referrals';
import type { Story } from '../types';

export const XP_LESSON = 15;
export const XP_SOUND = 15;
const XP_LISTEN = 10;
const XP_WRITE = 10;
const XP_PLACEMENT = 15;
const XP_STORY = 12;
export const XP_CONVERSATION = 15;
const XP_OK = 5;
const XP_AGAIN = 2;
const XP_FAIL = 1;

const DEFAULT_PROGRESS: ProgressState = {
  xp: 0,
  streak: 0,
  lastActiveDay: '',
  completedLessons: {},
  soundsCompleted: {},
  listensCompleted: {},
  writingCompleted: {},
  storiesCompleted: {},
  conversationsDone: {},
  soundFiches: {},
  activity: {},
};

const DEFAULT_SETTINGS: Settings = {
  soundEnabled: true,
  autoPlay: true,
  unlockedPacks: [],
  showTranscripts: false,
  // Rappel du lundi actif par défaut : le réglage sert à le couper.
  weeklyReminderEnabled: true,
  speechSpeed: 1,
};

class MbokaStore {
  progress: ProgressState = DEFAULT_PROGRESS;
  cards: SrsCard[] = [];
  settings: Settings = DEFAULT_SETTINGS;
  /** Compte connecté (fiche §12.1) — null en usage anonyme hors-ligne. */
  account: AccountUser | null = null;
  /** Reçus d'achat (fiche §12.3) : servent d'entitlements restaurables. */
  purchases: Purchase[] = [];
  /** Abonnement mensuel unique (fiche §12.2) : source de vérité du déblocage. */
  subscription: Subscription | null = null;
  /** Certificats de chapitre conservés : un par chapitre (le dernier émis). */
  chapterCertificates: ChapterCertificate[] = [];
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
      // Comptes & paiements (fiche §12) : conservés même à la réinitialisation.
      storage.set(KEYS.account, this.account),
      storage.set(KEYS.purchases, this.purchases),
      storage.set(KEYS.subscription, this.subscription),
      storage.set(KEYS.chapterCertificates, this.chapterCertificates),
    ]);
  }

  async init(): Promise<void> {
    const [progress, cards, settings, account, purchases, subscription, certificates] =
      await Promise.all([
        storage.get<ProgressState>(KEYS.progress, DEFAULT_PROGRESS),
        storage.get<SrsCard[]>(KEYS.srs, []),
        storage.get<Settings>(KEYS.settings, DEFAULT_SETTINGS),
        storage.get<AccountUser | null>(KEYS.account, null),
        storage.get<Purchase[]>(KEYS.purchases, []),
        storage.get<Subscription | null>(KEYS.subscription, null),
        storage.get<ChapterCertificate[]>(KEYS.chapterCertificates, []),
      ]);
    this.progress = { ...DEFAULT_PROGRESS, ...progress };
    // Nettoyage des anciennes cartes du module chansons (préfixe « song: »).
    const rawCards = Array.isArray(cards) ? cards : [];
    this.cards = rawCards.filter((c) => !c.id.startsWith('song:'));
    this.settings = { ...DEFAULT_SETTINGS, ...settings };
    let cleanedLegacy = this.cards.length !== rawCards.length;
    for (const key of ['songsCompleted', 'songVideos', 'songLineAt', 'songKaraokeBest']) {
      if (key in this.progress) {
        delete (this.progress as unknown as Record<string, unknown>)[key];
        cleanedLegacy = true;
      }
    }
    for (const key of ['songSpeed', 'songDifficulty']) {
      if (key in this.settings) {
        delete (this.settings as unknown as Record<string, unknown>)[key];
        cleanedLegacy = true;
      }
    }
    if (cleanedLegacy) await this.persist();
    setSpeechSpeed(this.settings.speechSpeed);
    this.account = account ?? null;
    this.purchases = Array.isArray(purchases) ? purchases : [];
    this.subscription = subscription ?? null;
    this.chapterCertificates = Array.isArray(certificates) ? certificates : [];
    // Entitlements (fiche §12.3) : un achat confirmé débloque son pack, même
    // si les réglages ont été perdus ou l'appareil changé.
    this.applyEntitlements();
    // Jour de grâce (fiche §4.2) : au démarrage, si hier est manquant et que la
    // grâce hebdomadaire est disponible, le streak est conservé (jamais vindicatif).
    const grace = applyGrace(this.progress);
    // Record de streak (fiche §7.2) : mis à jour à chaque démarrage.
    const streakBest = Math.max(this.progress.streakBest ?? 0, grace.streak);
    if (
      grace.streak !== this.progress.streak ||
      grace.graceWeek !== this.progress.graceWeek ||
      streakBest !== this.progress.streakBest
    ) {
      this.progress = {
        ...this.progress,
        streak: grace.streak,
        graceWeek: grace.graceWeek,
        streakBest,
      };
    }
    // Code de parrain (fiche §7.3) : généré une fois, n'expire jamais.
    if (!this.progress.referralCode) {
      this.progress = { ...this.progress, referralCode: generateReferralCode() };
    }
    // Rappel intelligent (fiche §7.1) : reprogrammation glissante à chaque ouverture.
    void this.scheduleReminder();
    // Annonce du concours (lundi matin) : reprogrammée à chaque ouverture aussi.
    void this.scheduleWeeklyReminder();
    // Récompense parrain (fiche §7.3) : heuristique locale à 48 h.
    if (sponsorRewardDue(this.progress)) {
      await this.grantSponsorReward();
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
      streakBest: Math.max(p.streakBest ?? 0, streak),
      lastActiveDay: day,
      activity: { ...p.activity, [day]: (p.activity[day] ?? 0) + 1 },
      // Rappel intelligent (§7.1) : on apprend l'heure habituelle de révision.
      activityHour: recordActivityHour(p.activityHour),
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

  // ---- fiches « Sons difficiles » (21 fiches, progression par fiche) ----

  /** Progression enregistrée d'une fiche (undefined = non commencée). */
  soundFicheProgress(ficheId: string): SoundFicheProgress | undefined {
    return this.progress.soundFiches?.[ficheId];
  }

  /**
   * Un exercice de fiche est terminé (QCM, paires, shadowing) : la fiche passe
   * « en cours » et le jour compte comme activité (streak). Aucun XP ici pour
   * éviter la répétition à l'infini : l'XP vient quand la fiche est maîtrisée.
   */
  async recordSoundExercise(
    ficheId: string,
    opts: { kind: 'qcm' | 'shadowing' | 'pairs' | 'test'; score?: number } = { kind: 'pairs' },
  ): Promise<void> {
    const now = new Date().toISOString();
    const prev = this.progress.soundFiches?.[ficheId];
    const next: SoundFicheProgress = prev
      ? { ...prev, lastAt: now }
      : { status: 'in-progress', startedAt: now, lastAt: now };
    if (opts.kind === 'qcm' && opts.score !== undefined) {
      next.bestQcm = Math.max(prev?.bestQcm ?? 0, opts.score);
    }
    this.touchActivity();
    this.progress = {
      ...this.progress,
      soundFiches: { ...(this.progress.soundFiches ?? {}), [ficheId]: next },
    };
    await this.persist();
    this.emit();
  }

  /**
   * Mini-test réussi : la fiche devient « maîtrisée ». XP +15 la première fois
   * (une seule fois par fiche), carte SRS « son », activité du jour (streak).
   * Retourne true si c'est la première maîtrise de la fiche.
   */
  async masterSoundFiche(
    ficheId: string,
    score: number,
    card?: { en: string; fr: string },
  ): Promise<boolean> {
    const now = new Date().toISOString();
    const prev = this.progress.soundFiches?.[ficheId];
    const first = !this.progress.soundsCompleted[ficheId];
    this.touchActivity();
    const next: SoundFicheProgress = {
      ...(prev ?? { startedAt: now, lastAt: now }),
      status: 'mastered',
      lastAt: now,
      masteredAt: now,
      bestTest: Math.max(prev?.bestTest ?? 0, score),
      attempts: (prev?.attempts ?? 0) + 1,
    };
    this.progress = {
      ...this.progress,
      ...(first
        ? {
            xp: this.progress.xp + XP_SOUND,
            soundsCompleted: { ...this.progress.soundsCompleted, [ficheId]: now },
          }
        : {}),
      soundFiches: { ...(this.progress.soundFiches ?? {}), [ficheId]: next },
    };
    // Carte SRS « son » : la fiche rejoint la révision long terme.
    if (card && !this.cards.some((c) => c.id === `sound:${ficheId}`)) {
      this.cards = [
        ...this.cards,
        newCard(`sound:${ficheId}`, { ...card, lessonId: ficheId }),
      ];
    }
    await this.persist();
    this.emit();
    return first;
  }

  /**
   * Mots / paires ratés : ajoutés à la révision espacée (cartes « sounditem: »)
   * pour revenir automatiquement dans les révisions. Idempotent par item.
   */
  async addSoundReviewItems(
    ficheId: string,
    items: { id: string; word: string; fr: string }[],
  ): Promise<number> {
    const existing = new Set(this.cards.map((c) => c.id));
    const added: SrsCard[] = [];
    for (const item of items) {
      const id = `sounditem:${ficheId}:${item.id}`;
      if (existing.has(id)) continue;
      existing.add(id);
      added.push(newCard(id, { en: item.word, fr: item.fr, lessonId: ficheId }));
    }
    if (added.length > 0) {
      this.cards = [...this.cards, ...added];
      await this.persist();
      this.emit();
    }
    return added.length;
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

  // ---- conjugaison (fiche §9) ----

  /** Ajoute (ou met à jour) la carte SRS « conj:<time> » d'une fiche de temps. */
  async addConjugCard(card: { id: string; en: string; fr: string }): Promise<void> {
    const existing = this.cards.find((c) => c.id === card.id);
    if (existing) {
      // Contenu actualisé (règle enrichie) sans toucher à la boîte Leitner.
      if (existing.en === card.en && existing.fr === card.fr) return;
      this.cards = this.cards.map((c) =>
        c.id === card.id ? { ...c, en: card.en, fr: card.fr } : c,
      );
    } else {
      this.cards = [...this.cards, newCard(card.id, { ...card, lessonId: card.id })];
    }
    await this.persist();
    this.emit();
  }

  // ---- histoires courtes (fiche §10) ----

  isStoryDone(storyId: string): boolean {
    return Boolean(this.progress.storiesCompleted?.[storyId]);
  }

  // ---- conversations guidées (parler) ----

  isConversationDone(conversationId: string): boolean {
    return Boolean(this.progress.conversationsDone?.[conversationId]);
  }

  /** Marque une conversation terminée : XP +15 (une seule fois) + jour actif. */
  async completeConversation(conversationId: string): Promise<void> {
    if (this.progress.conversationsDone?.[conversationId]) return;
    this.touchActivity();
    this.progress = {
      ...this.progress,
      xp: this.progress.xp + XP_CONVERSATION,
      conversationsDone: {
        ...(this.progress.conversationsDone ?? {}),
        [conversationId]: new Date().toISOString(),
      },
    };
    await this.persist();
    this.emit();
  }

  /** Marque une histoire comme lue : XP +12 (une fois) + carte SRS d'ancrage. */
  async completeStory(story: Story, goodRatio = true): Promise<void> {
    void goodRatio;
    if (!this.progress.storiesCompleted?.[story.id]) {
      this.touchActivity();
      this.progress = {
        ...this.progress,
        xp: this.progress.xp + XP_STORY,
        storiesCompleted: {
          ...(this.progress.storiesCompleted ?? {}),
          [story.id]: new Date().toISOString(),
        },
      };
    }
    if (!this.cards.some((c) => c.id === `story:${story.id}`)) {
      this.cards = [
        ...this.cards,
        newCard(`story:${story.id}`, {
          en: story.title.en,
          fr: `Relis cette histoire (${story.paragraphs.length} paragraphes)`,
          lessonId: story.id,
        }),
      ];
    }
    await this.persist();
    this.emit();
  }

  /** Ajoute un mot du glossaire d'une histoire à la révision. */
  async addStoryKeyword(storyId: string, en: string, fr: string): Promise<void> {
    const id = `story:${storyId}:kw:${en}`;
    if (this.cards.some((c) => c.id === id)) return;
    this.cards = [...this.cards, newCard(id, { en, fr, lessonId: storyId })];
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

  /**
   * Enregistre le score du quiz « boîte à outils » (10 questions).
   * Retourne true si c'est un nouveau record (meilleur score conservé).
   */
  async recordToolboxQuizScore(correct: number): Promise<boolean> {
    const best = this.progress.toolboxQuizBest ?? 0;
    if (correct <= best) return false;
    this.progress = { ...this.progress, toolboxQuizBest: correct };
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

  // ---- compte & achats (fiche §12) ----

  /** Enregistre (ou efface) le compte connecté. */
  async setAccount(user: AccountUser | null): Promise<void> {
    this.account = user;
    await this.persist();
    this.emit();
  }

  isSignedIn(): boolean {
    return this.account !== null;
  }

  /**
   * Débloque les packs garantis par un CODE D'ACCÈS (fiche §12.5) — idempotent.
   * Le déblocage général n'est plus parcouru ici : il vient de l'abonnement
   * (voir isPackUnlocked).
   */
  private applyEntitlements(): void {
    const coded = this.purchases
      .filter((p) => p.status === 'success' && p.via === 'access-code')
      .map((p) => p.packId);
    const missing = coded.filter((id) => !this.settings.unlockedPacks.includes(id));
    if (!missing.length) return;
    this.settings = { ...this.settings, unlockedPacks: [...this.settings.unlockedPacks, ...missing] };
  }

  // ---- abonnement mensuel unique (fiche §12.2) ----

  /** L'abonnement est-il en cours ? (vérifié hors-ligne, jamais sur réseau) */
  hasActiveSubscription(now = new Date()): boolean {
    return isActiveSubscription(this.subscription, now);
  }

  /** Date d'expiration de l'abonnement, ou null. */
  subscriptionExpiryAt(): string | null {
    return this.hasActiveSubscription() ? this.subscription!.expiresAt : null;
  }

  /**
   * Active ou prolonge l'abonnement à partir d'un encaissement confirmé :
   * on prolonge depuis l'échéance en cours si elle est encore valable (le mois
   * non consommé n'est pas perdu), sinon on repart d'aujourd'hui.
   */
  private applySubscription(paymentId?: string): void {
    const now = new Date();
    const base = this.hasActiveSubscription(now)
      ? this.subscription!.expiresAt
      : now.toISOString();
    this.subscription = { ...startSubscription(new Date(base)), lastPaymentId: paymentId };
  }

  /**
   * Résilie l'abonnement (fin du mois, aucun remboursement — §12.2).
   * Les reçus sont conservés pour une éventuelle réactivation.
   */
  async cancelSubscription(): Promise<void> {
    if (!this.subscription) return;
    this.subscription = { ...this.subscription, status: 'canceled' };
    await this.persist();
    this.emit();
  }

  /**
   * Enregistre un reçu d'encaissement (fiche §12.3). Un paiement confirmé
   * (re)pousse l'abonnement mensuel ; un code d'accès débloque son pack.
   * Idempotent par id de transaction.
   */
  async addPurchase(purchase: Purchase): Promise<void> {
    if (!this.purchases.some((p) => p.id === purchase.id)) {
      this.purchases = [...this.purchases, purchase];
    }
    if (purchase.status === 'success') {
      if (purchase.via === 'access-code') {
        this.applyEntitlements();
      } else {
        this.applySubscription(purchase.id);
      }
      this.touchActivity();
    }
    await this.persist();
    this.emit();
  }

  /** L'utilisateur possède-t-il un reçu confirmé pour ce pack ? */
  hasPurchased(packId: string): boolean {
    return this.purchases.some((p) => p.packId === packId && p.status === 'success');
  }

  /** Reçus triés du plus récent au plus ancien (écran « Mes achats »). */
  purchaseList(): Purchase[] {
    return [...this.purchases].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  /**
   * Restaure les entitlements (fiche §12.3) : rejoue les reçus après une
   * reconnexion ou un changement d'appareil, sans repasser par le paiement.
   * Un reçu d'abonnement encore valable relance l'abonnement.
   * Retourne le nombre d'éléments effectivement restaurés (0 = à jour).
   */
  async restoreEntitlements(): Promise<number> {
    const wasPacks = this.settings.unlockedPacks.length;
    const wasActive = this.hasActiveSubscription();
    this.applyEntitlements();

    if (!this.hasActiveSubscription()) {
      const last = this.purchaseList().find(
        (p) => p.status === 'success' && p.via !== 'access-code',
      );
      // Un reçu dont le mois est encore écoulé garantit l'abonnement.
      if (last && subscriptionExpiry(last.createdAt) > new Date().toISOString()) {
        this.subscription = {
          status: 'active',
          startedAt: last.createdAt,
          expiresAt: subscriptionExpiry(last.createdAt),
          lastPaymentId: last.id,
        };
      }
    }

    const added =
      (this.settings.unlockedPacks.length - wasPacks) + (this.hasActiveSubscription() && !wasActive ? 1 : 0);
    if (added > 0) {
      await this.persist();
      this.emit();
    }
    return added;
  }

  /**
   * Utilise un code d'accès (fiche §12.5) : débloque le pack et écrit un reçu
   * « access-code » pour garder une trace cohérente dans l'historique.
   */
  async redeemAccessCode(input: string): Promise<AccessCodeResult> {
    const result = resolveAccessCode(input);
    if (result.status !== 'ok') return result;
    await this.unlockPack(result.packId);
    await this.addPurchase({
      id: `code_${result.packId}_${Date.now().toString(36)}`,
      packId: result.packId,
      amountFcfa: 0,
      currency: 'XOF',
      status: 'success',
      provider: 'saspay',
      createdAt: new Date().toISOString(),
      verifiedAt: new Date().toISOString(),
      via: 'access-code',
    });
    return result;
  }

  async setSettings(patch: Partial<Settings>): Promise<void> {
    this.settings = { ...this.settings, ...patch };
    // La vitesse de la voix est lue par tts.ts au moment de parler.
    if (patch.speechSpeed !== undefined) setSpeechSpeed(patch.speechSpeed);
    await this.persist();
    this.emit();
  }

  // ---- parrainage WhatsApp (fiche §7.3) ----

  /** Le filleul peut-il saisir un code ? (1re leçon faite, jamais utilisé) */
  canEnterReferralCode(): boolean {
    return canEnterReferralCode(this.progress);
  }

  /**
   * Saisie du code d'un parrain par le filleul : déblocage immédiat du pack
   * Voyage & Entretien pour le filleul (le parrain, lui, est récompensé à
   * J+2 via l'heuristique locale — voir grantSponsorReward).
   */
  async applyReferralCode(input: string): Promise<'ok' | 'invalid' | 'already' | 'locked'> {
    if (this.progress.referralUsed) return 'already';
    if (!this.canEnterReferralCode()) return 'locked';
    const code = input.trim().toUpperCase().replace(/\s/g, '');
    if (!/^[2-9A-HJKMNP-Z]{6}$/.test(code)) return 'invalid';
    if (code === this.progress.referralCode) return 'invalid'; // son propre code
    this.progress = { ...this.progress, referralUsed: code };
    this.settings = {
      ...this.settings,
      unlockedPacks: [...this.settings.unlockedPacks, REFERRAL_PACK_ID],
    };
    this.touchActivity();
    await this.persist();
    this.emit();
    return 'ok';
  }

  /** Enregistre le 1er partage du code (déclenche la récompense parrain à J+2). */
  async markReferralShared(): Promise<void> {
    if (this.progress.referralSharedAt) return;
    this.progress = { ...this.progress, referralSharedAt: new Date().toISOString() };
    await this.persist();
    this.emit();
  }

  /** Récompense parrain : débloque le pack Voyage (appelé par init après 48 h). */
  private async grantSponsorReward(): Promise<void> {
    if (this.progress.referralRewarded) return;
    this.progress = { ...this.progress, referralRewarded: new Date().toISOString() };
    this.settings = {
      ...this.settings,
      unlockedPacks: [...this.settings.unlockedPacks, REFERRAL_PACK_ID],
    };
    await this.persist();
  }

  /** Le partage a-t-il été fait (pour l'UI) ? */
  hasSharedReferral(): boolean {
    return Boolean(this.progress.referralSharedAt);
  }

  /** La récompense parrain a-t-elle été reçue (pour l'UI) ? */
  hasSponsorReward(): boolean {
    return Boolean(this.progress.referralRewarded);
  }

  // ---- mode économie de données (fiche §8.3) ----

  /**
   * Réponse à la proposition du mode lite (détection 2G / saveData) : activé
   * ou refusé, la proposition n'est jamais refaite (fiche §8.3 point 3).
   */
  async answerDataSaverProposal(accept: boolean): Promise<void> {
    this.progress = { ...this.progress, dataSaverProposed: true };
    if (accept) {
      this.settings = { ...this.settings, dataSaver: true };
    }
    await this.persist();
    this.emit();
  }

  // ---- rappel intelligent (fiche §7.1) ----

  /**
   * (Re)planifie la notification locale « demain à l'heure habituelle ».
   * Silencieux si : pas de permission, données insuffisantes, ou API absente.
   * Appelé à chaque ouverture d'app (init) et après accord de permission.
   */
  async scheduleReminder(): Promise<void> {
    if (!this.settings.remindersEnabled) return;
    if (!(await notificationPermissionGranted())) return;
    const plan = planReminder(this.progress, 'granted');
    if (!plan.nextAt) return;
    await scheduleLocalReminder({
      id: DAILY_NOTIFICATION_ID,
      title: 'Mboka Talk',
      body: await this.reminderBody(),
      at: plan.nextAt,
    });
  }

  /**
   * Texte du rappel quotidien, contextualisé avec la position dans le parcours
   * (« 2 unités pour finir le chapitre »). Import dynamique des leçons : évite
   * le cycle data/lessons ↔ store au chargement du module.
   */
  private async reminderBody(): Promise<string> {
    try {
      const { LESSONS_BY_ID } = await import('../data/lessons');
      const isDone = (id: string) => this.isLessonDone(id);
      const startChapterId = this.progress.placement
        ? chapterForPlacement(this.progress.placement.level)
        : undefined;
      const chapter = currentChapter(
        CHAPTERS,
        LESSONS_BY_ID,
        isDone,
        (id) => this.isChapterPassed(id),
        startChapterId,
      );
      const remaining = progressUnits(chapter).filter(
        (u) => !unitDone(u, LESSONS_BY_ID, isDone),
      ).length;
      return chapterReminderText(chapter.title, remaining);
    } catch {
      return REMINDER_TEXT;
    }
  }

  /**
   * Programme l'annonce du nouveau concours : chaque lundi matin.
   * Indépendant du rappel quotidien (l'un peut vivre sans l'autre) ; silencieux
   * sans permission, sans API de trigger, ou si le réglage est coupé.
   */
  async scheduleWeeklyReminder(): Promise<void> {
    if (this.settings.weeklyReminderEnabled === false) return;
    if (!(await notificationPermissionGranted())) return;
    await scheduleLocalReminder({
      id: WEEKLY_NOTIFICATION_ID,
      title: 'Concours de la semaine',
      body: WEEKLY_CONTEST_TEXT,
      at: nextMondayTimestamp(),
    });
  }

  /** L'annonce du concours doit-elle s'afficher à cette ouverture ? */
  shouldShowWeeklyAnnouncement(now = new Date()): boolean {
    return shouldAnnounceWeekly({
      enabled: this.settings.weeklyReminderEnabled,
      seenWeek: this.settings.weeklyAnnouncementSeen,
      now,
    });
  }

  /** Annonce vue (ou « plus tard ») : elle ne revient pas avant lundi prochain. */
  async markWeeklyAnnouncementSeen(now = new Date()): Promise<void> {
    const week = mondayKeyOf(now);
    if (this.settings.weeklyAnnouncementSeen === week) return;
    await this.setSettings({ weeklyAnnouncementSeen: week });
  }

  /**
   * Active ou coupe le rappel du lundi (Réglages). L'activation demande la
   * permission notifications : refusée → le réglage reste coupé.
   */
  async setWeeklyReminder(enabled: boolean): Promise<void> {
    await this.setSettings({ weeklyReminderEnabled: enabled });
    if (!enabled) {
      await cancelLocalReminder(WEEKLY_NOTIFICATION_ID);
      return;
    }
    // Sur le web (PWA), l'annonce dans l'app suffit : aucune permission à demander.
    if (!nativeNotificationsAvailable()) return;
    if (await requestNotificationPermission()) await this.scheduleWeeklyReminder();
  }

  /** Après accord de permission (écran d'incitation ou Réglages). */
  async enableReminders(): Promise<void> {
    let granted = false;
    if (nativeNotificationsAvailable()) {
      granted = await requestNotificationPermission();
    } else {
      try {
        granted = (await Notification.requestPermission()) === 'granted';
      } catch {
        /* pas d'API notifications */
      }
    }
    await this.setSettings({ remindersEnabled: granted, reminderPrompted: true });
    if (granted) {
      await this.scheduleReminder();
      // L'annonce du lundi profite de la permission tout juste accordée.
      await this.scheduleWeeklyReminder();
    }
  }

  /** Désactive le rappel (Réglages) et annule la notification planifiée. */
  async disableReminders(): Promise<void> {
    await this.setSettings({ remindersEnabled: false, reminderPrompted: true });
    await cancelLocalReminder(DAILY_NOTIFICATION_ID);
  }

  /**
   * Remet tout à zéro (utilisé dans Progression > Réinitialiser).
   * Les comptes et les reçus d'achat sont CONSERVÉS (fiche §12.3) : on efface
   * la progression, jamais ce qui a été payé — les entitlements sont réappliqués.
   */
  async resetAll(): Promise<void> {
    this.progress = DEFAULT_PROGRESS;
    this.cards = [];
    this.settings = { ...DEFAULT_SETTINGS, unlockedPacks: [] };
    this.applyEntitlements();
    await Promise.all([
      storage.del(KEYS.progress),
      storage.del(KEYS.srs),
      storage.del(KEYS.settings),
      storage.set(KEYS.settings, this.settings),
    ]);
    this.emit();
  }

  // ---- requêtes dérivées ----

  isLessonDone(lessonId: string): boolean {
    return Boolean(this.progress.completedLessons[lessonId]);
  }

  /**
   * Pack accessible ? Un pack est gratuit ou il suffit d'avoir l'abonnement
   * mensuel actif (fiche §12.2 — plus d'achat pack par pack). Un code d'accès
   * reste accepté pour des raisons historiques/promotionnelles.
   */
  isPackUnlocked(packId: string): boolean {
    const pack = LESSON_PACK_OF[packId];
    if (!pack?.priceFcfa) return true;
    if (this.settings.unlockedPacks.includes(packId)) return true;
    return this.hasActiveSubscription();
  }

  /**
   * Une leçon est accessible si son pack est gratuit/débloqué, OU si c'est la
   * première leçon du pack (leçon d'essai gratuite de chaque module payant).
   */
  isLessonUnlocked(lesson: { packId: string; order: number }): boolean {
    if (this.isPackUnlocked(lesson.packId)) return true;
    return lesson.order === 1;
  }

  // ---- parcours en chapitres (couche ajoutée) ----

  /** Le test de passage de ce chapitre a-t-il été réussi ? */
  isChapterPassed(chapterId: string): boolean {
    return Boolean(this.progress.chaptersPassed?.[chapterId]);
  }

  /** Certificat émis pour ce chapitre (le dernier), ou null. */
  chapterCertificateFor(chapterId: string): ChapterCertificate | null {
    return this.chapterCertificates.find((c) => c.chapterId === chapterId) ?? null;
  }

  /**
   * Conserve le certificat d'un chapitre validé : un seul par chapitre, le
   * dernier émis. Les certificats survivent à une réinitialisation de la
   * progression — c'est une preuve déjà partagée, pas un état de jeu.
   */
  async saveChapterCertificate(certificate: ChapterCertificate): Promise<void> {
    if (
      this.chapterCertificates.some(
        (c) => c.chapterId === certificate.chapterId && c.id === certificate.id,
      )
    ) {
      return;
    }
    this.chapterCertificates = [
      certificate,
      ...this.chapterCertificates.filter((c) => c.chapterId !== certificate.chapterId),
    ].slice(0, 24);
    await this.persist();
    this.emit();
  }

  /** Enregistre la réussite du test de passage — idempotent. */
  async markChapterPassed(chapterId: string): Promise<void> {
    if (this.isChapterPassed(chapterId)) return;
    this.progress = {
      ...this.progress,
      chaptersPassed: {
        ...(this.progress.chaptersPassed ?? {}),
        [chapterId]: new Date().toISOString(),
      },
    };
    this.touchActivity();
    await this.persist();
    this.emit();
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
