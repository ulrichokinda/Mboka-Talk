// Module métier « Hôtellerie & Restauration » (fiche projet — Priorité 1)
// Réception (dont 5 étoiles), restaurant, service en chambre.

import type { Lesson, Pack } from '../../types';

export const PACK: Pack = {
  id: 'pro-hotel',
  title: 'Hôtellerie & Restauration',
  subtitle: 'Réception, restaurant, service en chambre',
  priceFcfa: 2000,
  color: '#a94e3e',
  profession: 'Hôtellerie',
  lessonIds: [
    'ho-1-reservation',
    'ho-2-checkin',
    'ho-3-demandes',
    'ho-4-reclamation',
    'ho-5-restaurant',
    'ho-6-chambre',
  ],
  emergency: [
    { en: 'Do you have a reservation, madam?', fr: 'Avez-vous une réservation, madame ?' },
    {
      en: 'I’m afraid we’re fully booked tonight.',
      fr: 'Je regrette, nous sommes complets ce soir.',
    },
    { en: 'May I see your passport, please?', fr: 'Puis-je voir votre passeport ?' },
    {
      en: 'Your room is on the 5th floor. Here is your key card.',
      fr: 'Votre chambre est au 5e étage. Voici votre carte-clé.',
    },
    {
      en: 'Breakfast is served from 6:30 to 10:00.',
      fr: 'Le petit-déjeuner est servi de 6 h 30 à 10 h.',
    },
    {
      en: 'I’m very sorry. I’ll send someone to fix it right away.',
      fr: 'Je suis vraiment désolé. J’envoie quelqu’un tout de suite.',
    },
    { en: 'Would you like a wake-up call?', fr: 'Souhaitez-vous un réveil ?' },
    { en: 'Can I take your order?', fr: 'Puis-je prendre votre commande ?' },
    { en: 'Is everything all right with your meal?', fr: 'Tout se passe bien avec votre repas ?' },
    { en: 'Here is your bill.', fr: 'Voici votre addition.' },
  ],
};

