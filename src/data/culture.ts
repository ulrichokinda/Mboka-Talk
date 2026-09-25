// ---------------------------------------------------------------------------
// Réflexes culturels (fiche projet — Priorité 5, §5.4)
// 1 fiche = 1 réflexe qui change un comportement réel (prix, distances,
// formules). Pas d'histoire, pas de fêtes (exclus §3.5). Rattachée aux leçons
// qui la mobilisent via `related` (ids de leçons).
// ---------------------------------------------------------------------------

export interface CultureTip {
  id: string;
  title: string;
  emoji: string;
  /** Le réflexe en une phrase */
  takeaway: string;
  /** Le détail utile, en 2-4 points */
  points: { en?: string; fr: string }[];
  /** Leçons où ce réflexe s'applique */
  related: string[];
}

export const CULTURE_TIPS: CultureTip[] = [
  {
    id: 'units-distance',
    title: 'Miles et km (US / UK)',
    emoji: '📏',
    takeaway: '1 mile ≈ 1,6 km — convertis de tête en divisant par 2 et en ajoutant un dixième.',
    points: [
      { en: 'It’s about 5 miles from here.', fr: '≈ 8 km. La vitesse : 60 mph ≈ 95 km/h.' },
      { fr: 'Les distances routières US/UK sont en miles ; le carburant se vend au gallon (≈ 3,8 litres).' },
      { fr: 'Réflexe chauffeur/guide : « about 3 miles » → dis « environ 5 kilomètres » à ton équipe.' },
    ],
    related: ['ch-3-route', 'l-ville'],
  },
  {
    id: 'money-us-uk',
    title: 'Dollars et livres',
    emoji: '💱',
    takeaway: '$10 / £10 se lisent « ten dollars / ten pounds » — et le symbole précède toujours le chiffre.',
    points: [
      { en: 'That’ll be ten dollars. / That’s £15, please.', fr: 'Le symbole se dit APRÈS : $10 = « ten dollars ».' },
      { fr: 'Ordres de grandeur usuels (à titre indicatif) : taxi en ville 10-25 $/£, repas simple 8-15 $/£.' },
      { fr: 'Le pourboire est attendu aux US (~15-20 % au restaurant) — moins systématique au UK.' },
    ],
    related: ['l-nombres', 'v-4-paiement', 'h-5-restaurant'],
  },
  {
    id: 'formal-informal',
    title: 'Formel ou informel : le bon ton',
    emoji: '🎩',
    takeaway: '« You » partout (pas de tutoiement/vouvoiement) — c’est la longueur et le choix des mots qui dosent la politesse.',
    points: [
      { en: 'Hi! → Hello. → Good morning, sir.', fr: 'Du plus informel au plus formel. Avec un client inconnu : « Good morning » + sir/madam.' },
      { en: 'Can you…? → Could you…? → Would you mind…?', fr: 'Même demande, politesse croissante. Plus c’est long, plus c’est poli.' },
      { fr: 'Entre collègues après quelques jours, « Hi, how’s it going? » est normal — ne reste pas figé sur « sir ».' },
    ],
    related: ['h-2-checkin', 'cc-1-ouverture', 'g-b2-registers'],
  },
  {
    id: 'phone-etiquette',
    title: 'Commencer et finir un appel pro',
    emoji: '📞',
    takeaway: 'On se présente AVANT de demander : « Hello, this is Patrick from Hotel Y » — jamais « I am Patrick ».',
    points: [
      { en: 'Hello, this is Patrick from Mboka Hotel. May I speak to Mrs Johnson?', fr: 'Structure : this is + prénom + société, puis la demande.' },
      { en: 'Best regards, / Kind regards,', fr: 'Pour clore un e-mail pro court. « Cheers » = informel (UK surtout).' },
      { fr: 'Ne dis jamais « Who are you? » au téléphone : « Who’s speaking, please? » ou « May I ask who’s calling? ».' },
    ],
    related: ['l-telephone', 'cc-2-identite', 'ch-5-telephone'],
  },
  {
    id: 'date-format',
    title: 'Dates US vs UK sur une facture',
    emoji: '📅',
    takeaway: 'US : mois/jour (03/05 = 3 mai). UK : jour/mois (03/05 = 5 mars). En cas de doute, écris le mois en lettres.',
    points: [
      { en: 'March 5, 2026 (US) · 5 March 2026 (UK)', fr: 'La façon sûre : « the fifth of March » ou « March the fifth » à l’oral.' },
      { fr: 'Réflexe : sur une réservation ou une facture, reformule à voix haute « so, that’s the fifth of March » pour confirmer.' },
    ],
    related: ['t-heures', 'h-1-reservations'],
  },
  {
    id: 'im-full',
    title: 'Malentendus classiques : mots qui piégent',
    emoji: '⚠️',
    takeaway: '« I’m full » = je n’ai plus faim (pas « je suis plein »). « Actually » = en fait (pas « actuellement »).',
    points: [
      { en: 'I’m full, thank you. / Actually, I meant tomorrow.', fr: 'Faux amis classiques : actually (en fait), eventually (finalement), library (bibliothèque).' },
      { en: 'Please discuss it with your colleague.', fr: '« Discuss » se seul : pas « discuss about ».' },
      { fr: 'Quand un anglophone sourcille, c’est souvent un faux ami derrière — reformule avec des mots simples.' },
    ],
    related: ['h-5-restaurant', 't-resto'],
  },
  {
    id: 'tipping',
    title: 'Le pourboire (US surtout)',
    emoji: '💵',
    takeaway: 'Au restaurant US, on laisse ~15-20 % du prix — le serveur en vit. Au UK, le service est souvent inclus.',
    points: [
      { en: 'Is the service included? / Keep the change.', fr: '« Service included? » à demander avant de calculer ; « Keep the change » = le pourboire de fait.' },
      { fr: 'Ailleurs (hôtel, taxi), le pourboire est libre mais bienvenu — arrondir suffit souvent.' },
    ],
    related: ['h-5-restaurant', 'ch-4-paiement'],
  },
  {
    id: 'small-talk',
    title: 'Small talk : de quoi parler (et pas)',
    emoji: '🌤️',
    takeaway: 'Météo, sport, trajet = parfaits. Salaire, âge, religion, poids = à éviter avec un anglophone.',
    points: [
      { en: 'Lovely weather today! / How was your weekend?', fr: 'Ouvreurs universels. Réponds brièvement puis renvoie la question : « And you? ».' },
      { fr: 'La ponctualité est un signe de respect : « Sorry I’m late » + excuse courte, même pour 5 minutes.' },
    ],
    related: ['l-bonjour', 'ch-1-accueil', 'g-1-accueil'],
  },
  {
    id: 'please-thank-you',
    title: 'Please / thank you : la fréquence qui étonne',
    emoji: '🙏',
    takeaway: 'Les anglophones disent « please » et « thank you » BEAUCOUP plus que les francophones — y compris entre proches.',
    points: [
      { en: 'Can you pass the salt, please? Thanks!', fr: 'Une demande sans « please » sonne comme un ordre.' },
      { en: 'Cheers! (UK, informel)', fr: '« Cheers » remercie entre amis — et « ta » existe aussi (très familier, UK).' },
      { fr: 'Réflexe : ajoute « please » à chaque demande et « thanks » à chaque service, même minuscule.' },
    ],
    related: ['l-bonjour', 'l-marche', 'g-b2-registers'],
  },
  {
    id: 'how-are-you-real',
    title: '« How are you? » n’attend pas ta santé',
    emoji: '🙂',
    takeaway: 'C’est une salutation, pas une question médicale : réponse courte + positive + renvoi.',
    points: [
      { en: 'I’m good, thanks. And you?', fr: 'La réponse standard. « Fine, thank you » = correct mais plus scolaire.' },
      { fr: 'Ne raconte pas tes problèmes à « How are you? » — c’est réservé aux vrais amis, dans une vraie conversation.' },
    ],
    related: ['l-bonjour', 'g-1-accueil', 'cc-1-ouverture'],
  },
];
