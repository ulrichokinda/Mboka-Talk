// Module métier « Guides touristiques » (fiche projet — Priorité 1)
// Accueillir un groupe, présenter les sites, gérer le groupe, marchander, incidents.

import type { Lesson, Pack } from '../../types';

export const PACK: Pack = {
  id: 'pro-guide',
  title: 'Guides touristiques',
  subtitle: 'Groupes anglophones, visites, recommandations',
  priceFcfa: 2000,
  color: '#a17a45',
  profession: 'Guide',
  lessonIds: ['gu-1-accueil', 'gu-2-sites', 'gu-3-groupe', 'gu-4-achats', 'gu-5-incidents'],
  emergency: [
    {
      en: 'Welcome to Dakar. I’m your guide for today.',
      fr: 'Bienvenue à Dakar. Je suis votre guide aujourd’hui.',
    },
    { en: 'Please stay with the group.', fr: 'Restez avec le groupe, s’il vous plaît.' },
    { en: 'We’ll meet back here at 12:30.', fr: 'Nous nous retrouvons ici à 12 h 30.' },
    { en: 'This monument was built in 1960.', fr: 'Ce monument a été construit en 1960.' },
    {
      en: 'Entrance is 2,000 francs per person.',
      fr: 'L’entrée est de 2 000 francs par personne.',
    },
    {
      en: 'Photos are allowed, but no flash inside.',
      fr: 'Photos autorisées, mais pas de flash à l’intérieur.',
    },
    { en: 'Keep your valuables close.', fr: 'Gardez vos objets de valeur près de vous.' },
    { en: 'Does anyone need a restroom break?', fr: 'Quelqu’un a-t-il besoin d’une pause ?' },
    { en: 'Any questions so far?', fr: 'Des questions jusqu’ici ?' },
    {
      en: 'Thank you for coming. I hope you enjoyed the tour.',
      fr: 'Merci d’être venus. J’espère que la visite vous a plu.',
    },
  ],
};

