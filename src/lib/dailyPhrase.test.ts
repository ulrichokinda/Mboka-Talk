import { describe, expect, it } from 'vitest';
import {
  DAILY_PHRASE_TARGET,
  DAILY_PHRASES,
  buildDailyPhrases,
  type DailyPhrase,
} from '../data/dailyPhrases';
import { compareAnswer, dayNumber, phraseForDay } from './dailyPhrase';

// Mercredi 15 janvier 2025, deux heures différentes du même jour.
const WED_MORNING = new Date(2025, 0, 15, 8, 0, 0);
const WED_EVENING = new Date(2025, 0, 15, 23, 30, 0);
const THU = new Date(2025, 0, 16, 8, 0, 0);

const bank = (n: number): DailyPhrase[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `p${i}`,
    brief: `phrase ${i}`,
    model: `model ${i}`,
    fr: `modèle ${i}`,
    lessonId: 'l1',
    lessonTitle: 'Leçon',
  }));

describe('banque de phrases (fiche §13.16, rang 2)', () => {
  it('contient 90 phrases, toutes issues d’une leçon', () => {
    expect(DAILY_PHRASES.length).toBe(DAILY_PHRASE_TARGET);
    for (const phrase of DAILY_PHRASES) {
      expect(phrase.model.length).toBeGreaterThan(0);
      expect(phrase.model.length).toBeLessThanOrEqual(90);
      expect(phrase.brief).toContain(phrase.fr);
      expect(phrase.lessonTitle.length).toBeGreaterThan(0);
    }
  });

  it('n’a ni id ni modèle en double', () => {
    expect(new Set(DAILY_PHRASES.map((p) => p.id)).size).toBe(DAILY_PHRASES.length);
    const models = DAILY_PHRASES.map((p) => p.model.toLowerCase().replace(/[^a-z0-9 ]/g, ''));
    expect(new Set(models).size).toBe(models.length);
  });

  it('se construit de façon déterministe (aucun hasard au build)', () => {
    const again = buildDailyPhrases();
    expect(again.map((p) => p.id)).toEqual(DAILY_PHRASES.map((p) => p.id));
  });

  it('répartit les phrases sur plusieurs leçons, pas une seule', () => {
    const lessons = new Set(DAILY_PHRASES.map((p) => p.lessonId));
    expect(lessons.size).toBeGreaterThan(10);
  });
});

describe('sélection du jour', () => {
  it('donne la même phrase toute la journée', () => {
    expect(phraseForDay(WED_MORNING)?.id).toBe(phraseForDay(WED_EVENING)?.id);
  });

  it('change de phrase le lendemain', () => {
    expect(phraseForDay(THU)?.id).not.toBe(phraseForDay(WED_MORNING)?.id);
  });

  it('suit l’index du jour modulo la taille de la banque', () => {
    const small = bank(7);
    const index = ((dayNumber(WED_MORNING) % 7) + 7) % 7;
    expect(phraseForDay(WED_MORNING, small)?.id).toBe(`p${index}`);
  });

  it('parcourt les 90 phrases en 90 jours, sans répétition', () => {
    const ids = new Set<string>();
    for (let i = 0; i < DAILY_PHRASES.length; i++) {
      const day = new Date(2025, 0, 15 + i, 12);
      const phrase = phraseForDay(day);
      expect(phrase).not.toBeNull();
      if (phrase) ids.add(phrase.id);
    }
    expect(ids.size).toBe(DAILY_PHRASES.length);
  });

  it('reboucle après un cycle complet', () => {
    const later = new Date(2025, 0, 15 + DAILY_PHRASES.length, 12);
    expect(phraseForDay(later)?.id).toBe(phraseForDay(WED_MORNING)?.id);
  });

  it('reste correct pour les dates antérieures à l’époque Unix', () => {
    const old = new Date(1969, 11, 31, 12);
    const index = ((dayNumber(old) % DAILY_PHRASES.length) + DAILY_PHRASES.length) % DAILY_PHRASES.length;
    expect(phraseForDay(old)?.id).toBe(DAILY_PHRASES[index].id);
  });

  it('renvoie null sur une banque vide', () => {
    expect(phraseForDay(WED_MORNING, [])).toBeNull();
  });
});

describe('comparaison locale de la réponse', () => {
  const model = 'Where is the check-in desk?';

  it('détecte une réponse vide', () => {
    expect(compareAnswer('   ', model)).toBe('empty');
  });

  it('ignore casse et ponctuation', () => {
    expect(compareAnswer('where is the check in desk', model)).toBe('exact');
  });

  it('accepte une réponse très proche', () => {
    expect(compareAnswer('Excuse me, where is the check-in desk please?', model)).toBe('close');
  });

  it('signale une réponse différente', () => {
    expect(compareAnswer('How much is it?', model)).toBe('different');
  });
});
