// Test de niveau initial (fiche §6.3) : 12 questions max (~4 min), adaptatif.
// 6 questions de calibrage (2 par bloc : écoute, vocabulaire, lecture) ; si
// ≥ 5/6, on pose les 6 difficiles, sinon on s'arrête → A1 assuré. Le résultat
// ORIENTE, ne verrouille rien. Pool : réutilise le contenu existant (sons,
// phrases des leçons, mini-messages) — aucun contenu nouveau séparé.

import type { PlacementQuestion, PlacementResult } from '../types';
import { PLACEMENT_POOL } from '../data/placement';

/** 6 questions de calibrage, mélangées, 2 par bloc (listen/vocab/read). */
export function buildPlacementTest(): PlacementQuestion[] {
  const pick = (kind: PlacementQuestion['kind'], n: number, hard: boolean) =>
    shuffle(PLACEMENT_POOL.filter((q) => q.kind === kind && (q.hard ?? false) === hard)).slice(0, n);

  const calibration = [
    ...pick('listen', 2, false),
    ...pick('vocab', 2, false),
    ...pick('read', 2, false),
  ];
  const advanced = [
    ...pick('listen', 2, true),
    ...pick('vocab', 2, true),
    ...pick('read', 2, true),
  ];
  return [...shuffle(calibration), ...shuffle(advanced)];
}

/** Résultat du test : niveau suggéré + score. */
export function scorePlacement(
  answers: { question: PlacementQuestion; ok: boolean }[],
): PlacementResult {
  const asked = answers.length;
  const score = answers.filter((a) => a.ok).length;
  const calibrationOk = answers.slice(0, 6).filter((a) => a.ok).length;

  let level: PlacementResult['level'] = 'a1';
  if (asked >= 12 && calibrationOk >= 5) {
    // Test complet : le niveau dépend du total.
    level = score >= 9 ? 'b1' : 'a2';
  } else if (calibrationOk >= 4) {
    // Calibrage moyen : A2 possible si le score global suit.
    level = score / Math.max(asked, 1) >= 0.75 ? 'a2' : 'a1';
  }

  return { level, date: new Date().toISOString(), score, asked };
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Libellés du niveau suggéré (affichage). */
export function placementLevelLabel(level: PlacementResult['level']): string {
  return level === 'b1' ? 'B1 — tu peux viser les modules métiers' : level === 'a2' ? 'A2 — le tronc commun te servira vite' : 'A1 — on part de la base, sans pression';
}
