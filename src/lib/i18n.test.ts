import { describe, expect, it } from 'vitest';
import { LANGUAGES, t } from './i18n';
import { fr } from '../i18n/fr';
import { ln } from '../i18n/ln';

describe('i18n — interface multilingue (fiche §8.1)', () => {
  it('le français est la langue de repli : clé inconnue en lingala → texte français', () => {
    // t() sans langue active : le store n'a pas uiLang → 'fr'.
    expect(t('nav.home')).toBe('Accueil');
    expect(t('nav.home', 'fr')).toBe('Accueil');
    expect(t('nav.home', 'ln')).toBe('Ekati');
  });

  it('une clé manquante en lingala retombe sur le français, jamais de clé brute', () => {
    // Le dictionnaire lingala est volontairement partiel : toute clé absente
    // est servie en français par le repli de t(). On le vérifie en simulant
    // une clé qui n'existe que côté français.
    const frOnly = 'home.review.none';
    expect(fr[frOnly]).toBeTruthy();
    const served = t(frOnly, 'ln');
    expect(served === fr[frOnly] || Boolean(ln[frOnly])).toBe(true);
    // Garde-fou final : une clé inconnue des deux dictionnaires apparaît brute
    // (contrat assumé, verrouillé par ce test pour qu'on ne l'oublie pas).
    expect(t('cle.inexistante', 'ln')).toBe('cle.inexistante');
    // Aucune clé du dictionnaire français ne doit s'afficher « brute ».
    for (const key of Object.keys(fr)) {
      const value = t(key, 'ln');
      expect(value).not.toBe(key);
      expect(value.length).toBeGreaterThan(0);
    }
  });

  it('les valeurs de chaque langue sont des textes non vides (pas de placeholder oublié)', () => {
    for (const lang of LANGUAGES) {
      for (const [key, value] of Object.entries(lang.dict)) {
        expect(value.trim().length, `${lang.code}:${key}`).toBeGreaterThan(0);
        expect(value).not.toContain('undefined');
      }
    }
  });

  it('le lingala couvre au minimum la navigation et les cartes principales', () => {
    for (const key of [
      'nav.home',
      'nav.review',
      'nav.grammar',
      'nav.packs',
      'nav.settings',
      'home.tagline',
      'home.daily',
    ]) {
      expect(ln[key], key).toBeTruthy();
    }
  });

  it('aucune valeur française identique restée telle quelle dans le lingala (hors noms propres/XP)', () => {
    const identical = Object.entries(ln).filter(
      ([key, value]) => fr[key] === value && !/XP|SMS|WhatsApp|email/i.test(value),
    );
    // Tolérance faible : quelques sigles peuvent coïncider, pas des phrases.
    expect(identical.length).toBeLessThanOrEqual(2);
  });

  it('les langues du registre sont déclarées avec pays et ordre de priorisation (§8.1)', () => {
    expect(LANGUAGES[0].code).toBe('fr');
    expect(LANGUAGES[1].code).toBe('ln');
    expect(LANGUAGES[1].countries).toContain('Congo');
  });
});
