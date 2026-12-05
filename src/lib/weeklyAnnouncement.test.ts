import { describe, expect, it } from 'vitest';
import {
  isMonday,
  mondayKeyOf,
  mondayOf,
  shouldAnnounceWeekly,
  weekLabel,
} from './weeklyAnnouncement';

// Mercredi 15 janvier 2025, 14 h 30 locales.
const WED = new Date(2025, 0, 15, 14, 30, 0);

describe('annonce du concours de la semaine', () => {
  it('mondayOf remonte au lundi de la semaine (lundi = début, dimanche = fin)', () => {
    expect(mondayOf(WED).getDay()).toBe(1);
    expect(mondayKeyOf(WED)).toBe('2025-01-13');
    // Dimanche 19 janvier appartient encore à la semaine du 13.
    expect(mondayKeyOf(new Date(2025, 0, 19, 22, 0, 0))).toBe('2025-01-13');
    // Lundi 20 janvier ouvre la semaine suivante.
    expect(mondayKeyOf(new Date(2025, 0, 20, 7, 0, 0))).toBe('2025-01-20');
  });

  it('isMonday ne vaut vrai que le lundi', () => {
    expect(isMonday(new Date(2025, 0, 20, 9, 0, 0))).toBe(true);
    expect(isMonday(WED)).toBe(false);
  });

  it('annonce à la première ouverture de la semaine, puis plus avant le lundi suivant', () => {
    const seen = mondayKeyOf(WED);
    expect(shouldAnnounceWeekly({ now: WED })).toBe(true);
    expect(shouldAnnounceWeekly({ now: WED, seenWeek: seen })).toBe(false);
    // Semaine précédente vue : la nouvelle semaine annonce à nouveau.
    expect(shouldAnnounceWeekly({ now: new Date(2025, 0, 20, 8, 0, 0), seenWeek: seen })).toBe(
      true,
    );
    // Ouverture plus tard dans la semaine : l'annonce n'est pas perdue.
    expect(shouldAnnounceWeekly({ now: new Date(2025, 0, 18, 20, 0, 0) })).toBe(true);
  });

  it('l’interrupteur coupe aussi l’annonce dans l’app', () => {
    expect(shouldAnnounceWeekly({ now: WED, enabled: false })).toBe(false);
    expect(shouldAnnounceWeekly({ now: WED, enabled: true })).toBe(true);
  });

  it('libellé de semaine en français', () => {
    expect(weekLabel(WED)).toBe('semaine du 13 janvier');
  });
});
