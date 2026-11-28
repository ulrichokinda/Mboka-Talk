import { describe, expect, it } from 'vitest';
import {
  CORRECTION_REASONS,
  DAILY_SCORE_CAP,
  MAX_CHANGED_WORDS,
  MAX_DAILY_CORRECTIONS,
  MAX_DAILY_POSTS,
  MAX_HISTORY,
  MAX_POST_TEXT,
  acceptCorrection,
  changedWords,
  checkPseudo,
  checkText,
  countryBoard,
  createCorrection,
  createPost,
  emptyCommunity,
  mergePosts,
  newProfile,
  promptOfDay,
  reportPost,
  reputationOf,
  thankPost,
  weekKey,
  weekScore,
  type ChallengeEntry,
  type CommunityPost,
  type CommunityProfile,
  type CommunityState,
} from './community';

const profile = (over: Partial<CommunityProfile> = {}): CommunityProfile => ({
  ...newProfile({ pseudo: 'Koutou', country: 'CG', now: '2026-11-23T08:00:00.000Z' }),
  id: 'me',
  ...over,
});

const state = (posts: CommunityPost[] = []): CommunityState => ({
  ...emptyCommunity(),
  profile: profile(),
  posts,
});

function post(over: Partial<CommunityPost> = {}): CommunityPost {
  return {
    id: 'p1',
    salonId: 'corrige',
    authorId: 'other',
    pseudo: 'Tania',
    country: 'CM',
    text: 'I have 25 years old',
    at: '2026-11-23T09:00:00.000Z',
    ...over,
  };
}

describe('filtre de publication', () => {
  it('refuse liens, e-mails, numéros et identifiants', () => {
    expect(checkText('va voir https://spam.example')).toBe('url');
    expect(checkText('écris moi à spam@example.com')).toBe('email');
    expect(checkText('appelle le 06 12 34 56 78')).toBe('phone');
    expect(checkText('suis @quelquun sur insta')).toBe('handle');
  });

  it('refuse les insultes même accentuées ou espacées', () => {
    expect(checkText('espèce de connard')).toBe('banned');
    expect(checkText('CONNARD')).toBe('banned');
    expect(checkText('c.o.n.n.a.r.d')).toBe('banned');
  });

  it('laisse passer une phrase normale, chiffres courts compris', () => {
    expect(checkText('I work here since 2 years')).toBeNull();
    expect(checkText('I need 3 rooms for tonight')).toBeNull();
    expect(checkText('Ça coûte 15 000 FCFA')).toBeNull();
  });
});

describe('pseudo', () => {
  it('accepte un prénom simple', () => {
    expect(checkPseudo('Koutou')).toBeNull();
    expect(checkPseudo('Divine W.')).toBeNull();
  });

  it('refuse trop court, les symboles, les numéros et les rôles réservés', () => {
    expect(checkPseudo('ab')).toBe('short');
    expect(checkPseudo('Koutou <script>')).toBe('chars');
    expect(checkPseudo('Ulrich0612345678')).toBe('numbers');
    expect(checkPseudo('Admin')).toBe('reserved');
  });
});

describe('consigne du jour', () => {
  it('tourne sur sept jours et reste stable dans la même journée', () => {
    const monday = new Date(2026, 10, 23, 10, 0);
    const tuesday = new Date(2026, 10, 24, 10, 0);
    expect(promptOfDay('corrige', monday)).toBe(promptOfDay('corrige', monday));
    expect(promptOfDay('corrige', monday)).not.toBe(promptOfDay('corrige', tuesday));
    expect(promptOfDay('inconnu')).toBe('');
  });
});

describe('publication', () => {
  it('refuse un texte vide ou trop long', () => {
    const base = state();
    expect(createPost({ state: base, profile: profile(), salonId: 'corrige', text: '   ' })).toEqual({
      ok: false,
      reason: 'empty',
    });
    const long = 'a'.repeat(MAX_POST_TEXT + 5);
    expect(
      createPost({ state: base, profile: profile(), salonId: 'corrige', text: long }),
    ).toEqual({ ok: false, reason: 'too-long' });
  });

  it('nettoie les espaces et publie', () => {
    const result = createPost({
      state: state(),
      profile: profile(),
      salonId: 'corrige',
      text: '  I work   here  ',
      now: '2026-11-23T10:00:00.000Z',
    });
    expect(result.ok && result.post.text).toBe('I work here');
    expect(result.ok && result.post.pseudo).toBe('Koutou');
  });

  it('applique le quota de publications par jour', () => {
    const posts = Array.from({ length: MAX_DAILY_POSTS }, (_, i) =>
      post({ id: `mine${i}`, authorId: 'me', at: `2026-11-23T0${i + 1}:00:00.000Z` }),
    );
    expect(
      createPost({
        state: state(posts),
        profile: profile(),
        salonId: 'corrige',
        text: 'One more',
        now: '2026-11-23T12:00:00.000Z',
      }),
    ).toEqual({ ok: false, reason: 'quota' });
    // Les corrections ne consomment pas ce quota.
    expect(
      createPost({
        state: state([...posts.map((p) => ({ ...p, replyTo: 'x' }))]),
        profile: profile(),
        salonId: 'corrige',
        text: 'One more',
        now: '2026-11-23T12:00:00.000Z',
      }).ok,
    ).toBe(true);
  });
});

