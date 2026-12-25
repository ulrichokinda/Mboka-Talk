import type { Lesson, Pack } from '../types';
import { LESSON_PACK_OF } from '../lib/store';
import { TRONC_LESSONS } from './tronc';
import { GRAMMAR_PACK, GRAMMAR_LESSONS } from './grammar';
import { PACK as CHAUFFEUR_PACK, LESSONS as CHAUFFEUR_LESSONS } from './professions/chauffeur';
import { PACK as SECURITE_PACK, LESSONS as SECURITE_LESSONS } from './professions/securite';
import { PACK as HOTEL_PACK, LESSONS as HOTEL_LESSONS } from './professions/hotellerie';
import { PACK as AEROPORT_PACK, LESSONS as AEROPORT_LESSONS } from './professions/aeroport';
import { PACK as VENTE_PACK, LESSONS as VENTE_LESSONS } from './professions/vente';
import { PACK as GUIDE_PACK, LESSONS as GUIDE_LESSONS } from './professions/guide';
import { PACK as CALLCENTER_PACK, LESSONS as CALLCENTER_LESSONS } from './professions/callcenter';
import { PACK as VIE_PACK, LESSONS as VIE_LESSONS } from './viePratique';
import { PACK as ARGENT_PACK, LESSONS as ARGENT_LESSONS } from './argent';
import { PACK as QUOTIDIEN_PACK, LESSONS as QUOTIDIEN_LESSONS } from './quotidien';
import { PACK_PARCOURS_FREE, PACK_PARCOURS_PLUS, PARCOURS_PLUS_LESSONS } from './parcoursPlus';

// ---------------------------------------------------------------------------
// Mboka Talk — Contenu V1
// Pack 1 « Premiers pas » = TRONC COMMUN (fiche projet — Priorité 3) : gratuit,
// 12 leçons (quotidien + santé + numérique + vie courante + méta-communication).
// Pack 2 « Voyage & Entretien » : payant (simulation FCFA en V1).
// Les 7 modules métiers (fiche projet — Priorité 1) sont ajoutés en fin de fichier.
// ---------------------------------------------------------------------------

export const PACKS: Pack[] = [
  {
    id: 'pack-debut',
    title: 'Premiers pas',
    subtitle: 'L’essentiel du quotidien, pour commencer sans risque',
    color: '#6b8f4e',
    // Le tronc commun (fiche §3) : 6 leçons de base + 6 nouvelles (src/data/tronc.ts)
    lessonIds: [
      'l-se-presenter',
      'l-bonjour',
      'l-nombres',
      'l-marche',
      'l-telephone',
      'l-commerce',
      't-urgence',
      't-medecin',
      't-numerique',
      't-heures',
      't-resto',
      't-comprendre',
    ],
    // Fiche d'urgence « quotidien » (fiche §3.2) : 10 phrases transverses
    emergency: [
      { en: 'Help! Please call the police.', fr: 'Au secours ! Appelez la police.' },
      { en: 'I need a doctor.', fr: 'J’ai besoin d’un médecin.' },
      { en: 'Where is the hospital?', fr: 'Où est l’hôpital ?' },
      { en: 'Call an ambulance, please.', fr: 'Appelez une ambulance, s’il vous plaît.' },
      { en: 'I’m lost. Can you help me?', fr: 'Je suis perdu(e). Pouvez-vous m’aider ?' },
      { en: 'My phone is out of credit.', fr: 'Je n’ai plus de crédit téléphonique.' },
      {
        en: 'I’ll send the money by mobile money.',
        fr: 'Je vais envoyer l’argent par mobile money.',
      },
      {
        en: 'Sorry, I don’t understand. Speak slowly, please.',
        fr: 'Désolé, je ne comprends pas. Parlez lentement, s’il vous plaît.',
      },
      { en: 'How much is it?', fr: 'C’est combien ?' },
      { en: 'Thank you very much.', fr: 'Merci beaucoup.' },
    ],
  },
  {
    id: 'pack-voyage',
    title: 'Voyage & Entretien',
    subtitle: 'Se déplacer, voyager, décrocher un emploi',
    priceFcfa: 1500,
    color: '#c08a2e',
    lessonIds: ['l-ville', 'l-aeroport', 'l-entretien'],
  },
];

