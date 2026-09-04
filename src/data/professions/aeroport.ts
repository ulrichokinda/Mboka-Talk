// Module métier « Aéroport & agents de bord » (fiche projet — Priorité 1)
// Enregistrement, embarquement, imprévus, sécurité cabine, service en vol.

import type { Lesson, Pack } from '../../types';

export const PACK: Pack = {
  id: 'pro-aeroport',
  title: 'Aéroport & Agents de bord',
  subtitle: 'Enregistrement, embarquement, service en vol',
  priceFcfa: 2000,
  color: '#3a86b8',
  profession: 'Aéroport',
  lessonIds: [
    'ae-1-enregistrement',
    'ae-2-annonces',
    'ae-3-imprevus',
    'ae-4-cabine',
    'ae-5-service',
  ],
  emergency: [
    {
      en: 'Good morning. Your passport and boarding pass, please.',
      fr: 'Bonjour. Passeport et carte d’embarquement, s’il vous plaît.',
    },
    { en: 'How many bags are you checking in?', fr: 'Combien de bagages en soute ?' },
    { en: 'Your bag is 3 kilos overweight.', fr: 'Votre bagage est en excédent de 3 kilos.' },
    {
      en: 'The excess baggage fee is 5,000 francs.',
      fr: 'Les frais d’excédent sont de 5 000 francs.',
    },
    {
      en: 'We are now boarding rows 10 to 20.',
      fr: 'Nous embarquons maintenant les rangées 10 à 20.',
    },
    {
      en: 'Flight AT 532 to Paris is delayed by one hour.',
      fr: 'Le vol AT 532 pour Paris est retardé d’une heure.',
    },
    { en: 'Please proceed to gate 7.', fr: 'Rendez-vous à la porte 7, s’il vous plaît.' },
    { en: 'Please fasten your seatbelt.', fr: 'Attachez votre ceinture, s’il vous plaît.' },
    { en: 'We will be landing in 20 minutes.', fr: 'Nous atterrissons dans 20 minutes.' },
    { en: 'Please keep your seatbelt fastened.', fr: 'Gardez votre ceinture attachée.' },
  ],
};

