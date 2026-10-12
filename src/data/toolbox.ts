// ---------------------------------------------------------------------------
// Boîte à outils — agrégation et recherche (fiche §5.2)
//
// Une seule porte d’entrée pour les six familles de références : les compteurs
// affichés dans l’interface et la recherche viennent tous d’ici, donc ils ne
// peuvent pas se désynchroniser du contenu. Tout est calculé au chargement, en
// mémoire : la recherche fonctionne hors-ligne, sans index ni réseau.
// ---------------------------------------------------------------------------

import type { BeHaveSection, PhraseTheme, ToolEntry, ToolGroup } from '../types';
import { ALL_PHRASES, PHRASE_THEMES } from './phrases';
import { ADVERB_GROUPS } from './adverbs';
import { PREPOSITION_GROUPS } from './prepositions';
import { VERB_GROUPS } from './verbs';
import { ADJECTIVE_GROUPS } from './adjectives';
import { BE_HAVE_SECTIONS } from './beHave';

export { ALL_PHRASES, PHRASE_THEMES } from './phrases';
export { ADVERB_GROUPS } from './adverbs';
export { PREPOSITION_GROUPS } from './prepositions';
export { VERB_GROUPS } from './verbs';
export { ADJECTIVE_GROUPS } from './adjectives';
export { BE_HAVE_SECTIONS } from './beHave';

/** Identifiant d’une famille de la boîte à outils (utilisé par la route /toolbox/:section). */
export type ToolboxFamilyId = 'phrases' | 'adverbes' | 'prepositions' | 'verbes' | 'adjectifs' | 'behave';

/** Fiche descriptive d’une famille : titre, compteur, unité. */
export interface ToolboxFamily {
  id: ToolboxFamilyId;
  title: string;
  emoji: string;
  subtitle: string;
  /** Nombre d’éléments (phrases ou entrées) */
  count: number;
  /** Ce qu’on compte : « phrases », « adverbes »… */
  unit: string;
}

const countEntries = (groups: ToolGroup[]) =>
  groups.reduce((total, group) => total + group.entries.length, 0);

const countExamples = (sections: BeHaveSection[]) =>
  sections.reduce((total, section) => total + section.examples.length, 0);

/** Compteurs réels du contenu — jamais écrits à la main dans l’interface. */
export const TOOLBOX_COUNTS = {
  phrases: ALL_PHRASES.length,
  themes: PHRASE_THEMES.length,
  adverbs: countEntries(ADVERB_GROUPS),
  prepositions: countEntries(PREPOSITION_GROUPS),
  verbs: countEntries(VERB_GROUPS),
  adjectives: countEntries(ADJECTIVE_GROUPS),
  beHave: countExamples(BE_HAVE_SECTIONS),
  beHaveTraps: BE_HAVE_SECTIONS.reduce((n, s) => n + (s.traps?.length ?? 0), 0),
  entries:
    countEntries(ADVERB_GROUPS) +
    countEntries(PREPOSITION_GROUPS) +
    countEntries(VERB_GROUPS) +
    countEntries(ADJECTIVE_GROUPS),
};

/** Les six familles dans l’ordre d’affichage de la page. */
export const TOOLBOX_FAMILIES: ToolboxFamily[] = [
  {
    id: 'phrases',
    title: '400 phrases utiles',
    emoji: '💬',
    subtitle: 'Vingt situations du quotidien, vingt phrases chacune — à dire telles quelles.',
    count: TOOLBOX_COUNTS.phrases,
    unit: 'phrases',
  },
  {
    id: 'behave',
    title: 'TO BE et TO HAVE',
    emoji: '⭐',
    subtitle: 'Les deux verbes qui portent tout l’anglais — et les pièges du français.',
    count: TOOLBOX_COUNTS.beHave,
    unit: 'exemples',
  },
  {
    id: 'adverbes',
    title: 'Les adverbes',
    emoji: '🎯',
    subtitle: 'Par fonction, avec la place exacte dans la phrase.',
    count: TOOLBOX_COUNTS.adverbs,
    unit: 'adverbes',
  },
  {
    id: 'prepositions',
    title: 'Les prépositions',
    emoji: '🧭',
    subtitle: 'Temps, lieu, mouvement : la règle de choix et les groupes figés.',
    count: TOOLBOX_COUNTS.prepositions,
    unit: 'prépositions',
  },
  {
    id: 'verbes',
    title: 'Les verbes groupés',
    emoji: '🏃',
    subtitle: 'Mouvement, parole, quotidien, travail : les verbes par famille de sens.',
    count: TOOLBOX_COUNTS.verbs,
    unit: 'verbes',
  },
  {
    id: 'adjectifs',
    title: 'Les adjectifs',
    emoji: '🎨',
    subtitle: 'Par ce qu’ils décrivent : taille, couleur, caractère, état, prix.',
    count: TOOLBOX_COUNTS.adjectives,
    unit: 'adjectifs',
  },
];

