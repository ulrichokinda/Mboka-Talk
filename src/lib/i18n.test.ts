import { describe, expect, it } from 'vitest';
import { LANGUAGES, t, tp } from './i18n';
import { fr } from '../i18n/fr';
import { ln } from '../i18n/ln';

describe('i18n — interface multilingue (fiche §8.1)', () => {
  it('le français est la langue de repli : clé sans dictionnaire → texte français', () => {
    // t() sans langue active : le store n'a pas uiLang → 'fr'.
    expect(t('nav.home')).toBe('Accueil');
    expect(t('nav.home', 'fr')).toBe('Accueil');
    expect(t('nav.home', 'ln')).toBe('Ekati');
    // Langue absente du registre : repli français, jamais d'écran vide.
    expect(t('nav.home', 'xx' as 'fr')).toBe('Accueil');
  });

  it('aucune clé morte : le français et le lingala ont EXACTEMENT les mêmes clés', () => {
    const frKeys = Object.keys(fr).sort();
    const lnKeys = Object.keys(ln).sort();
    expect(lnKeys).toEqual(frKeys);
    // Un dictionnaire vide de sens (clé brute) est interdit : toute clé connue
    // doit s'afficher, dans les deux langues.
    for (const key of frKeys) {
      expect(fr[key]?.length ?? 0, `fr:${key}`).toBeGreaterThan(0);
      expect(ln[key]?.length ?? 0, `ln:${key}`).toBeGreaterThan(0);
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

  it('le lingala couvre la navigation et les écrans traduits', () => {
    for (const key of [
      'nav.home',
      'nav.review',
      'nav.grammar',
      'nav.packs',
      'nav.settings',
      'home.songs',
      'lesson.step.goal',
      'lesson.correct',
      'lesson.done.title',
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

  it('tp() remplace les gabarits et laisse visible un paramètre manquant', () => {
    expect(tp('lesson.block', { part: 2, total: 3 }, 'fr')).toBe('Étape 2 / 3');
    expect(tp('lesson.block', { part: 2, total: 3 }, 'ln')).toBe('Etapa 2 kati na 3');
    // Paramètre oublié : le gabarit reste visible (on repère la régression).
    expect(tp('lesson.block', { part: 2 }, 'fr')).toBe('Étape 2 / {total}');
  });
});
