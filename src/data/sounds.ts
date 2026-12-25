// Module « Sons difficiles » — chargé depuis l'unique fichier de données
// src/data/sounds-fiches.json (21 fiches, toutes remplies).
//
// Pour ajouter une fiche : copier une entrée dans le JSON, remplir les champs
// (accent, astuce, erreur, mots, paires, qcm, test, shadowing) et relancer
// `npm run audio:sons` puis le build. Aucun code à toucher.
//
// Le JSON porte des clés en français (faciles à éditer) ; ce module les
// expose sous la forme typée SoundFocus utilisée par l'application.

import raw from './sounds-fiches.json';
import type {
  SoundFocus,
  SoundGroup,
  SoundQcmQuestion,
  SoundShadowLine,
  SoundWord,
  SoundPair,
} from '../types';

interface RawWord {
  en: string;
  fr: string;
  metier?: string;
  audio: string;
}
interface RawPair {
  id: string;
  a: string;
  b: string;
  note: string;
  metier?: string;
  audioA: string;
  audioB: string;
  audioALent?: string;
  audioBLent?: string;
}
interface RawShadow {
  id?: string;
  en: string;
  fr: string;
  metier?: string;
  audio?: string;
  audioLent?: string;
}
interface RawQcm {
  id: string;
  audio: string;
  options: string[];
  answer: string;
  explication: string;
  metier?: string;
}
interface RawFiche {
  id: string;
  titre: string;
  groupe: SoundGroup;
  niveau: string;
  chapitre: string;
  accent: string;
  ipa: string;
  astuce: string;
  erreur: string;
  mots: RawWord[];
  paires: RawPair[];
  qcm: RawQcm[];
  test: RawQcm[];
  shadowing: RawShadow[];
}
interface SoundsFichesFile {
  version: number;
  accent: string;
  accents: { id: string; label: string; voix: string }[];
  groupes: { id: SoundGroup; label: string }[];
  fiches: RawFiche[];
}

const data = raw as unknown as SoundsFichesFile;

function mapWord(w: RawWord): SoundWord {
  return { en: w.en, fr: w.fr, job: w.metier, audio: w.audio };
}
function mapPair(p: RawPair): SoundPair {
  return {
    id: p.id,
    a: p.a,
    b: p.b,
    note: p.note,
    job: p.metier,
    audioA: p.audioA,
    audioB: p.audioB,
    audioALent: p.audioALent,
    audioBLent: p.audioBLent,
  };
}
function mapShadow(s: RawShadow): SoundShadowLine {
  return {
    id: s.id,
    en: s.en,
    fr: s.fr,
    job: s.metier,
    audio: s.audio,
    audioLent: s.audioLent,
  };
}
function mapQcm(q: RawQcm): SoundQcmQuestion {
  return {
    id: q.id,
    audio: q.audio,
    options: q.options,
    answer: q.answer,
    explication: q.explication,
    metier: q.metier,
  };
}

function mapFiche(f: RawFiche): SoundFocus {
  return {
    id: f.id,
    title: f.titre,
    ipa: f.ipa,
    tip: f.astuce,
    pairs: f.paires.map(mapPair),
    words: f.mots.map(mapWord),
    shadowing: f.shadowing.map(mapShadow),
    group: f.groupe,
    level: f.niveau,
    chapitre: f.chapitre,
    accent: f.accent,
    erreur: f.erreur,
    qcm: f.qcm.map(mapQcm),
    test: f.test.map(mapQcm),
  };
}

/** Toutes les fiches « Sons difficiles ». */
export const SOUNDS: SoundFocus[] = data.fiches.map(mapFiche);

/** Fiches indexées par id (écran fiche). */
export const SOUNDS_BY_ID: Record<string, SoundFocus> = Object.fromEntries(
  SOUNDS.map((f) => [f.id, f]),
);

export const SOUND_GROUPS: { id: SoundGroup; label: string }[] = data.groupes;

export const DEFAULT_ACCENT = data.accent;

/** Libellé d'un accent (ex. « Anglais britannique (RP / standard) »). */
export function accentLabel(accentId: string): string {
  return data.accents.find((a) => a.id === accentId)?.label ?? accentId;
}

/** Fiches attachées à un chapitre du parcours. */
export function soundsForChapter(chapterId: string): SoundFocus[] {
  return SOUNDS.filter((f) => f.chapitre === chapterId);
}