export const LESSONS: Lesson[] = [
  // ============================== PACK 1 ==================================
  {
    id: 'l-se-presenter',
    packId: 'pack-debut',
    order: 1,
    title: 'Se présenter',
    durationMin: 6,
    goal: 'Dire ton nom, ton âge et d’où tu viens — pour un premier contact.',
    intro:
      'Au travail, à l’église, en ligne : savoir se présenter en anglais ouvre la conversation. C’est la première chose qu’on te demandera dans un entretien ou chez un client étranger.',
    vocab: [
      { en: 'hello', fr: 'bonjour, salut' },
      { en: 'name', fr: 'nom', example: 'My name is Grace.', exampleFr: 'Mon nom est Grace.' },
      { en: 'I am / I’m', fr: 'je suis / je m’appelle' },
      { en: 'you', fr: 'tu, vous', example: 'And you?', exampleFr: 'Et toi ?' },
      {
        en: 'from',
        fr: 'de, depuis',
        example: 'I’m from Abidjan.',
        exampleFr: 'Je viens d’Abidjan.',
      },
      { en: 'year (old)', fr: 'an (âge)', example: 'I’m 25 years old.', exampleFr: 'J’ai 25 ans.' },
      {
        en: 'happy',
        fr: 'content, heureux',
        example: 'Nice to meet you!',
        exampleFr: 'Enchanté de te rencontrer !',
      },
    ],
    phrases: [
      { en: 'Hello! My name is …', fr: 'Bonjour ! Je m’appelle …' },
      { en: 'What is your name?', fr: 'Comment tu t’appelles ?' },
      { en: 'I’m from Dakar.', fr: 'Je viens de Dakar.' },
      { en: 'Nice to meet you.', fr: 'Enchanté(e). Ravi(e) de te rencontrer.' },
      { en: 'See you later!', fr: 'À plus tard !' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Hello! My name is Patrick. What is your name?',
        fr: 'Bonjour ! Je m’appelle Patrick. Comment tu t’appelles ?',
      },
      { who: 'B', en: 'Hi Patrick! I’m Sarah.', fr: 'Salut Patrick ! Je suis Sarah.' },
      {
        who: 'A',
        en: 'Nice to meet you, Sarah. Where are you from?',
        fr: 'Enchanté, Sarah. D’où viens-tu ?',
      },
      { who: 'B', en: 'I’m from Dakar. And you?', fr: 'Je viens de Dakar. Et toi ?' },
      {
        who: 'A',
        en: 'I’m from Abidjan. Welcome!',
        fr: 'Je viens d’Abidjan. Bienvenue !',
      },
    ],
    speakers: { a: 'Vous', b: 'Sarah' },
    tip: 'En anglais, on prononce le « th » de *the* et *this* avec la langue entre les dents. Écoute et répète plusieurs fois.',
  },
  {
    id: 'l-bonjour',
    packId: 'pack-debut',
    order: 2,
    title: 'Bonjour et au revoir',
    durationMin: 5,
    goal: 'Saluer selon le moment de la journée et demander des nouvelles.',
    intro:
      'Une salutation bien placée met ton client à l’aise. En anglais, le choix du mot dépend de l’heure : on ne dit pas « bonjour » le soir.',
    vocab: [
      { en: 'good morning', fr: 'bonjour (le matin)' },
      { en: 'good afternoon', fr: 'bonjour (l’après-midi)' },
      { en: 'good evening', fr: 'bonsoir' },
      { en: 'good night', fr: 'bonne nuit' },
      { en: 'how', fr: 'comment', example: 'How are you?', exampleFr: 'Comment vas-tu ?' },
      {
        en: 'fine',
        fr: 'bien, en forme',
        example: 'I’m fine, thank you.',
        exampleFr: 'Je vais bien, merci.',
      },
      { en: 'goodbye', fr: 'au revoir' },
    ],
    phrases: [
      { en: 'Good morning! How are you?', fr: 'Bonjour ! Comment vas-tu ?' },
      { en: 'I’m fine, thank you. And you?', fr: 'Je vais bien, merci. Et toi ?' },
      { en: 'Have a good day!', fr: 'Bonne journée !' },
      { en: 'Goodbye, see you tomorrow.', fr: 'Au revoir, à demain.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good morning, Madame! How are you?',
        fr: 'Bonjour, Madame ! Comment allez-vous ?',
      },
      { who: 'B', en: 'I’m fine, thank you. And you?', fr: 'Je vais bien, merci. Et vous ?' },
      {
        who: 'A',
        en: 'Very well, thanks. Have a good day!',
        fr: 'Très bien, merci. Bonne journée !',
      },
      { who: 'B', en: 'Thank you, you too. Goodbye!', fr: 'Merci, à vous aussi. Au revoir !' },
    ],
    speakers: { a: 'Vous', b: 'Cliente' },
    tip: '« Thank you » se prononce presque « tchenk you ». Ne dis jamais « good night » pour dire bonsoir en arrivant : c’est pour le coucher.',
  },
  {
    id: 'l-nombres',
    packId: 'pack-debut',
    order: 3,
    title: 'Les nombres et les prix',
    durationMin: 6,
    goal: 'Compter jusqu’à 100 et comprendre un prix en anglais.',
    intro:
      'Prix, heures, téléphone : les nombres reviennent partout. Au marché comme en boutique, comprendre « fifty » ou « one hundred » évite les malentendus.',
    vocab: [
      { en: 'one, two, three', fr: 'un, deux, trois' },
      { en: 'ten', fr: 'dix' },
      { en: 'twenty', fr: 'vingt' },
      { en: 'fifty', fr: 'cinquante' },
      { en: 'one hundred', fr: 'cent' },
      { en: 'price', fr: 'prix', example: 'What is the price?', exampleFr: 'C’est combien ?' },
      { en: 'money', fr: 'argent' },
    ],
    phrases: [
      { en: 'How much is it?', fr: 'C’est combien ?' },
      { en: 'It’s two thousand francs.', fr: 'C’est deux mille francs.' },
      { en: 'That’s too expensive.', fr: 'C’est trop cher.' },
      { en: 'It’s cheap.', fr: 'C’est bon marché, pas cher.' },
    ],
    dialogue: [
      { who: 'A', en: 'How much is this phone?', fr: 'Combien coûte ce téléphone ?' },
      { who: 'B', en: 'It’s fifty thousand francs.', fr: 'C’est cinquante mille francs.' },
      {
        who: 'A',
        en: 'Fifty thousand? That’s too expensive!',
        fr: 'Cinquante mille ? C’est trop cher !',
      },
      {
        who: 'B',
        en: 'Okay, forty-five thousand for you.',
        fr: 'D’accord, quarante-cinq mille pour vous.',
      },
      { who: 'A', en: 'Deal! I take it.', fr: 'Marché conclu ! Je le prends.' },
    ],
    speakers: { a: 'Vous', b: 'Vendeur' },
    tip: 'En anglais, « thousand » = mille et « hundred » = cent. « Two thousand » = deux mille. Pas de « et » entre les dizaines : 45 = forty-five.',
  },
  {
    id: 'l-marche',
    packId: 'pack-debut',
    order: 4,
    title: 'Négocier un prix',
    durationMin: 7,
    goal: 'Acheter et négocier poliment, en vrai, au marché ou en boutique.',
    intro:
      'Négocier n’est pas impoli en Afrique : c’est normal, surtout avec un client étranger. Connaître les bonnes phrases en anglais te permet de défendre ton prix ou de faire une bonne affaire.',
    vocab: [
      { en: 'market', fr: 'marché' },
      {
        en: 'to buy',
        fr: 'acheter',
        example: 'I want to buy this.',
        exampleFr: 'Je veux acheter ceci.',
      },
      { en: 'to sell', fr: 'vendre' },
      { en: 'cheap', fr: 'pas cher' },
      {
        en: 'expensive',
        fr: 'cher',
        example: 'It’s too expensive.',
        exampleFr: 'C’est trop cher.',
      },
      { en: 'price', fr: 'prix' },
      { en: 'discount', fr: 'réduction' },
      {
        en: 'to reduce',
        fr: 'réduire, baisser',
        example: 'Can you reduce the price?',
        exampleFr: 'Pouvez-vous baisser le prix ?',
      },
    ],
    phrases: [
      { en: 'How much is this?', fr: 'C’est combien, ça ?' },
      { en: 'It’s too expensive for me.', fr: 'C’est trop cher pour moi.' },
      { en: 'Can you reduce the price?', fr: 'Pouvez-vous baisser le prix ?' },
      { en: 'I give you a discount.', fr: 'Je vous fais une réduction.' },
      { en: 'Okay, I take it. Thank you!', fr: 'D’accord, je le prends. Merci !' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good morning! How much is this shirt?',
        fr: 'Bonjour ! C’est combien cette chemise ?',
      },
      { who: 'B', en: 'It’s ten thousand francs.', fr: 'C’est dix mille francs.' },
      {
        who: 'A',
        en: 'Ten thousand? It’s too expensive for me.',
        fr: 'Dix mille ? C’est trop cher pour moi.',
      },
      {
        who: 'B',
        en: 'Okay… I give you a discount: eight thousand.',
        fr: 'D’accord… Je vous fais une réduction : huit mille.',
      },
      { who: 'A', en: 'Perfect. I take it!', fr: 'Parfait. Je le prends !' },
    ],
    speakers: { a: 'Vous', b: 'Vendeur' },
    tip: 'Pour négocier sans être agressif, utilise « please » et « for me » : « That’s too expensive *for me* » sonne poli, pas accusateur.',
  },
  {
    id: 'l-telephone',
    packId: 'pack-debut',
    order: 5,
    title: 'Répondre au téléphone',
    durationMin: 6,
    goal: 'Décrocher, prendre un message et demander de répéter.',
    intro:
      'Au téléphone, on ne voit pas les gestes : la voix fait tout. Quelques phrases simples suffisent pour gérer un appel professionnel avec un anglophone.',
    vocab: [
      { en: 'phone call', fr: 'appel téléphonique' },
      { en: 'to call back', fr: 'rappeler' },
      {
        en: 'message',
        fr: 'message',
        example: 'Can I leave a message?',
        exampleFr: 'Puis-je laisser un message ?',
      },
      {
        en: 'slowly',
        fr: 'lentement',
        example: 'Please speak slowly.',
        exampleFr: 'Parlez lentement, s’il vous plaît.',
      },
      {
        en: 'again',
        fr: 'encore, de nouveau',
        example: 'Can you say that again?',
        exampleFr: 'Pouvez-vous répéter ?',
      },
      { en: 'later', fr: 'plus tard' },
    ],
    phrases: [
      { en: 'Hello? Who is speaking?', fr: 'Allô ? Qui est à l’appareil ?' },
      { en: 'Can you speak slowly, please?', fr: 'Pouvez-vous parler plus lentement ?' },
      { en: 'Can you say that again, please?', fr: 'Pouvez-vous répéter, s’il vous plaît ?' },
      {
        en: 'He is not here. Can I take a message?',
        fr: 'Il n’est pas là. Puis-je prendre un message ?',
      },
      { en: 'I’ll call you back later.', fr: 'Je vous rappellerai plus tard.' },
    ],
    dialogue: [
      { who: 'A', en: 'Hello? Who is speaking?', fr: 'Allô ? Qui est à l’appareil ?' },
      { who: 'B', en: 'This is Mr Johnson from the office.', fr: 'C’est M. Johnson, du bureau.' },
      {
        who: 'A',
        en: 'Sorry, can you speak slowly, please?',
        fr: 'Pardon, pouvez-vous parler lentement ?',
      },
      { who: 'B', en: 'Of course. Is Paul there?', fr: 'Bien sûr. Paul est-il là ?' },
      {
        who: 'A',
        en: 'He is not here. Can I take a message?',
        fr: 'Il n’est pas là. Puis-je prendre un message ?',
      },
      {
        who: 'B',
        en: 'Yes, please. Tell him to call me back.',
        fr: 'Oui, s’il vous plaît. Dites-lui de me rappeler.',
      },
    ],
    speakers: { a: 'Vous', b: 'M. Johnson' },
    tip: 'Ne traduis pas « allô » par « allo » : on dit « hello? ». Et au téléphone, « this is Patrick » = « c’est Patrick », pas « I am Patrick ».',
  },
  {
    id: 'l-commerce',
    packId: 'pack-debut',
    order: 6,
    title: 'Servir un client',
    durationMin: 7,
    goal: 'Accueillir un client, répondre à ses besoins et conclure la vente.',
    intro:
      'Chauffeur, vendeur, réceptionniste, agent : servir un client anglophone, c’est de l’argent en plus. Maîtrise l’accueil, l’offre et la conclusion.',
    vocab: [
      { en: 'customer', fr: 'client' },
      { en: 'to help', fr: 'aider', example: 'Can I help you?', exampleFr: 'Puis-je vous aider ?' },
      {
        en: 'to wait',
        fr: 'attendre',
        example: 'Please wait a moment.',
        exampleFr: 'Attendez un instant.',
      },
      { en: 'cash', fr: 'espèces' },
      { en: 'mobile money', fr: 'argent mobile (Momo, OM…)' },
      { en: 'size', fr: 'taille, pointure' },
      { en: 'color', fr: 'couleur' },
    ],
    phrases: [
      { en: 'Welcome! How can I help you?', fr: 'Bienvenue ! Comment puis-je vous aider ?' },
      { en: 'What size do you need?', fr: 'Quelle taille vous faut-il ?' },
      { en: 'Just a moment, please.', fr: 'Un instant, s’il vous plaît.' },
      { en: 'Cash or mobile money?', fr: 'Espèces ou argent mobile ?' },
      { en: 'Thank you for your visit. Come again!', fr: 'Merci de votre visite. Revenez !' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Welcome! How can I help you?',
        fr: 'Bienvenue ! Comment puis-je vous aider ?',
      },
      { who: 'B', en: 'I’m looking for a blue shirt.', fr: 'Je cherche une chemise bleue.' },
      { who: 'A', en: 'What size do you need?', fr: 'Quelle taille vous faut-il ?' },
      {
        who: 'B',
        en: 'Large, please. How much is it?',
        fr: 'Large, s’il vous plaît. C’est combien ?',
      },
      {
        who: 'A',
        en: 'Eight thousand francs. Cash or mobile money?',
        fr: 'Huit mille francs. Espèces ou argent mobile ?',
      },
      { who: 'B', en: 'Mobile money. Here you go.', fr: 'Argent mobile. Voilà.' },
      { who: 'A', en: 'Thank you! Come again!', fr: 'Merci ! Revenez !' },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: '« Here you go » = « voilà, tenez ». C’est la petite phrase que les anglophones attendent quand on leur tend quelque chose.',
  },

  // ============================== PACK 2 ==================================
  {
    id: 'l-ville',
    packId: 'pack-voyage',
    order: 1,
    title: 'Se déplacer en ville',
    durationMin: 7,
    goal: 'Demander son chemin, prendre un taxi et comprendre les indications.',
    intro:
      'En voyage ou avec un passager étranger : savoir demander et donner une direction en anglais, c’est indispensable. On pratique les taxis et les repères simples.',
    vocab: [
      {
        en: 'street',
        fr: 'rue',
        example: 'Go straight on this street.',
        exampleFr: 'Allez tout droit dans cette rue.',
      },
      { en: 'left / right', fr: 'gauche / droite' },
      { en: 'straight', fr: 'tout droit' },
      { en: 'taxi', fr: 'taxi' },
      { en: 'far / near', fr: 'loin / près', example: 'Is it far?', exampleFr: 'C’est loin ?' },
      { en: 'bus stop', fr: 'arrêt de bus' },
    ],
    phrases: [
      { en: 'Excuse me, where is the market?', fr: 'Excusez-moi, où est le marché ?' },
      { en: 'Turn left, then go straight.', fr: 'Tournez à gauche, puis allez tout droit.' },
      { en: 'Is it far from here?', fr: 'C’est loin d’ici ?' },
      { en: 'Take me to the hotel, please.', fr: 'Emmenez-moi à l’hôtel, s’il vous plaît.' },
      { en: 'How much is the ride?', fr: 'C’est combien, la course ?' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Excuse me, where is the bus stop?',
        fr: 'Excusez-moi, où est l’arrêt de bus ?',
      },
      {
        who: 'B',
        en: 'Turn left at the corner. It’s near the market.',
        fr: 'Tournez à gauche au coin. C’est près du marché.',
      },
      { who: 'A', en: 'Is it far from here?', fr: 'C’est loin d’ici ?' },
      { who: 'B', en: 'No, five minutes on foot.', fr: 'Non, cinq minutes à pied.' },
      { who: 'A', en: 'Thank you very much!', fr: 'Merci beaucoup !' },
    ],
    speakers: { a: 'Vous', b: 'Habitant' },
    tip: 'Pour héler un taxi, dis simplement « Taxi! ». Pour négocier la course avant de monter : « How much to the airport? »',
  },
  {
    id: 'l-aeroport',
    packId: 'pack-voyage',
    order: 2,
    title: 'À l’aéroport',
    durationMin: 7,
    goal: 'Passer l’enregistrement, comprendre les annonces et l’embarquement.',
    intro:
      'Le voyage à l’étranger commence à l’aéroport. Ces phrases couvrent l’enregistrement, les bagages et l’embarquement — les moments où tout se joue.',
    vocab: [
      { en: 'airport', fr: 'aéroport' },
      { en: 'passport', fr: 'passeport' },
      { en: 'luggage / bag', fr: 'bagage / sac' },
      {
        en: 'flight',
        fr: 'vol',
        example: 'What time is the flight?',
        exampleFr: 'Le vol est à quelle heure ?',
      },
      { en: 'boarding pass', fr: 'carte d’embarquement' },
      { en: 'gate', fr: 'porte (d’embarquement)' },
      { en: 'to arrive / to depart', fr: 'arriver / partir' },
    ],
    phrases: [
      { en: 'Where is the check-in desk?', fr: 'Où est le comptoir d’enregistrement ?' },
      { en: 'Can I see your passport, please?', fr: 'Puis-je voir votre passeport ?' },
      { en: 'How many bags do you have?', fr: 'Combien de bagages avez-vous ?' },
      { en: 'The flight to Paris departs at 8.', fr: 'Le vol pour Paris part à 8 heures.' },
      { en: 'Boarding is at gate 4.', fr: 'L’embarquement se fait à la porte 4.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good morning. Can I see your passport, please?',
        fr: 'Bonjour. Puis-je voir votre passeport ?',
      },
      { who: 'B', en: 'Here you go.', fr: 'Voilà.' },
      {
        who: 'A',
        en: 'Thank you. How many bags do you have?',
        fr: 'Merci. Combien de bagages avez-vous ?',
      },
      {
        who: 'B',
        en: 'One bag. What time is boarding?',
        fr: 'Un sac. L’embarquement est à quelle heure ?',
      },
      { who: 'A', en: 'Boarding is at gate 4, at 7:30.', fr: 'L’embarquement, porte 4, à 7 h 30.' },
    ],
    speakers: { a: 'Agent', b: 'Vous' },
    tip: '« Check-in » et « boarding » sont les mêmes mots qu’en français — mais on les prononce à l’anglaise : « tchék-inn », « bord-ingue ».',
  },
  {
    id: 'l-entretien',
    packId: 'pack-voyage',
    order: 3,
    title: 'L’entretien d’embauche',
    durationMin: 8,
    goal: 'Te présenter, parler de ton expérience et de tes motivations.',
    intro:
      'Un entretien en anglais, c’est souvent un salaire meilleur. Prépare les trois questions classiques : parle de toi, de ton expérience, de tes disponibilités.',
    vocab: [
      {
        en: 'job',
        fr: 'emploi',
        example: 'I’m looking for a job.',
        exampleFr: 'Je cherche un emploi.',
      },
      {
        en: 'experience',
        fr: 'expérience',
        example: 'I have two years of experience.',
        exampleFr: 'J’ai deux ans d’expérience.',
      },
      { en: 'to work', fr: 'travailler' },
      { en: 'hard-working', fr: 'travailleur, sérieux' },
      { en: 'available', fr: 'disponible' },
      { en: 'salary', fr: 'salaire' },
    ],
    phrases: [
      { en: 'Tell me about yourself.', fr: 'Parlez-moi de vous.' },
      { en: 'I can start immediately.', fr: 'Je peux commencer tout de suite.' },
      { en: 'Why do you want this job?', fr: 'Pourquoi voulez-vous ce poste ?' },
      { en: 'I’m hard-working and I learn fast.', fr: 'Je suis sérieux et j’apprends vite.' },
      { en: 'What is the salary?', fr: 'Quel est le salaire ?' },
    ],
    dialogue: [
      { who: 'A', en: 'Hello. Tell me about yourself.', fr: 'Bonjour. Parlez-moi de vous.' },
      {
        who: 'B',
        en: 'My name is Christian. I have three years of experience in sales.',
        fr: 'Je m’appelle Christian. J’ai trois ans d’expérience dans la vente.',
      },
      { who: 'A', en: 'Why do you want this job?', fr: 'Pourquoi voulez-vous ce poste ?' },
      {
        who: 'B',
        en: 'I’m hard-working, I learn fast, and I love to serve customers.',
        fr: 'Je suis sérieux, j’apprends vite, et j’aime servir les clients.',
      },
      { who: 'A', en: 'When can you start?', fr: 'Quand pouvez-vous commencer ?' },
      { who: 'B', en: 'I can start immediately.', fr: 'Je peux commencer tout de suite.' },
    ],
    speakers: { a: 'Recruteur', b: 'Vous' },
    tip: 'Ne dis jamais « I have experience of work » : on dit « I have experience **in** sales » ou « **in** customer service ».',
  },
];

// ---------------------------------------------------------------------------
// Modules métiers (fiche projet — Priorité 1) : ajoutés après le contenu de base.
// ---------------------------------------------------------------------------
PACKS.push(
  GRAMMAR_PACK,
  CHAUFFEUR_PACK,
  SECURITE_PACK,
  HOTEL_PACK,
  AEROPORT_PACK,
  VENTE_PACK,
  GUIDE_PACK,
  CALLCENTER_PACK,
  VIE_PACK,
  ARGENT_PACK,
  QUOTIDIEN_PACK,
  PACK_PARCOURS_FREE,
  PACK_PARCOURS_PLUS,
);
LESSONS.push(...TRONC_LESSONS);
LESSONS.push(...GRAMMAR_LESSONS);
LESSONS.push(
  ...CHAUFFEUR_LESSONS,
  ...SECURITE_LESSONS,
  ...HOTEL_LESSONS,
  ...AEROPORT_LESSONS,
  ...VENTE_LESSONS,
  ...GUIDE_LESSONS,
  ...CALLCENTER_LESSONS,
  ...VIE_LESSONS,
  ...ARGENT_LESSONS,
  ...QUOTIDIEN_LESSONS,
  ...PARCOURS_PLUS_LESSONS,
);

export const PACKS_BY_ID: Record<string, Pack> = Object.fromEntries(PACKS.map((p) => [p.id, p]));
export const LESSONS_BY_ID: Record<string, Lesson> = Object.fromEntries(
  LESSONS.map((l) => [l.id, l]),
);

export function getPackLessons(packId: string): Lesson[] {
  return LESSONS.filter((l) => l.packId === packId).sort((a, b) => a.order - b.order);
}

// Index utilisé par le store pour vérifier verrou/ordre sans import circulaire.
// (clés : à la fois les ids de packs et les ids de leçons)
PACKS.forEach((p, idx) => {
  LESSON_PACK_OF[p.id] = { priceFcfa: p.priceFcfa, index: idx };
  p.lessonIds.forEach((id) => {
    LESSON_PACK_OF[id] = { priceFcfa: p.priceFcfa, index: idx };
  });
});
