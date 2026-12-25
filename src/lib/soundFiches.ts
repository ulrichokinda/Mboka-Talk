// Aides pures du module « Sons difficiles » : chemins audio, options mélangées,
// statut de progression, seuil de validation, message de score, taille lisible.

import type { ProgressState, SoundFocus, SoundQcmQuestion } from '../types';

export type FicheStatus = 'todo' | 'doing' | 'mastered';

/** Statut d'une fiche : non commencée, en cours, maîtrisée. */
export function ficheStatus(progress: ProgressState, ficheId: string): FicheStatus {
  const p = progress.soundFiches?.[ficheId];
  if (p?.status === 'mastered') return 'mastered';
  if (p?.status === 'in-progress') return 'doing';
  // Compatibilité avec l'ancien module : un son déjà validé reste maîtrisé.
  if (progress.soundsCompleted?.[ficheId]) return 'mastered';
  return 'todo';
}

export const FICHE_STATUS_LABEL: Record<FicheStatus, string> = {
  todo: 'Non commencée',
  doing: 'En cours',
  mastered: 'Maîtrisée',
};

/** Tous les chemins audio d'une fiche (mots, paires normales + lentes, phrases). */
export function ficheAudioPaths(fiche: SoundFocus): string[] {
  const paths = new Set<string>();
  for (const w of fiche.words) if (w.audio) paths.add(w.audio);
  for (const p of fiche.pairs) {
    for (const a of [p.audioA, p.audioB, p.audioALent, p.audioBLent]) {
      if (a) paths.add(a);
    }
  }
  for (const s of fiche.shadowing) {
    for (const a of [s.audio, s.audioLent]) if (a) paths.add(a);
  }
  return [...paths];
}

/** Chemins audio de toutes les fiches d'un chapitre (téléchargement par chapitre). */
export function chapterAudioPaths(fiches: SoundFocus[], chapterId: string): string[] {
  const paths = new Set<string>();
  for (const f of fiches) {
    if (f.chapitre !== chapterId) continue;
    for (const p of ficheAudioPaths(f)) paths.add(p);
  }
  return [...paths];
}

/** Options proposées dans un ordre différent à chaque passage. */
export function shuffledOptions(q: SoundQcmQuestion, rng: () => number = Math.random): string[] {
  const opts = [...q.options];
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  return opts;
}

/** Seuil de validation d'une fiche : 80 % du mini-test (4/5). */
export function isFichePassed(correct: number, total: number): boolean {
  if (total <= 0) return false;
  return correct / total >= 0.8;
}

/** Message court selon le score d'un exercice (sur 5 en général). */
export function scoreMessage(correct: number, total: number): string {
  if (total === 0) return '';
  const ratio = correct / total;
  if (ratio === 1) return 'Parfait ! Oreille de britannique.';
  if (ratio >= 0.8) return 'Très bien ! Encore un petit tour.';
  if (ratio >= 0.6) return 'Bien — les erreurs reviennent en révision.';
  return 'Pas grave : réécoute les paires puis recommence.';
}

/** Taille lisible d'un nombre d'octets (Ko / Mo). */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(2)} Mo`;
}
