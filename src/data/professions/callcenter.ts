// Module métier « Centres d'appels / service client » (fiche projet — Priorité 1)
// Ouvrir l'appel, identifier, guider, transférer, gérer la colère, clôturer.

import type { Lesson, Pack } from '../../types';

export const PACK: Pack = {
  id: 'pro-callcenter',
  title: 'Centres d’appels',
  subtitle: 'Service client téléphone et messagerie',
  priceFcfa: 2000,
  color: '#5d6a9e',
  profession: 'Centre d’appels',
  lessonIds: [
    'cc-1-ouverture',
    'cc-2-identite',
    'cc-3-procedure',
    'cc-4-attente',
    'cc-5-colere',
    'cc-6-cloture',
  ],
  emergency: [
    {
      en: 'Thank you for calling. My name is Grace. How can I help you?',
      fr: 'Merci d’appeler. Je m’appelle Grace. Comment puis-je vous aider ?',
    },
    {
      en: 'Can I have your phone number, please?',
      fr: 'Puis-je avoir votre numéro de téléphone ?',
    },
    {
      en: 'Can you confirm your date of birth?',
      fr: 'Pouvez-vous confirmer votre date de naissance ?',
    },
    { en: 'Let me put you on hold for a moment.', fr: 'Je vous mets en attente un instant.' },
    {
      en: 'I’ll transfer you to the billing department.',
      fr: 'Je vous transfère au service facturation.',
    },
    {
      en: 'I understand, sir. I’m very sorry about that.',
      fr: 'Je comprends, monsieur. Je suis vraiment désolé.',
    },
    { en: 'Let me look into that for you.', fr: 'Laissez-moi vérifier cela pour vous.' },
    { en: 'Your reference number is 4521.', fr: 'Votre numéro de dossier est le 4521.' },
    { en: 'I’ll call you back within one hour.', fr: 'Je vous rappelle dans l’heure.' },
    {
      en: 'Is there anything else I can help you with?',
      fr: 'Puis-je vous aider pour autre chose ?',
    },
  ],
};

