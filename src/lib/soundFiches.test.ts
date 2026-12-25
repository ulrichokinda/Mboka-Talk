import { describe, expect, it } from 'vitest';
import {
  chapterAudioPaths,
  ficheAudioPaths,
  ficheStatus,
  formatBytes,
  isFichePassed,
  scoreMessage,
  shuffledOptions,
} from './soundFiches';
import { SOUNDS } from '../data/sounds';
import type { ProgressState, SoundQcmQuestion } from '../types';

const baseProgress = (): ProgressState => ({
  xp: 0,
  streak: 0,
  lastActiveDay: '',
  completedLessons: {},
  soundsCompleted: {},
  listensCompleted: {},
  writingCompleted: {},
  activity: {},
});

const q: SoundQcmQuestion = {
  id: 'x-q1',
  audio: 'audio/x.mp3',
  options: ['ship', 'sheep'],
  answer: 'ship',
  explication: 'bateau',
};

describe('soundFiches — aides pures', () => {
  it('statut d’une fiche : non commencée, en cours, maîtrisée', () => {
    const p = baseProgress();
    expect(ficheStatus(p, 'o-court')).toBe('todo');
    p.soundFiches = {
      'o-court': {
        status: 'in-progress',
        startedAt: '2026-01-01T00:00:00Z',
        lastAt: '2026-01-01T00:00:00Z',
      },
    };
    expect(ficheStatus(p, 'o-court')).toBe('doing');
    p.soundFiches['o-court'].status = 'mastered';
    expect(ficheStatus(p, 'o-court')).toBe('mastered');
    // Ancien son déjà validé (soundsCompleted) → maîtrisé aussi.
    p.soundsCompleted['th-sourd'] = '2025-01-01T00:00:00Z';
    expect(ficheStatus(p, 'th-sourd')).toBe('mastered');
  });

  it('seuil de validation : 4/5 valide, 3/5 non', () => {
    expect(isFichePassed(5, 5)).toBe(true);
    expect(isFichePassed(4, 5)).toBe(true);
    expect(isFichePassed(3, 5)).toBe(false);
    expect(isFichePassed(0, 0)).toBe(false);
  });

  it('mélange les options sans en perdre ni en inventer', () => {
    const opts = shuffledOptions(q);
    expect(opts).toHaveLength(2);
    expect([...opts].sort()).toEqual([...q.options].sort());
    const alwaysZero = shuffledOptions(q, () => 0);
    expect([...alwaysZero].sort()).toEqual([...q.options].sort());
  });

  it('chemins audio d’une fiche et d’un chapitre', () => {
    const fiche = SOUNDS.find((f) => f.id === 'o-court')!;
    const paths = ficheAudioPaths(fiche);
    expect(paths.length).toBeGreaterThanOrEqual(fiche.words.length + fiche.pairs.length * 4);
    expect(new Set(paths).size).toBe(paths.length);
    const ch1 = chapterAudioPaths(SOUNDS, 'c1');
    expect(ch1.length).toBe(ficheAudioPaths(SOUNDS.find((f) => f.id === 'h-aspire')!).length + paths.length);
    expect(chapterAudioPaths(SOUNDS, 'c14')).toEqual(
      ficheAudioPaths(SOUNDS.find((f) => f.id === 'intonation')!),
    );
  });

  it('messages de score et format de taille', () => {
    expect(scoreMessage(5, 5)).toContain('Parfait');
    expect(scoreMessage(0, 5)).toContain('recommence');
    expect(formatBytes(512)).toBe('512 o');
    expect(formatBytes(2048)).toBe('2 Ko');
    expect(formatBytes(1024 * 1024 * 2)).toBe('2.00 Mo');
  });
});
