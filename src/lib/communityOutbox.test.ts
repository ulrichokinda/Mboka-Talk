import { describe, expect, it } from 'vitest';
import type { ChallengeEntry, CommunityPost } from './community';
import {
  flushCommunityOutbox,
  pendingCommunity,
  pendingCommunityLabel,
  queueChallenge,
  queueSalon,
} from './communityOutbox';

const NOW = '2026-12-27T10:00:00.000Z';
const LATER = '2026-12-27T10:01:00.000Z';

function post(id: string): CommunityPost {
  return {
    id,
    salonId: 'corrige',
    authorId: 'u1',
    pseudo: 'Koutou',
    country: 'CG',
    text: 'I work here.',
    at: NOW,
  };
}

describe('file hors-ligne communauté', () => {
  it('met en file et fusionne sans doublon', () => {
    let outbox = queueSalon([], 'corrige', { posts: [post('p_abcdef12')] }, NOW);
    outbox = queueSalon(
      outbox,
      'corrige',
      { posts: [post('p_abcdef12'), post('p_abcdef13')], accepted: ['c_abcdef12'] },
      LATER,
    );
    expect(outbox).toHaveLength(1);
    expect(outbox[0].posts.map((p) => p.id)).toEqual(['p_abcdef12', 'p_abcdef13']);
    expect(outbox[0].accepted).toEqual(['c_abcdef12']);
    expect(pendingCommunity(outbox)).toBe(3);
    expect(pendingCommunityLabel(outbox)).toBe('3 éléments en attente d’envoi');
  });

  it('sépare les salons et garde un seul défi par semaine', () => {
    let outbox = queueSalon([], 'corrige', { posts: [post('p_abcdef12')] }, NOW);
    outbox = queueSalon(outbox, 'metier', { posts: [post('p_abcdef14')] }, NOW);
    const entry = (score: number): ChallengeEntry => ({
      id: 'u1',
      country: 'CG',
      weekKey: '2026-12-21',
      score,
      at: NOW,
    });
    outbox = queueChallenge(outbox, entry(4), NOW);
    outbox = queueChallenge(outbox, entry(8), LATER);
    expect(outbox).toHaveLength(3);
    const challenge = outbox.find((e) => e.kind === 'challenge');
    expect(challenge?.challenge?.score).toBe(8);
  });

  it('vide ce qui part et garde ce qui échoue avec un compteur', async () => {
    let outbox = queueSalon([], 'corrige', { posts: [post('p_abcdef12')] }, NOW);
    outbox = queueSalon(outbox, 'metier', { posts: [post('p_abcdef14')] }, NOW);
    const res = await flushCommunityOutbox(
      outbox,
      async (entry) => entry.salonId === 'corrige',
      LATER,
    );
    expect(res.sent).toBe(1);
    expect(res.remaining).toBe(1);
    expect(res.outbox[0].salonId).toBe('metier');
    expect(res.outbox[0].attempts).toBe(1);
    expect(res.outbox[0].lastAttemptAt).toBe(LATER);
  });

  it('une exception équivaut à un échec, les autres entrées continuent', async () => {
    let outbox = queueSalon([], 'corrige', { posts: [post('p_abcdef12')] }, NOW);
    outbox = queueSalon(outbox, 'metier', { posts: [post('p_abcdef14')] }, NOW);
    const res = await flushCommunityOutbox(
      outbox,
      async (entry) => {
        if (entry.salonId === 'corrige') throw new Error('offline');
        return true;
      },
      LATER,
    );
    expect(res.sent).toBe(1);
    expect(res.remaining).toBe(1);
  });
});
