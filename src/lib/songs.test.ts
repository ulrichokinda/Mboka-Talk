import { describe, expect, it } from 'vitest';
import { SONGS, SONG_BY_ID, SONG_GENRES, SONG_GENRE_LABEL } from '../data/songs';
import {
  activeLineIndex,
  formatClock,
  normalizeSongSpeed,
  parseYouTubeId,
  resolveLines,
  songCardId,
  songKeywordCardId,
  sortedLines,
  youtubeSearchUrl,
} from './songs';
import { cardKindOf } from './srs';

describe('chansons — contenu (fiche §11.1/§11.2)', () => {
  it('6 chansons au lancement, 2 par niveau, ids uniques', () => {
    expect(SONGS).toHaveLength(6);
    const ids = SONGS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const level of ['a1', 'a2', 'b1'] as const) {
      expect(SONGS.filter((s) => s.level === level)).toHaveLength(2);
    }
    for (const s of SONGS) expect(SONG_BY_ID[s.id]).toBe(s);
  });

  it('les 4 genres sont représentés et étiquetés', () => {
    for (const genre of SONG_GENRES) {
      expect(SONGS.some((s) => s.genre === genre), genre).toBe(true);
      expect(SONG_GENRE_LABEL[genre].length, genre).toBeGreaterThan(2);
    }
    expect(new Set(SONGS.map((s) => s.genre)).size).toBe(SONG_GENRES.length);
  });

  it('chaque chanson est attribuée (titre + artiste) — jamais de paroles intégrales', () => {
    for (const s of SONGS) {
      expect(s.title.length, s.id).toBeGreaterThan(2);
      expect(s.artist.length, s.id).toBeGreaterThan(1);
      expect(s.scene.length, s.id).toBeGreaterThan(3);
      // Citation courte attribuée, ou création originale (§11.2 point 3).
      expect(['citation', 'original']).toContain(s.rights.kind);
      expect(s.rights.note.length, s.id).toBeGreaterThan(5);
      if (s.rights.kind === 'citation') {
        expect(s.rights.note.toLowerCase(), s.id).toContain('citation');
      }
      // Aucune chanson ne doit embarquer une œuvre entière : plafond de lignes.
      expect(s.lines.length, s.id).toBeLessThanOrEqual(6);
    }
  });

  it('3-6 lignes clés horodatées, avec traduction FR', () => {
    for (const s of SONGS) {
      expect(s.lines.length, s.id).toBeGreaterThanOrEqual(3);
      for (const line of s.lines) {
        expect(line.at, s.id).toBeGreaterThanOrEqual(0);
        expect(line.en.trim().length, s.id).toBeGreaterThan(2);
        expect(line.fr.trim().length, s.id).toBeGreaterThan(2);
      }
      // sortedLines ne perd ni ne duplique aucune ligne.
      expect(sortedLines(s)).toHaveLength(s.lines.length);
    }
  });

  it('id YouTube pré-rempli et bien formé pour chaque chanson (lancement sans clé API, §11.1)', () => {
    for (const s of SONGS) {
      expect(s.videoId, s.id).toMatch(/^[A-Za-z0-9_-]{11}$/);
    }
    // Unicité : deux chansons ne peuvent pas pointer vers la même vidéo.
    const ids = SONGS.map((s) => s.videoId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('requête YouTube présente et explicite (titre + artiste, §11.1)', () => {
    // Normalisation : on ignore parenthèses et ponctuation (ex. « Oceans
    // (Where Feet May Fail) » se cherche comme « Oceans »).
    const strip = (s: string) =>
      s
        .toLowerCase()
        .replace(/\([^)]*\)/g, ' ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
    for (const s of SONGS) {
      const query = strip(s.youtubeQuery);
      expect(query, s.id).toContain(strip(s.title));
      expect(query, s.id).toContain(strip(s.artist));
    }
  });

  it('2 transformations corrigées localement par chanson (forme écrite, §11.4)', () => {
    for (const s of SONGS) {
      expect(s.transforms, s.id).toHaveLength(2);
      for (const t of s.transforms ?? []) {
        expect(t.task.length, s.id).toBeGreaterThan(3);
        expect(t.prompt.length, s.id).toBeGreaterThan(3);
        expect(t.answer.length, s.id).toBeGreaterThan(2);
        expect(t.explain.length, s.id).toBeGreaterThan(5);
      }
    }
  });

  it('glossaire (3-8) et questions (3+) cohérents', () => {
    for (const s of SONGS) {
      expect(s.glossary.length, s.id).toBeGreaterThanOrEqual(3);
      expect(s.glossary.length, s.id).toBeLessThanOrEqual(8);
      expect(s.questions.length, s.id).toBeGreaterThanOrEqual(3);
      for (const q of s.questions) {
        expect(q.options, s.id).toContain(q.answer);
        expect(new Set(q.options).size, s.id).toBe(q.options.length);
        expect(q.explain.length, s.id).toBeGreaterThan(5);
      }
    }
  });

  it('les renvois relatedLessons pointent vers des leçons existantes', () => {
    for (const s of SONGS) {
      for (const lessonId of s.relatedLessons ?? []) {
        expect(LESSONS_LOOKUP[lessonId], `${s.id} → ${lessonId}`).toBeTruthy();
      }
    }
  });
});

describe('chansons — helpers (fiche §11.1/§11.2)', () => {
  it('parseYouTubeId extrait l’id d’une url ou d’une saisie brute', () => {
    expect(parseYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(parseYouTubeId('https://youtu.be/dQw4w9WgXcQ?t=10')).toBe('dQw4w9WgXcQ');
    expect(parseYouTubeId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(parseYouTubeId('dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(parseYouTubeId('https://example.com/video')).toBeNull();
    expect(parseYouTubeId('')).toBeNull();
  });

  it('youtubeSearchUrl encode la requête (repli sans clé API)', () => {
    const url = youtubeSearchUrl('Sinach Way Maker');
    expect(url.startsWith('https://www.youtube.com/results?search_query=')).toBe(true);
    expect(decodeURIComponent(url.split('=')[1])).toBe('Sinach Way Maker');
  });

  it('activeLineIndex renvoie la dernière ligne déjà atteinte', () => {
    const lines = [{ at: 10 }, { at: 20 }, { at: 30 }];
    expect(activeLineIndex(lines, 0)).toBe(-1);
    expect(activeLineIndex(lines, 10)).toBe(0);
    expect(activeLineIndex(lines, 25)).toBe(1);
    expect(activeLineIndex(lines, 999)).toBe(2);
  });

  it('formatClock rend mm:ss et borne les valeurs invalides', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(65)).toBe('1:05');
    expect(formatClock(600)).toBe('10:00');
    expect(formatClock(-3)).toBe('0:00');
    expect(formatClock(Number.NaN)).toBe('0:00');
  });

  it('normalizeSongSpeed replie sur 1× pour toute valeur invalide (§11.3)', () => {
    expect(normalizeSongSpeed(0.5)).toBe(0.5);
    expect(normalizeSongSpeed(0.75)).toBe(0.75);
    expect(normalizeSongSpeed(1)).toBe(1);
    expect(normalizeSongSpeed(2)).toBe(1);
    expect(normalizeSongSpeed(0)).toBe(1);
    expect(normalizeSongSpeed(undefined)).toBe(1);
    expect(normalizeSongSpeed('0.75')).toBe(0.75);
  });

  it('les cartes song: sont des cartes expression dans le SRS (§5.5, §11.4)', () => {
    expect(songCardId('sg-way-maker')).toBe('song:sg-way-maker');
    expect(songKeywordCardId('sg-way-maker', 'way maker')).toBe('song:sg-way-maker:kw:way maker');
    expect(cardKindOf('song:sg-way-maker')).toBe('expression');
    expect(cardKindOf('song:sg-way-maker:kw:way maker')).toBe('expression');
  });
});

describe('chansons — recalage manuel des horodatages (§11.2)', () => {
  const song = SONG_BY_ID['sg-peru'];

  it('resolveLines sans override = lignes triées par instant', () => {
    expect(resolveLines(song).map((l) => l.en)).toEqual(sortedLines(song).map((l) => l.en));
  });

  it("l'override persisté remplace l'horodatage d'origine (par texte de ligne)", () => {
    const target = song.lines[0].en;
    const lines = resolveLines(song, { [target]: 12 });
    expect(lines.find((l) => l.en === target)?.at).toBe(12);
    expect(lines).toHaveLength(song.lines.length);
  });

  it('les lignes restent triées après recollage (le défilement suit la vidéo)', () => {
    const last = song.lines[song.lines.length - 1].en;
    const lines = resolveLines(song, { [last]: 1 });
    expect(lines[0].en).toBe(last);
    const ats = lines.map((l) => l.at);
    expect([...ats].sort((a, b) => a - b)).toEqual(ats);
  });

  it('resolveLines ne mute pas les données d’origine', () => {
    const before = song.lines.map((l) => l.at);
    resolveLines(song, { [song.lines[0].en]: 99 });
    expect(song.lines.map((l) => l.at)).toEqual(before);
  });
});

// Lookup tardif (évite un import circulaire dans les tests).
import { LESSONS_BY_ID as LESSONS_LOOKUP } from '../data/lessons';
