// Aides pures des conversations guidées (testables sans navigateur) :
// - comparaison de ce que le micro a entendu avec la phrase attendue ;
// - état de réussite d'un scénario (une seule option correcte par étape).

import type { ConversationScenario, ConversationStep } from '../data/conversations';

/** Minuscules, sans ponctuation ni accents, espaces simples. */
export function normalizeSpoken(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * La phrase dite au micro ressemble-t-elle assez à la phrase attendue ?
 * On compare les mots en tenant compte des répétitions : au moins 75 % des
 * mots attendus doivent être entendus. Tolérant aux hésitations du moteur
 * de reconnaissance vocale (il oublie souvent les petits mots).
 */
export function matchSpoken(expected: string, heard: string): boolean {
  const want = normalizeSpoken(expected).split(' ').filter(Boolean);
  const got = normalizeSpoken(heard).split(' ').filter(Boolean);
  if (want.length === 0 || got.length === 0) return false;
  const pool = [...got];
  let found = 0;
  for (const word of want) {
    const at = pool.indexOf(word);
    if (at !== -1) {
      found += 1;
      pool.splice(at, 1);
    }
  }
  return found / want.length >= 0.75;
}

/** Index de l'option correcte d'une étape (ou -1 si la donnée est cassée). */
export function correctOptionIndex(step: ConversationStep): number {
  return step.options.findIndex((o) => o.ok);
}

/** Le scénario est-il bien formé ? (identifiants, une seule bonne réponse) */
export function isScenarioWellFormed(scenario: ConversationScenario): boolean {
  if (!scenario.id || scenario.steps.length === 0) return false;
  return scenario.steps.every(
    (step) => step.options.length >= 2 && correctOptionIndex(step) !== -1 && step.options.filter((o) => o.ok).length === 1,
  );
}
