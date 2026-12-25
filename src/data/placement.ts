// Pool du test de niveau initial (fiche §6.3) : ~24 questions réutilisant le
// contenu existant — audio préenregistré des sons (focus audioFocus), phrases
// des leçons (TTS), mini-messages à lire. Aucun contenu nouveau à valider.
//
// 3 blocs : 'listen' (le plus discriminant), 'vocab', 'read' (mini-messages).
// hard: true = posées seulement si le calibrage est bon (≥ 5/6).

import type { PlacementQuestion } from '../types';

export const PLACEMENT_POOL: PlacementQuestion[] = [
  // ---- Bloc écoute (audio préenregistré du module « sons difficiles ») ----
  { kind: 'listen', audioFocus: 'th-sourd', audio: 'three', q: 'Écoute et choisis le mot entendu :', options: ['three', 'tree', 'free'], answer: 'three', explain: 'Le « th » de « three » : la langue entre les dents.' },
  { kind: 'listen', audioFocus: 'th-sourd', audio: 'think', q: 'Écoute et choisis le mot entendu :', options: ['sink', 'think', 'thin k'], answer: 'think', explain: 'think /θ/ ≠ sink /s/.' },
  { kind: 'listen', audioFocus: 'ship-sheep', audio: 'cheap', q: 'Écoute et choisis le mot entendu :', options: ['chip', 'cheap', 'ship'], answer: 'cheap', explain: 'cheap /iː/ (long) ≠ chip /ɪ/ (court) — le mot du vendeur.' },
  { kind: 'listen', audioFocus: 'ship-sheep', audio: 'ship', q: 'Écoute et choisis le mot entendu :', options: ['sheep', 'ship', 'sip'], answer: 'ship', explain: 'ship /ɪ/ court.' },
  { kind: 'listen', audioFocus: 'v-b', audio: 'very', q: 'Écoute et choisis le mot entendu :', options: ['wary', 'very', 'berry'], answer: 'very', explain: 'v / v/ ≠ w /w/ : « very good », pas « wery ».' },
  { kind: 'listen', audioFocus: 'r-britannique', audio: 'right', q: 'Écoute et choisis le mot entendu :', options: ['light', 'right', 'ride'], answer: 'right', explain: 'Le « r » anglais ne roule pas : right ≠ light.' },
  { kind: 'listen', audioFocus: 'ae-uh', audio: 'bad', q: 'Écoute et choisis le mot entendu :', options: ['bed', 'bad', 'bade'], answer: 'bad', explain: 'bad /æ/ ≠ bed /ɛ/.' },
  { kind: 'listen', audioFocus: 'h-aspire', audio: 'house', q: 'Écoute et choisis le mot entendu :', options: ['house', 'our', 'how is'], answer: 'house', explain: 'Le « h » aspiré de « house ».' },

  // ---- hard : phrases complètes (TTS) ----
  { kind: 'listen', hard: true, audio: 'The fare is fifteen thousand francs, cash or mobile money?', q: 'Écoute la phrase : que demande le chauffeur ?', options: ['Le paiement', 'L’adresse', 'Le pourboire'], answer: 'Le paiement', explain: '« Cash or mobile money? » = espèces ou mobile money.' },
  { kind: 'listen', hard: true, audio: 'I am afraid we are fully booked tonight.', q: 'Écoute la phrase : que répond l’hôtel ?', options: ['Il est complet', 'Il y a une suite', 'Le prix baisse'], answer: 'Il est complet', explain: '« Fully booked » = complet.' },
  { kind: 'listen', hard: true, audio: 'Your bag is three kilos overweight.', q: 'Écoute la phrase : quel est le problème ?', options: ['Bagage trop lourd', 'Vol retardé', 'Mauvaise porte'], answer: 'Bagage trop lourd', explain: '« Overweight » = en excédent de poids.' },
  { kind: 'listen', hard: true, audio: 'Let me look into that for you.', q: 'Écoute la phrase : que fait l’agent ?', options: ['Il vérifie', 'Il refuse', 'Il raccroche'], answer: 'Il vérifie', explain: '« Let me look into that » = laissez-moi vérifier.' },

  // ---- Bloc vocabulaire utile (tronc commun) ----
  { kind: 'vocab', q: '« C’est combien ? » se dit :', options: ['How much is it?', 'How many is it?', 'How old is it?'], answer: 'How much is it?', explain: '« How much » pour le prix.' },
  { kind: 'vocab', q: '« Pouvez-vous parler lentement ? » se dit :', options: ['Can you speak slowly, please?', 'Can you speak quick, please?', 'Do you speak slowly?'], answer: 'Can you speak slowly, please?', explain: 'La phrase-filet du tronc commun.' },
  { kind: 'vocab', q: '« Où est l’hôpital ? » se dit :', options: ['Where is the hospital?', 'When is the hospital?', 'Who is the hospital?'], answer: 'Where is the hospital?', explain: '« Where » = où (lieu).' },
  { kind: 'vocab', q: '« Espèces ou mobile money ? » se dit :', options: ['Cash or mobile money?', 'Card or mobile money?', 'Cash and mobile money?'], answer: 'Cash or mobile money?', explain: '« Or » = ou (choix).' },

  // ---- hard : vocabulaire plus précis ----
  { kind: 'vocab', hard: true, q: '« Je ne peux pas descendre en dessous de 2 500 » se dit :', options: ['I can’t go below 2,500.', 'I can’t go under 2,500 down.', 'I don’t go below 2,500.'], answer: 'I can’t go below 2,500.', explain: '« Go below » = descendre sous (un prix).' },
  { kind: 'vocab', hard: true, q: '« L’embarquement est à la porte 7 » se dit :', options: ['Boarding is at gate 7.', 'Boarding is on gate 7.', 'Embarkation is at gate 7.'], answer: 'Boarding is at gate 7.', explain: '« Boarding » + « at gate ».' },
  { kind: 'vocab', hard: true, q: '« Je vous rappelle dans l’heure » se dit :', options: ['I’ll call you back within one hour.', 'I call you back in one hour ago.', 'I’ll call you back after one hour.'], answer: 'I’ll call you back within one hour.', explain: '« Within one hour » = dans l’heure.' },
  { kind: 'vocab', hard: true, q: '« Votre commande est confirmée » se dit :', options: ['Your order is confirmed.', 'Your command is confirmed.', 'Your order is confirming.'], answer: 'Your order is confirmed.', explain: '« Order » = commande ; « confirmed » = confirmée.' },

  // ---- Bloc lecture rapide (mini-messages, formats du §6.2) ----
  { kind: 'read', q: 'Lis le SMS : « I am sorry, I am late. I will arrive at 10:30. »\nQu’annonce l’expéditeur ?', options: ['Un retard jusqu’à 10 h 30', 'Une annulation', 'Un départ à 10 h 30'], answer: 'Un retard jusqu’à 10 h 30', explain: '« Sorry, I am late » + « arrive at 10:30 ».' },
  { kind: 'read', q: 'Lis le message : « Your delivery arrives tomorrow morning. »\nQuand arrive la livraison ?', options: ['Demain matin', 'Ce soir', 'Hier matin'], answer: 'Demain matin', explain: '« Tomorrow morning » = demain matin.' },
  { kind: 'read', q: 'Lis le message : « Can you keep the blue one for me until Friday? »\nQue demande le client ?', options: ['Garder l’article bleu jusqu’à vendredi', 'Acheter le bleu maintenant', 'Échanger le bleu'], answer: 'Garder l’article bleu jusqu’à vendredi', explain: '« Keep for me » = me garder / réserver.' },

  // ---- hard : lectures plus fines ----
  { kind: 'read', hard: true, q: 'Lis l’e-mail : « The problem is fixed, your line will be back within one hour. »\nQue répond le service client ?', options: ['Réglé, retour dans l’heure', 'Réglé, retour demain', 'Non réglé, rappel demain'], answer: 'Réglé, retour dans l’heure', explain: '« Fixed » + « within one hour ».' },
  { kind: 'read', hard: true, q: 'Lis le message : « Your order of 200 pieces is confirmed. Unit price: 3,000 francs. »\nQuel est le total de la commande ?', options: ['600 000 francs', '60 000 francs', '3 000 francs'], answer: '600 000 francs', explain: '200 × 3 000 = 600 000 — lire vite un message chiffré.' },
  { kind: 'read', hard: true, q: 'Lis le SMS : « I am stuck in traffic. I will be 15 minutes late. »\nQue s’est-il passé ?', options: ['Blocage dans la circulation', 'Panne de voiture', 'Erreur d’adresse'], answer: 'Blocage dans la circulation', explain: '« Stuck in traffic » = bloqué dans la circulation.' },
  { kind: 'read', hard: true, q: 'Lis l’e-mail : « I would like the price for 100 pieces, the delivery time and the payment terms. »\nQue demande l’expéditeur ?', options: ['Prix, délai, paiement', 'Prix seul', 'Une facture'], answer: 'Prix, délai, paiement', explain: 'Trois demandes : price, delivery time, payment terms.' },
];