export const LESSONS: Lesson[] = [
  {
    id: 'ho-1-reservation',
    packId: 'pro-hotel',
    order: 1,
    title: 'Réception : réservations',
    durationMin: 6,
    goal: 'Recevoir un appel ou un client sans réservation et trouver une chambre.',
    intro:
      'Un client appelle ou arrive sans réservation : disponibilités, tarifs, petit-déjeuner. Un standard clair vend la chambre sans pression.',
    vocab: [
      { en: 'a reservation', fr: 'une réservation' },
      { en: 'available', fr: 'disponible' },
      { en: 'fully booked', fr: 'complet' },
      {
        en: 'the rate',
        fr: 'le tarif',
        example: 'The rate is 45,000 francs per night.',
        exampleFr: 'Le tarif est de 45 000 francs la nuit.',
      },
      { en: 'per night', fr: 'par nuit' },
      { en: 'breakfast included', fr: 'petit-déjeuner compris' },
      { en: 'a suite', fr: 'une suite' },
      { en: 'under the name of', fr: 'au nom de' },
    ],
    phrases: [
      { en: 'Do you have a reservation, madam?', fr: 'Avez-vous une réservation, madame ?' },
      { en: 'Under what name is the reservation?', fr: 'Au nom de qui est la réservation ?' },
      {
        en: 'Let me check if we have a room available.',
        fr: 'Je vérifie si nous avons une chambre disponible.',
      },
      {
        en: 'I’m afraid we’re fully booked tonight.',
        fr: 'Je regrette, nous sommes complets ce soir.',
      },
      {
        en: 'The rate is 45,000 francs per night, breakfast included.',
        fr: 'Le tarif est de 45 000 francs par nuit, petit-déjeuner compris.',
      },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'Good evening. Do you have a room for tonight?',
        fr: 'Bonsoir. Avez-vous une chambre pour ce soir ?',
      },
      {
        who: 'A',
        en: 'Good evening, sir. Do you have a reservation?',
        fr: 'Bonsoir monsieur. Avez-vous une réservation ?',
      },
      { who: 'B', en: 'No, I don’t. I just arrived.', fr: 'Non, je viens d’arriver.' },
      {
        who: 'A',
        en: 'Let me check… We have one standard room available.',
        fr: 'Je vérifie… Nous avons une chambre standard disponible.',
      },
      { who: 'B', en: 'How much is it per night?', fr: 'C’est combien par nuit ?' },
      {
        who: 'A',
        en: '45,000 francs, breakfast included.',
        fr: '45 000 francs, petit-déjeuner compris.',
      },
      { who: 'B', en: 'Okay, I’ll take it.', fr: 'D’accord, je la prends.' },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Ne dis jamais « complet » sans vérifier. « Let me check » donne le temps de regarder le système.',
  },
  {
    id: 'ho-2-checkin',
    packId: 'pro-hotel',
    order: 2,
    title: 'Check-in et check-out',
    durationMin: 7,
    goal: 'Accueillir un client, faire son check-in et son check-out sans erreur.',
    intro:
      'Passeport, fiche, carte de chambre, horaires : le check-in pose le cadre du séjour. Au check-out, facture claire = client content.',
    vocab: [
      { en: 'the check-in', fr: 'l’arrivée, l’enregistrement' },
      { en: 'the check-out', fr: 'le départ, le règlement' },
      { en: 'the passport', fr: 'le passeport' },
      { en: 'the registration form', fr: 'la fiche d’arrivée' },
      { en: 'the key card', fr: 'la carte-clé' },
      { en: 'the deposit', fr: 'la caution' },
      { en: 'the bill', fr: 'la facture, l’addition' },
      { en: 'the minibar', fr: 'le minibar' },
    ],
    phrases: [
      { en: 'May I see your passport, please?', fr: 'Puis-je voir votre passeport ?' },
      {
        en: 'Please fill in this registration form.',
        fr: 'Veuillez remplir cette fiche d’arrivée.',
      },
      {
        en: 'Your room is on the 5th floor. Here is your key card.',
        fr: 'Votre chambre est au 5e étage. Voici votre carte-clé.',
      },
      { en: 'What time is check-out?', fr: 'À quelle heure doit-on libérer la chambre ?' },
      {
        en: 'Here is your bill. Did you use the minibar?',
        fr: 'Voici votre facture. Avez-vous utilisé le minibar ?',
      },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Welcome to the hotel, sir. May I see your passport, please?',
        fr: 'Bienvenue à l’hôtel monsieur. Puis-je voir votre passeport ?',
      },
      { who: 'B', en: 'Yes, here you are.', fr: 'Oui, le voici.' },
      {
        who: 'A',
        en: 'Thank you. Please fill in this registration form, and I’ll prepare your key card.',
        fr: 'Merci. Veuillez remplir cette fiche, je prépare votre carte-clé.',
      },
      { who: 'B', en: 'What time is breakfast?', fr: 'À quelle heure est le petit-déjeuner ?' },
      {
        who: 'A',
        en: 'From 6:30 to 10:00, on the ground floor. Your room is 508.',
        fr: 'De 6 h 30 à 10 h, au rez-de-chaussée. Votre chambre est la 508.',
      },
      { who: 'B', en: 'Perfect. Thank you.', fr: 'Parfait. Merci.' },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Répète toujours le numéro de chambre : « Room 508, fifth floor. » Et l’heure du petit-déjeuner, question n°1 des clients.',
  },
  {
    id: 'ho-3-demandes',
    packId: 'pro-hotel',
    order: 3,
    title: 'Répondre aux demandes des clients',
    durationMin: 6,
    goal: 'Gérer réveil, bagages, navette, wifi et autres demandes courantes.',
    intro:
      'Un client de passage a toujours une demande : un réveil, un taxi, le wifi… Répondre vite et simplement, c’est tout l’art de la réception.',
    vocab: [
      { en: 'the wake-up call', fr: 'le réveil téléphoné' },
      { en: 'the luggage', fr: 'les bagages' },
      { en: 'the airport shuttle', fr: 'la navette aéroport' },
      { en: 'the wifi password', fr: 'le mot de passe wifi' },
      { en: 'room service', fr: 'le service en chambre' },
      { en: 'the laundry', fr: 'la blanchisserie' },
      { en: 'an extra towel', fr: 'une serviette supplémentaire' },
      {
        en: 'to arrange',
        fr: 'organiser',
        example: 'I can arrange a taxi for you.',
        exampleFr: 'Je peux vous organiser un taxi.',
      },
    ],
    phrases: [
      { en: 'Would you like a wake-up call?', fr: 'Souhaitez-vous un réveil téléphoné ?' },
      { en: 'I’ll send a porter for your luggage.', fr: 'J’envoie un bagagiste pour vos valises.' },
      {
        en: 'The wifi password is on your key card.',
        fr: 'Le mot de passe wifi est sur votre carte-clé.',
      },
      {
        en: 'I can arrange an airport shuttle for you.',
        fr: 'Je peux vous organiser la navette pour l’aéroport.',
      },
      {
        en: 'I’ll bring an extra towel to your room.',
        fr: 'Je fais monter une serviette supplémentaire.',
      },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'Hello, reception? I need a wake-up call at 6 a.m. tomorrow.',
        fr: 'Allô, la réception ? Je voudrais un réveil à 6 h demain matin.',
      },
      {
        who: 'A',
        en: 'Certainly, sir. A wake-up call at 6:00. Your room number, please?',
        fr: 'Bien sûr monsieur. Un réveil à 6 h. Votre numéro de chambre ?',
      },
      {
        who: 'B',
        en: 'Room 508. And can I order a taxi for 8:30?',
        fr: 'Chambre 508. Et puis-je commander un taxi pour 8 h 30 ?',
      },
      {
        who: 'A',
        en: 'Yes, I’ll arrange that. Where are you going?',
        fr: 'Oui, je vous organise ça. Où allez-vous ?',
      },
      {
        who: 'B',
        en: 'To the airport. International departure.',
        fr: 'À l’aéroport. Départ international.',
      },
      {
        who: 'A',
        en: 'Perfect. The taxi will be at the entrance at 8:15. Good night!',
        fr: 'Parfait. Le taxi sera à l’entrée à 8 h 15. Bonne nuit !',
      },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Toujours confirmer les détails : heure, lieu, chambre. « Certainly » est le mot magique de la réception.',
  },
  {
    id: 'ho-4-reclamation',
    packId: 'pro-hotel',
    order: 4,
    title: 'Gérer une réclamation',
    durationMin: 7,
    goal: 'Écouter une plainte, s’excuser et proposer une solution rapidement.',
    intro:
      'Climatisation en panne, chambre bruyante, wifi lent : un client mécontent n’a pas raison, mais il a besoin d’être entendu. Excuses + solution.',
    vocab: [
      { en: 'a complaint', fr: 'une réclamation, une plainte' },
      { en: 'the air conditioning', fr: 'la climatisation' },
      { en: 'broken', fr: 'en panne, cassé' },
      { en: 'noisy', fr: 'bruyant' },
      { en: 'to apologize', fr: 's’excuser' },
      {
        en: 'to fix',
        fr: 'réparer',
        example: 'I’ll fix it right away.',
        exampleFr: 'Je vais le réparer tout de suite.',
      },
      { en: 'the technician', fr: 'le technicien' },
      { en: 'a complimentary drink', fr: 'une boisson offerte' },
    ],
    phrases: [
      { en: 'I’m very sorry about that, madam.', fr: 'Je suis vraiment désolé pour cela, madame.' },
      {
        en: 'I’ll send someone to fix it right away.',
        fr: 'J’envoie quelqu’un pour le réparer tout de suite.',
      },
      { en: 'Would you like to change rooms?', fr: 'Souhaitez-vous changer de chambre ?' },
      {
        en: 'The technician will be in your room in five minutes.',
        fr: 'Le technicien sera dans votre chambre dans cinq minutes.',
      },
      {
        en: 'As an apology, I offer you a complimentary drink.',
        fr: 'Pour m’excuser, je vous offre une boisson.',
      },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'The air conditioning in my room is not working. It’s very hot!',
        fr: 'La climatisation de ma chambre ne marche pas. Il fait très chaud !',
      },
      {
        who: 'A',
        en: 'I’m very sorry about that, sir. I’ll send the technician right away.',
        fr: 'Je suis vraiment désolé monsieur. J’envoie le technicien tout de suite.',
      },
      {
        who: 'B',
        en: 'And the room next to mine is very noisy.',
        fr: 'Et la chambre à côté de la mienne est très bruyante.',
      },
      {
        who: 'A',
        en: 'I understand. Would you like to change rooms?',
        fr: 'Je comprends. Souhaitez-vous changer de chambre ?',
      },
      { who: 'B', en: 'Yes, if possible.', fr: 'Oui, si c’est possible.' },
      {
        who: 'A',
        en: 'Let me check… I can move you to room 610. And as an apology, breakfast is on the house tomorrow.',
        fr: 'Je vérifie… Je peux vous déplacer en 610. Et pour m’excuser, le petit-déjeuner est offert demain.',
      },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Jamais « c’est pas moi » ni « c’est normal ». Toujours : s’excuser, réparer, offrir un geste.',
  },
  {
    id: 'ho-5-restaurant',
    packId: 'pro-hotel',
    order: 5,
    title: 'Au restaurant : prendre la commande',
    durationMin: 7,
    goal: 'Accueillir, conseiller, prendre la commande et servir un client anglophone.',
    intro:
      'Au restaurant comme en salle : accueil souriant, conseil sur le menu, commande claire et vérification en fin de repas.',
    vocab: [
      { en: 'the menu', fr: 'la carte, le menu' },
      { en: 'the starter', fr: 'l’entrée' },
      { en: 'the main course', fr: 'le plat principal' },
      { en: 'the dessert', fr: 'le dessert' },
      { en: 'to take an order', fr: 'prendre une commande' },
      { en: 'well done / medium / rare', fr: 'bien cuit / à point / saignant' },
      { en: 'still or sparkling water', fr: 'eau plate ou gazeuse' },
      { en: 'an allergy', fr: 'une allergie' },
    ],
    phrases: [
      {
        en: 'Good evening. Welcome to our restaurant.',
        fr: 'Bonsoir. Bienvenue dans notre restaurant.',
      },
      { en: 'Can I take your order?', fr: 'Puis-je prendre votre commande ?' },
      { en: 'How would you like your steak?', fr: 'Quelle cuisson pour votre steak ?' },
      { en: 'Would you like still or sparkling water?', fr: 'De l’eau plate ou gazeuse ?' },
      { en: 'Is everything all right with your meal?', fr: 'Tout va bien avec votre repas ?' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good evening. Welcome to our restaurant. Can I take your order?',
        fr: 'Bonsoir. Bienvenue au restaurant. Puis-je prendre votre commande ?',
      },
      { who: 'B', en: 'Yes. What do you recommend?', fr: 'Oui. Que recommandez-vous ?' },
      {
        who: 'A',
        en: 'Today, the grilled fish with rice is excellent.',
        fr: 'Aujourd’hui, le poisson grillé avec du riz est excellent.',
      },
      {
        who: 'B',
        en: 'Perfect, I’ll have that. With a salad, please.',
        fr: 'Parfait, je prends ça. Avec une salade, s’il vous plaît.',
      },
      {
        who: 'A',
        en: 'And to drink? Still or sparkling water?',
        fr: 'Et à boire ? Eau plate ou gazeuse ?',
      },
      { who: 'B', en: 'Still water, please. Thank you.', fr: 'Eau plate, s’il vous plaît. Merci.' },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Pour conseiller : « What do you recommend? » = « Que recommandez-vous ? » Propose le plat du jour, jamais tout le menu.',
  },
  {
    id: 'ho-6-chambre',
    packId: 'pro-hotel',
    order: 6,
    title: 'Service en chambre et étages',
    durationMin: 6,
    goal: 'Faire le service en chambre et gérer les étages avec discrétion et efficacité.',
    intro:
      'Femme ou valet de chambre : on frappe, on annonce, on nettoie. Et en service en chambre, la commande arrive dans la chambre du client.',
    vocab: [
      { en: 'housekeeping', fr: 'l’étage, l’entretien des chambres' },
      { en: 'to clean the room', fr: 'nettoyer la chambre' },
      { en: 'Do not disturb', fr: 'ne pas déranger' },
      { en: 'the towels', fr: 'les serviettes' },
      { en: 'the sheets', fr: 'les draps' },
      { en: 'to bring up', fr: 'faire monter' },
      { en: 'the room service tray', fr: 'le plateau du service en chambre' },
      { en: 'to knock', fr: 'frapper' },
    ],
    phrases: [
      { en: 'Housekeeping. May I come in?', fr: 'L’entretien. Puis-je entrer ?' },
      {
        en: 'What time would you like your room cleaned?',
        fr: 'À quelle heure souhaitez-vous que je nettoie votre chambre ?',
      },
      { en: 'I’m sorry, I’ll come back later.', fr: 'Désolé, je reviendrai plus tard.' },
      {
        en: 'Your room service order is here.',
        fr: 'Votre commande du service en chambre est arrivée.',
      },
      { en: 'Do you need anything else?', fr: 'Avez-vous besoin d’autre chose ?' },
    ],
    dialogue: [
      { who: 'A', en: 'Housekeeping. May I come in?', fr: 'L’entretien. Puis-je entrer ?' },
      {
        who: 'B',
        en: 'Yes, come in. Can you change the towels, please?',
        fr: 'Oui, entrez. Pouvez-vous changer les serviettes ?',
      },
      {
        who: 'A',
        en: 'Of course. And would you like fresh sheets?',
        fr: 'Bien sûr. Et souhaitez-vous des draps frais ?',
      },
      {
        who: 'B',
        en: 'No, the towels are enough. What time is the room service open until?',
        fr: 'Non, les serviettes suffisent. Jusqu’à quelle heure le service en chambre est-il ouvert ?',
      },
      {
        who: 'A',
        en: 'Until 11 p.m. You can order from the menu in your room.',
        fr: 'Jusqu’à 23 h. Vous pouvez commander depuis le menu dans votre chambre.',
      },
      { who: 'B', en: 'Great, thank you very much.', fr: 'Parfait, merci beaucoup.' },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Toujours frapper et s’annoncer : « Housekeeping! » avant d’entrer. Si « Do not disturb » est affiché, on repasse plus tard.',
  },
];
