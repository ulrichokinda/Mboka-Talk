// Module « Sons difficiles » (fiche projet — Priorité 2)
// Discrimination phonétique pour francophones d'Afrique : zéro IA vocale,
// uniquement de l'écoute de paires audio préenregistrées + shadowing.
//
// Ajouter un nouveau son = ajouter une entrée ici, puis relancer `npm run audio`
// (génère les fichiers + manifest) et `npm run build` (précache PWA).
//
// Chaque focus est lié aux modules métiers via `jobs` (ids de packs) : le son
// « th » compte pour l'hôtellerie (« thank you »), ship/sheep pour le vendeur
// (« cheap »), etc. Les mots et phrases sont choisis dans les situations de
// travail réelles documentées dans FICHE-PROJET.md §2.

import type { SoundFocus } from '../types';

export const SOUNDS: SoundFocus[] = [
  // ---------------------------------------------------------------------------
  {
    id: 'th',
    title: 'Le « th » : think / this',
    ipa: '/θ/ et /ð/',
    difficulty: 3,
    why: 'Le français n’a pas ces deux sons. On remplace souvent /θ/ par s, t ou f (« sink » au lieu de « think ») et /ð/ par z ou d (« dis » au lieu de « this »). C’est LE son qui trahit le francophone, même avec un bon vocabulaire.',
    tip: 'Pose le bout de la langue entre les dents et souffle (θ, comme un zézaiement) ou fais vibrer (ð). Vérifie avec ton doigt devant la bouche : l’air doit passer au-dessus de la langue.',
    pairs: [
      {
        id: 'th-1',
        a: 'think',
        b: 'sink',
        note: 'θ vs s : « je pense » vs « l’évier »',
        job: 'réception : I think we have a room.',
      },
      {
        id: 'th-2',
        a: 'three',
        b: 'tree',
        note: 'θ vs t : le chiffre 3 — crucial au téléphone',
        job: 'centre d’appels : it’s three thousand.',
      },
      {
        id: 'th-3',
        a: 'this',
        b: 'dis',
        note: 'ð vs d : « ceci » — ne pas le confondre avec le français « dis »',
      },
      {
        id: 'th-4',
        a: 'thank',
        b: 'sank',
        note: 'θ vs s : « merci » vs « coulé »',
        job: 'partout : thank you very much!',
      },
    ],
    words: [
      { en: 'think', fr: 'penser', job: 'vendeur' },
      { en: 'thank you', fr: 'merci', job: 'partout' },
      { en: 'three', fr: 'trois', job: 'téléphone' },
      { en: 'month', fr: 'mois' },
      { en: 'brother', fr: 'frère' },
      { en: 'this', fr: 'ceci' },
      { en: 'that', fr: 'cela' },
      { en: 'the', fr: 'le, la' },
    ],
    shadowing: [
      { en: 'Thank you very much, sir.', fr: 'Merci beaucoup, monsieur.', job: 'Hôtellerie' },
      {
        en: 'I think it’s three thousand francs.',
        fr: 'Je pense que c’est trois mille francs.',
        job: 'Vente',
      },
      { en: 'This is my brother.', fr: 'C’est mon frère.' },
      {
        en: 'The flight is delayed by three hours.',
        fr: 'Le vol a trois heures de retard.',
        job: 'Aéroport',
      },
      {
        en: 'Something is wrong with this phone.',
        fr: 'Quelque chose cloche avec ce téléphone.',
        job: 'Centre d’appels',
      },
    ],
    jobs: ['pro-hotel', 'pro-callcenter', 'pro-vente', 'pro-aeroport'],
  },
  // ---------------------------------------------------------------------------
  {
    id: 'h',
    title: 'Le « h » aspiré : house / happy',
    ipa: '/h/',
    difficulty: 2,
    why: 'En français le « h » est muet (« hôtel », « heure ») : on a tendance à l’oublier en anglais. « Hotel » et « house » doivent démarrer par un souffle bien audible, sinon le mot change ou devient incompréhensible.',
    tip: 'Le « h » est un souffle : expire brièvement avant la voyelle, comme quand on embue une vitre. Mets la main devant la bouche : tu dois sentir l’air.',
    pairs: [
      {
        id: 'h-1',
        a: 'eat',
        b: 'heat',
        note: 'sans h vs avec h : « manger » vs « la chaleur »',
      },
      {
        id: 'h-2',
        a: 'old',
        b: 'hold',
        note: 'sans h vs avec h : « vieux » vs « tenir »',
        job: 'sécurité : hold the door, please.',
      },
      {
        id: 'h-3',
        a: 'ill',
        b: 'hill',
        note: 'sans h vs avec h : « malade » vs « colline »',
      },
      {
        id: 'h-4',
        a: 'air',
        b: 'hair',
        note: 'sans h vs avec h : « air » vs « cheveux »',
      },
    ],
    words: [
      { en: 'house', fr: 'maison' },
      { en: 'happy', fr: 'heureux' },
      { en: 'hotel', fr: 'hôtel', job: 'hôtellerie' },
      { en: 'hello', fr: 'bonjour', job: 'accueil' },
      { en: 'who', fr: 'qui', job: 'sécurité' },
      { en: 'have', fr: 'avoir' },
      { en: 'hurry', fr: 'se dépêcher' },
      { en: 'hand', fr: 'main' },
    ],
    shadowing: [
      {
        en: 'Hello, welcome to our hotel.',
        fr: 'Bonjour, bienvenue dans notre hôtel.',
        job: 'Hôtellerie',
      },
      { en: 'Who is there, please?', fr: 'Qui est là, s’il vous plaît ?', job: 'Sécurité' },
      { en: 'How can I help you?', fr: 'Comment puis-je vous aider ?', job: 'Centre d’appels' },
      { en: 'Have a good day!', fr: 'Bonne journée !' },
      {
        en: 'Hand me your passport, please.',
        fr: 'Passez-moi votre passeport, s’il vous plaît.',
        job: 'Aéroport',
      },
    ],
    jobs: ['pro-hotel', 'pro-callcenter', 'pro-securite', 'pro-aeroport'],
  },
  // ---------------------------------------------------------------------------
  {
    id: 'ship-sheep',
    title: 'i court / i long : ship / sheep',
    ipa: '/ɪ/ vs /iː/',
    difficulty: 3,
    why: 'Le français n’a qu’un seul « i » : on confond les deux sons anglais, ce qui change le sens (ship = bateau, sheep = mouton). C’est la confusion classique des francophones, partout en Afrique francophone.',
    tip: '/ɪ/ est court et relâché, comme le « i » français mais très bref. /iː/ est long et tendu : étire les lèvres en sourire et allonge le son. Compare la longueur : « shi‑p » vs « shiiii‑p ».',
    pairs: [
      { id: 'is-1', a: 'ship', b: 'sheep', note: 'bateau vs mouton' },
      { id: 'is-2', a: 'bit', b: 'beat', note: 'morceau vs battre' },
      {
        id: 'is-3',
        a: 'chip',
        b: 'cheap',
        note: 'frite vs pas cher — l’erreur qui coûte cher en boutique',
        job: 'vendeur : it’s very cheap!',
      },
      {
        id: 'is-4',
        a: 'live',
        b: 'leave',
        note: 'habiter vs partir — à ne pas confondre à l’aéroport',
        job: 'aéroport : when do we leave?',
      },
    ],
    words: [
      { en: 'ship', fr: 'bateau' },
      { en: 'sheep', fr: 'mouton' },
      { en: 'sit', fr: 's’asseoir', job: 'aéroport' },
      { en: 'seat', fr: 'siège', job: 'aéroport' },
      { en: 'it', fr: 'il, elle (neutre)' },
      { en: 'eat', fr: 'manger' },
      { en: 'listen', fr: 'écouter', job: 'centre d’appels' },
      { en: 'busy', fr: 'occupé, chargé' },
    ],
    shadowing: [
      {
        en: 'Is it cheap? Yes, it’s very cheap.',
        fr: 'C’est pas cher ? Oui, c’est très pas cher.',
        job: 'Vente',
      },
      { en: 'Please sit in your seat.', fr: 'Asseyez-vous à votre siège.', job: 'Aéroport' },
      { en: 'We live in the city center.', fr: 'Nous habitons au centre-ville.' },
      { en: 'I need to leave at six.', fr: 'Je dois partir à six heures.', job: 'Chauffeur' },
      {
        en: 'He is listening to you, madam.',
        fr: 'Il vous écoute, madame.',
        job: 'Centre d’appels',
      },
    ],
    jobs: ['pro-vente', 'pro-aeroport', 'pro-hotel', 'pro-chauffeur'],
  },
  // ---------------------------------------------------------------------------
  {
    id: 'full-fool',
    title: 'u court / u long : full / fool',
    ipa: '/ʊ/ vs /uː/',
    difficulty: 2,
    why: 'Le français n’a pas le /ʊ/ (u relâché) : on prononce tout « ou » comme dans « fou ». « Full » (plein) et « fool » (imbécile) ne doivent pas sonner pareil.',
    tip: '/ʊ/ est court, lèvres presque relâchées, comme un « ou » français bref. /uː/ est long, lèvres bien arrondies et avancées : « fooooul ».',
    pairs: [
      { id: 'uf-1', a: 'full', b: 'fool', note: 'plein vs imbécile' },
      { id: 'uf-2', a: 'pull', b: 'pool', note: 'tirer vs piscine' },
      { id: 'uf-3', a: 'look', b: 'Luke', note: 'regarder vs un prénom' },
      {
        id: 'uf-4',
        a: 'foot',
        b: 'food',
        note: 'pied vs nourriture — vital au restaurant',
        job: 'restaurant : the food is good.',
      },
    ],
    words: [
      { en: 'full', fr: 'plein, complet', job: 'hôtellerie' },
      { en: 'fool', fr: 'imbécile' },
      { en: 'look', fr: 'regarder', job: 'guide' },
      { en: 'good', fr: 'bon' },
      { en: 'book', fr: 'livre / réserver', job: 'hôtellerie' },
      { en: 'room', fr: 'chambre', job: 'hôtellerie' },
      { en: 'food', fr: 'nourriture', job: 'restaurant' },
      { en: 'foot', fr: 'pied' },
    ],
    shadowing: [
      {
        en: 'I’m sorry, we’re fully booked tonight.',
        fr: 'Désolé, nous sommes complets ce soir.',
        job: 'Hôtellerie',
      },
      { en: 'Look at this room, madam.', fr: 'Regardez cette chambre, madame.', job: 'Hôtellerie' },
      { en: 'The food is very good here.', fr: 'La nourriture est très bonne ici.', job: 'Guide' },
      {
        en: 'Put your luggage in the trunk, please.',
        fr: 'Mettez vos bagages dans le coffre, s’il vous plaît.',
        job: 'Chauffeur',
      },
    ],
    jobs: ['pro-hotel', 'pro-guide', 'pro-chauffeur', 'pro-vente'],
  },
  // ---------------------------------------------------------------------------
  {
    id: 'v-w',
    title: 'v / w : very / wary',
    ipa: '/v/ vs /w/',
    difficulty: 2,
    why: 'Dans plusieurs langues d’Afrique de l’Ouest (wolof, bambara, dioula…), /v/ et /w/ sont proches ou confondus : on dit « wery good » au lieu de « very good ». Les anglophones entendent une autre lettre.',
    tip: '/v/ = lèvre inférieure sur les dents du haut, comme le « v » français. /w/ = lèvres arrondies en avant, sans aucun contact, comme un « ou » très court avant la voyelle.',
    pairs: [
      { id: 'vw-1', a: 'very', b: 'wary', note: 'très vs méfiant' },
      { id: 'vw-2', a: 'vine', b: 'wine', note: 'vigne vs vin' },
      { id: 'vw-3', a: 'vet', b: 'wet', note: 'vétérinaire vs mouillé' },
      { id: 'vw-4', a: 'vest', b: 'west', note: 'gilet vs ouest' },
    ],
    words: [
      { en: 'very', fr: 'très', job: 'vendeur' },
      { en: 'welcome', fr: 'bienvenue', job: 'accueil' },
      { en: 'work', fr: 'travail' },
      { en: 'water', fr: 'eau', job: 'hôtellerie' },
      { en: 'view', fr: 'vue' },
      { en: 'visit', fr: 'visite' },
      { en: 'wait', fr: 'attendre', job: 'partout' },
      { en: 'well', fr: 'bien' },
    ],
    shadowing: [
      {
        en: 'Welcome! It’s very nice to see you.',
        fr: 'Bienvenue ! Ravie de vous voir.',
        job: 'Vente',
      },
      {
        en: 'We work every day of the week.',
        fr: 'Nous travaillons tous les jours de la semaine.',
      },
      {
        en: 'Wait for me at the west gate, please.',
        fr: 'Attendez-moi à la porte ouest, s’il vous plaît.',
        job: 'Chauffeur',
      },
      { en: 'Would you like some water?', fr: 'Voulez-vous de l’eau ?', job: 'Hôtellerie' },
      {
        en: 'I will visit the market this afternoon.',
        fr: 'Je visiterai le marché cet après-midi.',
        job: 'Guide',
      },
    ],
    jobs: ['pro-vente', 'pro-hotel', 'pro-chauffeur', 'pro-guide'],
  },
  // ---------------------------------------------------------------------------
  {
    id: 'r',
    title: 'Le « r » anglais : right / road',
    ipa: '/ɹ/',
    difficulty: 3,
    why: 'Le « r » français est guttural (vibration au fond de la gorge), le « r » anglais est un son doux produit avec la langue recourbée, sans vibration. Beaucoup de francophones africains gardent le « r » français ou le font rouler : « red » devient incompréhensible.',
    tip: 'Recourbe la pointe de la langue vers l’arrière du palais, sans la faire toucher, et laisse passer la voix : un « r » qui ressemble à un « w » très doux. Pas de vibration, pas de roulement.',
    pairs: [
      {
        id: 'r-1',
        a: 'right',
        b: 'light',
        note: 'droite vs lumière — à ne pas confondre en voiture',
        job: 'chauffeur : turn right!',
      },
      { id: 'r-2', a: 'red', b: 'led', note: 'rouge vs conduit (led)' },
      { id: 'r-3', a: 'road', b: 'load', note: 'route vs chargement', job: 'chauffeur' },
      { id: 'r-4', a: 'arrive', b: 'alive', note: 'arriver vs vivant' },
    ],
    words: [
      { en: 'right', fr: 'droite, exact', job: 'chauffeur' },
      { en: 'road', fr: 'route', job: 'chauffeur' },
      { en: 'red', fr: 'rouge' },
      { en: 'radio', fr: 'radio' },
      { en: 'arrive', fr: 'arriver' },
      { en: 'driver', fr: 'chauffeur', job: 'chauffeur' },
      { en: 'hurry', fr: 'se dépêcher' },
      { en: 'turn', fr: 'tourner', job: 'chauffeur' },
    ],
    shadowing: [
      {
        en: 'Turn right at the traffic lights.',
        fr: 'Tournez à droite aux feux.',
        job: 'Chauffeur',
      },
      {
        en: 'I’m the driver. Please get in.',
        fr: 'Je suis le chauffeur. Montez, s’il vous plaît.',
        job: 'Chauffeur',
      },
      {
        en: 'We arrived at the airport on time.',
        fr: 'Nous sommes arrivés à l’aéroport à l’heure.',
        job: 'Chauffeur',
      },
      {
        en: 'The road is very busy today.',
        fr: 'La route est très chargée aujourd’hui.',
        job: 'Chauffeur',
      },
      {
        en: 'Write your name here, please.',
        fr: 'Écrivez votre nom ici, s’il vous plaît.',
        job: 'Sécurité',
      },
    ],
    jobs: ['pro-chauffeur', 'pro-securite', 'pro-vente', 'pro-guide'],
  },
  // ---------------------------------------------------------------------------
  {
    id: 'bed-bad',
    title: 'è / a ouvert : bed / bad',
    ipa: '/ɛ/ vs /æ/',
    difficulty: 2,
    why: 'Le français n’a qu’un « è » : le « a » anglais très ouvert (æ, comme dans « bad ») est souvent prononcé « è ». « Bed » (lit) et « bad » (mauvais) doivent se distinguer — surtout à l’hôtel !',
    tip: '/ɛ/ = « è » français (lèvres détendues). /æ/ = ouvre grand la bouche, comme le « a » de « baa » ou le son du mouton : mâchoire qui descend.',
    pairs: [
      {
        id: 'eb-1',
        a: 'bed',
        b: 'bad',
        note: 'lit vs mauvais — l’hôtel !',
        job: 'hôtellerie : a bigger bed, please.',
      },
      { id: 'eb-2', a: 'men', b: 'man', note: 'des hommes vs un homme' },
      { id: 'eb-3', a: 'said', b: 'sad', note: 'dit vs triste' },
      { id: 'eb-4', a: 'left', b: 'laughed', note: 'à gauche vs ri (laughed)' },
    ],
    words: [
      { en: 'bed', fr: 'lit', job: 'hôtellerie' },
      { en: 'bad', fr: 'mauvais' },
      { en: 'bag', fr: 'sac', job: 'voyage' },
      { en: 'man', fr: 'homme' },
      { en: 'map', fr: 'carte (plan)', job: 'chauffeur' },
      { en: 'taxi', fr: 'taxi', job: 'chauffeur' },
      { en: 'ask', fr: 'demander' },
      { en: 'happy', fr: 'heureux' },
    ],
    shadowing: [
      {
        en: 'Can I have a bigger bed, please?',
        fr: 'Puis-je avoir un lit plus grand, s’il vous plaît ?',
        job: 'Hôtellerie',
      },
      { en: 'Is your bag in the taxi?', fr: 'Votre sac est-il dans le taxi ?', job: 'Chauffeur' },
      {
        en: 'That man is waiting at the gate.',
        fr: 'Cet homme attend à la porte.',
        job: 'Sécurité',
      },
      {
        en: 'Please ask the driver to stop here.',
        fr: 'Demandez au chauffeur de s’arrêter ici.',
        job: 'Chauffeur',
      },
      { en: 'The taxi is near the market.', fr: 'Le taxi est près du marché.' },
    ],
    jobs: ['pro-hotel', 'pro-chauffeur', 'pro-securite', 'pro-vente'],
  },
  // ---------------------------------------------------------------------------
  {
    id: 'endings',
    title: 'Terminaisons -ed et -s',
    ipa: '/-t/, /-d/, /-ɪd/ · /-s/, /-z/, /-ɪz/',
    difficulty: 3,
    why: 'En français on avale souvent les finales. En anglais, la terminaison change le temps (-ed : passé) ou le sens (-s : pluriel, 3e personne). Un même mot a 3 prononciations selon la dernière consonne : worked (/t/), played (/d/), wanted (/ɪd/).',
    tip: 'Écoute la dernière consonne du mot : sonore → -ed en /d/, sourde → -ed en /t/, t ou d → -ed en /ɪd/ (une syllabe de plus). Même logique pour -s : /s/, /z/ ou /ɪz/. Prononce toujours la finale !',
    pairs: [
      {
        id: 'ed-1',
        a: 'walk',
        b: 'walked',
        note: 'marcher vs il a marché — la finale /t/ compte',
      },
      {
        id: 'ed-2',
        a: 'play',
        b: 'played',
        note: 'jouer vs il a joué — la finale /d/',
      },
      {
        id: 'ed-3',
        a: 'want',
        b: 'wanted',
        note: 'vouloir vs il voulait — une syllabe en plus (/ɪd/)',
      },
      {
        id: 'ed-4',
        a: 'bag',
        b: 'back',
        note: 'sac vs dos — voisement de la consonne finale',
      },
    ],
    words: [
      { en: 'worked', fr: 'travaillé (il a travaillé)', job: 'entretien' },
      { en: 'stopped', fr: 'arrêté' },
      { en: 'played', fr: 'joué' },
      { en: 'opened', fr: 'ouvert' },
      { en: 'wanted', fr: 'voulait', job: 'hôtellerie' },
      { en: 'needed', fr: 'avait besoin' },
      { en: 'cats', fr: 'des chats' },
      { en: 'dogs', fr: 'des chiens' },
      { en: 'watches', fr: 'regarde / des montres' },
    ],
    shadowing: [
      {
        en: 'I worked at the hotel for two years.',
        fr: 'J’ai travaillé à l’hôtel pendant deux ans.',
        job: 'Hôtellerie',
      },
      {
        en: 'He stopped the car at the gate.',
        fr: 'Il a arrêté la voiture à la porte.',
        job: 'Sécurité',
      },
      {
        en: 'We wanted a room with two beds.',
        fr: 'Nous voulions une chambre avec deux lits.',
        job: 'Hôtellerie',
      },
      { en: 'She opened the door for the client.', fr: 'Elle a ouvert la porte au client.' },
      {
        en: 'The boxes are in the trunk.',
        fr: 'Les cartons sont dans le coffre.',
        job: 'Chauffeur',
      },
    ],
    jobs: ['pro-hotel', 'pro-callcenter', 'pro-chauffeur', 'pro-vente'],
  },
  // ---------------------------------------------------------------------------
  {
    id: 'clusters',
    title: 'Groupes de consonnes : school / stop',
    ipa: '/sk-/, /st-/, /sp-/, /str-/',
    difficulty: 2,
    why: 'Le français évite « s + consonne » en début de mot (on dit « école », pas « skol ») : on colle donc un « e » devant — « éschool », « éstop ». Ça marche rarement en anglais et ça rend le mot méconnaissable.',
    tip: 'Attaque directement par le « s », sans voyelle devant : « ss‑chool », « ss‑top ». Entraîne-toi à dire « ss… top » sans le « e » du début.',
    pairs: [
      { id: 'cl-1', a: 'school', b: 'cool', note: 'école vs cool — le « s » initial compte' },
      { id: 'cl-2', a: 'stop', b: 'top', note: 'arrêter vs sommet — « éstop » à éviter' },
      { id: 'cl-3', a: 'start', b: 'tart', note: 'commencer vs tarte' },
      { id: 'cl-4', a: 'speak', b: 'peak', note: 'parler vs pic' },
    ],
    words: [
      { en: 'school', fr: 'école' },
      { en: 'stop', fr: 'arrêter', job: 'chauffeur' },
      { en: 'start', fr: 'commencer' },
      { en: 'street', fr: 'rue', job: 'chauffeur' },
      { en: 'speak', fr: 'parler', job: 'centre d’appels' },
      { en: 'small', fr: 'petit', job: 'vendeur' },
      { en: 'slow', fr: 'lent' },
      { en: 'student', fr: 'étudiant' },
    ],
    shadowing: [
      { en: 'Stop here, please.', fr: 'Arrêtez-vous ici, s’il vous plaît.', job: 'Chauffeur' },
      {
        en: 'Speak slowly, please.',
        fr: 'Parlez lentement, s’il vous plaît.',
        job: 'Centre d’appels',
      },
      {
        en: 'Go straight on this street.',
        fr: 'Allez tout droit dans cette rue.',
        job: 'Chauffeur',
      },
      { en: 'The small bag, not the big one.', fr: 'Le petit sac, pas le grand.', job: 'Vente' },
      { en: 'The school is near the market.', fr: 'L’école est près du marché.' },
    ],
    jobs: ['pro-chauffeur', 'pro-callcenter', 'pro-vente', 'pro-securite'],
  },
];

export const SOUNDS_BY_ID: Record<string, SoundFocus> = Object.fromEntries(
  SOUNDS.map((s) => [s.id, s]),
);
