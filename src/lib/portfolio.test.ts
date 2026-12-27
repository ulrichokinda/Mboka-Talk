import { describe, expect, it } from 'vitest';
import { buildPortfolio, portfolioFilename, portfolioText } from './portfolio';
import { emptyCommunity, type CommunityPost } from './community';
import type { ProgressState } from '../types';

function progress(over: Partial<ProgressState> = {}): ProgressState {
  return {
    xp: 120,
    streak: 3,
    lastActiveDay: '2026-12-27',
    completedLessons: { 'l-bonjour': '2026-12-26', 'l-marche': '2026-12-27' },
    soundsCompleted: {},
    activity: {},
    listensCompleted: { 'ec-debut-arrivee': '2026-12-25' },
    writingCompleted: { 'w-sms-retard': '2026-12-24' },
    ...over,
  };
}

const NOW = new Date('2026-12-27T10:00:00.000Z');

describe('portfolio de preuves', () => {
  it('compte la progression locale sans réseau', () => {
    const p = buildPortfolio({
      progress: progress({
        chaptersPassed: { c1: '2026-12-27' },
        soundFiches: {
          'o-court': {
            status: 'mastered',
            startedAt: '2026-12-26',
            lastAt: '2026-12-27',
            masteredAt: '2026-12-27',
            bestTest: 5,
          },
        },
      }),
      now: NOW,
    });
    expect(p.lessonsDone).toBe(2);
    expect(p.soundsMastered).toBe(1);
    expect(p.writingDone).toBe(1);
    expect(p.listeningDone).toBe(1);
    expect(p.chaptersPassed).toBe(1);
    expect(p.level).toMatch(/^A1|A2|B1$/);
    expect(p.xp).toBe(120);
  });

  it('compte les contributions de la communauté', () => {
    const base: CommunityPost = {
      id: 'p_abcdef12',
      salonId: 'corrige',
      authorId: 'u1',
      pseudo: 'Koutou',
      country: 'CG',
      text: 'I work here.',
      at: '2026-12-27T09:00:00.000Z',
    };
    const community = {
      ...emptyCommunity(),
      profile: { id: 'u1', pseudo: 'Koutou', country: 'CG', joinedAt: NOW.toISOString(), rulesVersion: 1 },
      posts: [
        base,
        { ...base, id: 'c_abcdef12', replyTo: 'p_other123', text: 'I agree.', reason: 'temps' as const, accepted: true },
        { ...base, id: 'c_abcdef13', authorId: 'u2', replyTo: 'p_abcdef12', text: 'x' },
      ],
    };
    const p = buildPortfolio({ progress: progress(), community, now: NOW });
    expect(p.name).toBe('Koutou');
    expect(p.postsWritten).toBe(1);
    expect(p.correctionsProposed).toBe(1);
    expect(p.correctionsAccepted).toBe(1);
    expect(portfolioText(p)).toContain('/23 fiches');
    expect(portfolioFilename(p)).toBe('mboka-portfolio-koutou-2026-12-27.txt');
  });
});