describe('correction collaborative', () => {
  it('compte les mots changés, pas les caractères', () => {
    expect(changedWords('I have 25 years old', 'I am 25 years old')).toBe(1);
    expect(changedWords('I have 25 years old', 'I am 25 years old.')).toBe(1);
    expect(changedWords('I work here', 'I work here')).toBe(0);
  });

  it('une simple inversion de mots ne compte pas comme une réécriture', () => {
    expect(changedWords('I here work', 'I work here')).toBeLessThanOrEqual(2);
  });

  const target = post();

  it('interdit de corriger sa propre phrase', () => {
    const result = createCorrection({
      state: state([{ ...target, authorId: 'me' }]),
      profile: profile(),
      target: { ...target, authorId: 'me' },
      corrected: 'I am 25 years old',
      reason: 'temps',
    });
    expect(result).toEqual({ ok: false, reason: 'own-post' });
  });

  it('accepte une correction de moins de 5 mots avec une raison valide', () => {
    const result = createCorrection({
      state: state([target]),
      profile: profile(),
      target,
      corrected: 'I am 25 years old',
      reason: 'temps',
      now: '2026-11-23T11:00:00.000Z',
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.post.replyTo).toBe('p1');
      expect(result.post.reason).toBe('temps');
      expect(result.post.text).toBe('I am 25 years old');
    }
  });

  it('refuse une réécriture complète', () => {
    const result = createCorrection({
      state: state([target]),
      profile: profile(),
      target,
      corrected: 'Honestly I would rather say that my age is twenty five',
      reason: 'ordre',
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe('too-many-changes');
      expect(result.changed).toBeGreaterThan(MAX_CHANGED_WORDS);
    }
  });

  it('refuse une correction identique, sans raison, ou en double', () => {
    const base = state([target]);
    expect(
      createCorrection({ state: base, profile: profile(), target, corrected: target.text, reason: 'temps' }),
    ).toMatchObject({ ok: false, reason: 'unchanged' });
    expect(
      createCorrection({ state: base, profile: profile(), target, corrected: 'I am 25 years old', reason: 'x' }),
    ).toMatchObject({ ok: false, reason: 'reason' });
    const already = state([
      target,
      post({ id: 'c1', authorId: 'me', replyTo: 'p1', text: 'I am 25 years old' }),
    ]);
    expect(
      createCorrection({
        state: already,
        profile: profile(),
        target,
        corrected: 'I am 25 years',
        reason: 'temps',
      }),
    ).toMatchObject({ ok: false, reason: 'already' });
  });

  it('applique le quota de corrections par jour', () => {
    const corrections = Array.from({ length: MAX_DAILY_CORRECTIONS }, (_, i) =>
      post({ id: `c${i}`, authorId: 'me', replyTo: 'x', at: `2026-11-23T0${i + 1}:00:00.000Z` }),
    );
    expect(
      createCorrection({
        state: state([target, ...corrections]),
        profile: profile(),
        target,
        corrected: 'I am 25 years old',
        reason: 'temps',
        now: '2026-11-23T15:00:00.000Z',
      }),
    ).toMatchObject({ ok: false, reason: 'quota' });
  });

  it('seul l’auteur de la phrase peut accepter, et cela fait la réputation', () => {
    // p1 est de « other » ; la correction c1 est de « me ».
    const correction = post({
      id: 'c1',
      authorId: 'me',
      pseudo: 'Koutou',
      replyTo: 'p1',
      text: 'I am 25 years old',
      reason: 'temps',
    });
    const base = state([target, correction]);

    // Le correcteur ne peut pas valider sa propre correction.
    const byCorrector = acceptCorrection(base, 'c1', 'me');
    expect(byCorrector.posts.find((p) => p.id === 'c1')?.accepted).toBeUndefined();

    // L’auteur de la phrase, lui, peut l’accepter.
    const byAuthor = acceptCorrection(base, 'c1', 'other');
    expect(byAuthor.posts.find((p) => p.id === 'c1')?.accepted).toBe(true);
    expect(reputationOf(byAuthor.posts, 'me')).toBe(1);
  });
});

describe('réactions bornées', () => {
  it('un merci par personne, jamais sur son propre message', () => {
    const base = state([post()]);
    const once = thankPost(base, 'p1', 'me');
    const twice = thankPost(once, 'p1', 'me');
    expect(twice.posts[0].thanks).toEqual(['me']);
    const self = thankPost(state([post({ authorId: 'me' })]), 'p1', 'me');
    expect(self.posts[0].thanks).toBeUndefined();
  });

  it('signaler masque le contenu localement, une seule fois', () => {
    const base = state([post()]);
    const hidden = reportPost(base, 'p1');
    expect(hidden.posts[0].hidden).toBe(true);
    expect(hidden.reported).toEqual(['p1']);
    expect(reportPost(hidden, 'p1').reported).toEqual(['p1']);
  });
});

describe('fusion des fils', () => {
  it('réunit sans doublon et garde l’acceptation des deux côtés', () => {
    const local = [post({ accepted: false })];
    const remote = [post(), post({ id: 'p2', at: '2026-11-23T10:00:00.000Z' })];
    const merged = mergePosts(local, remote);
    expect(merged.map((p) => p.id)).toEqual(['p1', 'p2']);
    expect(merged).toHaveLength(2);

    const acceptedRemotely = mergePosts([post({ accepted: true })], [post()]);
    expect(acceptedRemotely[0].accepted).toBe(true);
  });

  it('borne l’historique et trie par date', () => {
    const many = Array.from({ length: MAX_HISTORY + 20 }, (_, i) =>
      post({ id: `p${i}`, at: new Date(2026, 0, 1, 0, i).toISOString() }),
    );
    const merged = mergePosts(many, []);
    expect(merged).toHaveLength(MAX_HISTORY);
  });

  it('compte les corrections acceptées comme réputation', () => {
    const posts = [
      post(),
      post({ id: 'c1', authorId: 'me', replyTo: 'p1', accepted: true }),
      post({ id: 'c2', authorId: 'me', replyTo: 'p1', accepted: false }),
      post({ id: 'c3', authorId: 'other', replyTo: 'p1', accepted: true }),
    ];
    expect(reputationOf(posts, 'me')).toBe(1);
    expect(reputationOf(posts, 'other')).toBe(1);
  });
});

describe('défi hebdomadaire par pays', () => {
  // Mercredi 25 novembre 2026 → semaine du lundi 23.
  const wednesday = new Date(2026, 10, 25, 12, 0);

  it('identifie la semaine par son lundi', () => {
    expect(weekKey(wednesday)).toBe('2026-11-23');
    expect(weekKey(new Date(2026, 10, 23, 0, 1))).toBe('2026-11-23');
    expect(weekKey(new Date(2026, 10, 22, 23, 59))).toBe('2026-11-16');
  });

  it('additionne l’activité de la semaine en plafonnant chaque jour', () => {
    const activity = {
      '2026-11-23': 200, // plafonné à 30
      '2026-11-24': 5,
      '2026-11-17': 12, // semaine précédente
      '2026-11-10': 99, // trop ancien
    };
    const score = weekScore(activity, wednesday);
    expect(score.score).toBe(DAILY_SCORE_CAP + 5);
    expect(score.previous).toBe(12);
    expect(score.target).toBe(100);
    expect(score.daysLeft).toBe(4);
  });

  it('agrège par pays en MOYENNE, jamais en total', () => {
    const entry = (id: string, country: string, score: number, weekKey = '2026-11-23'): ChallengeEntry => ({
      id,
      country,
      weekKey,
      score,
      at: '2026-11-25T10:00:00.000Z',
    });
    const board = countryBoard(
      [entry('a', 'CG', 40), entry('b', 'CG', 60), entry('c', 'CD', 20)],
      [entry('a', 'CG', 30, '2026-11-16'), entry('b', 'CG', 30, '2026-11-16'), entry('c', 'CD', 25, '2026-11-16')],
    );
    const congo = board.find((row) => row.country === 'CG');
    const rdc = board.find((row) => row.country === 'CD');
    // 2 participants à 40 et 60 → 50 de moyenne (et non 100 de total).
    expect(congo).toEqual({ country: 'CG', average: 50, participants: 2, progress: 20 });
    expect(rdc).toEqual({ country: 'CD', average: 20, participants: 1, progress: -5 });
    // Tri par progression : le Congo (+20) passe devant la RDC (−5).
    expect(board[0].country).toBe('CG');
  });

  it('ignore un pays inconnu et plafonne une contribution aberrante', () => {
    const board = countryBoard(
      [
        { id: 'x', country: 'XX', weekKey: '2026-11-23', score: 10, at: '' },
        { id: 'y', country: 'CG', weekKey: '2026-11-23', score: 9999, at: '' },
      ],
      [],
    );
    expect(board).toHaveLength(1);
    expect(board[0].average).toBe(100);
  });
});

describe('constantes de modération', () => {
  it('reste alignées sur la fiche', () => {
    expect(MAX_POST_TEXT).toBe(140);
    expect(MAX_DAILY_POSTS).toBe(5);
    expect(MAX_DAILY_CORRECTIONS).toBe(3);
    expect(MAX_CHANGED_WORDS).toBe(5);
    expect(CORRECTION_REASONS).toHaveLength(6);
  });
});