export const LESSONS: Lesson[] = [
  {
    id: 'gu-1-accueil',
    packId: 'pro-guide',
    order: 1,
    title: 'Accueillir un groupe',
    durationMin: 6,
    goal: 'Accueillir un groupe anglophone, se présenter et donner les consignes.',
    intro:
      'Le groupe vient d’arriver : présentation, programme, règles simples. Les consignes données au départ évitent les problèmes en route.',
    vocab: [
      { en: 'the guide', fr: 'le guide' },
      { en: 'the group', fr: 'le groupe' },
      { en: 'the tour', fr: 'la visite' },
      { en: 'the schedule', fr: 'le programme, l’horaire' },
      { en: 'to follow', fr: 'suivre' },
      { en: 'the meeting point', fr: 'le point de rendez-vous' },
      { en: 'to welcome', fr: 'accueillir' },
      { en: 'to enjoy', fr: 'apprécier, profiter de' },
    ],
    phrases: [
      {
        en: 'Welcome to Dakar! I’m your guide for today.',
        fr: 'Bienvenue à Dakar ! Je suis votre guide aujourd’hui.',
      },
      {
        en: 'My name is Awa, and I’ll show you around.',
        fr: 'Je m’appelle Awa, et je vais vous faire visiter.',
      },
      { en: 'Here is our schedule for today.', fr: 'Voici notre programme d’aujourd’hui.' },
      { en: 'Please stay with the group.', fr: 'Restez avec le groupe, s’il vous plaît.' },
      { en: 'Any questions before we start?', fr: 'Des questions avant de commencer ?' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good morning everyone, and welcome to Dakar!',
        fr: 'Bonjour à tous et bienvenue à Dakar !',
      },
      { who: 'B', en: 'Good morning!', fr: 'Bonjour !' },
      {
        who: 'A',
        en: 'My name is Awa, I’m your guide today. We’ll visit the island and the market.',
        fr: 'Je m’appelle Awa, je suis votre guide aujourd’hui. Nous visiterons l’île et le marché.',
      },
      { who: 'B', en: 'What time do we come back?', fr: 'À quelle heure revenons-nous ?' },
      {
        who: 'A',
        en: 'We’ll be back at 3:00. Please stay with the group and keep your valuables close.',
        fr: 'Nous serons de retour à 15 h. Restez avec le groupe et gardez vos objets de valeur près de vous.',
      },
      { who: 'B', en: 'Okay, understood.', fr: 'D’accord, compris.' },
    ],
    speakers: { a: 'Vous', b: 'Visiteur' },
    tip: 'Au début : ton nom, le programme, l’heure de retour. Trois infos, pas plus — le groupe retient mieux.',
  },
  {
    id: 'gu-2-sites',
    packId: 'pro-guide',
    order: 2,
    title: 'Présenter les sites',
    durationMin: 7,
    goal: 'Expliquer un site en anglais simple : dates, histoire, culture.',
    intro:
      'Tu n’es pas obligé d’être un historien : quelques dates, une anecdote et une réponse claire aux questions suffisent à captiver un groupe.',
    vocab: [
      { en: 'to be built', fr: 'être construit' },
      { en: 'to date back to', fr: 'dater de' },
      { en: 'the monument', fr: 'le monument' },
      { en: 'the history', fr: 'l’histoire' },
      { en: 'the culture', fr: 'la culture' },
      { en: 'the entrance fee', fr: 'le prix d’entrée' },
      { en: 'the legend', fr: 'la légende' },
      { en: 'to take photos', fr: 'prendre des photos' },
    ],
    phrases: [
      { en: 'This monument dates back to 1960.', fr: 'Ce monument date de 1960.' },
      {
        en: 'It was built to celebrate our independence.',
        fr: 'Il a été construit pour célébrer notre indépendance.',
      },
      {
        en: 'The entrance fee is 2,000 francs per person.',
        fr: 'Le prix d’entrée est de 2 000 francs par personne.',
      },
      {
        en: 'Photos are allowed, but no flash inside.',
        fr: 'Photos autorisées, mais pas de flash à l’intérieur.',
      },
      { en: 'Any questions so far?', fr: 'Des questions jusqu’ici ?' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'This is one of the most famous monuments in the city.',
        fr: 'C’est l’un des monuments les plus célèbres de la ville.',
      },
      { who: 'B', en: 'When was it built?', fr: 'Quand a-t-il été construit ?' },
      {
        who: 'A',
        en: 'It dates back to 1960, the year of our independence.',
        fr: 'Il date de 1960, l’année de notre indépendance.',
      },
      { who: 'B', en: 'How high is it?', fr: 'Quelle est sa hauteur ?' },
      {
        who: 'A',
        en: 'It is 52 metres high. You can go to the top — the view is incredible.',
        fr: 'Il fait 52 mètres de haut. Vous pouvez monter au sommet — la vue est incroyable.',
      },
      { who: 'B', en: 'Let’s go!', fr: 'Allons-y !' },
    ],
    speakers: { a: 'Vous', b: 'Visiteur' },
    tip: 'Un nombre, une date, une histoire : « It dates back to 1960 », « 52 metres high ». Les chiffres aident à retenir.',
  },
  {
    id: 'gu-3-groupe',
    packId: 'pro-guide',
    order: 3,
    title: 'Gérer le groupe',
    durationMin: 6,
    goal: 'Compter, recadrer gentiment, gérer les retardataires et les pauses.',
    intro:
      'Un groupe, c’est comme une petite école : il faut compter, rappeler les horaires et garder tout le monde ensemble, avec le sourire.',
    vocab: [
      { en: 'to count', fr: 'compter' },
      { en: 'everyone', fr: 'tout le monde' },
      { en: 'a latecomer', fr: 'un retardataire' },
      { en: 'to wait for', fr: 'attendre' },
      { en: 'a break', fr: 'une pause' },
      { en: 'to meet back', fr: 'se retrouver' },
      { en: 'on time', fr: 'à l’heure' },
      { en: 'to gather', fr: 'se rassembler' },
    ],
    phrases: [
      { en: 'Let’s count everyone before we move.', fr: 'Comptons tout le monde avant de partir.' },
      { en: 'We’ll meet back here at 12:30.', fr: 'Nous nous retrouvons ici à 12 h 30.' },
      { en: 'Please don’t be late.', fr: 'Ne soyez pas en retard.' },
      { en: 'Does anyone need a restroom break?', fr: 'Quelqu’un a-t-il besoin d’une pause ?' },
      {
        en: 'We are missing two people. Let’s wait a few minutes.',
        fr: 'Il nous manque deux personnes. Attendons quelques minutes.',
      },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Okay everyone, let’s count before we move to the next site.',
        fr: 'Bon, comptons tout le monde avant de passer au site suivant.',
      },
      {
        who: 'B',
        en: 'One, two, three… We’re all here I think.',
        fr: 'Un, deux, trois… Nous sommes tous là, je crois.',
      },
      {
        who: 'A',
        en: 'We are missing two people. The couple taking photos near the fountain.',
        fr: 'Il manque deux personnes. Le couple qui photographiait près de la fontaine.',
      },
      { who: 'B', en: 'There they are, coming back.', fr: 'Les voilà, ils reviennent.' },
      {
        who: 'A',
        en: 'Perfect. Everyone, we’ll meet back here at 12:30. Please don’t be late!',
        fr: 'Parfait. Tout le monde, rendez-vous ici à 12 h 30. Ne soyez pas en retard !',
      },
      { who: 'B', en: 'We won’t!', fr: 'Promis !' },
    ],
    speakers: { a: 'Vous', b: 'Visiteur' },
    tip: 'Pour compter discrètement : « Let’s count everyone. » Rappelle l’heure de retour avant chaque pause.',
  },
  {
    id: 'gu-4-achats',
    packId: 'pro-guide',
    order: 4,
    title: 'Souvenirs, marchandage et conseils',
    durationMin: 7,
    goal: 'Aider les visiteurs à acheter des souvenirs et recommander restaurants et transport.',
    intro:
      'Le marché aux souvenirs est souvent le moment préféré — et piégeux. Tes conseils protègent les visiteurs et font marcher les vendeurs locaux.',
    vocab: [
      { en: 'the souvenir', fr: 'le souvenir' },
      { en: 'to bargain', fr: 'marchander' },
      { en: 'the price is too high', fr: 'le prix est trop élevé' },
      { en: 'to recommend', fr: 'recommander' },
      { en: 'the restaurant', fr: 'le restaurant' },
      { en: 'local food', fr: 'la cuisine locale' },
      { en: 'the taxi', fr: 'le taxi' },
      { en: 'a fair price', fr: 'un prix juste' },
    ],
    phrases: [
      {
        en: 'This is a good souvenir to take home.',
        fr: 'C’est un bon souvenir à ramener chez vous.',
      },
      {
        en: 'Don’t pay the first price — bargain a little.',
        fr: 'Ne payez pas le premier prix — marchandez un peu.',
      },
      {
        en: 'I recommend the grilled fish restaurant, it’s excellent.',
        fr: 'Je recommande le restaurant de poisson grillé, c’est excellent.',
      },
      {
        en: 'The taxi to the hotel should cost about 2,000 francs.',
        fr: 'Le taxi jusqu’à l’hôtel devrait coûter environ 2 000 francs.',
      },
      {
        en: 'Take your time, we’re not in a hurry.',
        fr: 'Prenez votre temps, nous ne sommes pas pressés.',
      },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'This statue is beautiful. How much is it?',
        fr: 'Cette statue est magnifique. C’est combien ?',
      },
      {
        who: 'A',
        en: 'It’s handmade, a very good souvenir. The first price is 10,000 francs.',
        fr: 'Elle est faite main, un très bon souvenir. Le premier prix est 10 000 francs.',
      },
      { who: 'B', en: 'That’s expensive for me.', fr: 'C’est cher pour moi.' },
      {
        who: 'A',
        en: 'You can bargain — try 6,000. That’s a fair price for this size.',
        fr: 'Vous pouvez marchander — essayez 6 000. C’est un prix juste pour cette taille.',
      },
      {
        who: 'B',
        en: 'Okay, I’ll try. Thank you for the advice!',
        fr: 'D’accord, je vais essayer. Merci pour le conseil !',
      },
    ],
    speakers: { a: 'Vous', b: 'Visiteur' },
    tip: 'Le guide conseille, il ne paie pas à la place du visiteur : « Try 6,000 — that’s a fair price. »',
  },
  {
    id: 'gu-5-incidents',
    packId: 'pro-guide',
    order: 5,
    title: 'Incidents et fin de visite',
    durationMin: 7,
    goal: 'Gérer un visiteur perdu ou malade et clore la visite chaleureusement.',
    intro:
      'Un visiteur s’est éloigné, quelqu’un ne se sent pas bien… Et en fin de visite, on remercie et on recueille les impressions.',
    vocab: [
      { en: 'lost', fr: 'perdu' },
      { en: 'to feel sick', fr: 'ne pas se sentir bien' },
      { en: 'to call for help', fr: 'appeler à l’aide' },
      { en: 'the hospital', fr: 'l’hôpital' },
      { en: 'to thank', fr: 'remercier' },
      { en: 'the feedback', fr: 'le retour, les impressions' },
      { en: 'to enjoy', fr: 'apprécier' },
      { en: 'to come back', fr: 'revenir' },
    ],
    phrases: [
      {
        en: 'Has anyone seen this man? He’s lost.',
        fr: 'Quelqu’un a-t-il vu cet homme ? Il est perdu.',
      },
      { en: 'Are you okay? Do you need a doctor?', fr: 'Ça va ? Avez-vous besoin d’un médecin ?' },
      { en: 'I’m calling for help now.', fr: 'J’appelle à l’aide maintenant.' },
      {
        en: 'Thank you for coming. I hope you enjoyed the tour.',
        fr: 'Merci d’être venus. J’espère que la visite vous a plu.',
      },
      { en: 'You’re welcome back anytime!', fr: 'Revenez quand vous voulez !' },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'Excuse me, my friend is lost. He went to take photos near the mosque.',
        fr: 'Excusez-moi, mon ami est perdu. Il est parti photographier près de la mosquée.',
      },
      {
        who: 'A',
        en: 'Don’t worry. I’ll call him and wait here with the group.',
        fr: 'Ne vous inquiétez pas. Je vais l’appeler et attendre ici avec le groupe.',
      },
      {
        who: 'A',
        en: '(on the phone) Hello? This is your guide. Yes, we are near the blue gate. Walk straight, we see you.',
        fr: '(au téléphone) Allô ? C’est votre guide. Oui, nous sommes près du portail bleu. Marchez tout droit, nous vous voyons.',
      },
      { who: 'B', en: 'He’s coming back. Thank you!', fr: 'Il revient. Merci !' },
      {
        who: 'A',
        en: 'Everyone is here. That’s the end of our tour. Thank you for coming!',
        fr: 'Tout le monde est là. C’est la fin de notre visite. Merci d’être venus !',
      },
    ],
    speakers: { a: 'Vous', b: 'Visiteur' },
    tip: 'Visiteur perdu : reste calme, appelle-le, reste au point de rendez-vous. Le groupe d’abord, toujours.',
  },
];