/** Un résultat de recherche, quelle que soit la famille d’origine. */
export interface ToolHit {
  /** Famille (« Adverbes », « 400 phrases utiles »…) */
  family: string;
  /** Groupe ou thème précis (« Adverbes de fréquence »…) */
  group: string;
  en: string;
  fr: string;
  /** Phrase d’exemple quand la fiche en a une (les phrases utiles sont leur propre exemple) */
  example?: string;
  exampleFr?: string;
}

/** Minuscules sans accents : « é » et « e » doivent se retrouver. */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

/** Index construit une seule fois : une chaîne par fiche, requêtes instantanées. */
interface IndexedHit extends ToolHit {
  haystack: string;
}

const INDEX: IndexedHit[] = [
  ...PHRASE_THEMES.flatMap((theme: PhraseTheme) =>
    theme.phrases.map((p) => ({
      family: '400 phrases utiles',
      group: theme.title,
      en: p.en,
      fr: p.fr,
      haystack: normalize(`${p.en} ${p.fr} ${theme.title}`),
    })),
  ),
  ...[
    { family: 'Les adverbes', groups: ADVERB_GROUPS },
    { family: 'Les prépositions', groups: PREPOSITION_GROUPS },
    { family: 'Les verbes groupés', groups: VERB_GROUPS },
    { family: 'Les adjectifs', groups: ADJECTIVE_GROUPS },
  ].flatMap(({ family, groups }) =>
    groups.flatMap((group: ToolGroup) =>
      group.entries.map((e: ToolEntry) => ({
        family,
        group: group.title,
        en: e.en,
        fr: e.fr,
        example: e.example,
        exampleFr: e.exampleFr,
        haystack: normalize(`${e.en} ${e.fr} ${e.example} ${e.exampleFr} ${e.note ?? ''} ${group.title}`),
      })),
    ),
  ),
  ...BE_HAVE_SECTIONS.flatMap((section) =>
    section.examples.map((ex) => ({
      family: 'TO BE et TO HAVE',
      group: section.title,
      en: ex.en,
      fr: ex.fr,
      example: section.rule,
      haystack: normalize(`${ex.en} ${ex.fr} ${section.title} ${section.rule}`),
    })),
  ),
];

/** Nombre total de fiches cherchables (affiché dans l’interface). */
export const TOOLBOX_INDEX_SIZE = INDEX.length;

/**
 * Recherche plein texte hors-ligne sur les six familles.
 * Retourne au plus `limit` résultats (80 par défaut) et le total trouvé, pour
 * que l’interface puisse dire honnêtement « 80 sur 214 ».
 */
export function searchToolbox(rawQuery: string, limit = 80): { hits: ToolHit[]; total: number } {
  const query = normalize(rawQuery.trim());
  if (query.length < 2) return { hits: [], total: 0 };

  const words = query.split(/\s+/).filter(Boolean);
  const matches = INDEX.filter((hit) => words.every((w) => hit.haystack.includes(w)));
  return {
    hits: matches.slice(0, limit).map((hit) => ({
      family: hit.family,
      group: hit.group,
      en: hit.en,
      fr: hit.fr,
      example: hit.example,
      exampleFr: hit.exampleFr,
    })),
    total: matches.length,
  };
}
