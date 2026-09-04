// Module « Tronc commun » (fiche projet — Priorité 3, cadrage MVP §3)
// 6 nouvelles leçons gratuites qui complètent le pack « Premiers pas » (12 leçons) :
// les catégories 4-8 du quotidien (santé/urgence, numérique/mobile money,
// heures & rendez-vous, commander à manger, méta-communication).
// Format identique aux autres leçons : objectif → vocabulaire → phrases →
// dialogue → test auto-généré → bilan. Contenu panafricain (aucun pays unique).

import type { Lesson } from '../types';

export const TRONC_LESSONS: Lesson[] = [
  {
    id: 't-urgence',
    packId: 'pack-debut',
    order: 7,
    title: 'Urgences : demander de l’aide',
    durationMin: 6,
    goal: 'Appeler à l’aide et réagir en cas de danger, d’accident ou de vol.',
    intro:
      'Un accident, un vol, un incendie : quand chaque seconde compte, cinq phrases en anglais peuvent sauver la situation — devant un touriste, un visiteur anglophone, ou même à l’étranger.',
    vocab: [
      { en: 'help', fr: 'au secours, de l’aide' },
      { en: 'emergency', fr: 'urgence' },
      {
        en: 'to call',
        fr: 'appeler',
        example: 'Call the police!',
        exampleFr: 'Appelez la police !',
      },
      { en: 'the police', fr: 'la police' },
      { en: 'an ambulance', fr: 'une ambulance' },
      { en: 'a fire', fr: 'un incendie' },
      { en: 'an accident', fr: 'un accident' },
      {
        en: 'stolen',
        fr: 'volé(e)',
        example: 'My phone was stolen.',
        exampleFr: 'On m’a volé mon téléphone.',
      },
      { en: 'I’m lost', fr: 'je suis perdu(e)' },
      { en: 'to stay calm', fr: 'rester calme' },
    ],
    phrases: [
      { en: 'Help! Please help me!', fr: 'Au secours ! Aidez-moi, s’il vous plaît !' },
      { en: 'Call the police!', fr: 'Appelez la police !' },
      { en: 'Call an ambulance, please!', fr: 'Appelez une ambulance, s’il vous plaît !' },
      { en: 'There is a fire!', fr: 'Il y a un incendie !' },
      { en: 'My bag was stolen, at the market.', fr: 'On m’a volé mon sac, au marché.' },
      { en: 'Please stay calm. Help is coming.', fr: 'Restez calme. L’aide arrive.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Help! Please help me! Someone stole my phone!',
        fr: 'Au secours ! Aidez-moi ! On m’a volé mon téléphone !',
      },
      {
        who: 'B',
        en: 'Calm down. Where are you now?',
        fr: 'Calmez-vous. Où êtes-vous maintenant ?',
      },
      { who: 'A', en: 'I’m in front of the big mosque.', fr: 'Je suis devant la grande mosquée.' },
      {
        who: 'B',
        en: 'Okay. Call the police: the number is 17.',
        fr: 'D’accord. Appelez la police : le numéro est le 17.',
      },
      {
        who: 'A',
        en: 'Can you call them for me, please?',
        fr: 'Pouvez-vous les appeler pour moi, s’il vous plaît ?',
      },
      {
        who: 'B',
        en: 'Of course. Stay here, I’ll call right now.',
        fr: 'Bien sûr. Restez ici, j’appelle tout de suite.',
      },
    ],
    speakers: { a: 'Vous', b: 'Passant anglophone' },
    tip: 'D’abord « Help! », ensuite le lieu : « Help! At the market! ». Donne toujours un repère simple (mosquée, marché, grand magasin).',
  },
  {
    id: 't-medecin',
    packId: 'pack-debut',
    order: 8,
    title: 'Chez le médecin et à la pharmacie',
    durationMin: 7,
    goal: 'Expliquer ce qui ne va pas et acheter le bon médicament.',
    intro:
      'Fièvre, paludisme suspecté, maux de tête : chez un médecin anglophone ou à la pharmacie, il faut décrire ses symptômes simplement. Voici les phrases qui permettent de se faire comprendre vite.',
    vocab: [
      { en: 'sick', fr: 'malade', example: 'I feel sick.', exampleFr: 'Je me sens malade.' },
      { en: 'a headache', fr: 'un mal de tête' },
      { en: 'a fever', fr: 'de la fièvre' },
      { en: 'malaria', fr: 'le paludisme' },
      {
        en: 'to hurt',
        fr: 'faire mal',
        example: 'My head hurts.',
        exampleFr: 'J’ai mal à la tête.',
      },
      { en: 'medicine', fr: 'un médicament' },
      { en: 'the pharmacy', fr: 'la pharmacie' },
      { en: 'the doctor', fr: 'le médecin' },
      { en: 'since', fr: 'depuis', example: 'Since yesterday.', exampleFr: 'Depuis hier.' },
    ],
    phrases: [
      { en: 'I don’t feel well.', fr: 'Je ne me sens pas bien.' },
      { en: 'I have a fever and a headache.', fr: 'J’ai de la fièvre et mal à la tête.' },
      { en: 'My stomach hurts.', fr: 'J’ai mal au ventre.' },
      {
        en: 'Do you have medicine for malaria?',
        fr: 'Avez-vous un médicament contre le paludisme ?',
      },
      { en: 'Where is the pharmacy?', fr: 'Où est la pharmacie ?' },
    ],
    dialogue: [
      { who: 'B', en: 'Good morning. What’s wrong?', fr: 'Bonjour. Qu’est-ce qui ne va pas ?' },
      {
        who: 'A',
        en: 'I feel sick. I have a fever since yesterday.',
        fr: 'Je me sens mal. J’ai de la fièvre depuis hier.',
      },
      { who: 'B', en: 'Where does it hurt?', fr: 'Où avez-vous mal ?' },
      {
        who: 'A',
        en: 'My head hurts, and I feel very tired.',
        fr: 'J’ai mal à la tête, et je me sens très fatigué.',
      },
      {
        who: 'B',
        en: 'Take this medicine, two times a day.',
        fr: 'Prenez ce médicament, deux fois par jour.',
      },
      { who: 'A', en: 'Thank you, doctor. How much is it?', fr: 'Merci, docteur. C’est combien ?' },
    ],
    speakers: { a: 'Vous', b: 'Médecin' },
    tip: 'Dis depuis quand ça dure : « since yesterday » (depuis hier), « since this morning » (depuis ce matin). C’est la première question du médecin.',
  },
  {
    id: 't-numerique',
    packId: 'pack-debut',
    order: 9,
    title: 'Téléphone, WhatsApp et mobile money',
    durationMin: 7,
    goal: 'Gérer un appel, une recharge et un paiement mobile en anglais.',
    intro:
      'Téléphone, WhatsApp, mobile money : la vie numérique est quotidienne. Avec un client ou un partenaire anglophone, savoir donner son numéro, demander une recharge ou confirmer un paiement évite bien des malentendus.',
    vocab: [
      { en: 'a phone number', fr: 'un numéro de téléphone' },
      { en: 'credit / airtime', fr: 'le crédit téléphonique' },
      { en: 'to send money', fr: 'envoyer de l’argent' },
      { en: 'mobile money', fr: 'le mobile money (Orange Money, MoMo…)' },
      { en: 'a code', fr: 'un code' },
      { en: 'my account', fr: 'mon compte' },
      { en: 'a voice note', fr: 'un message vocal' },
      {
        en: 'to confirm',
        fr: 'confirmer',
        example: 'Can you confirm the payment?',
        exampleFr: 'Pouvez-vous confirmer le paiement ?',
      },
      { en: 'out of credit', fr: 'sans crédit' },
    ],
    phrases: [
      { en: 'What’s your phone number?', fr: 'Quel est votre numéro de téléphone ?' },
      { en: 'My phone is out of credit.', fr: 'Je n’ai plus de crédit.' },
      {
        en: 'I’ll send the money by mobile money.',
        fr: 'Je vais envoyer l’argent par mobile money.',
      },
      {
        en: 'Check your phone, you have a code.',
        fr: 'Regardez votre téléphone, vous avez reçu un code.',
      },
      { en: 'Send me a voice note on WhatsApp.', fr: 'Envoyez-moi un message vocal sur WhatsApp.' },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'Hello! Can I pay you by mobile money?',
        fr: 'Bonjour ! Puis-je vous payer par mobile money ?',
      },
      {
        who: 'A',
        en: 'Yes, of course. What’s your number?',
        fr: 'Oui, bien sûr. Quel est votre numéro ?',
      },
      {
        who: 'B',
        en: 'It’s 07 56 43 21 09. How much do I send?',
        fr: 'C’est le 07 56 43 21 09. Combien dois-je envoyer ?',
      },
      {
        who: 'A',
        en: 'Five thousand francs. I’ll send you the code to confirm.',
        fr: 'Cinq mille francs. Je vous envoie le code pour confirmer.',
      },
      { who: 'B', en: 'Received. Thank you, bye!', fr: 'Reçu. Merci, au revoir !' },
    ],
    speakers: { a: 'Vous', b: 'Client anglophone' },
    tip: 'Pour confirmer, lis le code chiffre par chiffre : « five, zero, zero, zero ». Et « balance » en anglais = le solde, pas la balance du marché !',
  },
  {
    id: 't-heures',
    packId: 'pack-debut',
    order: 10,
    title: 'Heures, jours et rendez-vous',
    durationMin: 7,
    goal: 'Dire l’heure, poser un jour et fixer un rendez-vous sans ambiguïté.',
    intro:
      '« On se voit demain à quelle heure ? » À l’hôpital, en boutique ou avec un client, un rendez-vous mal compris coûte cher. Les heures et les jours se disent avec des petits mots très précis : at, on, o’clock.',
    vocab: [
      { en: 'what time', fr: 'à quelle heure' },
      { en: 'o’clock', fr: 'heure pile', example: 'At 9 o’clock.', exampleFr: 'À 9 heures.' },
      {
        en: 'half past',
        fr: 'et demie',
        example: 'Half past two.',
        exampleFr: 'Deux heures et demie.',
      },
      { en: 'today / tomorrow', fr: 'aujourd’hui / demain' },
      { en: 'yesterday', fr: 'hier' },
      { en: 'an appointment', fr: 'un rendez-vous' },
      {
        en: 'free',
        fr: 'disponible',
        example: 'Are you free tomorrow?',
        exampleFr: 'Êtes-vous libre demain ?',
      },
      { en: 'to meet', fr: 'se rencontrer, se voir' },
      { en: 'on Monday', fr: 'lundi' },
    ],
    phrases: [
      { en: 'What time is it?', fr: 'Quelle heure est-il ?' },
      { en: 'Let’s meet on Monday at 9 o’clock.', fr: 'Retrouvons-nous lundi à 9 heures.' },
      { en: 'Are you free tomorrow afternoon?', fr: 'Êtes-vous libre demain après-midi ?' },
      { en: 'Is 3 o’clock okay for you?', fr: 'Est-ce que 15 heures vous convient ?' },
      { en: 'Yes, that works. See you on Monday!', fr: 'Oui, ça marche. À lundi !' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Hello! Are you free this week?',
        fr: 'Bonjour ! Êtes-vous libre cette semaine ?',
      },
      {
        who: 'B',
        en: 'Yes. I’m free on Wednesday morning.',
        fr: 'Oui. Je suis libre mercredi matin.',
      },
      {
        who: 'A',
        en: 'Let’s meet on Wednesday at half past nine.',
        fr: 'Retrouvons-nous mercredi à 9 h 30.',
      },
      { who: 'B', en: 'Half past nine? Yes, that works for me.', fr: '9 h 30 ? Oui, ça me va.' },
      {
        who: 'A',
        en: 'Great. At the main entrance, near the taxi stand.',
        fr: 'Parfait. À l’entrée principale, près de la station de taxis.',
      },
      { who: 'B', en: 'Perfect. See you on Wednesday!', fr: 'Parfait. À mercredi !' },
    ],
    speakers: { a: 'Vous', b: 'Client anglophone' },
    tip: '« at » pour les heures (at 8 o’clock), « on » pour les jours (on Monday). Toujours répéter l’heure pour confirmer : « Half past nine, okay. »',
  },
  {
    id: 't-resto',
    packId: 'pack-debut',
    order: 11,
    title: 'Commander à manger',
    durationMin: 6,
    goal: 'Commander au restaurant ou à emporter, et payer sans stress.',
    intro:
      'Restaurant, snack-bar, plat à emporter : avec un serveur ou un client anglophone, commander se joue en cinq phrases. « I’d like… » ouvre toutes les portes, poliment.',
    vocab: [
      { en: 'the menu', fr: 'la carte, le menu' },
      {
        en: 'I’d like …',
        fr: 'je voudrais …',
        example: 'I’d like rice and chicken.',
        exampleFr: 'Je voudrais du riz et du poulet.',
      },
      { en: 'to order', fr: 'commander' },
      { en: 'water', fr: 'de l’eau' },
      { en: 'to take away', fr: 'à emporter' },
      { en: 'the bill', fr: 'l’addition' },
      { en: 'to pay', fr: 'payer' },
      {
        en: 'delicious',
        fr: 'délicieux',
        example: 'It’s delicious!',
        exampleFr: 'C’est délicieux !',
      },
    ],
    phrases: [
      { en: 'Can I see the menu, please?', fr: 'Puis-je voir la carte, s’il vous plaît ?' },
      { en: 'I’d like rice and grilled chicken.', fr: 'Je voudrais du riz et du poulet grillé.' },
      { en: 'A bottle of water, please.', fr: 'Une bouteille d’eau, s’il vous plaît.' },
      { en: 'Is it for here or to take away?', fr: 'C’est sur place ou à emporter ?' },
      {
        en: 'The bill, please. Can I pay by mobile money?',
        fr: 'L’addition, s’il vous plaît. Puis-je payer par mobile money ?',
      },
    ],
    dialogue: [
      { who: 'B', en: 'Welcome! Are you ready to order?', fr: 'Bienvenue ! Prêt à commander ?' },
      {
        who: 'A',
        en: 'Yes. I’d like rice and grilled chicken, please.',
        fr: 'Oui. Je voudrais du riz et du poulet grillé, s’il vous plaît.',
      },
      { who: 'B', en: 'Good choice. Anything to drink?', fr: 'Bon choix. À boire ?' },
      {
        who: 'A',
        en: 'A bottle of water, please. Is it for here?',
        fr: 'Une bouteille d’eau, s’il vous plaît. C’est sur place ?',
      },
      {
        who: 'B',
        en: 'Yes, sit here. It will be ready in ten minutes.',
        fr: 'Oui, asseyez-vous ici. Ce sera prêt dans dix minutes.',
      },
      {
        who: 'A',
        en: 'Thank you. Can I have the bill after?',
        fr: 'Merci. Puis-je avoir l’addition après ?',
      },
    ],
    speakers: { a: 'Vous', b: 'Serveur' },
    tip: '« I’d like » (je voudrais) est toujours plus poli que « I want » (je veux). Et pour emporter : « to take away », comme un « to go ».',
  },
  {
    id: 't-comprendre',
    packId: 'pack-debut',
    order: 12,
    title: 'Comprendre et se faire comprendre',
    durationMin: 6,
    goal: 'Faire répéter, ralentir et vérifier qu’on a bien compris.',
    intro:
      'Personne ne comprend tout du premier coup — surtout au téléphone ou avec un accent inconnu. Ces phrases sont le filet de sécurité de toutes les conversations : on les utilise sans gêne, même les anglophones le font.',
    vocab: [
      {
        en: 'to understand',
        fr: 'comprendre',
        example: 'I don’t understand.',
        exampleFr: 'Je ne comprends pas.',
      },
      { en: 'to repeat', fr: 'répéter' },
      { en: 'slowly', fr: 'lentement' },
      { en: 'again', fr: 'encore, de nouveau' },
      { en: 'to spell', fr: 'épeler' },
      { en: 'to write down', fr: 'écrire (noter)' },
      {
        en: 'to mean',
        fr: 'vouloir dire',
        example: 'What does it mean?',
        exampleFr: 'Qu’est-ce que ça veut dire ?',
      },
      { en: 'to check', fr: 'vérifier' },
    ],
    phrases: [
      { en: 'Sorry, I don’t understand.', fr: 'Pardon, je ne comprends pas.' },
      {
        en: 'Can you speak slowly, please?',
        fr: 'Pouvez-vous parler lentement, s’il vous plaît ?',
      },
      { en: 'Can you say that again, please?', fr: 'Pouvez-vous répéter, s’il vous plaît ?' },
      { en: 'What does “receipt” mean?', fr: 'Que veut dire « receipt » ?' },
      { en: 'Can you write it down, please?', fr: 'Pouvez-vous me l’écrire, s’il vous plaît ?' },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'So, the delivery is tomorrow at 8 in the morning.',
        fr: 'Donc, la livraison est demain à 8 heures du matin.',
      },
      {
        who: 'A',
        en: 'Sorry, can you speak slowly, please?',
        fr: 'Pardon, pouvez-vous parler lentement ?',
      },
      {
        who: 'B',
        en: 'Of course. The delivery is tomorrow, at 8 in the morning.',
        fr: 'Bien sûr. La livraison est demain, à 8 heures du matin.',
      },
      {
        who: 'A',
        en: 'Okay. So, tomorrow at 8, in front of the shop. Is that right?',
        fr: 'D’accord. Donc demain à 8 h, devant la boutique. C’est bien ça ?',
      },
      { who: 'B', en: 'Exactly. See you tomorrow!', fr: 'Exactement. À demain !' },
    ],
    speakers: { a: 'Vous', b: 'Client anglophone' },
    tip: 'Après avoir écouté, reformule avec « So, … » (donc, …) : c’est la meilleure façon de vérifier que tu as compris, et l’autre corrigera si besoin.',
  },
];
