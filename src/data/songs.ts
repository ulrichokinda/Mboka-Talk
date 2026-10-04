// Chansons (fiche §11) : apprendre l'anglais par la musique.
//
// Droits (non négociable, §11.2 point 3) : on n'embarque JAMAIS de paroles
// intégrales ni de vidéo. Chaque chanson ne contient que quelques LIGNES CLÉS
// (citations courtes, attribuées titre + artiste) destinées à l'enseignement,
// avec un lien vers la vidéo officielle. La vidéo est un flux YouTube (§11.1),
// jamais un fichier. V2 : licences ou partenariats artistes pour enrichir.
//
// Les horodatages (`at`, en secondes) servent le défilement synchronisé ; ce
// sont des ESTIMATIONS : l'app permet de les recaler en écoutant (mode
// « recalage », override mémorisé hors-ligne — fiche §11.2) et le script
// `scripts/extract-song-times.mjs` les vérifie via les sous-titres officiels.

import type { Song } from '../types';

export const SONGS: Song[] = [
  // ==================== Gospel ====================
  {
    id: 'sg-way-maker',
    title: 'Way Maker',
    artist: 'Sinach',
    genre: 'gospel',
    level: 'a2',
    scene: 'Nigeria · gospel mondial',
    intro: 'Le gospel nigérian chanté dans le monde entier. On y apprend l’adoration, la confiance et les grandes phrases de foi.',
    youtubeQuery: 'Sinach Way Maker official video',
    videoId: 'QM8jQHE5AAk',
    rights: {
      kind: 'citation',
      note: 'Extrait court (citation), usage pédagogique · © Sinach / Integrity Music',
    },
    lines: [
      { at: 62, en: 'You are here, moving in our midst', fr: 'Tu es là, agissant au milieu de nous' },
      { at: 70, en: 'I worship You, I worship You', fr: 'Je t’adore, je t’adore' },
      { at: 90, en: 'You are here, working in this place', fr: 'Tu es là, à l’œuvre en ce lieu' },
      { at: 118, en: 'Way maker, miracle worker', fr: 'Celui qui ouvre le chemin, faiseur de miracles' },
    ],
    glossary: [
      { en: 'moving in our midst', fr: 'agissant au milieu de nous' },
      { en: 'I worship You', fr: 'je t’adore' },
      { en: 'working in this place', fr: 'à l’œuvre en ce lieu' },
      { en: 'way maker', fr: 'celui qui ouvre le chemin' },
      { en: 'miracle worker', fr: 'faiseur de miracles' },
    ],
    questions: [
      {
        q: 'Que signifie « You are here » ?',
        options: ['Tu es là', 'Tu es loin', 'Tu reviens'],
        answer: 'Tu es là',
        explain: '« You are here » = tu es présent, ici et maintenant.',
      },
      {
        q: '« I worship You » exprime…',
        options: ['L’adoration', 'La colère', 'L’excuse'],
        answer: 'L’adoration',
        explain: '« To worship » = adorer, rendre grâce — le cœur du gospel.',
      },
      {
        q: 'Un « way maker » est quelqu’un qui…',
        options: ['Ouvre le chemin', 'Ferme la route', 'Vend des voitures'],
        answer: 'Ouvre le chemin',
        explain: '« Way maker » = celui qui ouvre le chemin, qui prépare la voie.',
      },
      {
        q: 'Comment dit-on « à l’œuvre en ce lieu » ?',
        options: ['working in this place', 'walking in this place', 'waiting in this place'],
        answer: 'working in this place',
        explain: '« Working in this place » — travailler, agir dans ce lieu.',
      },
    ],
    transforms: [
      {
        task: 'Mets à la forme négative',
        prompt: 'You are here.',
        answer: 'You are not here',
        alt: "You're not here|You aren't here",
        explain: 'Négation de « be » : You are not / You’re not / You aren’t.',
      },
      {
        task: 'Mets au présent continu',
        prompt: 'You work in this place.',
        answer: 'You are working in this place',
        alt: "You're working in this place",
        explain: 'Action en cours : be + verbe en -ing — « You are working ». ',
      },
    ],
  },
  {
    id: 'sg-oceans',
    title: 'Oceans (Where Feet May Fail)',
    artist: 'Hillsong United',
    genre: 'gospel',
    level: 'b1',
    scene: 'Église universelle · gospel moderne',
    intro: 'Un classique de la louange, chanté dans les églises africaines. Vocabulaire de la mer, de la confiance et du courage.',
    youtubeQuery: 'Hillsong United Oceans Where Feet May Fail official',
    videoId: 'eLqTZ07ja7g',
    rights: {
      kind: 'citation',
      note: 'Extrait court (citation), usage pédagogique · © Hillsong Music',
    },
    lines: [
      { at: 45, en: 'You call me out upon the waters', fr: 'Tu m’appelles à marcher sur les eaux' },
      { at: 78, en: 'Your grace abounds in deepest waters', fr: 'Ta grâce abonde dans les eaux les plus profondes' },
      { at: 96, en: 'Your sovereign hand will be my guide', fr: 'Ta main souveraine sera mon guide' },
      { at: 110, en: 'Where feet may fail and fear surrounds me', fr: 'Là où mes pas peuvent faillir et où la peur m’entoure' },
    ],
    glossary: [
      { en: 'grace abounds', fr: 'la grâce abonde' },
      { en: 'deepest waters', fr: 'les eaux les plus profondes' },
      { en: 'sovereign', fr: 'souveraine' },
      { en: 'will be my guide', fr: 'sera mon guide' },
      { en: 'fear surrounds me', fr: 'la peur m’entoure' },
    ],
    questions: [
      {
        q: '« You call me out upon the waters » veut dire…',
        options: ['Tu m’appelles sur les eaux', 'Tu me sors de l’eau', 'Tu m’appelles au téléphone'],
        answer: 'Tu m’appelles sur les eaux',
        explain: '« To call out » = appeler (à sortir, à venir) ; « upon the waters » = sur les eaux.',
      },
      {
        q: '« Your grace abounds » : que fait la grâce ?',
        options: ['Elle abonde', 'Elle manque', 'Elle dort'],
        answer: 'Elle abonde',
        explain: '« To abound » = abonder, être en grande quantité.',
      },
      {
        q: 'Comment dit-on « mon guide » ?',
        options: ['my guide', 'my guard', 'my guest'],
        answer: 'my guide',
        explain: '« Guide » = celui qui guide ; « guard » = garde, « guest » = invité.',
      },
      {
        q: '« Where feet may fail » décrit un lieu où…',
        options: ['Mes pas peuvent faillir', 'Le sol est solide', 'Les pieds sont grands'],
        answer: 'Mes pas peuvent faillir',
        explain: '« To fail » = faillir, manquer ; l’image du chemin incertain.',
      },
    ],
    transforms: [
      {
        task: 'Mets à la forme question',
        prompt: 'Your hand will be my guide.',
        answer: 'Will your hand be my guide',
        explain: 'Question au futur : inversion « Will your hand… » — will devant le sujet.',
      },
      {
        task: 'Mets au pluriel',
        prompt: 'The water is deep.',
        answer: 'The waters are deep',
        explain: 'Pluriel : « waters are » — le verbe « be » s’accorde (is → are).',
      },
    ],
  },

  // ==================== Rap ====================
  {
    id: 'sg-lose-yourself',
    title: 'Lose Yourself',
    artist: 'Eminem',
    genre: 'rap',
    level: 'b1',
    scene: 'USA · rap classique, diction nette',
    intro: 'Le rap le plus utilisé pour travailler la diction : chaque mot est net, mais le débit est rapide. Ralentis et attrape chaque son.',
    youtubeQuery: 'Eminem Lose Yourself official video',
    videoId: 'xFYQQPAOz7Y',
    rights: {
      kind: 'citation',
      note: 'Extrait court (citation), usage pédagogique · © Eminem / Shady Records',
    },
    lines: [
      { at: 24, en: 'His palms are sweaty, knees weak, arms are heavy', fr: 'Ses paumes sont moites, ses genoux faibles, ses bras lourds' },
      { at: 29, en: 'There’s vomit on his sweater already, mom’s spaghetti', fr: 'Il y a déjà du vomi sur son pull, les spaghettis de maman' },
      { at: 34, en: 'He’s nervous, but on the surface he looks calm and ready', fr: 'Il est nerveux, mais en apparence il a l’air calme et prêt' },
      { at: 40, en: 'To drop bombs, but he keeps on forgetting', fr: 'À lâcher ses bombes, mais il n’arrête pas d’oublier' },
    ],
    glossary: [
      { en: 'palms are sweaty', fr: 'les paumes sont moites' },
      { en: 'knees weak', fr: 'les genoux faibles' },
      { en: 'nervous', fr: 'nerveux' },
      { en: 'on the surface', fr: 'en apparence' },
      { en: 'calm and ready', fr: 'calme et prêt' },
    ],
    questions: [
      {
        q: '« His palms are sweaty » : que sont les « palms » ?',
        options: ['Les paumes des mains', 'Les palmiers', 'Les jambes'],
        answer: 'Les paumes des mains',
        explain: '« Palm » = la paume (attention : « palm tree » = le palmier).',
      },
      {
        q: '« On the surface » signifie…',
        options: ['En apparence', 'Sous la peau', 'À la surface de l’eau'],
        answer: 'En apparence',
        explain: 'Ici, « on the surface » = ce que les autres voient, l’apparence.',
      },
      {
        q: 'Comment dit-on « nerveux » ?',
        options: ['nervous', 'nervy', 'nursed'],
        answer: 'nervous',
        explain: '« Nervous » = nerveux ; l’adjectif anglais ressemble au français.',
      },
      {
        q: '« Knees weak » décrit…',
        options: ['Des genoux faibles', 'Des genoux forts', 'Des genoux sales'],
        answer: 'Des genoux faibles',
        explain: '« Weak » = faible (≠ « week » = semaine, même son !).',
      },
    ],
    transforms: [
      {
        task: 'Mets à la forme négative',
        prompt: 'His palms are sweaty and his knees are weak.',
        answer: 'His palms are not sweaty and his knees are not weak',
        alt: "His palms aren't sweaty and his knees aren't weak",
        explain: 'Négation de « be » : are not / aren’t, sur chaque partie de la phrase.',
      },
      {
        task: 'Pose la question',
        prompt: 'He looks calm and ready.',
        answer: 'Does he look calm and ready',
        explain: 'Question au présent simple : « Does he look… » — la base verbale perd son -s.',
      },
    ],
  },

  // ==================== RnB ====================
  {
    id: 'sg-peru',
    title: 'Peru',
    artist: 'Fireboy DML',
    genre: 'rnb',
    level: 'a1',
    scene: 'Nigeria · afro-RnB',
    intro: 'Un afro-RnB simple et planant : phrases courtes, répétitions — parfait pour les débutants qui veulent chanter en anglais.',
    youtubeQuery: 'Fireboy DML Peru official video',
    videoId: 'kj17SUdIkeo',
    rights: {
      kind: 'citation',
      note: 'Extrait court (citation), usage pédagogique · © Fireboy DML / YBNL',
    },
    lines: [
      { at: 40, en: 'I’m in love with you', fr: 'Je suis amoureux de toi' },
      { at: 47, en: 'Anywhere you go, I’ll follow you', fr: 'Où que tu ailles, je te suivrai' },
      { at: 54, en: 'Peru, Peru', fr: 'Pérou, Pérou (le refrain, comme un nom de rêve)' },
    ],
    glossary: [
      { en: 'I’m in love with you', fr: 'je suis amoureux de toi' },
      { en: 'anywhere you go', fr: 'où que tu ailles' },
      { en: 'I’ll follow you', fr: 'je te suivrai' },
    ],
    questions: [
      {
        q: '« I’m in love with you » veut dire…',
        options: ['Je suis amoureux de toi', 'Je vis avec toi', 'Je te connais'],
        answer: 'Je suis amoureux de toi',
        explain: '« To be in love with somebody » = être amoureux de quelqu’un.',
      },
      {
        q: '« I’ll follow you » = …',
        options: ['Je te suivrai', 'Je t’attendrai', 'Je te quitterai'],
        answer: 'Je te suivrai',
        explain: '« I’ll » = I will ; « to follow » = suivre.',
      },
      {
        q: 'Comment dit-on « où que tu ailles » ?',
        options: ['anywhere you go', 'everywhere you live', 'nobody knows'],
        answer: 'anywhere you go',
        explain: '« Anywhere » = n’importe où, où que ce soit.',
      },
    ],
    transforms: [
      {
        task: 'Mets à la forme négative',
        prompt: "I'm in love with you.",
        answer: 'I am not in love with you',
        alt: "I'm not in love with you",
        explain: 'Négation : « I am not / I’m not in love with you ».',
      },
      {
        task: 'Mets au futur',
        prompt: 'I follow you.',
        answer: 'I will follow you',
        alt: "I'll follow you",
        explain: 'Promesse : will + base verbale — exactement la ligne de la chanson (I’ll follow you).',
      },
    ],
  },

  // ==================== Chants populaires ====================
  {
    id: 'sg-waka-waka',
    title: 'Waka Waka (This Time for Africa)',
    artist: 'Shakira',
    genre: 'populaire',
    level: 'a2',
    scene: 'Afrique du Sud · hymne de la Coupe du monde 2010',
    intro: 'L’hymne que tout le continent connaît. Des phrases motivantes, faciles à retenir et à réutiliser pour s’encourager au travail.',
    youtubeQuery: 'Shakira Waka Waka This Time for Africa official',
    videoId: 'pRpeEdMmmQ0',
    rights: {
      kind: 'citation',
      note: 'Extrait court (citation), usage pédagogique · © Shakira / Sony Music',
    },
    lines: [
      { at: 55, en: 'You’re a good soldier, choosing your battles', fr: 'Tu es un bon soldat, tu choisis tes batailles' },
      { at: 70, en: 'Pick yourself up and dust yourself off and back in the saddle', fr: 'Relève-toi, époussette-toi et remets-toi en selle' },
      { at: 96, en: 'You’re on the frontline, everyone’s watching', fr: 'Tu es en première ligne, tout le monde regarde' },
      { at: 108, en: 'The pressure’s on; you feel it', fr: 'La pression monte ; tu la sens' },
    ],
    glossary: [
      { en: 'good soldier', fr: 'bon soldat' },
      { en: 'choosing your battles', fr: 'choisir ses combats' },
      { en: 'pick yourself up', fr: 'se relever' },
      { en: 'dust yourself off', fr: 's’épousseter' },
      { en: 'the pressure’s on', fr: 'la pression monte' },
    ],
    questions: [
      {
        q: '« Choosing your battles » signifie…',
        options: ['Choisir ses combats', 'Perdre ses combats', 'Vendre ses armes'],
        answer: 'Choisir ses combats',
        explain: '« A battle » = une bataille ; « to choose » = choisir.',
      },
      {
        q: '« Pick yourself up » veut dire…',
        options: ['Se relever', 'Se coucher', 'Ramasser un objet'],
        answer: 'Se relever',
        explain: '« To pick oneself up » = se relever après une chute, littérale ou morale.',
      },
      {
        q: '« You’re on the frontline » : la personne est…',
        options: ['En première ligne', 'En vacances', 'Dans un bureau'],
        answer: 'En première ligne',
        explain: '« Frontline » = le front, la première ligne — là où tout se joue.',
      },
      {
        q: '« The pressure’s on » veut dire…',
        options: ['La pression monte', 'La pression baisse', 'Il n’y a pas de pression'],
        answer: 'La pression monte',
        explain: '« The pressure is on » = le moment est décisif, la pression est là.',
      },
    ],
    transforms: [
      {
        task: 'Mets au passé',
        prompt: 'You pick yourself up.',
        answer: 'You picked yourself up',
        explain: 'Verbe régulier : pick → picked (avec « yesterday » ou un contexte passé).',
      },
      {
        task: 'Mets à la forme négative',
        prompt: 'The pressure is on.',
        answer: 'The pressure is not on',
        alt: "The pressure isn't on|The pressure's not on",
        explain: 'Négation de « be » : is not / isn’t / ’s not.',
      },
    ],
  },
  {
    id: 'sg-hakuna-matata',
    title: 'Hakuna Matata',
    artist: 'Elton John & Tim Rice',
    genre: 'populaire',
    level: 'a1',
    scene: 'Afrique de l’Est · dessin animé culte',
    intro: 'Le mot swahili que le monde entier connaît. Anglais très simple, idéal pour une première chanson et pour rire de « pas de souci ».',
    youtubeQuery: 'Hakuna Matata The Lion King Elton John Tim Rice official',
    videoId: '0MxulhivCvI',
    rights: {
      kind: 'citation',
      note: 'Extrait court (citation), usage pédagogique · © Disney / Elton John & Tim Rice',
    },
    lines: [
      { at: 30, en: 'It means no worries for the rest of your days', fr: 'Ça veut dire : pas de soucis pour le reste de tes jours' },
      { at: 44, en: 'It’s our problem-free philosophy', fr: 'C’est notre philosophie sans problèmes' },
      { at: 58, en: 'Hakuna Matata, what a wonderful phrase', fr: 'Hakuna Matata, quelle phrase merveilleuse' },
    ],
    glossary: [
      { en: 'no worries', fr: 'pas de soucis' },
      { en: 'the rest of your days', fr: 'le reste de tes jours' },
      { en: 'problem-free', fr: 'sans problèmes' },
      { en: 'wonderful', fr: 'merveilleux' },
    ],
    questions: [
      {
        q: '« No worries » veut dire…',
        options: ['Pas de soucis', 'Pas d’argent', 'Pas de travail'],
        answer: 'Pas de soucis',
        explain: '« A worry » = un souci ; « no worries » = pas de problème, détends-toi.',
      },
      {
        q: '« The rest of your days » signifie…',
        options: ['Le reste de tes jours', 'Tous les matins', 'Les jours de repos'],
        answer: 'Le reste de tes jours',
        explain: '« The rest » = le reste ; « your days » = tes jours, ta vie.',
      },
      {
        q: 'Une « problem-free philosophy » est…',
        options: ['Une philosophie sans problèmes', 'Un problème de philosophie', 'Une philosophie gratuite'],
        answer: 'Une philosophie sans problèmes',
        explain: 'Le suffixe « -free » = sans : « problem-free » = sans problème.',
      },
    ],
    transforms: [
      {
        task: 'Pose la question',
        prompt: 'It means no worries.',
        answer: 'What does it mean',
        explain: 'Question avec « what » : What does it mean ? — does + base verbale (mean).',
      },
      {
        task: 'Mets à la forme négative',
        prompt: "It's a wonderful phrase.",
        answer: 'It is not a wonderful phrase',
        alt: "It isn't a wonderful phrase|It's not a wonderful phrase",
        explain: 'Négation de « be » : is not / isn’t / ’s not.',
      },
    ],
  },
];

export const SONG_BY_ID: Record<string, Song> = Object.fromEntries(
  SONGS.map((s) => [s.id, s]),
);

/** Libellés de genre affichés dans la liste (ordre d'affichage). */
export const SONG_GENRE_LABEL: Record<Song['genre'], string> = {
  gospel: 'Gospel',
  rap: 'Rap',
  rnb: 'RnB',
  populaire: 'Chants populaires',
};

export const SONG_GENRES: Song['genre'][] = ['gospel', 'rap', 'rnb', 'populaire'];