export const LESSONS: Lesson[] = [
  {
    id: 'cc-1-ouverture',
    packId: 'pro-callcenter',
    order: 1,
    title: 'Ouvrir l’appel',
    durationMin: 6,
    goal: 'Répondre avec la formule d’ouverture et identifier rapidement le besoin.',
    intro:
      'Les premières secondes donnent le ton. Une ouverture claire et chaleureuse calme le client… même s’il appelle pour se plaindre.',
    vocab: [
      { en: 'to call', fr: 'appeler' },
      { en: 'the customer service', fr: 'le service client' },
      { en: 'to help', fr: 'aider' },
      { en: 'the issue / the problem', fr: 'le problème' },
      { en: 'to explain', fr: 'expliquer' },
      { en: 'to listen', fr: 'écouter' },
      { en: 'the department', fr: 'le service' },
      { en: 'to understand', fr: 'comprendre' },
    ],
    phrases: [
      {
        en: 'Thank you for calling Mboka Telecom. My name is Grace. How can I help you?',
        fr: 'Merci d’appeler Mboka Telecom. Je m’appelle Grace. Comment puis-je vous aider ?',
      },
      { en: 'How can I help you today?', fr: 'Comment puis-je vous aider aujourd’hui ?' },
      { en: 'Can you tell me what happened?', fr: 'Pouvez-vous me dire ce qui s’est passé ?' },
      {
        en: 'I understand. Let me help you with that.',
        fr: 'Je comprends. Laissez-moi vous aider pour cela.',
      },
      {
        en: 'So I can help you, may I ask a few questions?',
        fr: 'Pour vous aider, puis-je vous poser quelques questions ?',
      },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'Hello? My internet is not working since this morning!',
        fr: 'Allô ? Ma connexion internet ne marche plus depuis ce matin !',
      },
      {
        who: 'A',
        en: 'Thank you for calling Mboka Telecom. My name is Grace. I’m sorry about that. How can I help you?',
        fr: 'Merci d’appeler Mboka Telecom. Je m’appelle Grace. Je suis désolée pour cela. Comment puis-je vous aider ?',
      },
      {
        who: 'B',
        en: 'My internet is down. I need it for work!',
        fr: 'Ma connexion est coupée. J’en ai besoin pour le travail !',
      },
      {
        who: 'A',
        en: 'I understand. Let me help you with that. Can you tell me when it stopped?',
        fr: 'Je comprends. Laissez-moi vous aider. Pouvez-vous me dire quand ça s’est arrêté ?',
      },
      { who: 'B', en: 'This morning, around 8 o’clock.', fr: 'Ce matin, vers 8 heures.' },
      {
        who: 'A',
        en: 'Thank you. So I can help you, may I ask a few questions?',
        fr: 'Merci. Pour vous aider, puis-je vous poser quelques questions ?',
      },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'L’ouverture officielle est une promesse : « Thank you for calling… How can I help you? » Ne la saute jamais.',
  },
  {
    id: 'cc-2-identite',
    packId: 'pro-callcenter',
    order: 2,
    title: 'Vérifier l’identité',
    durationMin: 6,
    goal: 'Confirmer l’identité du client sans le faire attendre ni se tromper.',
    intro:
      'Sécurité oblige : on vérifie l’identité avant de parler du compte. Bien expliqué, le client accepte sans râler.',
    vocab: [
      { en: 'to confirm', fr: 'confirmer' },
      { en: 'the phone number', fr: 'le numéro de téléphone' },
      { en: 'the date of birth', fr: 'la date de naissance' },
      { en: 'the security question', fr: 'la question de sécurité' },
      { en: 'the account', fr: 'le compte' },
      { en: 'for your security', fr: 'pour votre sécurité' },
      { en: 'the verification code', fr: 'le code de vérification' },
      { en: 'to protect', fr: 'protéger' },
    ],
    phrases: [
      {
        en: 'For your security, I need to confirm your identity.',
        fr: 'Pour votre sécurité, je dois confirmer votre identité.',
      },
      {
        en: 'Can I have your phone number, please?',
        fr: 'Puis-je avoir votre numéro de téléphone ?',
      },
      {
        en: 'Can you confirm your date of birth?',
        fr: 'Pouvez-vous confirmer votre date de naissance ?',
      },
      {
        en: 'I’ll send you a verification code by SMS.',
        fr: 'Je vous envoie un code de vérification par SMS.',
      },
      { en: 'Thank you, your identity is confirmed.', fr: 'Merci, votre identité est confirmée.' },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'I’m calling about my bill. It’s very high this month.',
        fr: 'J’appelle au sujet de ma facture. Elle est très élevée ce mois-ci.',
      },
      {
        who: 'A',
        en: 'I’ll help you with that. For your security, I need to confirm your identity first.',
        fr: 'Je vais vous aider pour cela. Pour votre sécurité, je dois d’abord confirmer votre identité.',
      },
      { who: 'B', en: 'Okay, no problem.', fr: 'D’accord, pas de problème.' },
      {
        who: 'A',
        en: 'Can I have your phone number and your date of birth, please?',
        fr: 'Puis-je avoir votre numéro de téléphone et votre date de naissance ?',
      },
      {
        who: 'B',
        en: 'It’s 07 55 22 18 43, and my birthday is the 14th of March 1985.',
        fr: 'C’est le 07 55 22 18 43, et je suis né le 14 mars 1985.',
      },
      {
        who: 'A',
        en: 'Thank you. Your identity is confirmed. Now, let’s look at your bill.',
        fr: 'Merci. Votre identité est confirmée. Regardons maintenant votre facture.',
      },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Annonce toujours pourquoi tu poses les questions : « For your security… » — le client coopère.',
  },
  {
    id: 'cc-3-procedure',
    packId: 'pro-callcenter',
    order: 3,
    title: 'Guider une procédure pas à pas',
    durationMin: 7,
    goal: 'Expliquer une manipulation simple, étape par étape, sans jargon.',
    intro:
      'Réinitialiser un mot de passe, activer une option : le client ne voit pas ton écran. Une étape à la fois, et on vérifie que ça marche.',
    vocab: [
      { en: 'step by step', fr: 'pas à pas' },
      { en: 'to reset', fr: 'réinitialiser' },
      { en: 'the password', fr: 'le mot de passe' },
      { en: 'to press', fr: 'appuyer sur' },
      { en: 'the button', fr: 'le bouton' },
      { en: 'the menu', fr: 'le menu' },
      { en: 'to receive', fr: 'recevoir' },
      { en: 'to check', fr: 'vérifier' },
    ],
    phrases: [
      {
        en: 'I’ll guide you step by step. Are you ready?',
        fr: 'Je vais vous guider pas à pas. Vous êtes prêt ?',
      },
      {
        en: 'First, open the settings on your phone.',
        fr: 'D’abord, ouvrez les réglages de votre téléphone.',
      },
      { en: 'Then, press the red button.', fr: 'Ensuite, appuyez sur le bouton rouge.' },
      { en: 'Did you receive a code by SMS?', fr: 'Avez-vous reçu un code par SMS ?' },
      {
        en: 'Perfect! Can you tell me what you see on the screen?',
        fr: 'Parfait ! Pouvez-vous me dire ce que vous voyez à l’écran ?',
      },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'I forgot my password. Can you help me reset it?',
        fr: 'J’ai oublié mon mot de passe. Pouvez-vous m’aider à le réinitialiser ?',
      },
      {
        who: 'A',
        en: 'Of course. I’ll guide you step by step. Are you on your phone now?',
        fr: 'Bien sûr. Je vous guide pas à pas. Êtes-vous sur votre téléphone ?',
      },
      { who: 'B', en: 'Yes, I am.', fr: 'Oui.' },
      {
        who: 'A',
        en: 'Great. First, open the settings and press “Forgot password”.',
        fr: 'Parfait. D’abord, ouvrez les réglages et appuyez sur « Mot de passe oublié ».',
      },
      { who: 'B', en: 'Done. It’s asking for a code.', fr: 'C’est fait. Ça demande un code.' },
      {
        who: 'A',
        en: 'You’ll receive it by SMS. Can you read me the code?',
        fr: 'Vous allez le recevoir par SMS. Pouvez-vous me lire le code ?',
      },
      { who: 'B', en: 'It’s 482913.', fr: 'C’est 482913.' },
      {
        who: 'A',
        en: 'Perfect. Now choose a new password. Your account is unlocked.',
        fr: 'Parfait. Choisissez un nouveau mot de passe. Votre compte est débloqué.',
      },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Une étape à la fois, puis vérifie : « Can you tell me what you see? » Ne vas jamais plus vite que le client.',
  },
  {
    id: 'cc-4-attente',
    packId: 'pro-callcenter',
    order: 4,
    title: 'Mise en attente, transfert et rappel',
    durationMin: 6,
    goal: 'Mettre en attente, transférer proprement ou promettre un rappel.',
    intro:
      'Tu n’as pas toujours la réponse : mets en attente, transfère au bon service, ou promets un rappel — et tiens ta promesse.',
    vocab: [
      { en: 'to put on hold', fr: 'mettre en attente' },
      { en: 'to transfer', fr: 'transférer' },
      { en: 'to call back', fr: 'rappeler' },
      { en: 'the reference number', fr: 'le numéro de dossier' },
      { en: 'within one hour', fr: 'dans l’heure' },
      { en: 'the colleague', fr: 'le collègue' },
      { en: 'the specialist', fr: 'le spécialiste' },
      { en: 'to take note', fr: 'noter, prendre note' },
    ],
    phrases: [
      {
        en: 'Let me put you on hold for a moment, please.',
        fr: 'Je vous mets en attente un instant, s’il vous plaît.',
      },
      {
        en: 'I’ll transfer you to the billing department.',
        fr: 'Je vous transfère au service facturation.',
      },
      {
        en: 'The line is busy. Can I call you back?',
        fr: 'La ligne est occupée. Puis-je vous rappeler ?',
      },
      { en: 'I’ll call you back within one hour.', fr: 'Je vous rappelle dans l’heure.' },
      {
        en: 'Your reference number is 4521. Please keep it.',
        fr: 'Votre numéro de dossier est le 4521. Veuillez le garder.',
      },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'Can you tell me why my last bill is so high?',
        fr: 'Pouvez-vous m’expliquer pourquoi ma dernière facture est si élevée ?',
      },
      {
        who: 'A',
        en: 'Let me check your account… Please hold for one moment.',
        fr: 'Je vérifie votre compte… Patientez un instant.',
      },
      { who: 'B', en: 'Okay.', fr: 'D’accord.' },
      {
        who: 'A',
        en: 'Thank you for waiting. This is about international calls. I’ll transfer you to my colleague in billing.',
        fr: 'Merci de patienter. Il s’agit d’appels internationaux. Je vous transfère à ma collègue de la facturation.',
      },
      {
        who: 'B',
        en: 'Will I have to explain everything again?',
        fr: 'Vais-je devoir tout réexpliquer ?',
      },
      {
        who: 'A',
        en: 'No, I’ll give her your reference number: 4521. One moment, please.',
        fr: 'Non, je lui donnerai votre numéro de dossier : 4521. Un instant, s’il vous plaît.',
      },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Avant de transférer, donne un numéro de dossier au client. Il n’aime pas réexpliquer — il ne devrait jamais avoir à le faire.',
  },
  {
    id: 'cc-5-colere',
    packId: 'pro-callcenter',
    order: 5,
    title: 'Client mécontent',
    durationMin: 7,
    goal: 'Désamorcer la colère : écouter, s’excuser, proposer une solution.',
    intro:
      'Un client en colère n’est pas en colère contre toi — il a un problème. Écoute sans couper, excuse-toi, propose. La colère retombe.',
    vocab: [
      { en: 'angry', fr: 'en colère' },
      { en: 'to interrupt', fr: 'couper la parole' },
      { en: 'to apologize', fr: 's’excuser' },
      { en: 'to solve', fr: 'résoudre' },
      { en: 'a solution', fr: 'une solution' },
      { en: 'to stay calm', fr: 'rester calme' },
      { en: 'fair', fr: 'juste, équitable' },
      { en: 'to compensate', fr: 'dédommager' },
    ],
    phrases: [
      {
        en: 'I completely understand your frustration, sir.',
        fr: 'Je comprends parfaitement votre frustration, monsieur.',
      },
      {
        en: 'I’m very sorry about this situation.',
        fr: 'Je suis vraiment désolé pour cette situation.',
      },
      { en: 'Let me find a solution for you.', fr: 'Laissez-moi trouver une solution pour vous.' },
      {
        en: 'What I can do is offer you a 20% discount on your next bill.',
        fr: 'Ce que je peux faire, c’est vous offrir 20 % de réduction sur votre prochaine facture.',
      },
      { en: 'Is that acceptable for you?', fr: 'Est-ce acceptable pour vous ?' },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'This is the third time I call! Nobody solves my problem!',
        fr: 'C’est la troisième fois que j’appelle ! Personne ne résout mon problème !',
      },
      {
        who: 'A',
        en: 'I completely understand your frustration, sir. I’m very sorry. Can you tell me what happened exactly?',
        fr: 'Je comprends parfaitement votre frustration, monsieur. Je suis vraiment désolé. Pouvez-vous me dire exactement ce qui s’est passé ?',
      },
      {
        who: 'B',
        en: 'You charged me twice for the same month!',
        fr: 'Vous m’avez facturé deux fois le même mois !',
      },
      {
        who: 'A',
        en: 'You’re right to be upset. Let me look into that right now.',
        fr: 'Vous avez raison d’être mécontent. Je vérifie cela tout de suite.',
      },
      {
        who: 'A',
        en: 'I can see the double charge. I’ll cancel it today, and I offer you a 20% discount as an apology. Is that acceptable?',
        fr: 'Je vois le double prélèvement. Je l’annule aujourd’hui, et je vous offre 20 % de réduction pour m’excuser. Est-ce acceptable ?',
      },
      { who: 'B', en: 'Yes, that’s fair. Thank you.', fr: 'Oui, c’est juste. Merci.' },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Ne dis jamais « calmez-vous ». Dis « I understand » + excuse + solution concrète. Et ne promets que ce que tu peux tenir.',
  },
  {
    id: 'cc-6-cloture',
    packId: 'pro-callcenter',
    order: 6,
    title: 'Clore l’appel et gérer le suivi',
    durationMin: 6,
    goal: 'Résumer la solution, vérifier que tout est clair et clore poliment.',
    intro:
      'Une bonne clôture, c’est un résumé clair et la certitude que le client n’aura pas besoin de rappeler pour la même chose.',
    vocab: [
      { en: 'to summarize', fr: 'résumer' },
      { en: 'clear', fr: 'clair' },
      { en: 'to confirm', fr: 'confirmer' },
      { en: 'the follow-up', fr: 'le suivi' },
      { en: 'anything else', fr: 'autre chose' },
      { en: 'to be satisfied', fr: 'être satisfait' },
      { en: 'to thank', fr: 'remercier' },
      { en: 'have a good day', fr: 'bonne journée' },
    ],
    phrases: [
      {
        en: 'Let me summarize what we have done.',
        fr: 'Laissez-moi résumer ce que nous avons fait.',
      },
      { en: 'Is everything clear for you?', fr: 'Est-ce que tout est clair pour vous ?' },
      {
        en: 'Is there anything else I can help you with?',
        fr: 'Puis-je vous aider pour autre chose ?',
      },
      {
        en: 'If you need us, call us back. Have a good day!',
        fr: 'Si vous avez besoin de nous, rappelez-nous. Bonne journée !',
      },
      { en: 'Thank you for calling Mboka Telecom.', fr: 'Merci d’avoir appelé Mboka Telecom.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Let me summarize what we have done today, madam.',
        fr: 'Laissez-moi résumer ce que nous avons fait aujourd’hui, madame.',
      },
      { who: 'B', en: 'Yes, please.', fr: 'Oui, je vous en prie.' },
      {
        who: 'A',
        en: 'I cancelled the double charge, and a 20% discount will appear on your next bill. Is that clear?',
        fr: 'J’ai annulé le double prélèvement, et une réduction de 20 % apparaîtra sur votre prochaine facture. C’est clair ?',
      },
      { who: 'B', en: 'Yes, very clear. Thank you.', fr: 'Oui, très clair. Merci.' },
      {
        who: 'A',
        en: 'Is there anything else I can help you with?',
        fr: 'Puis-je vous aider pour autre chose ?',
      },
      { who: 'B', en: 'No, that’s all. Thank you!', fr: 'Non, c’est tout. Merci !' },
      {
        who: 'A',
        en: 'Thank you for calling. Have a good day!',
        fr: 'Merci d’avoir appelé. Bonne journée !',
      },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Toujours résumer en fin d’appel : ce qui est fait, ce qui va suivre. « Is everything clear? » évite le deuxième appel.',
  },
];
