// Module « Vie pratique » (gratuit) : les démarches qui reviennent dans la vie
// de tous les jours — papiers, guichet, logement, école, hôpital, rendez-vous.
// Format identique aux autres leçons : objectif → vocabulaire → phrases →
// dialogue → exercices → bilan. Contenu panafricain (aucun pays unique).

import type { Lesson, Pack } from '../types';

export const PACK: Pack = {
  id: 'pack-vie',
  title: 'Vie pratique',
  subtitle: 'Papiers, guichet, logement, école, hôpital — sans rester bloqué',
  color: '#0f766e',
  lessonIds: [
    'vp-1-papiers',
    'vp-2-guichet',
    'vp-3-logement',
    'vp-4-ecole',
    'vp-5-hopital',
    'vp-6-rendez-vous',
  ],
};

export const LESSONS: Lesson[] = [
  {
    id: 'vp-1-papiers',
    packId: 'pack-vie',
    order: 1,
    title: 'Papiers et pièces d’identité',
    durationMin: 6,
    goal: 'Demander un document, expliquer qu’il est expiré et savoir ce qu’on te réclame.',
    intro:
      'Une carte expirée, un passeport à renouveler, une copie à fournir : ce sont les premières phrases d’un dossier. Les comprendre en anglais évite de revenir trois fois au guichet.',
    vocab: [
      { en: 'ID card', fr: 'carte d’identité' },
      { en: 'passport', fr: 'passeport' },
      {
        en: 'driving licence',
        fr: 'permis de conduire',
        example: 'Here is my driving licence.',
        exampleFr: 'Voici mon permis de conduire.',
      },
      { en: 'birth certificate', fr: 'acte de naissance' },
      { en: 'a copy', fr: 'une copie' },
      {
        en: 'expired',
        fr: 'expiré(e), périmé(e)',
        example: 'My ID card has expired.',
        exampleFr: 'Ma carte d’identité a expiré.',
      },
      { en: 'to renew', fr: 'renouveler' },
      { en: 'document', fr: 'document, pièce' },
    ],
    phrases: [
      { en: 'I’d like to renew my passport.', fr: 'Je voudrais renouveler mon passeport.' },
      { en: 'My ID card has expired.', fr: 'Ma carte d’identité a expiré.' },
      { en: 'Do you need a copy?', fr: 'Avez-vous besoin d’une copie ?' },
      { en: 'Here are my documents.', fr: 'Voici mes documents.' },
      { en: 'How long does it take?', fr: 'Combien de temps cela prend-il ?' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good morning. I’d like to renew my passport, please.',
        fr: 'Bonjour. Je voudrais renouveler mon passeport, s’il vous plaît.',
      },
      {
        who: 'B',
        en: 'Good morning. Do you have your old passport and a copy of your ID card?',
        fr: 'Bonjour. Avez-vous votre ancien passeport et une copie de votre carte d’identité ?',
      },
      {
        who: 'A',
        en: 'Yes, here are my documents. My ID card has expired, is that a problem?',
        fr: 'Oui, voici mes documents. Ma carte d’identité a expiré, est-ce un problème ?',
      },
      {
        who: 'B',
        en: 'No, but you need a birth certificate too.',
        fr: 'Non, mais il vous faut aussi un acte de naissance.',
      },
      { who: 'A', en: 'How long does it take to get it?', fr: 'Combien de temps faut-il pour l’obtenir ?' },
      {
        who: 'B',
        en: 'About two weeks. We will call you when it is ready.',
        fr: 'Environ deux semaines. Nous vous appellerons quand ce sera prêt.',
      },
    ],
    speakers: { a: 'Vous', b: 'Agent du guichet' },
    tip: 'En anglais administratif, « papers » ne suffit pas : dis « documents » ou le nom exact (ID card, passport, birth certificate).',
  },
  {
    id: 'vp-2-guichet',
    packId: 'pack-vie',
    order: 2,
    title: 'Au guichet : formulaire et dossier',
    durationMin: 6,
    goal: 'Trouver le bon guichet, remplir un formulaire et faire vérifier son dossier.',
    intro:
      'Un formulaire mal rempli, c’est une journée perdue. Les phrases pour demander le bon guichet, comprendre ce qu’on écrit et faire contrôler son dossier sont toujours les mêmes.',
    vocab: [
      { en: 'a form', fr: 'un formulaire' },
      { en: 'the counter', fr: 'le guichet' },
      { en: 'the queue', fr: 'la file d’attente' },
      {
        en: 'a file',
        fr: 'un dossier',
        example: 'Could you check my file?',
        exampleFr: 'Pouvez-vous vérifier mon dossier ?',
      },
      { en: 'a stamp', fr: 'un tampon, un cachet' },
      { en: 'a signature', fr: 'une signature' },
      { en: 'an appointment', fr: 'un rendez-vous' },
      { en: 'to fill in', fr: 'remplir (un formulaire)' },
    ],
    phrases: [
      { en: 'Where do I get the form?', fr: 'Où puis-je retirer le formulaire ?' },
      { en: 'Which counter should I go to?', fr: 'À quel guichet dois-je aller ?' },
      { en: 'Please fill in this form.', fr: 'Veuillez remplir ce formulaire.' },
      { en: 'I have an appointment at ten.', fr: 'J’ai un rendez-vous à dix heures.' },
      { en: 'Could you check my file, please?', fr: 'Pouvez-vous vérifier mon dossier, s’il vous plaît ?' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Excuse me, where do I get the form for a residence permit?',
        fr: 'Excusez-moi, où puis-je retirer le formulaire pour un titre de séjour ?',
      },
      {
        who: 'B',
        en: 'At counter three. Take a ticket and wait in the queue.',
        fr: 'Au guichet trois. Prenez un ticket et attendez dans la file.',
      },
      { who: 'A', en: 'Thank you. I have an appointment at ten.', fr: 'Merci. J’ai un rendez-vous à dix heures.' },
      {
        who: 'B',
        en: 'Then go straight to counter three. Fill in this form and sign here.',
        fr: 'Alors allez directement au guichet trois. Remplissez ce formulaire et signez ici.',
      },
      { who: 'A', en: 'Could you check my file before I go?', fr: 'Pouvez-vous vérifier mon dossier avant que je parte ?' },
      {
        who: 'B',
        en: 'Everything is here. You will get a stamp and a receipt.',
        fr: 'Tout est là. Vous aurez un tampon et un reçu.',
      },
    ],
    speakers: { a: 'Vous', b: 'Agent d’accueil' },
    tip: '« Fill in » (britannique) et « fill out » (américain) veulent dire la même chose : remplir un formulaire.',
  },
  {
    id: 'vp-3-logement',
    packId: 'pack-vie',
    order: 3,
    title: 'Louer un logement',
    durationMin: 7,
    goal: 'Poser les bonnes questions sur un logement et comprendre les conditions du bail.',
    intro:
      'Loyer, caution, bail, visite : louer avec un propriétaire anglophone ou passer par une agence demande de comprendre les conditions avant de payer.',
    vocab: [
      {
        en: 'the rent',
        fr: 'le loyer',
        example: 'How much is the rent per month?',
        exampleFr: 'Combien est le loyer par mois ?',
      },
      { en: 'the landlord', fr: 'le propriétaire, le bailleur' },
      { en: 'the lease', fr: 'le bail' },
      { en: 'the deposit', fr: 'la caution' },
      { en: 'furnished', fr: 'meublé(e)' },
      { en: 'a visit', fr: 'une visite' },
      { en: 'the neighbour', fr: 'le voisin, la voisine' },
      { en: 'to move in', fr: 'emménager' },
    ],
    phrases: [
      { en: 'How much is the rent per month?', fr: 'Combien est le loyer par mois ?' },
      { en: 'Is it furnished?', fr: 'Est-ce meublé ?' },
      { en: 'Can I visit the flat tomorrow?', fr: 'Puis-je visiter l’appartement demain ?' },
      { en: 'The deposit is two months’ rent.', fr: 'La caution est de deux mois de loyer.' },
      { en: 'When can I move in?', fr: 'Quand puis-je emménager ?' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good afternoon. I saw your advert for the flat. How much is the rent per month?',
        fr: 'Bonjour. J’ai vu votre annonce pour l’appartement. Combien est le loyer par mois ?',
      },
      {
        who: 'B',
        en: 'It is 80,000 francs per month, and it is furnished.',
        fr: 'C’est 80 000 francs par mois, et c’est meublé.',
      },
      {
        who: 'A',
        en: 'Is there a deposit? And can I visit the flat tomorrow?',
        fr: 'Y a-t-il une caution ? Et puis-je visiter l’appartement demain ?',
      },
      {
        who: 'B',
        en: 'The deposit is two months’ rent. You can visit at five tomorrow.',
        fr: 'La caution est de deux mois de loyer. Vous pouvez visiter demain à cinq heures.',
      },
      {
        who: 'A',
        en: 'Perfect. If the flat is fine, when can I move in?',
        fr: 'Parfait. Si l’appartement convient, quand puis-je emménager ?',
      },
      {
        who: 'B',
        en: 'On Saturday, after you sign the lease.',
        fr: 'Samedi, après avoir signé le bail.',
      },
    ],
    speakers: { a: 'Vous', b: 'Propriétaire' },
    tip: '« Flat » (britannique) = « apartment » (américain). Dans les deux cas, on visite et on signe un « lease », pas un « contract » de travail.',
  },
  {
    id: 'vp-4-ecole',
    packId: 'pack-vie',
    order: 4,
    title: 'L’école et les rendez-vous parents',
    durationMin: 7,
    goal: 'Inscrire un enfant, parler de ses résultats et comprendre une convocation.',
    intro:
      'Inscription, réunion de parents, bulletin : ces échanges sont courts mais décisifs pour la scolarité d’un enfant. Voici les phrases pour ne pas perdre le fil.',
    vocab: [
      { en: 'registration', fr: 'inscription' },
      { en: 'the teacher', fr: 'l’enseignant(e), le maître, la maîtresse' },
      { en: 'the report card', fr: 'le bulletin scolaire' },
      { en: 'attendance', fr: 'la présence, l’assiduité' },
      {
        en: 'the meeting',
        fr: 'la réunion',
        example: 'The meeting is on Tuesday at four.',
        exampleFr: 'La réunion est mardi à quatre heures.',
      },
      { en: 'homework', fr: 'les devoirs' },
      { en: 'the term', fr: 'le trimestre' },
      { en: 'absent', fr: 'absent(e)' },
    ],
    phrases: [
      { en: 'I’d like to register my son.', fr: 'Je voudrais inscrire mon fils.' },
      { en: 'How is my daughter doing in class?', fr: 'Comment ma fille se débrouille-t-elle en classe ?' },
      { en: 'She is never absent.', fr: 'Elle n’est jamais absente.' },
      { en: 'The meeting is on Tuesday at four.', fr: 'La réunion est mardi à quatre heures.' },
      { en: 'Please sign the report card.', fr: 'Veuillez signer le bulletin.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good morning. I’d like to register my son for this term.',
        fr: 'Bonjour. Je voudrais inscrire mon fils pour ce trimestre.',
      },
      {
        who: 'B',
        en: 'Good morning. Which class was he in last year?',
        fr: 'Bonjour. En quelle classe était-il l’année dernière ?',
      },
      {
        who: 'A',
        en: 'He was in class three. Here is his report card.',
        fr: 'Il était en troisième année. Voici son bulletin.',
      },
      {
        who: 'B',
        en: 'Thank you. His attendance is good, but he needs to do his homework.',
        fr: 'Merci. Son assiduité est bonne, mais il doit faire ses devoirs.',
      },
      {
        who: 'A',
        en: 'I understand. Is there a meeting for parents?',
        fr: 'Je comprends. Y a-t-il une réunion pour les parents ?',
      },
      {
        who: 'B',
        en: 'Yes, on Tuesday at four. Please sign the report card before then.',
        fr: 'Oui, mardi à seize heures. Veuillez signer le bulletin d’ici là.',
      },
    ],
    speakers: { a: 'Vous', b: 'Enseignante' },
    tip: '« Teacher » suffit toujours pour un enseignant. « Master » désigne un diplôme, pas un maître d’école.',
  },
  {
    id: 'vp-5-hopital',
    packId: 'pack-vie',
    order: 5,
    title: 'À l’hôpital et l’assurance',
    durationMin: 7,
    goal: 'Se présenter à l’admission, demander ce que l’assurance couvre et obtenir un reçu.',
    intro:
      'À l’hôpital, on te demande une pièce, une assurance, un moyen de paiement. Comprendre ces phrases évite les frais inattendus et les allers-retours à l’admission.',
    vocab: [
      { en: 'insurance', fr: 'l’assurance' },
      { en: 'admission', fr: 'l’admission, l’accueil des patients' },
      { en: 'a prescription', fr: 'une ordonnance' },
      { en: 'the ward', fr: 'le service, l’étage d’hospitalisation' },
      { en: 'the bill', fr: 'la facture' },
      {
        en: 'to cover',
        fr: 'couvrir (une dépense)',
        example: 'Does my insurance cover this?',
        exampleFr: 'Mon assurance couvre-t-elle cela ?',
      },
      { en: 'the patient', fr: 'le patient, la patiente' },
      { en: 'a receipt', fr: 'un reçu' },
    ],
    phrases: [
      { en: 'I’m here for my appointment.', fr: 'Je viens pour mon rendez-vous.' },
      { en: 'Does my insurance cover this?', fr: 'Mon assurance couvre-t-elle cela ?' },
      { en: 'Please go to the admission desk.', fr: 'Veuillez vous rendre à l’accueil des patients.' },
      { en: 'Here is my prescription.', fr: 'Voici mon ordonnance.' },
      { en: 'Can I have a receipt for the insurance?', fr: 'Puis-je avoir un reçu pour l’assurance ?' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good morning. I’m here for my appointment with Doctor Mensah.',
        fr: 'Bonjour. Je viens pour mon rendez-vous avec le docteur Mensah.',
      },
      {
        who: 'B',
        en: 'Your name, please. Do you have your insurance card?',
        fr: 'Votre nom, s’il vous plaît. Avez-vous votre carte d’assurance ?',
      },
      {
        who: 'A',
        en: 'Yes, here it is. Does my insurance cover the consultation?',
        fr: 'Oui, la voici. Mon assurance couvre-t-elle la consultation ?',
      },
      {
        who: 'B',
        en: 'It covers the consultation, but not the medicine.',
        fr: 'Elle couvre la consultation, mais pas les médicaments.',
      },
      {
        who: 'A',
        en: 'I understand. Can I have a receipt for the insurance?',
        fr: 'Je comprends. Puis-je avoir un reçu pour l’assurance ?',
      },
      {
        who: 'B',
        en: 'Of course. Go to the ward on the first floor after payment.',
        fr: 'Bien sûr. Montez au service du premier étage après le paiement.',
      },
    ],
    speakers: { a: 'Vous', b: 'Agent d’admission' },
    tip: '« Insurance » = l’assurance. Ne le confonds pas avec « assurance » au sens de « certitude », qui se dit « confidence ».',
  },
  {
    id: 'vp-6-rendez-vous',
    packId: 'pack-vie',
    order: 6,
    title: 'Déplacer ou annuler un rendez-vous',
    durationMin: 5,
    goal: 'Annuler, reporter ou prévenir d’un retard sans perdre la face.',
    intro:
      'Un imprévu arrive : mieux vaut prévenir que disparaître. Trois phrases suffisent pour annuler proprement, reporter à une autre date et s’excuser d’un retard.',
    vocab: [
      { en: 'to cancel', fr: 'annuler' },
      { en: 'to postpone', fr: 'reporter à plus tard' },
      { en: 'to confirm', fr: 'confirmer' },
      { en: 'late', fr: 'en retard' },
      {
        en: 'available',
        fr: 'disponible',
        example: 'Is two o’clock still available?',
        exampleFr: 'Deux heures est-il toujours disponible ?',
      },
      { en: 'a slot', fr: 'un créneau' },
      { en: 'to reschedule', fr: 'reprogrammer' },
      { en: 'an apology', fr: 'une excuse' },
    ],
    phrases: [
      { en: 'I’d like to cancel my appointment.', fr: 'Je voudrais annuler mon rendez-vous.' },
      { en: 'Can we reschedule to Thursday?', fr: 'Pouvons-nous reprogrammer à jeudi ?' },
      { en: 'I’m sorry, I’ll be ten minutes late.', fr: 'Je suis désolé, j’aurai dix minutes de retard.' },
      { en: 'Is two o’clock still fine?', fr: 'Deux heures convient-il toujours ?' },
      { en: 'Thank you for your understanding.', fr: 'Merci de votre compréhension.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Hello, this is Aminata Diallo. I have an appointment at nine tomorrow.',
        fr: 'Bonjour, c’est Aminata Diallo. J’ai un rendez-vous demain à neuf heures.',
      },
      {
        who: 'B',
        en: 'Yes, I see it. Is there a problem?',
        fr: 'Oui, je le vois. Y a-t-il un problème ?',
      },
      {
        who: 'A',
        en: 'I’m sorry, I have to cancel. Can we reschedule to Thursday?',
        fr: 'Je suis désolé, je dois annuler. Pouvons-nous reprogrammer à jeudi ?',
      },
      {
        who: 'B',
        en: 'Thursday at ten is available. Does that work for you?',
        fr: 'Jeudi à dix heures est disponible. Cela vous convient-il ?',
      },
      { who: 'A', en: 'Yes, perfect. Thank you for your understanding.', fr: 'Oui, parfait. Merci de votre compréhension.' },
      {
        who: 'B',
        en: 'You’re welcome. Please call us if you are late.',
        fr: 'Je vous en prie. Appelez-nous si vous êtes en retard.',
      },
    ],
    speakers: { a: 'Vous', b: 'Secrétariat' },
    tip: '« To postpone » = reporter ; « to cancel » = annuler. Pour un rendez-vous, on ne dit pas « report » tout seul : dis « reschedule ».',
  },
];
