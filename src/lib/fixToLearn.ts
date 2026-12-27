// Exercices « Corriger pour apprendre » (fiche §13.16 rang 6) : logique pure.
// Aucune publication, aucun réseau : on s'entraîne à repérer l'erreur.

import { FIX_TO_LEARN, type FixToLearnItem } from '../data/fixToLearn';
import { normalizeForCompare } from './writingCheck';

export interface FixAttemptResult {
  ok: boolean;
  /** Correction modèle, toujours montrée. */
  fix: string;
  note: string;
}

/** Vérifie une correction proposée (casse, ponctuation et espaces ignorés). */
export function checkFixAttempt(item: FixToLearnItem, input: string): FixAttemptResult {
  const given = normalizeForCompare(input);
  const accepted = [item.fix, ...(item.alternatives ?? [])].map(normalizeForCompare);
  return { ok: given.length > 0 && accepted.includes(given), fix: item.fix, note: item.note };
}

/** Tirage déterministe de `count` exercices pour un jour donné (répétition évitée). */
export function pickFixExercises(dayKey: string, count = 5, bank: FixToLearnItem[] = FIX_TO_LEARN): FixToLearnItem[] {
  if (bank.length === 0) return [];
  let hash = 0x811c9dc5;
  for (let i = 0; i < dayKey.length; i++) {
    hash ^= dayKey.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  const sorted = [...bank].sort((a, b) => {
    const ha = fnv(`${a.id}:${dayKey}`) ^ hash;
    const hb = fnv(`${b.id}:${dayKey}`) ^ hash;
    return ha - hb || a.id.localeCompare(b.id);
  });
  return sorted.slice(0, Math.min(count, sorted.length));
}

function fnv(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

