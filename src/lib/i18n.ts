// i18n minimal (fiche §8.1) : dictionnaire plat par clé, repli français
// systématique, zéro librairie. On traduit l'INTERFACE (navigation, boutons,
// réglages), pas le contenu pédagogique (leçons EN/FR) — traduire l'anglais à
// apprendre n'a pas de sens pédagogique (fiche §8.6).
//
// Ajouter une langue = créer src/i18n/<lang>.ts avec les clés traduites et
// l'enregistrer dans LANGUAGES. Une clé manquante retombe toujours sur le
// français (jamais de « nav.home » brut à l'écran).

import { store } from './store';

import { fr } from '../i18n/fr';
import { ln } from '../i18n/ln';

export type LangCode = 'fr' | 'ln';

export interface LanguageDef {
  code: LangCode;
  /** Nom local de la langue (« Lingala ») */
  name: string;
  /** Pays visés (affichage Réglages) */
  countries: string;
  dict: Record<string, string>;
}

/** Registre des langues d'interface (fiche §8.1 : ordre de priorisation marché). */
export const LANGUAGES: LanguageDef[] = [
  { code: 'fr', name: 'Français', countries: 'Par défaut', dict: fr },
  {
    code: 'ln',
    name: 'Lingala',
    countries: 'RD Congo · Congo-Brazzaville',
    dict: ln,
  },
];

const DICTS: Record<LangCode, Record<string, string>> = Object.fromEntries(
  LANGUAGES.map((l) => [l.code, l.dict]),
) as Record<LangCode, Record<string, string>>;

/**
 * Traduit une clé dans la langue active (Réglages), repli français, puis
 * repli clé brute (ne devrait jamais arriver : les tests verrouillent).
 */
export function t(key: string, lang?: LangCode): string {
  const active = lang ?? (store.settings.uiLang as LangCode | undefined) ?? 'fr';
  return DICTS[active]?.[key] ?? fr[key] ?? key;
}

/**
 * Traduit puis remplace les gabarits `{nom}` par leurs valeurs — indispensable
 * aux parcours de leçon, dont les consignes contiennent le mot ou la phrase à
 * travailler (« Comment dit-on « {fr} » en anglais ? »).
 *
 * Un paramètre manquant laisse le gabarit visible : on repère la régression au
 * lieu d'afficher « undefined » à l'apprenant.
 */
export function tp(
  key: string,
  params?: Record<string, string | number>,
  lang?: LangCode,
): string {
  const raw = t(key, lang);
  if (!params) return raw;
  return raw.replace(/\{(\w+)\}/g, (match, name: string) =>
    params[name] === undefined ? match : String(params[name]),
  );
}
