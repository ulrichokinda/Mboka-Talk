// ---------------------------------------------------------------------------
// Boîte à outils — résumé chiffré, SANS les données (fiche §5.2)
//
// Pourquoi ce fichier existe : les cartes de l’accueil et de la grammaire
// affichent le volume de la boîte à outils (« 400 phrases + 537 mots »), mais
// elles ne doivent pas importer les ~150 ko de contenu pour autant — sinon la
// page /toolbox chargée à la demande ne sert plus à rien et tout part dans le
// paquet principal.
//
// Ces nombres ne peuvent pas dériver : src/lib/toolbox.test.ts les compare aux
// compteurs réellement calculés sur les données (TOOLBOX_COUNTS). Si on ajoute
// un adverbe, le test échoue et donne la nouvelle valeur à écrire ici.
// ---------------------------------------------------------------------------

export const TOOLBOX_SUMMARY = {
  /** Phrases utiles, en 20 thèmes du quotidien */
  phrases: 400,
  themes: 20,
  /** Adverbes + prépositions + verbes + adjectifs, classés par fonction */
  entries: 537,
  adverbs: 159,
  prepositions: 88,
  verbs: 140,
  adjectives: 150,
  /** Exemples et pièges des tables TO BE / TO HAVE */
  beHaveExamples: 62,
  beHaveTraps: 15,
  /** Total des fiches cherchables */
  total: 999,
  /** Questions du quiz : les 999 fiches + les 15 pièges BE/HAVE (leur propre forme) */
  quizPool: 1014,
} as const;
