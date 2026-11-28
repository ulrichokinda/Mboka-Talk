// Banque « phrase du jour » (fiche §13.16, rang 2) — 100 % dérivée du contenu
// déjà écrit : aucune phrase anglaise n'est inventée ici.
//
// Chaque entrée vient d'une phrase de leçon (elle-même validée avec le contenu)
// et, quand un piège de `writing.ts` est présent dans la phrase, la note du
// piège est rattachée. Conséquence : corriger une leçon corrige la banque, et
// ajouter une leçon enrichit le stock sans toucher à ce fichier.
//
// Le tri final est **déterministe** (FNV-1a sur l'id) : il alterne les métiers
// d'un jour à l'autre sans `Math.random`, donc la sélection est reproductible
// d'un build à l'autre (et testable).

import type { Lesson } from '../types';
import { LESSONS } from './lessons';
import { WRITING_TASKS } from './writing';
import { normalizeForCompare } from '../lib/writingCheck';

export interface DailyPhrase {
  id: string;
  /** Consigne française : ce qui est demandé, avant toute révélation */
  brief: string;
  /** Réponse modèle en anglais, révélée après enregistrement */
  model: string;
  /** Traduction française du modèle */
  fr: string;
  lessonId: string;
  lessonTitle: string;
  /** Le conseil de la leçon : le piège à éviter (repris tel quel) */
  tip?: string;
  /** Piège de `writing.ts` retrouvé dans la phrase */
  pitfall?: { fix: string; note: string };
}

/** Taille de la banque : 90 phrases = un cycle de trois mois sans répétition. */
export const DAILY_PHRASE_TARGET = 90;

/** Au-delà, la phrase devient pénible à taper sur un téléphone d'entrée de gamme. */
const MAX_MODEL_LENGTH = 90;

interface Trap {
  fix: string;
  note: string;
}

// Pièges du francophone déjà écrits pour l'écrit guidé (§6.2), dédoublonnés.
const TRAPS: Trap[] = WRITING_TASKS.flatMap((task) => task.traps).filter(
  (trap, index, all) => all.findIndex((t) => t.note === trap.note) === index,
);

/** Hachage FNV-1a 32 bits : stable, court, sans dépendance. */
function fnv1a(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

function makePhrase(lesson: Lesson, index: number, en: string, fr: string): DailyPhrase {
  const model = en.trim();
  const normalized = normalizeForCompare(model);
  const trap = TRAPS.find((candidate) => {
    const fix = normalizeForCompare(candidate.fix);
    return fix.length >= 4 && normalized.includes(fix);
  });
  const phrase: DailyPhrase = {
    id: `${lesson.id}#${index}`,
    brief: `Dis en anglais : « ${fr.trim()} »`,
    model,
    fr: fr.trim(),
    lessonId: lesson.id,
    lessonTitle: lesson.title,
  };
  if (lesson.tip) phrase.tip = lesson.tip;
  if (trap) phrase.pitfall = { fix: trap.fix, note: trap.note };
  return phrase;
}

/**
 * Construit la banque en tournant sur les leçons : une phrase par leçon au
 * premier tour, puis la deuxième, etc. On obtient ainsi un échantillon réparti
 * sur tous les métiers plutôt que les cinq phrases de la première leçon.
 */
export function buildDailyPhrases(limit = DAILY_PHRASE_TARGET): DailyPhrase[] {
  const rounds = LESSONS.reduce((max, lesson) => Math.max(max, lesson.phrases.length), 0);
  const seen = new Set<string>();
  const picked: DailyPhrase[] = [];

  for (let index = 0; index < rounds && picked.length < limit; index++) {
    for (const lesson of LESSONS) {
      if (picked.length >= limit) break;
      const phrase = lesson.phrases[index];
      if (!phrase) continue;
      const model = phrase.en.trim();
      if (!model || model.length > MAX_MODEL_LENGTH) continue;
      const key = normalizeForCompare(model);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      picked.push(makePhrase(lesson, index, phrase.en, phrase.fr));
    }
  }

  // Mélange déterministe : les jours voisins changent de métier et de niveau.
  return picked.sort((a, b) => fnv1a(a.id) - fnv1a(b.id) || a.id.localeCompare(b.id));
}

export const DAILY_PHRASES: DailyPhrase[] = buildDailyPhrases();
