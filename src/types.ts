// Types du domaine Mboka Talk

export interface VocabItem {
  en: string;
  fr: string;
  /** Phrase d'exemple en anglais */
  example?: string;
  /** Traduction de l'exemple */
  exampleFr?: string;
}

export interface PhraseItem {
  en: string;
  fr: string;
}

export interface DialogueLine {
  who: 'A' | 'B';
  en: string;
  fr: string;
}

export interface Lesson {
  id: string;
  packId: string;
  order: number;
  title: string;
  /** Durée indicative en minutes */
  durationMin: number;
  /** Objectif pédagogique affiché en début de leçon */
  goal: string;
  /** Mise en situation (français) */
  intro: string;
  vocab: VocabItem[];
  phrases: PhraseItem[];
  dialogue: DialogueLine[];
  /** Étiquettes des deux rôles du dialogue (« Vous » = ta partie à répéter) */
  speakers: { a: string; b: string };
  /** Conseil pratique */
  tip?: string;
}

export interface Pack {
  id: string;
  title: string;
  subtitle: string;
  /** Pack gratuit (premier) ou payant (simulation V1) */
  priceFcfa?: number;
  color: string;
  lessonIds: string[];
  /** Module métier (ex. « Chauffeur ») : regroupé sous les modules professionnels */
  profession?: string;
  /** Fiche d'urgence du module métier : les phrases à connaître absolument */
  emergency?: { en: string; fr: string }[];
}

// ---- Progression utilisateur ----

export interface ProgressState {
  xp: number;
  streak: number;
  lastActiveDay: string; // YYYY-MM-DD
  completedLessons: Record<string, string>; // lessonId -> date ISO
  /** sons difficiles travaillés : focusId -> date ISO */
  soundsCompleted: Record<string, string>;
  /** activité par jour : YYYY-MM-DD -> nombre d'actions */
  activity: Record<string, number>;
}

export type SrsBox = 0 | 1 | 2 | 3 | 4 | 5;

export interface SrsCard {
  /** clé stable : `vocab:<lessonId>:<index>` ou `phrase:<lessonId>:<index>` */
  id: string;
  kind: 'vocab' | 'phrase';
  lessonId: string;
  en: string;
  fr: string;
  example?: string;
  exampleFr?: string;
  box: SrsBox;
  /** date ISO à laquelle la carte redevient due */
  dueAt: string;
  reviews: number;
  lapses: number;
}

export interface ReviewResult {
  card: SrsCard;
  /** 'fail' | 'again' | 'ok' */
  grade: 'fail' | 'again' | 'ok';
}

export interface Settings {
  soundEnabled: boolean;
  autoPlay: boolean;
  unlockedPacks: string[];
}

// ---- Module « Sons difficiles » (discrimination phonétique sans IA) ----

/** Mot d'exemple d'un focus sonore, avec contexte métier éventuel. */
export interface SoundWord {
  en: string;
  fr: string;
  /** Contexte d'usage (ex. « vendeur », « réception ») */
  job?: string;
}

/** Paire minimale : deux mots qui ne diffèrent que par le son travaillé. */
export interface SoundPair {
  id: string;
  a: string;
  b: string;
  /** Ce qui change entre les deux (en français, pour l'oreille) */
  note: string;
  /** Contexte métier d'usage (ex. « vendeur : chip vs cheap ») */
  job?: string;
}

/** Phrase de shadowing : on écoute, puis on répète pour soi-même (sans IA). */
export interface SoundShadowLine {
  /** Optionnel : stable dans l'ordre du focus sinon (index) */
  id?: string;
  en: string;
  fr: string;
  /** Métier lié (étiquette courte) */
  job?: string;
}

/** Un focus sonore = un son (ou une opposition de sons) à travailler. */
export interface SoundFocus {
  id: string;
  title: string;
  /** Ex. « /θ/ vs /s/ » */
  ipa: string;
  /** Difficulté ressentie 1-3 */
  difficulty: 1 | 2 | 3;
  /** Pourquoi c'est dur pour un francophone (Afrique francophone) */
  why: string;
  /** Astuce d'articulation */
  tip: string;
  pairs: SoundPair[];
  words: SoundWord[];
  shadowing: SoundShadowLine[];
  /** Ids des packs métiers où ce son compte le plus (liens croisés) */
  jobs: string[];
}
