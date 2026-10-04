// Helpers purs du module chansons (fiche §11) : extraction d'id YouTube,
// ligne active à un instant donné, horloge, identifiants de cartes SRS.
// Aucune dépendance au DOM — testable en Vitest (src/lib/songs.test.ts).

import type { Song, SongLine } from '../types';

/** Vitesses de lecture proposées (ralentir pour comprendre, §11.3). */
export const SONG_SPEEDS = [0.5, 0.75, 1] as const;

/**
 * Vitesse valide la plus proche (0,5/0,75/1) — robuste aux données stockées
 * (réglage mémorisé d'une chanson à l'autre, §11.3).
 */
export function normalizeSongSpeed(value: unknown): number {
  const v = typeof value === 'number' ? value : Number(value);
  return (SONG_SPEEDS as readonly number[]).includes(v) ? v : 1;
}

/** Extrait un id YouTube (11 caractères) d'une url ou d'une saisie brute. */
export function parseYouTubeId(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  // id brut (11 caractères du jeu YouTube : A-Z a-z 0-9 - _)
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
  const patterns = [
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/live\/([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = raw.match(re);
    if (m) return m[1];
  }
  return null;
}

/** URL d'une recherche YouTube dans un onglet externe (repli sans clé API, §11.1). */
export function youtubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

/**
 * Index de la ligne active à l'instant `t` (secondes) : dernière ligne dont
 * l'horodatage est déjà passé. -1 tant que la première ligne n'est pas atteinte.
 */
export function activeLineIndex(lines: { at: number }[], t: number): number {
  let index = -1;
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].at <= t) index = i;
    else break;
  }
  return index;
}

/** Horloge mm:ss (bornée à 0 pour les valeurs négatives/NaN). */
export function formatClock(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Clé de la carte SRS d'ancrage d'une chanson (`song:<id>`, fiche §11.4). */
export function songCardId(songId: string): string {
  return `song:${songId}`;
}

/** Clé de la carte SRS d'une expression de chanson. */
export function songKeywordCardId(songId: string, en: string): string {
  return `song:${songId}:kw:${en}`;
}

/**
 * Lignes clés triées par instant croissant, recollage manuel appliqué (§11.2) :
 * l'override persisté de l'utilisateur remplace l'horodatage d'origine, par
 * texte de ligne (clé stable même si l'ordre des données change).
 */
export function resolveLines(
  song: Song,
  overrides?: Record<string, number> | null,
): SongLine[] {
  const lines = song.lines.map((l) =>
    typeof overrides?.[l.en] === 'number' ? { ...l, at: overrides[l.en] } : l,
  );
  return lines.sort((a, b) => a.at - b.at);
}

/** Lignes triées par instant croissant (robustesse si le contenu bouge). */
export function sortedLines(song: Song): SongLine[] {
  return resolveLines(song);
}