export const LESSONS: Lesson[] = [
  {
    id: 'ae-1-enregistrement',
    packId: 'pro-aeroport',
    order: 1,
    title: 'Enregistrement et bagages',
    durationMin: 7,
    goal: 'Enregistrer un passager : documents, bagages, poids, siège.',
    intro:
      'Au comptoir d’enregistrement, tout va vite : passeport, bagages, siège. Des phrases courtes et claires font passer des centaines de passagers par jour.',
    vocab: [
      { en: 'the check-in desk', fr: 'le comptoir d’enregistrement' },
      { en: 'the boarding pass', fr: 'la carte d’embarquement' },
      { en: 'to check in', fr: 'enregistrer (un bagage)' },
      { en: 'the luggage / baggage', fr: 'les bagages' },
      { en: 'the carry-on bag', fr: 'le bagage à main' },
      { en: 'overweight', fr: 'en surpoids, en excédent' },
      { en: 'the excess baggage fee', fr: 'les frais d’excédent de bagage' },
      { en: 'the window seat', fr: 'le siège côté hublot' },
    ],
    phrases: [
      {
        en: 'Good morning. Your passport and ticket, please.',
        fr: 'Bonjour. Votre passeport et votre billet, s’il vous plaît.',
      },
      { en: 'How many bags are you checking in?', fr: 'Combien de bagages mettez-vous en soute ?' },
      { en: 'Your bag is 3 kilos overweight.', fr: 'Votre bagage est en excédent de 3 kilos.' },
      {
        en: 'The excess baggage fee is 5,000 francs.',
        fr: 'Les frais d’excédent sont de 5 000 francs.',
      },
      {
        en: 'Would you like a window or an aisle seat?',
        fr: 'Souhaitez-vous un siège côté hublot ou côté couloir ?',
      },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good morning. Your passport and ticket, please.',
        fr: 'Bonjour. Votre passeport et votre billet, s’il vous plaît.',
      },
      { who: 'B', en: 'Here you are.', fr: 'Voilà.' },
      {
        who: 'A',
        en: 'Thank you. How many bags are you checking in?',
        fr: 'Merci. Combien de bagages en soute ?',
      },
      {
        who: 'B',
        en: 'One bag. Is it under the weight limit?',
        fr: 'Un bagage. Est-il dans la limite de poids ?',
      },
      {
        who: 'A',
        en: 'Yes, exactly 23 kilos. That’s fine.',
        fr: 'Oui, exactement 23 kilos. C’est bon.',
      },
      {
        who: 'A',
        en: 'Here is your boarding pass. Gate 7, boarding at 14:20.',
        fr: 'Voici votre carte d’embarquement. Porte 7, embarquement à 14 h 20.',
      },
    ],
    speakers: { a: 'Vous', b: 'Passager' },
    tip: '« Checking in » = mettre en soute ; « carry-on » = bagage à main. Répète toujours le numéro de porte.',
  },
  {
    id: 'ae-2-annonces',
    packId: 'pro-aeroport',
    order: 2,
    title: 'Annonces et embarquement',
    durationMin: 6,
    goal: 'Faire des annonces claires et gérer l’embarquement en anglais.',
    intro:
      'Une annonce doit se comprendre du premier coup : lentement, avec les numéros importants (vol, porte, rangées).',
    vocab: [
      { en: 'to board', fr: 'embarquer' },
      { en: 'the gate', fr: 'la porte d’embarquement' },
      { en: 'the rows', fr: 'les rangées' },
      { en: 'to announce', fr: 'annoncer' },
      { en: 'the departure', fr: 'le départ' },
      { en: 'the passengers', fr: 'les passagers' },
      {
        en: 'to call',
        fr: 'appeler',
        example: 'We are calling passengers for flight AT 532.',
        exampleFr: 'Nous appelons les passagers du vol AT 532.',
      },
      { en: 'the final call', fr: 'le dernier appel' },
    ],
    phrases: [
      { en: 'Attention, please.', fr: 'Votre attention, s’il vous plaît.' },
      {
        en: 'We are now boarding flight AT 532 to Paris.',
        fr: 'Nous embarquons maintenant le vol AT 532 pour Paris.',
      },
      {
        en: 'We are now boarding rows 10 to 20.',
        fr: 'Nous embarquons maintenant les rangées 10 à 20.',
      },
      {
        en: 'Please have your boarding pass ready.',
        fr: 'Veuillez préparer votre carte d’embarquement.',
      },
      {
        en: 'This is the final call for passenger John Smith.',
        fr: 'Dernier appel pour le passager John Smith.',
      },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Attention, please. We are now boarding flight AT 532 to Paris.',
        fr: 'Votre attention s’il vous plaît. Nous embarquons maintenant le vol AT 532 pour Paris.',
      },
      {
        who: 'B',
        en: 'Is boarding starting now? Which gate?',
        fr: 'L’embarquement commence ? Quelle porte ?',
      },
      {
        who: 'A',
        en: 'Yes, gate 7. Please have your boarding pass ready.',
        fr: 'Oui, porte 7. Veuillez préparer votre carte d’embarquement.',
      },
      {
        who: 'B',
        en: 'Do I need to show my passport again?',
        fr: 'Dois-je représenter mon passeport ?',
      },
      {
        who: 'A',
        en: 'Yes, just your boarding pass and ID, please.',
        fr: 'Oui, juste votre carte d’embarquement et une pièce d’identité.',
      },
      { who: 'A', en: 'Enjoy your flight!', fr: 'Bon vol !' },
    ],
    speakers: { a: 'Vous', b: 'Passager' },
    tip: 'Une annonce = 1 vol, 1 porte, 1 moment. « Attention, please » puis l’info. Lentement et deux fois si besoin.',
  },
  {
    id: 'ae-3-imprevus',
    packId: 'pro-aeroport',
    order: 3,
    title: 'Vol retardé ou annulé',
    durationMin: 7,
    goal: 'Annoncer un retard ou une annulation et rassurer les passagers.',
    intro:
      'Un vol retardé, c’est un comptoir plein de passagers inquiets. Annonce claire, cause simple, solution : c’est comme ça qu’on garde le calme.',
    vocab: [
      { en: 'delayed', fr: 'retardé' },
      { en: 'cancelled', fr: 'annulé' },
      { en: 'the connection', fr: 'la correspondance' },
      { en: 'to rebook', fr: 'réacheminer, réserver un autre vol' },
      { en: 'to apologize', fr: 's’excuser' },
      { en: 'the weather', fr: 'la météo' },
      { en: 'a technical problem', fr: 'un problème technique' },
      { en: 'to wait', fr: 'attendre' },
    ],
    phrases: [
      {
        en: 'Flight AT 532 to Paris is delayed by one hour.',
        fr: 'Le vol AT 532 pour Paris est retardé d’une heure.',
      },
      { en: 'I’m sorry for the inconvenience.', fr: 'Je suis désolé pour la gêne occasionnée.' },
      {
        en: 'The delay is due to a technical problem.',
        fr: 'Le retard est dû à un problème technique.',
      },
      {
        en: 'We will rebook you on the next flight.',
        fr: 'Nous vous réacheminons sur le prochain vol.',
      },
      {
        en: 'Please wait in the boarding area.',
        fr: 'Veuillez patienter en salle d’embarquement.',
      },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'Excuse me, is my flight delayed? I have a connection in Paris.',
        fr: 'Excusez-moi, mon vol est-il retardé ? J’ai une correspondance à Paris.',
      },
      {
        who: 'A',
        en: 'Yes, sir, I’m afraid so. One hour delay due to the weather.',
        fr: 'Oui monsieur, je le crains. Une heure de retard à cause de la météo.',
      },
      {
        who: 'B',
        en: 'But I’ll miss my connection!',
        fr: 'Mais je vais rater ma correspondance !',
      },
      {
        who: 'A',
        en: 'Don’t worry. Your connection is protected — the airline will wait for you.',
        fr: 'Ne vous inquiétez pas. Votre correspondance est protégée, la compagnie vous attendra.',
      },
      { who: 'B', en: 'Are you sure?', fr: 'Vous êtes sûr ?' },
      {
        who: 'A',
        en: 'Yes. Please wait in the boarding area, and listen for the announcements.',
        fr: 'Oui. Patientez en salle d’embarquement et écoutez les annonces.',
      },
    ],
    speakers: { a: 'Vous', b: 'Passager' },
    tip: '« Due to » = à cause de. « Your connection is protected » = phrase magique pour rassurer un passager en correspondance.',
  },
  {
    id: 'ae-4-cabine',
    packId: 'pro-aeroport',
    order: 4,
    title: 'À bord : accueil et sécurité',
    durationMin: 7,
    goal: 'Accueillir les passagers et donner les consignes de sécurité à bord.',
    intro:
      'À bord, la sécurité passe avant tout : accueil, consignes, ceinture. Des phrases claires, un sourire, et tout le monde est en confiance.',
    vocab: [
      { en: 'to welcome aboard', fr: 'souhaiter la bienvenue à bord' },
      { en: 'the seatbelt', fr: 'la ceinture' },
      { en: 'the overhead bin', fr: 'le casier à bagages' },
      { en: 'the tray table', fr: 'la tablette' },
      { en: 'the life vest', fr: 'le gilet de sauvetage' },
      { en: 'the emergency exits', fr: 'les issues de secours' },
      { en: 'take-off', fr: 'le décollage' },
      { en: 'landing', fr: 'l’atterrissage' },
    ],
    phrases: [
      { en: 'Welcome aboard flight AT 532.', fr: 'Bienvenue à bord du vol AT 532.' },
      { en: 'Please fasten your seatbelt.', fr: 'Attachez votre ceinture, s’il vous plaît.' },
      {
        en: 'Please put your bag in the overhead bin.',
        fr: 'Mettez votre sac dans le casier à bagages.',
      },
      {
        en: 'The emergency exits are at the front, the middle and the back of the aircraft.',
        fr: 'Les issues de secours sont à l’avant, au milieu et à l’arrière de l’avion.',
      },
      { en: 'We are ready for take-off.', fr: 'Nous sommes prêts pour le décollage.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Welcome aboard. May I help you find your seat?',
        fr: 'Bienvenue à bord. Puis-je vous aider à trouver votre siège ?',
      },
      { who: 'B', en: 'Yes, it’s 14A. Where is it?', fr: 'Oui, c’est le 14A. Où est-il ?' },
      {
        who: 'A',
        en: 'Straight ahead, on the left, next to the window.',
        fr: 'Tout droit, à gauche, près du hublot.',
      },
      {
        who: 'B',
        en: 'Can I put my bag here, on the floor?',
        fr: 'Puis-je mettre mon sac ici, par terre ?',
      },
      {
        who: 'A',
        en: 'I’m sorry, please put it in the overhead bin for take-off.',
        fr: 'Désolée, mettez-le dans le casier à bagages pour le décollage.',
      },
      { who: 'B', en: 'Okay, no problem.', fr: 'D’accord, pas de problème.' },
    ],
    speakers: { a: 'Vous', b: 'Passager' },
    tip: '« Please » + consigne + raison : « Please put your bag in the bin for take-off. » Le passager comprend pourquoi.',
  },
  {
    id: 'ae-5-service',
    packId: 'pro-aeroport',
    order: 5,
    title: 'Service en vol et passagers',
    durationMin: 6,
    goal: 'Faire le service à bord et aider les passagers qui ont besoin d’attention.',
    intro:
      'Un passager qui a peur, un enfant seul, une personne âgée : à bord, le bon mot au bon moment change tout.',
    vocab: [
      { en: 'a drink', fr: 'une boisson' },
      { en: 'the meal service', fr: 'le service des repas' },
      { en: 'afraid of flying', fr: 'peur de l’avion' },
      { en: 'an unaccompanied minor', fr: 'un mineur non accompagné' },
      { en: 'turbulence', fr: 'les turbulences' },
      { en: 'to be nervous', fr: 'être nerveux' },
      { en: 'to help', fr: 'aider' },
      { en: 'comfortable', fr: 'confortable, à l’aise' },
    ],
    phrases: [
      { en: 'Would you like something to drink?', fr: 'Souhaitez-vous une boisson ?' },
      {
        en: 'We have water, juice, tea and coffee.',
        fr: 'Nous avons de l’eau, du jus, du thé et du café.',
      },
      {
        en: 'Don’t worry, turbulence is normal. It will pass soon.',
        fr: 'Ne vous inquiétez pas, les turbulences sont normales. Ça va passer.',
      },
      { en: 'The plane is very safe.', fr: 'L’avion est très sûr.' },
      { en: 'Can I help you with anything?', fr: 'Puis-je vous aider pour quelque chose ?' },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'Excuse me, I’m a little nervous. Is the turbulence normal?',
        fr: 'Excusez-moi, je suis un peu nerveux. Les turbulences sont-elles normales ?',
      },
      {
        who: 'A',
        en: 'Yes, completely normal. It will pass in a few minutes. Please keep your seatbelt fastened.',
        fr: 'Oui, tout à fait normal. Ça passera dans quelques minutes. Gardez votre ceinture attachée.',
      },
      { who: 'B', en: 'Okay… thank you.', fr: 'D’accord… merci.' },
      {
        who: 'A',
        en: 'Would you like a glass of water? It can help you relax.',
        fr: 'Voulez-vous un verre d’eau ? Cela peut vous aider à vous détendre.',
      },
      {
        who: 'B',
        en: 'Yes, please. You’re very kind.',
        fr: 'Oui, s’il vous plaît. Vous êtes très gentil.',
      },
    ],
    speakers: { a: 'Vous', b: 'Passager' },
    tip: 'Un passager nerveux : voix douce, sourire, « don’t worry », et une petite attention (de l’eau). Pas de longues explications.',
  },
];
