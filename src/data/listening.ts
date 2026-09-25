// Écoute progressive (fiche projet — Priorité 6, §6.1) : 12 dialogues réels
// courts à comprendre, répartis sur le tronc commun et les modules métiers.
//
// Anti-doublon (fiche §3.6) : la leçon apprend à DIRE les répliques, l'écoute
// apprend à ENTENDRE un échange complet — les répliques réutilisent le lexique
// déjà validé, ce sont les QUESTIONS qui sont du contenu nouveau.
//
// Audio : chaque réplique est générée par `npm run audio` (MP3 préenregistré,
// repli synthèse vocale) dans public/audio/listening/<id>/<slug>.mp3.
// Ajouter un dialogue = ajouter une entrée ici + relancer `npm run audio`.

import type { ListenExercise } from '../types';

export const LISTENING: ListenExercise[] = [
  // ---- Tronc commun (quotidien) ----
  {
    id: 'ec-debut-arrivee',
    title: 'Premier contact à la boutique',
    packId: 'pack-debut',
    level: 'a1',
    scene: 'Une cliente anglophone entre dans une boutique d’Abidjan. Le vendeur l’accueille.',
    lines: [
      { who: 'A', name: 'Vendeur', en: 'Good morning! Welcome. How can I help you?', fr: 'Bonjour ! Bienvenue. Comment puis-je vous aider ?' },
      { who: 'B', name: 'Cliente', en: 'Hello. I’m looking for a blue shirt.', fr: 'Bonjour. Je cherche une chemise bleue.' },
      { who: 'A', name: 'Vendeur', en: 'What size do you need?', fr: 'Quelle taille vous faut-il ?' },
      { who: 'B', name: 'Cliente', en: 'Large, please. How much is it?', fr: 'Large, s’il vous plaît. C’est combien ?' },
      { who: 'A', name: 'Vendeur', en: 'Eight thousand francs. Cash or mobile money?', fr: 'Huit mille francs. Espèces ou mobile money ?' },
      { who: 'B', name: 'Cliente', en: 'Mobile money. Here you go.', fr: 'Mobile money. Voilà.' },
      { who: 'A', name: 'Vendeur', en: 'Thank you! Come again!', fr: 'Merci ! Revenez !' },
    ],
    global: [
      { q: 'Que cherche la cliente ?', options: ['Une chemise bleue', 'Un téléphone', 'Un sac'], answer: 'Une chemise bleue', explain: '« I’m looking for a blue shirt » = je cherche une chemise bleue.' },
      { q: 'Combien coûte l’article ?', options: ['8 000 francs', '10 000 francs', '18 000 francs'], answer: '8 000 francs', explain: '« Eight thousand francs » = huit mille francs.' },
    ],
    perLine: [
      { lineIndex: 2, q: 'Quelle taille demande la cliente ?', options: ['Small', 'Medium', 'Large'], answer: 'Large', explain: '« Large, please » — elle prend la taille large.' },
      { lineIndex: 4, q: 'Comment paie la cliente ?', options: ['En espèces', 'Par mobile money', 'Par carte'], answer: 'Par mobile money', explain: '« Mobile money » — paiement mobile, très courant.' },
    ],
    keywords: [
      { en: 'I’m looking for…', fr: 'Je cherche…' },
      { en: 'Here you go', fr: 'Voilà, tenez' },
    ],
  },
  {
    id: 'ec-debut-telephone',
    title: 'Un appel pour Paul',
    packId: 'pack-debut',
    level: 'a1',
    scene: 'M. Johnson appelle le bureau. Paul n’est pas là, tu prends le message.',
    lines: [
      { who: 'A', name: 'M. Johnson', en: 'Hello? This is Mr Johnson from the office.', fr: 'Allô ? C’est M. Johnson, du bureau.' },
      { who: 'B', name: 'Vous', en: 'Good morning, Mr Johnson. How can I help you?', fr: 'Bonjour, M. Johnson. Comment puis-je vous aider ?' },
      { who: 'A', name: 'M. Johnson', en: 'Is Paul there, please?', fr: 'Paul est-il là, s’il vous plaît ?' },
      { who: 'B', name: 'Vous', en: 'Sorry, he is not here. Can I take a message?', fr: 'Désolé, il n’est pas là. Puis-je prendre un message ?' },
      { who: 'A', name: 'M. Johnson', en: 'Yes, please. Tell him to call me back before five.', fr: 'Oui, s’il vous plaît. Dites-lui de me rappeler avant cinq heures.' },
      { who: 'B', name: 'Vous', en: 'Okay, I’ll give him the message.', fr: 'D’accord, je lui transmets le message.' },
    ],
    global: [
      { q: 'Qui appelle ?', options: ['Paul', 'M. Johnson', 'Le chef'], answer: 'M. Johnson', explain: '« This is Mr Johnson from the office » — au téléphone, on dit « this is… ».' },
      { q: 'Que demande l’appelant ?', options: ['Un rappel avant 17 h', 'Un rendez-vous demain', 'Une adresse'], answer: 'Un rappel avant 17 h', explain: '« Call me back before five » = rappelez-moi avant 5 heures.' },
    ],
    perLine: [
      { lineIndex: 3, q: 'Où est Paul ?', options: ['Il est absent', 'Il est en réunion', 'Il est dehors'], answer: 'Il est absent', explain: '« He is not here » = il n’est pas là.' },
    ],
    keywords: [
      { en: 'Can I take a message?', fr: 'Puis-je prendre un message ?' },
      { en: 'call me back', fr: 'me rappeler' },
    ],
  },
  {
    id: 'ec-debut-rdv',
    title: 'Fixer un rendez-vous',
    packId: 'pack-debut',
    level: 'a2',
    scene: 'Tu appelles pour fixer un rendez-vous avec un fournisseur anglophone.',
    lines: [
      { who: 'A', name: 'Fournisseur', en: 'Hello, Bright Supplies, how can I help?', fr: 'Bonjour, Bright Supplies, comment puis-je aider ?' },
      { who: 'B', name: 'Vous', en: 'Hello, I would like to make an appointment with Mr Bright.', fr: 'Bonjour, je voudrais prendre rendez-vous avec M. Bright.' },
      { who: 'A', name: 'Fournisseur', en: 'Are you free on Tuesday morning?', fr: 'Êtes-vous libre mardi matin ?' },
      { who: 'B', name: 'Vous', en: 'Tuesday is difficult. What about Wednesday at ten?', fr: 'Mardi, c’est difficile. Et mercredi à dix heures ?' },
      { who: 'A', name: 'Fournisseur', en: 'Wednesday at ten, perfect. Your name, please?', fr: 'Mercredi à dix heures, parfait. Votre nom, s’il vous plaît ?' },
      { who: 'B', name: 'Vous', en: 'Aminata Diallo. Thank you very much.', fr: 'Aminata Diallo. Merci beaucoup.' },
    ],
    global: [
      { q: 'Quel jour est fixé le rendez-vous ?', options: ['Mardi', 'Mercredi', 'Jeudi'], answer: 'Mercredi', explain: '« Wednesday at ten » = mercredi à dix heures.' },
      { q: 'À quelle heure ?', options: ['8 h', '10 h', '14 h'], answer: '10 h', explain: '« at ten » = à dix heures.' },
    ],
    perLine: [
      { lineIndex: 3, q: 'Pourquoi refuse-t-on mardi ?', options: ['C’est difficile (occupé)', 'C’est trop tôt', 'C’est férié'], answer: 'C’est difficile (occupé)', explain: '« Tuesday is difficult » = mardi pose problème.' },
    ],
    keywords: [
      { en: 'make an appointment', fr: 'prendre rendez-vous' },
      { en: 'Are you free…?', fr: 'Êtes-vous libre… ?' },
    ],
  },
  {
    id: 'ec-debut-urgence',
    title: 'Demander de l’aide dans la rue',
    packId: 'pack-debut',
    level: 'a1',
    scene: 'Un touriste ne se sent pas bien près du marché. Un passant l’aide.',
    lines: [
      { who: 'A', name: 'Touriste', en: 'Excuse me… can you help me, please?', fr: 'Excusez-moi… pouvez-vous m’aider, s’il vous plaît ?' },
      { who: 'B', name: 'Passant', en: 'Of course. What’s the problem?', fr: 'Bien sûr. Quel est le problème ?' },
      { who: 'A', name: 'Touriste', en: 'I need a doctor. I feel very bad.', fr: 'J’ai besoin d’un médecin. Je me sens très mal.' },
      { who: 'B', name: 'Passant', en: 'Stay here. The hospital is near, I’ll call an ambulance.', fr: 'Restez là. L’hôpital est près, je vais appeler une ambulance.' },
      { who: 'A', name: 'Touriste', en: 'Thank you so much. You’re very kind.', fr: 'Merci beaucoup. Vous êtes très gentil.' },
    ],
    global: [
      { q: 'Que demande le touriste ?', options: ['Un médecin', 'Un taxi', 'Un hôtel'], answer: 'Un médecin', explain: '« I need a doctor » = j’ai besoin d’un médecin.' },
      { q: 'Que fait le passant ?', options: ['Il appelle une ambulance', 'Il donne de l’argent', 'Il s’en va'], answer: 'Il appelle une ambulance', explain: '« I’ll call an ambulance » = je vais appeler une ambulance.' },
    ],
    perLine: [
      { lineIndex: 2, q: 'Comment se sent le touriste ?', options: ['Très mal', 'Un peu fatigué', 'Très bien'], answer: 'Très mal', explain: '« I feel very bad » = je me sens très mal.' },
    ],
    keywords: [
      { en: 'I need a doctor', fr: 'J’ai besoin d’un médecin' },
      { en: 'You’re very kind', fr: 'Vous êtes très gentil' },
    ],
  },

  // ---- Chauffeur ----
  {
    id: 'ec-chauffeur-aeroport',
    title: 'Le client à la sortie de l’aéroport',
    packId: 'pro-chauffeur',
    level: 'a2',
    scene: 'Nuit, sortie de l’aéroport. Un passager anglophone cherche un taxi.',
    lines: [
      { who: 'A', name: 'Client', en: 'Hello! Are you free? I need a taxi to the city.', fr: 'Bonjour ! Êtes-vous libre ? J’ai besoin d’un taxi pour la ville.' },
      { who: 'B', name: 'Chauffeur', en: 'Yes sir, no problem. Where are you going?', fr: 'Oui monsieur, pas de problème. Où allez-vous ?' },
      { who: 'A', name: 'Client', en: 'To the Hotel Ivoire, in Cocody. How much is it?', fr: 'À l’hôtel Ivoire, à Cocody. C’est combien ?' },
      { who: 'B', name: 'Chauffeur', en: 'Ten thousand francs. I can’t go below eight.', fr: 'Dix mille francs. Je ne peux pas descendre en dessous de huit.' },
      { who: 'A', name: 'Client', en: 'Eight thousand? Okay, let’s go. Is that cash or mobile money?', fr: 'Huit mille ? D’accord, allons-y. Espèces ou mobile money ?' },
      { who: 'B', name: 'Chauffeur', en: 'Both are fine, sir. Please fasten your seatbelt.', fr: 'Les deux, monsieur. Attachez votre ceinture, s’il vous plaît.' },
    ],
    global: [
      { q: 'Où va le client ?', options: ['À l’hôtel Ivoire', 'À la gare', 'Au marché'], answer: 'À l’hôtel Ivoire', explain: '« To the Hotel Ivoire, in Cocody ».' },
      { q: 'Prix final convenu ?', options: ['10 000 F', '8 000 F', '5 000 F'], answer: '8 000 F', explain: 'Le chauffeur annonce 10 000 mais « I can’t go below eight » : accord à 8 000.' },
    ],
    perLine: [
      { lineIndex: 3, q: 'Que dit le chauffeur sur le prix ?', options: ['Il ne descend pas sous 8 000', 'Il offre une réduction de moitié', 'Il refuse la course'], answer: 'Il ne descend pas sous 8 000', explain: '« I can’t go below eight » — négociation ferme mais polie.' },
      { lineIndex: 5, q: 'Que demande le chauffeur avant de partir ?', options: ['La ceinture', 'Le passeport', 'L’adresse exacte'], answer: 'La ceinture', explain: '« Please fasten your seatbelt ».' },
    ],
    keywords: [
      { en: 'Are you free?', fr: 'Êtes-vous libre ?' },
      { en: 'I can’t go below…', fr: 'Je ne peux pas descendre en dessous de…' },
    ],
  },
  {
    id: 'ec-chauffeur-telephone',
    title: 'L’appel du client pressé',
    packId: 'pro-chauffeur',
    level: 'a2',
    scene: 'Un client appelle : sa réunion a fini plus tôt, il veut être pris en charge.',
    lines: [
      { who: 'A', name: 'Client', en: 'Hello, this is David. My meeting finished early.', fr: 'Bonjour, c’est David. Ma réunion a fini plus tôt.' },
      { who: 'B', name: 'Chauffeur', en: 'Good afternoon, David. Where are you now?', fr: 'Bonjour David. Où êtes-vous maintenant ?' },
      { who: 'A', name: 'Client', en: 'I’m at the exit B, near the bank.', fr: 'Je suis à la sortie B, près de la banque.' },
      { who: 'B', name: 'Chauffeur', en: 'Okay, I’m coming. I’ll be there in ten minutes.', fr: 'D’accord, j’arrive. Je serai là dans dix minutes.' },
      { who: 'A', name: 'Client', en: 'Perfect, thank you. I’m in a hurry, my flight is at six.', fr: 'Parfait, merci. Je suis pressé, mon vol est à six heures.' },
    ],
    global: [
      { q: 'Où attend le client ?', options: ['Sortie B, près de la banque', 'Devant l’hôtel', 'À la gare routière'], answer: 'Sortie B, près de la banque', explain: '« I’m at the exit B, near the bank ».' },
      { q: 'Pourquoi le client est-il pressé ?', options: ['Son vol est à 18 h', 'Sa réunion recommence', 'Il est en retard au travail'], answer: 'Son vol est à 18 h', explain: '« My flight is at six » = mon vol est à six heures.' },
    ],
    perLine: [
      { lineIndex: 3, q: 'En combien de temps le chauffeur arrive-t-il ?', options: ['5 minutes', '10 minutes', '30 minutes'], answer: '10 minutes', explain: '« I’ll be there in ten minutes ».' },
    ],
    keywords: [
      { en: 'I’m in a hurry', fr: 'Je suis pressé' },
      { en: 'I’ll be there in…', fr: 'Je serai là dans…' },
    ],
  },

  // ---- Vente ----
  {
    id: 'ec-vente-tissus',
    title: 'Deux pagnes au marché',
    packId: 'pro-vente',
    level: 'a2',
    scene: 'Une cliente anglophone hésite entre deux pagnes. La vendeuse négocie.',
    lines: [
      { who: 'A', name: 'Cliente', en: 'Good morning! I like this fabric. Is it 100% cotton?', fr: 'Bonjour ! J’aime ce tissu. Est-il 100 % coton ?' },
      { who: 'B', name: 'Vendeuse', en: 'Yes madam, pure cotton. This one is twelve thousand.', fr: 'Oui madame, coton pur. Celui-ci est à douze mille.' },
      { who: 'A', name: 'Cliente', en: 'Twelve? And the yellow one?', fr: 'Douze ? Et le jaune ?' },
      { who: 'B', name: 'Vendeuse', en: 'The yellow one is ten thousand, but it’s half cotton.', fr: 'Le jaune est à dix mille, mais il est à moitié coton.' },
      { who: 'A', name: 'Cliente', en: 'If I take both, what is your best price?', fr: 'Si je prends les deux, quel est votre meilleur prix ?' },
      { who: 'B', name: 'Vendeuse', en: 'For you, twenty thousand for both. Final price.', fr: 'Pour vous, vingt mille les deux. Prix final.' },
    ],
    global: [
      { q: 'Combien coûte le tissu jaune ?', options: ['10 000 F', '12 000 F', '20 000 F'], answer: '10 000 F', explain: '« The yellow one is ten thousand ».' },
      { q: 'Quel est le prix final pour les deux ?', options: ['22 000 F', '20 000 F', '24 000 F'], answer: '20 000 F', explain: '« Twenty thousand for both. Final price ».' },
    ],
    perLine: [
      { lineIndex: 3, q: 'Différence entre les deux tissus ?', options: ['Le jaune est à moitié coton', 'Le jaune est plus grand', 'Le jaune est neuf'], answer: 'Le jaune est à moitié coton', explain: '« It’s half cotton » — la qualité explique le prix.' },
    ],
    keywords: [
      { en: 'your best price', fr: 'votre meilleur prix' },
      { en: 'final price', fr: 'prix final' },
    ],
  },
  {
    id: 'ec-vente-whatsapp',
    title: 'La commande par WhatsApp',
    packId: 'pro-vente',
    level: 'b1',
    scene: 'Un importateur appelle pour commander des pièces. La vendeuse confirme par WhatsApp.',
    lines: [
      { who: 'A', name: 'Importateur', en: 'Hello, I need two hundred pieces for my shop.', fr: 'Bonjour, il me faut deux cents pièces pour ma boutique.' },
      { who: 'B', name: 'Vendeuse', en: 'Two hundred pieces, no problem. When do you need them?', fr: 'Deux cents pièces, pas de problème. Pour quand ?' },
      { who: 'A', name: 'Importateur', en: 'Before the end of the month. What’s the unit price?', fr: 'Avant la fin du mois. Quel est le prix unitaire ?' },
      { who: 'B', name: 'Vendeuse', en: 'Three thousand per piece. I’ll send you the price list by WhatsApp.', fr: 'Trois mille la pièce. Je vous envoie la liste de prix par WhatsApp.' },
      { who: 'A', name: 'Importateur', en: 'Good. Can you confirm the delivery date?', fr: 'Bien. Pouvez-vous confirmer la date de livraison ?' },
      { who: 'B', name: 'Vendeuse', en: 'The 28th. I’ll send everything by WhatsApp this evening.', fr: 'Le 28. Je vous envoie tout par WhatsApp ce soir.' },
    ],
    global: [
      { q: 'Combien de pièces sont commandées ?', options: ['120', '200', '220'], answer: '200', explain: '« Two hundred pieces ».' },
      { q: 'Comment sera envoyée la liste de prix ?', options: ['Par WhatsApp', 'Par SMS', 'Par e-mail'], answer: 'Par WhatsApp', explain: '« I’ll send you the price list by WhatsApp ».' },
    ],
    perLine: [
      { lineIndex: 2, q: 'Prix unitaire ?', options: ['3 000 F', '3 500 F', '30 000 F'], answer: '3 000 F', explain: '« Three thousand per piece ».' },
    ],
    keywords: [
      { en: 'unit price', fr: 'prix unitaire' },
      { en: 'confirm the delivery date', fr: 'confirmer la date de livraison' },
    ],
  },

  // ---- Hôtellerie ----
  {
    id: 'ec-hotel-reclamation',
    title: 'La climatisation en panne à 2 h du matin',
    packId: 'pro-hotel',
    level: 'b1',
    scene: 'La nuit, un client appelle la réception : la clim de sa chambre est en panne.',
    lines: [
      { who: 'A', name: 'Client', en: 'Reception? The air conditioning in my room isn’t working.', fr: 'Réception ? La climatisation de ma chambre ne marche pas.' },
      { who: 'B', name: 'Réceptionniste', en: 'I am very sorry, sir. Which is your room number?', fr: 'Je suis vraiment désolé, monsieur. Votre numéro de chambre ?' },
      { who: 'A', name: 'Client', en: 'Room 305. It’s very hot, I can’t sleep.', fr: 'Chambre 305. Il fait très chaud, je ne peux pas dormir.' },
      { who: 'B', name: 'Réceptionniste', en: 'I understand. I’ll send the technician right away.', fr: 'Je comprends. J’envoie le technicien tout de suite.' },
      { who: 'A', name: 'Client', en: 'How long will it take? It’s already two in the morning.', fr: 'Ça prendra combien de temps ? Il est déjà deux heures du matin.' },
      { who: 'B', name: 'Réceptionniste', en: 'Twenty minutes, sir. And your breakfast will be free tomorrow.', fr: 'Vingt minutes, monsieur. Et votre petit-déjeuner sera offert demain.' },
    ],
    global: [
      { q: 'Quel est le problème ?', options: ['La climatisation', 'Le wifi', 'L’eau chaude'], answer: 'La climatisation', explain: '« The air conditioning isn’t working ».' },
      { q: 'Quel geste commercial propose la réception ?', options: ['Petit-déjeuner offert', 'Une nuit gratuite', 'Un changement de chambre'], answer: 'Petit-déjeuner offert', explain: '« Your breakfast will be free tomorrow ».' },
    ],
    perLine: [
      { lineIndex: 2, q: 'Numéro de chambre ?', options: ['203', '305', '350'], answer: '305', explain: '« Room 305 ».' },
      { lineIndex: 4, q: 'En combien de temps le technicien arrive-t-il ?', options: ['10 minutes', '20 minutes', '40 minutes'], answer: '20 minutes', explain: '« Twenty minutes, sir ».' },
    ],
    keywords: [
      { en: 'I’ll send someone right away', fr: 'J’envoie quelqu’un tout de suite' },
      { en: 'I can’t sleep', fr: 'Je ne peux pas dormir' },
    ],
  },
  {
    id: 'ec-hotel-checkin',
    title: 'Check-in tardif sans réservation',
    packId: 'pro-hotel',
    level: 'a2',
    scene: '23 h. Un voyageur d’affaires arrive sans réservation.',
    lines: [
      { who: 'A', name: 'Client', en: 'Good evening. Do you have a room for tonight?', fr: 'Bonsoir. Avez-vous une chambre pour ce soir ?' },
      { who: 'B', name: 'Réceptionniste', en: 'Good evening, sir. Do you have a reservation?', fr: 'Bonsoir, monsieur. Avez-vous une réservation ?' },
      { who: 'A', name: 'Client', en: 'No, I arrived late from Douala.', fr: 'Non, j’ai atterri tard de Douala.' },
      { who: 'B', name: 'Réceptionniste', en: 'We’re fully booked, but we have one suite available.', fr: 'Nous sommes complets, mais une suite est disponible.' },
      { who: 'A', name: 'Client', en: 'How much is it per night?', fr: 'C’est combien la nuit ?' },
      { who: 'B', name: 'Réceptionniste', en: 'Seventy-five thousand, breakfast included.', fr: 'Soixante-quinze mille, petit-déjeuner compris.' },
    ],
    global: [
      { q: 'Le client a-t-il une réservation ?', options: ['Non', 'Oui', 'Il ne sait pas'], answer: 'Non', explain: '« No, I arrived late from Douala ».' },
      { q: 'Que propose la réception ?', options: ['Une suite disponible', 'Un autre hôtel', 'Une chambre annulée'], answer: 'Une suite disponible', explain: '« Fully booked, but we have one suite available ».' },
    ],
    perLine: [
      { lineIndex: 5, q: 'Prix de la suite ?', options: ['57 000 F', '75 000 F', '70 000 F'], answer: '75 000 F', explain: '« Seventy-five thousand, breakfast included ».' },
    ],
    keywords: [
      { en: 'fully booked', fr: 'complet' },
      { en: 'breakfast included', fr: 'petit-déjeuner compris' },
    ],
  },

  // ---- Aéroport ----
  {
    id: 'ec-aeroport-correspondance',
    title: 'Le passager inquiet pour sa correspondance',
    packId: 'pro-aeroport',
    level: 'b1',
    scene: 'Vol retardé. Un passager anglophone doit rater sa correspondance à Paris… ou pas.',
    lines: [
      { who: 'A', name: 'Passager', en: 'Excuse me, my flight is delayed. I’ll miss my connection!', fr: 'Excusez-moi, mon vol est retardé. Je vais rater ma correspondance !' },
      { who: 'B', name: 'Agent', en: 'Let me check your itinerary, sir. Where are you flying?', fr: 'Je vérifie votre itinéraire, monsieur. Vous volez vers où ?' },
      { who: 'A', name: 'Passager', en: 'To Paris, then to London tonight.', fr: 'Vers Paris, puis Londres ce soir.' },
      { who: 'B', name: 'Agent', en: 'Good news: your connection is protected. The same ticket stays valid.', fr: 'Bonne nouvelle : votre correspondance est protégée. Le même billet reste valable.' },
      { who: 'A', name: 'Passager', en: 'Oh, thank you! And what about my checked bag?', fr: 'Oh, merci ! Et mon bagage enregistré ?' },
      { who: 'B', name: 'Agent', en: 'It goes straight to London with you. Boarding is at gate 7.', fr: 'Il va directement à Londres avec vous. L’embarquement est à la porte 7.' },
    ],
    global: [
      { q: 'Quelle est la destination finale ?', options: ['Paris', 'Londres', 'Dakar'], answer: 'Londres', explain: '« To Paris, then to London tonight » — Londres est le terminus.' },
      { q: 'Que répond l’agent sur la correspondance ?', options: ['Elle est protégée', 'Elle est annulée', 'Il faut payer'], answer: 'Elle est protégée', explain: '« Your connection is protected ».' },
    ],
    perLine: [
      { lineIndex: 5, q: 'Porte d’embarquement ?', options: ['7', '17', '70'], answer: '7', explain: '« Boarding is at gate 7 ».' },
    ],
    keywords: [
      { en: 'I’ll miss my connection', fr: 'Je vais rater ma correspondance' },
      { en: 'Let me check', fr: 'Laissez-moi vérifier' },
    ],
  },

  // ---- Centre d'appels ----
  {
    id: 'ec-callcenter-ligne',
    title: 'La ligne coupée sans prévenir',
    packId: 'pro-callcenter',
    level: 'b1',
    scene: 'Un client anglophone en colère appelle : sa ligne a été coupée sans prévenir.',
    lines: [
      { who: 'A', name: 'Client', en: 'My line was cut this morning without any warning!', fr: 'Ma ligne a été coupée ce matin sans aucun avertissement !' },
      { who: 'B', name: 'Agent', en: 'I understand, sir. I am very sorry about that. Your number, please?', fr: 'Je comprends, monsieur. Je suis vraiment désolé. Votre numéro, s’il vous plaît ?' },
      { who: 'A', name: 'Client', en: '07 55 22 41 09. And I have an important call this afternoon!', fr: '07 55 22 41 09. Et j’ai un appel important cet après-midi !' },
      { who: 'B', name: 'Agent', en: 'Let me look into that for you… your last payment did not go through.', fr: 'Laissez-moi vérifier pour vous… votre dernier paiement n’est pas passé.' },
      { who: 'A', name: 'Client', en: 'Really? I paid by mobile money yesterday.', fr: 'Vraiment ? J’ai payé par mobile money hier.' },
      { who: 'B', name: 'Agent', en: 'I see the payment now. Your line will be back within one hour.', fr: 'Je vois le paiement maintenant. Votre ligne reviendra dans l’heure.' },
    ],
    global: [
      { q: 'Pourquoi le client appelle-t-il ?', options: ['Sa ligne est coupée', 'Il veut un nouveau forfait', 'Il a perdu son téléphone'], answer: 'Sa ligne est coupée', explain: '« My line was cut this morning ».' },
      { q: 'Cause du problème ?', options: ['Le paiement n’est pas passé', 'Le téléphone est cassé', 'La carte est expirée'], answer: 'Le paiement n’est pas passé', explain: '« Your last payment did not go through ».' },
    ],
    perLine: [
      { lineIndex: 5, q: 'Délai de rétablissement ?', options: ['1 heure', '24 heures', 'Immédiat'], answer: '1 heure', explain: '« Within one hour ».' },
    ],
    keywords: [
      { en: 'Let me look into that', fr: 'Laissez-moi vérifier cela' },
      { en: 'did not go through', fr: 'n’est pas passé (paiement)' },
    ],
  },
];

/** Écoute par id. */
export const LISTENING_BY_ID: Record<string, ListenExercise> = Object.fromEntries(
  LISTENING.map((e) => [e.id, e]),
);
