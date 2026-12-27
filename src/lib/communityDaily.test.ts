import { describe, expect, it } from 'vitest';
import { DAILY_PHRASES } from '../data/dailyPhrases';
import {
  communityDayIndex,
  communityDayKey,
  communityPhraseOfDay,
  hasAnsweredDaily,
  looksLikeModel,
} from './communityDaily';

describe('phrase du jour communautaire', () => {
  it('la banque dérivée des leçons couvre 90 jours', () => {
    expect(DAILY_PHRASES.length).toBeGreaterThanOrEqual(90);
  });

  it('donne la même phrase pour un même jour et change le lendemain', () => {
    const a = communityPhraseOfDay(new Date(2026, 11, 27, 8));
    const b = communityPhraseOfDay(new Date(2026, 11, 27, 23));
    const c = communityPhraseOfDay(new Date(2026, 11, 28, 8));
    expect(a?.id).toBe(b?.id);
    expect(c?.id).not.toBe(a?.id);
  });

  it('avance d’un jour à chaque date et reste stable', () => {
    expect(communityDayIndex(new Date(2026, 11, 28)) - communityDayIndex(new Date(2026, 11, 27))).toBe(1);
    expect(communityDayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('reconnaît une réponse proche du modèle, tolérante à la casse', () => {
    expect(looksLikeModel('I work here since two years', 'I work here since two years.')).toBe(true);
    expect(looksLikeModel('Bonjour', 'I work here since two years.')).toBe(false);
  });

  it('détecte si j’ai déjà répondu aujourd’hui', () => {
    const phrase = { model: 'Good morning!' } as never;
    const now = new Date(2026, 11, 27, 10);
    expect(
      hasAnsweredDaily(
        [{ authorId: 'u1', text: 'good morning', at: now.toISOString() }],
        'u1',
        phrase,
        now,
      ),
    ).toBe(true);
    expect(
      hasAnsweredDaily(
        [{ authorId: 'u2', text: 'good morning', at: now.toISOString() }],
        'u1',
        phrase,
        now,
      ),
    ).toBe(false);
  });
});
