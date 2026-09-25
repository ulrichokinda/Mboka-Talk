// ---------------------------------------------------------------------------
// Dictionnaire « anglais réel » (fiche projet — Priorité 5, §5.3)
// Les expressions que les anglophones utilisent VRAIMENT (« What's up? »,
// « No worries »), que l'apprenant entend mais ne trouve pas dans un manuel.
//
// Critère d'entrée (§5.3, même méthode que §3.3) : entendue au moins 1×/semaine
// dans une conversation pro/quotidienne réelle — pas d'argot régional ni daté.
// Chaque fiche peut rejoindre la révision SRS (clé `real:<id>`).
// ---------------------------------------------------------------------------

export type Register = 'informel' | 'courant' | 'formel';

export interface RealExpression {
  id: string;
  en: string;
  /** Sens littéral mot à mot quand il piége (sinon vide) */
  literal?: string;
  /** Ce que ça veut dire vraiment */
  fr: string;
  register: Register;
  /** La situation où on la dit */
  when: string;
  /** Exemple en contexte (phrase complète) */
  example: string;
  exampleFr: string;
}

export interface ExpressionGroup {
  id: string;
  title: string;
  emoji: string;
  expressions: RealExpression[];
}

export const REAL_ENGLISH: ExpressionGroup[] = [
  {
    id: 'greetings',
    title: 'Saluer et prendre des nouvelles',
    emoji: '👋',
    expressions: [
      {
        id: 'whats-up',
        en: "What's up?",
        literal: '« Quoi est en haut ? »',
        fr: 'Salut, quoi de neuf ?',
        register: 'informel',
        when: 'Entre collègues ou amis, à la place de « Hello ».',
        example: "Hey Patrick! What's up?",
        exampleFr: 'Salut Patrick ! Quoi de neuf ?',
      },
      {
        id: 'hows-it-going',
        en: "How's it going?",
        literal: '« Comment ça va en allant ? »',
        fr: 'Comment ça se passe ? Ça va ?',
        register: 'courant',
        when: 'Salutation neutre, professionnelle ou personnelle.',
        example: "Good morning! How's it going with the new job?",
        exampleFr: 'Bonjour ! Comment se passe le nouveau travail ?',
      },
      {
        id: 'long-time',
        en: 'Long time no see!',
        literal: '« Longtemps pas vu »',
        fr: 'Ça fait longtemps !',
        register: 'courant',
        when: 'Quand tu revois quelqu’un après des semaines ou des mois.',
        example: 'Long time no see! Where have you been?',
        exampleFr: 'Ça fait longtemps ! Où étais-tu passé ?',
      },
      {
        id: 'how-have-you-been',
        en: 'How have you been?',
        fr: 'Comment tu vas, depuis le temps ?',
        register: 'courant',
        when: 'Prendre des nouvelles après une absence.',
        example: 'How have you been since the holidays?',
        exampleFr: 'Comment vas-tu depuis les vacances ?',
      },
    ],
  },
  {
    id: 'accept-refuse',
    title: 'Accepter, refuser, rassurer',
    emoji: '🤝',
    expressions: [
      {
        id: 'no-worries',
        en: 'No worries!',
        literal: '« Pas d’inquiétudes »',
        fr: 'Pas de problème, c’est rien !',
        register: 'informel',
        when: 'Rassurer après un « sorry » ou accepter une demande sans façon.',
        example: 'Sorry, I’m late. — No worries, we have time.',
        exampleFr: 'Désolé, je suis en retard. — Pas de problème, on a le temps.',
      },
      {
        id: 'sure-thing',
        en: 'Sure thing!',
        fr: 'Bien sûr, avec plaisir !',
        register: 'informel',
        when: 'Accepter une demande avec enthousiasme.',
        example: 'Can you open the gate? — Sure thing!',
        exampleFr: 'Tu peux ouvrir le portail ? — Bien sûr !',
      },
      {
        id: 'afraid-not',
        en: "I'm afraid not.",
        literal: '« J’ai peur que non »',
        fr: 'J’ai bien peur que non.',
        register: 'formel',
        when: 'Refuser poliment, annoncer une mauvaise nouvelle douce.',
        example: 'Is the room free tonight? — I’m afraid not.',
        exampleFr: 'La chambre est libre ce soir ? — J’ai bien peur que non.',
      },
      {
        id: 'no-problem-at-all',
        en: 'No problem at all.',
        fr: 'Aucun problème.',
        register: 'courant',
        when: 'Version plus posée de « no worries », avec un client.',
        example: 'Thank you for waiting. — No problem at all.',
        exampleFr: 'Merci d’avoir attendu. — Aucun problème.',
      },
      {
        id: 'i-guess-so',
        en: 'I guess so.',
        literal: '« Je devine ainsi »',
        fr: 'Je crois, oui. Bof, oui.',
        register: 'informel',
        when: 'Accepter sans grande conviction.',
        example: 'Do you want to come? — I guess so.',
        exampleFr: 'Tu veux venir ? — Je crois, oui.',
      },
    ],
  },
  {
    id: 'react',
    title: 'Réagir et montrer qu’on écoute',
    emoji: '💬',
    expressions: [
      {
        id: 'got-it',
        en: 'Got it!',
        literal: '« Reçu ! »',
        fr: 'Compris ! C’est noté !',
        register: 'courant',
        when: 'Montrer que tu as compris une consigne.',
        example: 'Bring the report at five. — Got it!',
        exampleFr: 'Apporte le rapport à cinq heures. — Compris !',
      },
      {
        id: 'really',
        en: 'Really?',
        fr: 'Ah bon ? Sérieux ?',
        register: 'courant',
        when: 'Montrer la surprise ou faire parler l’autre.',
        example: 'He opened a new shop. — Really? Where?',
        exampleFr: 'Il a ouvert une nouvelle boutique. — Ah bon ? Où ça ?',
      },
      {
        id: 'no-way',
        en: 'No way!',
        literal: '« Aucun chemin »',
        fr: 'Pas possible ! Ça alors !',
        register: 'informel',
        when: 'Grande surprise (positive ou négative).',
        example: 'She got the job! — No way! Congrats!',
        exampleFr: 'Elle a eu le poste ! — Pas possible ! Félicitations !',
      },
      {
        id: 'fair-enough',
        en: 'Fair enough.',
        literal: '« Assez juste »',
        fr: 'C’est entendu, c’est logique.',
        register: 'courant',
        when: 'Accepter un argument sans discuter.',
        example: 'We can’t pay today, the bank is closed. — Fair enough.',
        exampleFr: 'On ne peut pas payer aujourd’hui, la banque est fermée. — C’est logique.',
      },
      {
        id: 'tell-me-about-it',
        en: 'Tell me about it!',
        literal: '« Parle-moi de ça ! »',
        fr: 'Tu me le dis ! Je sais ce que c’est !',
        register: 'informel',
        when: 'Montrer que tu vis la même chose (souvent pour se plaindre ensemble).',
        example: 'The traffic is terrible. — Tell me about it!',
        exampleFr: 'La circulation est horrible. — Tu me le dis !',
      },
    ],
  },
  {
    id: 'fillers',
    title: 'Gagner du temps et faire patienter',
    emoji: '⏳',
    expressions: [
      {
        id: 'hang-on',
        en: 'Hang on (a second).',
        literal: '« Accroche-toi »',
        fr: 'Attends une seconde.',
        register: 'informel',
        when: 'Faire patienter quelqu’un brièvement.',
        example: 'Hang on a second, I check the room.',
        exampleFr: 'Attendez une seconde, je vérifie la chambre.',
      },
      {
        id: 'let-me-see',
        en: 'Let me see.',
        fr: 'Voyons voir. Laissez-moi regarder.',
        register: 'courant',
        when: 'Prendre le temps de vérifier sans fermer la conversation.',
        example: 'When does the bus leave? — Let me see… at four.',
        exampleFr: 'Quand part le bus ? — Voyons voir… à quatre heures.',
      },
      {
        id: 'bear-with-me',
        en: 'Bear with me.',
        literal: '« Ours avec moi »',
        fr: 'Un instant, supportez-moi encore un peu.',
        register: 'formel',
        when: 'Au téléphone ou en réunion, quand tu cherches une info.',
        example: 'Bear with me while I find your file.',
        exampleFr: 'Un instant pendant que je retrouve votre dossier.',
      },
      {
        id: 'give-me-a-second',
        en: 'Just a second.',
        fr: 'Une seconde, juste un moment.',
        register: 'courant',
        when: 'Version neutre de « hang on ».',
        example: 'Just a second — I’ll get the manager.',
        exampleFr: 'Une seconde — j’appelle le gérant.',
      },
    ],
  },
  {
    id: 'thanks-polite',
    title: 'Remercier et répondre',
    emoji: '🙏',
    expressions: [
      {
        id: 'my-pleasure',
        en: 'My pleasure.',
        literal: '« Mon plaisir »',
        fr: 'Avec plaisir, c’est un honneur.',
        register: 'formel',
        when: 'Répondre à un remerciement avec un client (standard hôtelier).',
        example: 'Thank you for your help. — My pleasure, sir.',
        exampleFr: 'Merci de votre aide. — Avec plaisir, monsieur.',
      },
      {
        id: 'no-big-deal',
        en: "It's no big deal.",
        literal: '« Ce n’est pas une grande affaire »',
        fr: 'Ce n’est rien, pas grave.',
        register: 'informel',
        when: 'Minimiser un service rendu.',
        example: 'Thanks for fixing my bike. — It’s no big deal.',
        exampleFr: 'Merci d’avoir réparé mon vélo. — C’est rien.',
      },
      {
        id: 'anytime',
        en: 'Anytime!',
        literal: '« N’importe quand »',
        fr: 'Quand tu veux, service toujours !',
        register: 'informel',
        when: 'Réponse chaleureuse à « thank you » entre proches.',
        example: 'Thanks for the ride! — Anytime!',
        exampleFr: 'Merci pour le trajet ! — Quand tu veux !',
      },
      {
        id: 'you-shouldnt-have',
        en: "You shouldn't have!",
        literal: '« Tu n’aurais pas dû ! »',
        fr: 'Oh, tu n’aurais pas fait ça ! (merci ému)',
        register: 'courant',
        when: 'Devant un cadeau ou une attention surprise.',
        example: 'A gift for you! — Oh, you shouldn’t have!',
        exampleFr: 'Un cadeau pour toi ! — Oh, tu n’aurais pas fait ça !',
      },
    ],
  },
  {
    id: 'real-talk',
    title: 'Parler franchement',
    emoji: '🗣️',
    expressions: [
      {
        id: 'to-be-honest',
        en: 'To be honest,…',
        fr: 'Pour être franc,…',
        register: 'courant',
        when: 'Annoncer une opinion vraie, même déplaisante.',
        example: 'To be honest, the price is too high for me.',
        exampleFr: 'Pour être franc, le prix est trop élevé pour moi.',
      },
      {
        id: 'kind-of',
        en: '… kind of. / sort of.',
        literal: '« sorte de »',
        fr: 'En quelque sorte. Bof, un peu.',
        register: 'informel',
        when: 'Nuancer sans trancher.',
        example: 'Do you like the new boss? — Kind of.',
        exampleFr: 'Tu aimes le nouveau patron ? — Bof, un peu.',
      },
      {
        id: 'lets-face-it',
        en: "Let's face it,…",
        literal: '« Affrontons ça »',
        fr: 'Soyons clairs, réalisons que…',
        register: 'courant',
        when: 'Intro d’une vérité que tout le monde sait.',
        example: "Let's face it, we need more staff.",
        exampleFr: 'Soyons clairs, il nous faut plus de personnel.',
      },
      {
        id: 'makes-sense',
        en: 'That makes sense.',
        literal: '« Ça fait du sens »',
        fr: 'C’est logique, je comprends pourquoi.',
        register: 'courant',
        when: 'Valider une explication.',
        example: 'We close early on Monday. — That makes sense.',
        exampleFr: 'On ferme tôt le lundi. — C’est logique.',
      },
      {
        id: 'i-have-to-say',
        en: 'I have to say,…',
        fr: 'Je dois dire que…',
        register: 'courant',
        when: 'Intro d’un compliment ou d’une critique mesurée.',
        example: 'I have to say, your English is very good.',
        exampleFr: 'Je dois dire que ton anglais est très bon.',
      },
    ],
  },
  {
    id: 'phone-real',
    title: 'Au téléphone, en vrai',
    emoji: '📞',
    expressions: [
      {
        id: 'hold-on-please',
        en: 'Hold on, please.',
        fr: 'Ne quittez pas, s’il vous plaît.',
        register: 'courant',
        when: 'Mettre en attente au téléphone.',
        example: 'Hold on, please — I transfer you.',
        exampleFr: 'Ne quittez pas — je vous transfère.',
      },
      {
        id: 'youre-breaking-up',
        en: "You're breaking up.",
        literal: '« Tu te casses »',
        fr: 'Ta voix coupe, on ne t’entend pas bien.',
        register: 'courant',
        when: 'Réseau instable au téléphone.',
        example: 'Can you repeat? You’re breaking up.',
        exampleFr: 'Peux-tu répéter ? Ta voix coupe.',
      },
      {
        id: 'let-me-check',
        en: 'Let me check and get back to you.',
        fr: 'Je vérifie et je te rappelle.',
        register: 'courant',
        when: 'Promettre un rappel après vérification.',
        example: 'Let me check the stock and get back to you.',
        exampleFr: 'Je vérifie le stock et je te rappelle.',
      },
      {
        id: 'sorry-you-came-through',
        en: 'Sorry, you came through as I was leaving.',
        fr: 'Désolé, j’allais sortir quand vous avez appelé.',
        register: 'courant',
        when: 'Excuse naturelle en début d’appel.',
        example: 'Sorry, you came through as I was closing the shop.',
        exampleFr: 'Désolé, vous avez appelé pendant que je fermais la boutique.',
      },
    ],
  },
  {
    id: 'shopping-real',
    title: 'Marché et boutique, en vrai',
    emoji: '🛍️',
    expressions: [
      {
        id: 'just-looking',
        en: "I'm just looking, thanks.",
        fr: 'Je regarde juste, merci.',
        register: 'courant',
        when: 'Répondre à un vendeur pressant.',
        example: 'Can I help you? — I’m just looking, thanks.',
        exampleFr: 'Puis-je vous aider ? — Je regarde juste, merci.',
      },
      {
        id: 'thats-a-deal',
        en: "That's a deal!",
        fr: 'Marché conclu !',
        register: 'courant',
        when: 'Accepter un prix négocié.',
        example: 'Nine thousand, final price. — That’s a deal!',
        exampleFr: 'Neuf mille, dernier prix. — Marché conclu !',
      },
      {
        id: 'too-steep',
        en: "That's a bit steep.",
        literal: '« C’est un peu raide »',
        fr: 'C’est un peu cher, quand même.',
        register: 'informel',
        when: 'Négocier sans dire « too expensive » trop sec.',
        example: 'Fifteen thousand? That’s a bit steep, my friend.',
        exampleFr: 'Quinze mille ? C’est un peu cher, mon ami.',
      },
      {
        id: 'ill-think-about-it',
        en: "I'll think about it.",
        fr: 'Je vais y réfléchir.',
        register: 'courant',
        when: 'Sortir d’une négociation poliment sans dire non.',
        example: 'I’ll think about it and come back tomorrow.',
        exampleFr: 'Je vais y réfléchir et je reviens demain.',
      },
    ],
  },
];

/** Toutes les expressions à plat (pour les cartes SRS `real:`). */
export const ALL_EXPRESSIONS: RealExpression[] = REAL_ENGLISH.flatMap(
  (g) => g.expressions,
);

export const EXPRESSION_BY_ID: Record<string, RealExpression> = Object.fromEntries(
  ALL_EXPRESSIONS.map((e) => [e.id, e]),
);

export const REGISTER_LABEL: Record<Register, string> = {
  informel: 'Informel — entre proches',
  courant: 'Courant — partout',
  formel: 'Formel — clients, hiérarchie',
};

export const REGISTER_COLOR: Record<Register, string> = {
  informel: 'bg-orange-100 text-orange-700',
  courant: 'bg-brand-100 text-brand-700',
  formel: 'bg-violet-100 text-violet-700',
};
