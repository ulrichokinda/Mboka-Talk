// « Corriger pour apprendre » (fiche §13.16 rang 6) : une banque de phrases
// fautives ANONYMES, tirées des erreurs les plus fréquentes des francophones
// (les mêmes pièges que l'écrit guidé, src/data/writing.ts). Rien n'est publié,
// rien n'est envoyé : corriger l'erreur d'un autre est plus formateur que
// produire, et cela forme les futurs correcteurs avant les vraies phrases.
//
// Chaque item accepte une ou plusieurs corrections (casse, ponctuation et
// espaces ignorés par la comparaison). La note explique la règle.

export interface FixToLearnItem {
  id: string;
  /** Phrase fautive, anonyme (jamais une vraie publication). */
  wrong: string;
  /** Correction attendue (ou l'une des corrections acceptées). */
  fix: string;
  /** Autres formulations acceptées. */
  alternatives?: string[];
  /** Règle en une phrase, affichée après la tentative. */
  note: string;
  /** Étiquette de la raison (même liste fermée que la correction entre pairs). */
  reason: 'temps' | 'preposition' | 'article' | 'orthographe' | 'ordre' | 'autre';
}

export const FIX_TO_LEARN: FixToLearnItem[] = [
  {
    id: 'fix-agree',
    wrong: 'I am agree with you.',
    fix: 'I agree with you.',
    note: '« agree » est un verbe : pas de « am » devant.',
    reason: 'temps',
  },
  {
    id: 'fix-age',
    wrong: 'I have 25 years.',
    fix: 'I am 25 years old.',
    note: 'L’âge se dit « I am … years old », jamais « I have … years ».',
    reason: 'temps',
  },
  {
    id: 'fix-depends',
    wrong: 'It is depends on the price.',
    fix: 'It depends on the price.',
    note: '« depend » est déjà un verbe : pas de « is » devant.',
    reason: 'temps',
  },
  {
    id: 'fix-infos',
    wrong: 'I need some informations.',
    fix: 'I need some information.',
    note: '« information » n’a pas de pluriel en anglais.',
    reason: 'article',
  },
  {
    id: 'fix-send',
    wrong: 'I will send to you the price.',
    fix: 'I will send you the price.',
    note: 'On dit « send you », sans « to » devant « you ».',
    reason: 'preposition',
  },
  {
    id: 'fix-since',
    wrong: 'I work here since two years.',
    fix: 'I have worked here for two years.',
    alternatives: ['I have been working here for two years.'],
    note: '« depuis deux ans » = « for two years » avec le present perfect.',
    reason: 'temps',
  },
  {
    id: 'fix-home',
    wrong: 'I go to home after work.',
    fix: 'I go home after work.',
    note: '« home » se dit sans « to » : go home, come home.',
    reason: 'preposition',
  },
  {
    id: 'fix-explain',
    wrong: 'Can you explain me the price?',
    fix: 'Can you explain the price to me?',
    note: 'On explique QUELQUE CHOSE À quelqu’un : « explain the price to me ».',
    reason: 'ordre',
  },
  {
    id: 'fix-people',
    wrong: 'The peoples are waiting outside.',
    fix: 'The people are waiting outside.',
    note: '« people » est déjà au pluriel : pas de « s ».',
    reason: 'orthographe',
  },
  {
    id: 'fix-last-night',
    wrong: 'I have seen him last night.',
    fix: 'I saw him last night.',
    note: 'Avec « last night » (temps fini), on utilise le passé simple.',
    reason: 'temps',
  },
  {
    id: 'fix-discuss',
    wrong: 'We discussed about the contract.',
    fix: 'We discussed the contract.',
    note: '« discuss » n’a pas besoin de « about » devant l’objet.',
    reason: 'preposition',
  },
  {
    id: 'fix-advice',
    wrong: 'Give me an advice, please.',
    fix: 'Give me some advice, please.',
    alternatives: ['Give me a piece of advice, please.'],
    note: '« advice » est indénombrable : « some advice », jamais « an advice ».',
    reason: 'article',
  },
  {
    id: 'fix-will-i-am',
    wrong: 'I will I am calling you tomorrow.',
    fix: 'I will call you tomorrow.',
    alternatives: ['I am calling you tomorrow.'],
    note: 'Un seul sujet par phrase : « I will call » ou « I am calling ».',
    reason: 'ordre',
  },
  {
    id: 'fix-married',
    wrong: 'She is married with a driver.',
    fix: 'She is married to a driver.',
    note: 'On est « married to » quelqu’un, jamais « married with ».',
    reason: 'preposition',
  },
  {
    id: 'fix-furnitures',
    wrong: 'We bought new furnitures.',
    fix: 'We bought new furniture.',
    note: '« furniture » est indénombrable : pas de « s ».',
    reason: 'orthographe',
  },
  {
    id: 'fix-wait',
    wrong: 'Please wait me two minutes.',
    fix: 'Please wait for me two minutes.',
    alternatives: ['Please wait two minutes for me.'],
    note: 'On attend quelqu’un : « wait for me ».',
    reason: 'preposition',
  },
  {
    id: 'fix-very-good',
    wrong: 'Very good,\nAwa',
    fix: 'Best regards,\nAwa',
    note: '« Very good » ne clôt pas un message : utilise « Best regards ».',
    reason: 'autre',
  },
  {
    id: 'fix-news',
    wrong: 'I have a good news for you.',
    fix: 'I have good news for you.',
    note: '« news » est indénombrable : jamais « a news ».',
    reason: 'article',
  },
  {
    id: 'fix-look',
    wrong: 'Look the sign on the wall.',
    fix: 'Look at the sign on the wall.',
    note: 'On regarde quelque chose : « look at the sign ».',
    reason: 'preposition',
  },
  {
    id: 'fix-english',
    wrong: 'He speaks very well English.',
    fix: 'He speaks English very well.',
    alternatives: ['He speaks English very well.'],
    note: 'L’objet vient avant « very well » : « speaks English very well ».',
    reason: 'ordre',
  },
];
