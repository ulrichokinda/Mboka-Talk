import { describe, expect, it } from 'vitest';
import {
  changedWords,
  checkText,
  fromFirestoreFields,
  mergeSalonDoc,
  toFirestoreFields,
  validateChallengeWrite,
  validateSalonWrite,
} from '../../server/community-core.js';

const UID = 'anon-user-1';
const OTHER = 'anon-user-2';
const NOW = '2026-12-27T12:00:00.000Z';

function post(over: Record<string, unknown> = {}) {
  return {
    id: 'p_abcdef12',
    salonId: 'corrige',
    authorId: UID,
    pseudo: 'Koutou',
    country: 'CG',
    text: 'I am agree with you.',
    at: NOW,
    ...over,
  };
}

describe('socle communauté — validation serveur', () => {
  it('refuse une écriture sans identité ou hors salon', () => {
    expect(validateSalonWrite({ salonId: 'corrige', uid: '', payload: {}, existing: {} }).ok).toBe(false);
    expect(validateSalonWrite({ salonId: 'hasard', uid: UID, payload: {}, existing: {} }).ok).toBe(false);
  });

  it('accepte une phrase valide et la nettoie', () => {
    const res = validateSalonWrite({
      salonId: 'corrige',
      uid: UID,
      payload: { posts: [post({ text: '  I  work   here.  ' })] },
      existing: {},
      now: NOW,
    });
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.posts[0].text).toBe('I work here.');
  });

  it('refuse un auteur qui se fait passer pour un autre', () => {
    const res = validateSalonWrite({
      salonId: 'corrige',
      uid: UID,
      payload: { posts: [post({ authorId: OTHER })] },
      existing: {},
      now: NOW,
    });
    expect(res).toMatchObject({ ok: false, error: 'author' });
  });

  it('refuse le filtre de mots, les liens et les numéros', () => {
    for (const text of ['va te faire fuck', 'http://spam.example', 'appelle 06 12 34 56 78', 'mail a@b.com']) {
      const res = validateSalonWrite({
        salonId: 'corrige',
        uid: UID,
        payload: { posts: [post({ text })] },
        existing: {},
        now: NOW,
      });
      expect(res.ok).toBe(false);
    }
    expect(checkText('I work here.')).toBeNull();
  });

  it('refuse un texte trop long, un pays inconnu, un identifiant banal', () => {
    const tooLong = 'a'.repeat(141);
    expect(
      validateSalonWrite({ salonId: 'corrige', uid: UID, payload: { posts: [post({ text: tooLong })] }, existing: {}, now: NOW }),
    ).toMatchObject({ ok: false, error: 'text' });
    expect(
      validateSalonWrite({ salonId: 'corrige', uid: UID, payload: { posts: [post({ country: 'XX' })] }, existing: {}, now: NOW }),
    ).toMatchObject({ ok: false, error: 'country' });
    expect(
      validateSalonWrite({ salonId: 'corrige', uid: UID, payload: { posts: [post({ id: 'post-1' })] }, existing: {}, now: NOW }),
    ).toMatchObject({ ok: false, error: 'post-id' });
  });

  it('refuse un doublon déjà écrit', () => {
    const existing = { posts: [post()], accepted: [] };
    const res = validateSalonWrite({
      salonId: 'corrige',
      uid: UID,
      payload: { posts: [post()] },
      existing,
      now: NOW,
    });
    expect(res).toMatchObject({ ok: false, error: 'duplicate' });
  });

  it('applique le quota de 5 phrases par jour et par compte', () => {
    const existing = {
      posts: Array.from({ length: 5 }, (_, i) =>
        post({ id: `p_abcdef1${i}`, text: 'I work here.', at: NOW }),
      ),
      accepted: [],
    };
    const res = validateSalonWrite({
      salonId: 'corrige',
      uid: UID,
      payload: { posts: [post({ id: 'p_abcdef99' })] },
      existing,
      now: NOW,
    });
    expect(res).toMatchObject({ ok: false, error: 'quota' });
  });

  it('valide une correction : cible existante, pas soi-même, ≤ 5 mots changés', () => {
    const target = post({ id: 'p_target12', authorId: OTHER, text: 'I am agree with you.' });
    const okCorrection = post({
      id: 'c_abcdef12',
      authorId: UID,
      text: 'I agree with you.',
      replyTo: target.id,
      reason: 'temps',
    });
    const res = validateSalonWrite({
      salonId: 'corrige',
      uid: UID,
      payload: { posts: [okCorrection] },
      existing: { posts: [target], accepted: [] },
      now: NOW,
    });
    expect(res.ok).toBe(true);

    const tooMany = post({
      id: 'c_abcdef13',
      authorId: UID,
      text: 'Yes totally true my good friend.',
      replyTo: target.id,
      reason: 'autre',
    });
    expect(
      validateSalonWrite({
        salonId: 'corrige',
        uid: UID,
        payload: { posts: [tooMany] },
        existing: { posts: [target], accepted: [] },
        now: NOW,
      }),
    ).toMatchObject({ ok: false, error: 'changes' });

    const own = post({
      id: 'c_abcdef14',
      authorId: OTHER,
      text: 'I agree with you.',
      replyTo: target.id,
      reason: 'temps',
    });
    expect(
      validateSalonWrite({
        salonId: 'corrige',
        uid: OTHER,
        payload: { posts: [own] },
        existing: { posts: [target], accepted: [] },
        now: NOW,
      }),
    ).toMatchObject({ ok: false, error: 'own-post' });
    expect(changedWords('I am agree', 'I agree')).toBe(1);
  });

  it('seul l’auteur de la phrase peut accepter une correction', () => {
    const target = post({ id: 'p_target12', authorId: UID });
    const correction = post({
      id: 'c_abcdef12',
      authorId: OTHER,
      text: 'I agree with you.',
      replyTo: target.id,
      reason: 'temps',
    });
    const existing = { posts: [target, correction], accepted: [] };
    expect(
      validateSalonWrite({ salonId: 'corrige', uid: OTHER, payload: { accepted: [correction.id] }, existing, now: NOW }),
    ).toMatchObject({ ok: false, error: 'not-owner' });
    const ok = validateSalonWrite({
      salonId: 'corrige',
      uid: UID,
      payload: { accepted: [correction.id] },
      existing,
      now: NOW,
    });
    expect(ok).toMatchObject({ ok: true, accepted: [correction.id] });
  });

  it('valide le défi : identité forcée sur le uid, score borné, semaine non future', () => {
    const res = validateChallengeWrite({
      uid: UID,
      payload: { entry: { id: 'tricheur', weekKey: '2026-12-21', country: 'CG', score: 99, at: NOW } },
      now: NOW,
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.entry.id).toBe(UID);
      expect(res.entry.score).toBe(10);
    }
    expect(
      validateChallengeWrite({
        uid: UID,
        payload: { entry: { weekKey: '2027-01-04', country: 'CG', score: 5, at: NOW } },
        now: NOW,
      }),
    ).toMatchObject({ ok: false, error: 'week' });
    expect(
      validateChallengeWrite({
        uid: UID,
        payload: { entry: { weekKey: '2026-12-21', country: 'XX', score: 5 } },
        now: NOW,
      }),
    ).toMatchObject({ ok: false, error: 'country' });
  });

  it('fusionne sans doublon et code/décode les valeurs Firestore', () => {
    const merged = mergeSalonDoc(
      { posts: [post({ id: 'p_old12345' }), post({ id: 'p_keep1234' })], accepted: ['c_abcdef12'] },
      { posts: [post({ id: 'p_keep1234', text: 'I agree with you.' })], accepted: ['c_abcdef12', 'c_abcdef13'] },
    );
    expect(merged.posts).toHaveLength(2);
    expect(merged.posts.find((p) => p.id === 'p_keep1234')?.text).toBe('I agree with you.');
    expect(merged.accepted).toEqual(['c_abcdef12', 'c_abcdef13']);

    const fields = toFirestoreFields({ title: 'ok', count: 3, list: ['a'], nested: { x: true } });
    expect(fromFirestoreFields(fields)).toEqual({ title: 'ok', count: 3, list: ['a'], nested: { x: true } });
  });
});
