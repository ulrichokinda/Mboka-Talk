// Correcteur local des missions d'écrit (fiche §6.2) — zéro IA, zéro serveur.
// Il VÉRIFIE des conditions déclarées dans les données (regex), il ne
// « comprend » pas le texte : c'est assumé. La vraie correction pédagogique
// reste la comparaison avec le message modèle, affichée côte à côte.

import type { WritingTask } from '../types';

export interface ChecklistItem {
  key: string;
  label: string;
  ok: boolean;
}

export interface DetectedTrap {
  fix: string;
  note: string;
}

export interface WritingAnalysis {
  checklist: ChecklistItem[];
  allRequiredOk: boolean;
  traps: DetectedTrap[];
  words: number;
}

/** Analyse libre : checklist + pièges + longueur. */
export function analyzeWriting(text: string, task: WritingTask): WritingAnalysis {
  const checklist: ChecklistItem[] = task.required.map((r) => ({
    key: r.key,
    label: r.label,
    ok: r.patterns.some((p) => p.test(text)),
  }));
  const traps: DetectedTrap[] = task.traps
    .filter((t) => t.pattern.test(text))
    .map((t) => ({ fix: t.fix, note: t.note }));
  return {
    checklist,
    allRequiredOk: checklist.every((c) => c.ok),
    traps,
    words: text.trim().split(/\s+/).filter(Boolean).length,
  };
}

/** Normalise pour comparer des fragments / du texte au modèle (sans ponctuation). */
export function normalizeForCompare(text: string): string {
  return text
    .toLowerCase()
    .replace(/\n+/g, ' ')
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface FragmentCheck {
  /** Nombre de fragments bien placés depuis le début */
  correctCount: number;
  /** true si la sélection complète correspond au modèle */
  complete: boolean;
}

/** Vérifie l'ordre des fragments sélectionnés (mission guidée). */
export function checkFragmentOrder(selected: string[], task: WritingTask): FragmentCheck {
  const expected = task.correctOrder;
  let i = 0;
  while (i < selected.length && i < expected.length) {
    if (normalizeForCompare(selected[i]) !== normalizeForCompare(expected[i])) break;
    i++;
  }
  return {
    correctCount: i,
    complete: i === expected.length && selected.length === expected.length,
  };
}

/** Le texte libre couvre-t-il le modèle ? (jaccard grossier sur mots normalisés) */
export function similarityToModel(text: string, task: WritingTask): number {
  const a = new Set(normalizeForCompare(text).split(' ').filter(Boolean));
  const b = new Set(normalizeForCompare(task.model.en).split(' ').filter(Boolean));
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  return inter / new Set([...a, ...b]).size;
}
