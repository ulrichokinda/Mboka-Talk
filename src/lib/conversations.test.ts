import { describe, expect, it } from 'vitest';
import { CONVERSATIONS, conversationById } from '../data/conversations';
import {
  correctOptionIndex,
  isScenarioWellFormed,
  matchSpoken,
  normalizeSpoken,
} from './conversations';

describe('conversations guidées : données', () => {
  it('chaque scénario a un identifiant unique et au moins 3 étapes', () => {
    const ids = CONVERSATIONS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of CONVERSATIONS) expect(c.steps.length).toBeGreaterThanOrEqual(3);
    expect(conversationById('s1')?.title).toBe('Se présenter');
    expect(conversationById('nope')).toBeUndefined();
  });

  it('chaque étape a exactement une bonne réponse, avec un texte anglais', () => {
    for (const c of CONVERSATIONS) {
      expect(isScenarioWellFormed(c)).toBe(true);
      for (const step of c.steps) {
        expect(correctOptionIndex(step)).toBeGreaterThanOrEqual(0);
        const ok = step.options[correctOptionIndex(step)];
        expect(ok.en.trim().length).toBeGreaterThan(0);
        expect(ok.fr.trim().length).toBeGreaterThan(0);
        // Chaque mauvaise réponse explique pourquoi.
        for (const opt of step.options.filter((o) => !o.ok)) {
          expect(opt.feedback?.trim().length ?? 0).toBeGreaterThan(0);
        }
      }
    }
  });

  it('la scène « Se présenter » est gratuite et sert de victoire rapide', () => {
    expect(CONVERSATIONS[0].id).toBe('s1');
    expect(CONVERSATIONS[0].level).toBe('a1');
  });
});

describe('répétition au micro', () => {
  it('normalise casse, ponctuation et accents', () => {
    expect(normalizeSpoken("I'm from Congo!")).toBe("i'm from congo");
    expect(normalizeSpoken('  Hello,   World. ')).toBe('hello world');
  });

  it('accepte une phrase bien répétée, même imparfaitement', () => {
    expect(matchSpoken("Hi Sarah, I'm Ulrich.", "hi sarah i'm ulrich")).toBe(true);
    expect(matchSpoken("I'm from Congo.", 'I am from Congo')).toBe(false); // "am" au lieu de "'m"
    expect(matchSpoken('One kilo, please.', 'one kilo please')).toBe(true);
    // Le moteur oublie un petit mot sur 8 → toujours accepté.
    expect(matchSpoken('I need your approval by Friday.', 'I need your approval Friday')).toBe(true);
  });

  it('refuse une phrase différente ou vide', () => {
    expect(matchSpoken('One kilo, please.', 'two kilos of tomatoes')).toBe(false);
    expect(matchSpoken('One kilo, please.', '')).toBe(false);
    expect(matchSpoken('', 'hello')).toBe(false);
  });
});
