// Conversations guidées : des scènes de la vie réelle où l'apprenant CHOISIT
// quoi dire, entend la réponse, puis répète à voix haute. C'est le « parler »
// qui manque à une app de leçons. 100 % hors-ligne (texte + voix du téléphone).

interface ConversationOption {
  en: string;
  fr: string;
  /** La bonne réponse (une seule par étape). */
  ok?: boolean;
  /** Pourquoi cette réponse ne va pas (affiché seulement si elle est choisie). */
  feedback?: string;
}

export interface ConversationStep {
  /** Réplique de l'autre personne. */
  other: { en: string; fr: string };
  /** Consigne en français : ce que je dois répondre. */
  prompt: string;
  options: ConversationOption[];
}

export interface ConversationScenario {
  id: string;
  emoji: string;
  title: string;
  place: string;
  level: 'a1' | 'a2' | 'b1';
  minutes: number;
  goal: string;
  steps: ConversationStep[];
}

export const CONVERSATIONS: ConversationScenario[] = [
  {
    id: 's1',
    emoji: '👋',
    title: 'Se présenter',
    place: 'Première rencontre',
    level: 'a1',
    minutes: 2,
    goal: 'Dire ton nom, ton pays et ce que tu fais.',
    steps: [
      {
        other: { en: "Hi! I'm Sarah. What's your name?", fr: 'Salut ! Je m’appelle Sarah. Comment tu t’appelles ?' },
        prompt: 'Présente-toi.',
        options: [
          { en: "Hi Sarah, I'm Ulrich.", fr: 'Salut Sarah, je suis Ulrich.', ok: true },
          {
            en: "Hi Sarah, I'm fine.",
            fr: 'Salut Sarah, je vais bien.',
            feedback: '« I’m fine » répond à « How are you ? ». Ici on demande ton nom : « I’m + prénom ».',
          },
          {
            en: 'Hi Sarah, you are Ulrich.',
            fr: 'Salut Sarah, tu es Ulrich.',
            feedback: '« You are » veut dire « tu es ». Pour ton nom, dis « I’m Ulrich ».',
          },
        ],
      },
      {
        other: { en: 'Nice to meet you, Ulrich. Where are you from?', fr: 'Enchantée, Ulrich. Tu viens d’où ?' },
        prompt: 'Dis de quel pays tu viens.',
        options: [
          {
            en: 'I come of Congo.',
            fr: 'Je viens du Congo.',
            feedback: 'On dit « from », pas « of » : « I’m from Congo ».',
          },
          { en: "I'm from Congo.", fr: 'Je viens du Congo.', ok: true },
          {
            en: 'I am Congo.',
            fr: 'Je suis Congo.',
            feedback: 'Il manque « from » : « I’m from Congo ».',
          },
        ],
      },
      {
        other: { en: 'I’m from Ghana. What do you do?', fr: 'Je viens du Ghana. Que fais-tu comme travail ?' },
        prompt: 'Dis ce que tu fais (études ou métier).',
        options: [
          { en: "I'm a student.", fr: 'Je suis étudiant.', ok: true },
          {
            en: "I'm student.",
            fr: 'Je suis étudiant.',
            feedback: 'Devant un métier, on met « a » : « I’m a student ».',
          },
          {
            en: 'I do a student.',
            fr: 'Je fais un étudiant.',
            feedback: 'On dit « I’m a student » ou « I work as a… ».',
          },
        ],
      },
      {
        other: { en: 'Do you speak English?', fr: 'Parles-tu anglais ?' },
        prompt: 'Réponds simplement.',
        options: [
          {
            en: 'Yes, I am English.',
            fr: 'Oui, je suis anglais.',
            feedback: '« I am English » veut dire « je suis anglais ». Dis « I speak a little ».',
          },
          {
            en: 'Yes, I speak a little of English.',
            fr: 'Oui, je parle un peu d’anglais.',
            feedback: 'Pas de « of » ici : « a little English ».',
          },
          { en: "A little. I'm learning.", fr: 'Un peu. J’apprends.', ok: true },
        ],
      },
      {
        other: { en: 'That’s great! How are you learning?', fr: 'C’est bien ! Comment apprends-tu ?' },
        prompt: 'Dis comment tu apprends.',
        options: [
          {
            en: 'With learning Mboka Talk every days.',
            fr: 'Avec apprendre Mboka Talk tous les jours.',
            feedback: 'Phrase simple : « On Mboka Talk, five minutes a day ».',
          },
          { en: 'On Mboka Talk, five minutes a day.', fr: 'Sur Mboka Talk, cinq minutes par jour.', ok: true },
          {
            en: 'By Mboka Talk in five minutes by day.',
            fr: 'Par Mboka Talk dans cinq minutes par jour.',
            feedback: 'On dit « on » une appli et « a day » : « On Mboka Talk, five minutes a day ».',
          },
        ],
      },
      {
        other: { en: 'Cool! See you, Ulrich.', fr: 'Super ! À plus, Ulrich.' },
        prompt: 'Dis au revoir poliment.',
        options: [
          {
            en: 'Same to you, see you tomorrow maybe not.',
            fr: 'À toi aussi, à demain peut-être pas.',
            feedback: 'Trop long. Un simple « You too! Bye, Sarah » suffit.',
          },
          { en: 'You too! Bye, Sarah.', fr: 'À toi aussi ! Au revoir, Sarah.', ok: true },
          {
            en: 'Bye. Thank you to you.',
            fr: 'Au revoir. Merci à toi.',
            feedback: 'On ne dit pas « thank you to you ». « You too! Bye » est plus naturel.',
          },
        ],
      },
    ],
  },
  {
    id: 's2',
    emoji: '🍅',
    title: 'Au marché',
    place: 'Acheter et marchander',
    level: 'a1',
    minutes: 3,
    goal: 'Demander un prix et négocier poliment.',
    steps: [
      {
        other: { en: 'Good morning! What are you looking for?', fr: 'Bonjour ! Que cherchez-vous ?' },
        prompt: 'Dis ce que tu cherches.',
        options: [
          {
            en: 'I look for tomatoes.',
            fr: 'Je cherche des tomates.',
            feedback: 'Plus naturel au marché : « I’m looking for tomatoes ».',
          },
          {
            en: 'I want looking tomatoes.',
            fr: 'Je veux chercher tomates.',
            feedback: 'On dit « I’m looking for tomatoes ».',
          },
          { en: "I'm looking for tomatoes.", fr: 'Je cherche des tomates.', ok: true },
        ],
      },
      {
        other: { en: 'How many do you want?', fr: 'Vous en voulez combien ?' },
        prompt: 'Demande un kilo.',
        options: [
          { en: 'One kilo, please.', fr: 'Un kilo, s’il vous plaît.', ok: true },
          {
            en: 'One kilo of please.',
            fr: 'Un kilo de s’il vous plaît.',
            feedback: '« please » se met à la fin, sans « of » : « One kilo, please ».',
          },
          {
            en: 'I want one kilos.',
            fr: 'Je veux un kilos.',
            feedback: 'Après « one », pas de « s » : « one kilo ».',
          },
        ],
      },
      {
        other: { en: 'It’s 1,500 francs.', fr: 'Ça fait 1 500 francs.' },
        prompt: 'Trouve ça cher et propose 1 000.',
        options: [
          {
            en: 'Too expensive. I give 1,000.',
            fr: 'Trop cher. Je donne 1 000.',
            feedback: 'Demande poliment : « Can you do 1,000 ? »',
          },
          {
            en: 'That is too much money expensive.',
            fr: 'C’est trop beaucoup d’argent cher.',
            feedback: 'Simple : « That’s too expensive. Can you do 1,000 ? »',
          },
          { en: "That's too expensive. Can you do 1,000?", fr: 'C’est trop cher. Vous pouvez faire 1 000 ?', ok: true },
        ],
      },
      {
        other: { en: 'OK, 1,200. Deal?', fr: 'D’accord, 1 200. Marché conclu ?' },
        prompt: 'Accepte et tends l’argent.',
        options: [
          { en: 'Deal. Here you are.', fr: 'D’accord. Voilà.', ok: true },
          {
            en: 'Yes, I am deal.',
            fr: 'Oui, je suis d’accord.',
            feedback: 'On dit « Deal » ou « OK, that’s fine ».',
          },
          {
            en: 'Give me it.',
            fr: 'Donne-le-moi.',
            feedback: 'Trop sec. « Deal. Here you are » est poli.',
          },
        ],
      },
      {
        other: { en: 'Thank you. Anything else?', fr: 'Merci. Autre chose ?' },
        prompt: 'Dis que c’est tout.',
        options: [
          {
            en: 'Nothing more, thank.',
            fr: 'Rien de plus, merci.',
            feedback: 'On dit « That’s all, thank you » ou « No, that’s all ».',
          },
          {
            en: "No, that's all. Thank you.",
            fr: 'Non, c’est tout. Merci.',
            ok: true,
          },
          {
            en: 'No, it is finish.',
            fr: 'Non, c’est fini.',
            feedback: 'Fini = « done » ou « That’s all » : « No, that’s all. Thank you ».',
          },
        ],
      },
    ],
  },
  {
    id: 's3',
    emoji: '✈️',
    title: 'À la douane',
    place: 'Aéroport, contrôle des passeports',
    level: 'a2',
    minutes: 3,
    goal: 'Répondre aux questions d’un agent d’immigration.',
    steps: [
      {
        other: { en: 'Passport, please.', fr: 'Passeport, s’il vous plaît.' },
        prompt: 'Donne ton passeport.',
        options: [
          { en: 'Here you are.', fr: 'Voilà.', ok: true },
          {
            en: 'It is here passport.',
            fr: 'Il est ici passeport.',
            feedback: 'En anglais on dit simplement « Here you are ».',
          },
          {
            en: 'Yes, I have it.',
            fr: 'Oui, je l’ai.',
            feedback: 'En tendant le document : « Here you are ».',
          },
        ],
      },
      {
        other: { en: "What's the purpose of your visit?", fr: 'Quel est le but de votre visite ?' },
        prompt: 'Dis que tu viens pour une formation.',
        options: [
          {
            en: 'For to do a training.',
            fr: 'Pour faire une formation.',
            feedback: 'Pas de « to » après « for » : « for a training course ».',
          },
          { en: "I'm here for a training course.", fr: 'Je suis ici pour une formation.', ok: true },
          {
            en: 'I come for learning.',
            fr: 'Je viens pour apprendre.',
            feedback: 'Réponse complète : « I’m here for a training course ».',
          },
        ],
      },
      {
        other: { en: 'How long will you stay?', fr: 'Combien de temps restez-vous ?' },
        prompt: 'Réponds : deux semaines.',
        options: [
          {
            en: 'For two weeks.',
            fr: 'Pour deux semaines.',
            ok: true,
          },
          {
            en: 'During two weeks.',
            fr: 'Pendant deux semaines.',
            feedback: 'Pour une durée à venir : « For two weeks ».',
          },
          {
            en: 'I stay two weeks ago.',
            fr: 'Je reste il y a deux semaines.',
            feedback: '« ago » = dans le passé. Dis « For two weeks ».',
          },
        ],
      },
      {
        other: { en: 'Where will you stay?', fr: 'Où allez-vous loger ?' },
        prompt: 'Dis que tu loges dans un hôtel.',
        options: [
          {
            en: 'In hotel in the city.',
            fr: 'Dans hôtel dans la ville.',
            feedback: 'Un hôtel = « a hotel » : « At a hotel in the city centre ».',
          },
          {
            en: 'At a hotel in the city centre.',
            fr: 'Dans un hôtel au centre-ville.',
            ok: true,
          },
          {
            en: 'By a hotel downtown center.',
            fr: 'Par un hôtel centre-ville.',
            feedback: '« At a hotel in the city centre » est la forme correcte.',
          },
        ],
      },
      {
        other: { en: 'Anything to declare?', fr: 'Quelque chose à déclarer ?' },
        prompt: 'Réponds que non.',
        options: [
          {
            en: 'I have nothing for declare.',
            fr: 'Je n’ai rien pour déclarer.',
            feedback: 'On dit « to declare » : « No, nothing to declare ».',
          },
          { en: 'No, nothing to declare.', fr: 'Non, rien à déclarer.', ok: true },
          {
            en: 'Yes, nothing.',
            fr: 'Oui, rien.',
            feedback: '« Yes » et « nothing » se contredisent. Dis « No, nothing to declare ».',
          },
        ],
      },
    ],
  },
  {
    id: 's4',
    emoji: '📞',
    title: 'Prendre rendez-vous',
    place: 'Au téléphone avec un cabinet',
    level: 'a2',
    minutes: 3,
    goal: 'Prendre un rendez-vous et confirmer l’heure.',
    steps: [
      {
        other: { en: 'Good afternoon, City Clinic. How can I help you?', fr: 'Bonjour, cabinet City. Comment puis-je vous aider ?' },
        prompt: 'Demande un rendez-vous.',
        options: [
          {
            en: 'I want an appointment for please.',
            fr: 'Je veux un rendez-vous pour s’il vous plaît.',
            feedback: 'Poli et simple : « I’d like to book an appointment, please ».',
          },
          {
            en: 'Hello, I want to make appointment.',
            fr: 'Bonjour, je veux faire rendez-vous.',
            feedback: 'Ajoute « an » et « book » : « I’d like to book an appointment, please ».',
          },
          { en: "Hello, I'd like to book an appointment, please.", fr: 'Bonjour, j’aimerais prendre rendez-vous, s’il vous plaît.', ok: true },
        ],
      },
      {
        other: { en: 'Sure. When are you available?', fr: 'Bien sûr. Quand êtes-vous disponible ?' },
        prompt: 'Dis que tu es libre mardi matin.',
        options: [
          {
            en: "I'm free on Tuesday morning.",
            fr: 'Je suis libre mardi matin.',
            ok: true,
          },
          {
            en: 'I am free in Tuesday morning.',
            fr: 'Je suis libre dans mardi matin.',
            feedback: 'Pour un jour, on dit « on » : « on Tuesday morning ».',
          },
          {
            en: 'I have free Tuesday in the morning.',
            fr: 'J’ai libre mardi le matin.',
            feedback: 'On dit « I’m free on Tuesday morning ».',
          },
        ],
      },
      {
        other: { en: 'We have 10 a.m. Is that OK?', fr: 'Nous avons 10 h. Ça vous va ?' },
        prompt: 'Accepte le rendez-vous.',
        options: [
          {
            en: 'Yes, it is correct for me.',
            fr: 'Oui, c’est correct pour moi.',
            feedback: 'Plus naturel : « Yes, that works for me » ou « That’s fine ».',
          },
          {
            en: 'Yes, I am ok with ten.',
            fr: 'Oui, je suis ok avec dix.',
            feedback: 'Simple : « Yes, that works for me ».',
          },
          { en: 'Yes, that works for me.', fr: 'Oui, ça me convient.', ok: true },
        ],
      },
      {
        other: { en: 'Can I have your name and number?', fr: 'Puis-je avoir votre nom et votre numéro ?' },
        prompt: 'Donne ton nom et ton numéro.',
        options: [
          { en: 'My name is Ulrich and my number is 06 123 45 67.', fr: 'Je m’appelle Ulrich et mon numéro est le 06 123 45 67.', ok: true },
          {
            en: 'I am Ulrich and my phone is 06 123 45 67.',
            fr: 'Je suis Ulrich et mon téléphone est 06 123 45 67.',
            feedback: 'On dit « my number is… » pour le numéro.',
          },
          {
            en: 'Ulrich. Number 06 123 45 67.',
            fr: 'Ulrich. Numéro 06 123 45 67.',
            feedback: 'Fais une phrase : « My name is Ulrich and my number is… ».',
          },
        ],
      },
      {
        other: { en: 'You’re booked for Tuesday at 10. Anything else?', fr: 'C’est noté pour mardi à 10 h. Autre chose ?' },
        prompt: 'Dis au revoir.',
        options: [
          {
            en: 'No, thank you. Goodbye.',
            fr: 'Non, merci. Au revoir.',
            ok: true,
          },
          {
            en: 'No. I go.',
            fr: 'Non. Je pars.',
            feedback: 'Raccourci. Dis « No, that’s all. Thank you. Goodbye ».',
          },
          {
            en: 'Nothing. Goodbye to you.',
            fr: 'Rien. Au revoir à toi.',
            feedback: 'On dit simplement « No, thank you. Goodbye ».',
          },
        ],
      },
    ],
  },
  {
    id: 's5',
    emoji: '💼',
    title: 'Entretien d’embauche',
    place: 'Entretien pour un poste',
    level: 'b1',
    minutes: 4,
    goal: 'Parler de toi, de tes qualités et de tes projets.',
    steps: [
      {
        other: { en: 'Thanks for coming. Tell me a little about yourself.', fr: 'Merci d’être venu. Parlez-moi un peu de vous.' },
        prompt: 'Présente-toi en une phrase.',
        options: [
          {
            en: "I'm a hard-working person with two years of experience.",
            fr: 'Je suis une personne travailleuse avec deux ans d’expérience.',
            ok: true,
          },
          {
            en: 'I am a person that work hard and I have two years experience.',
            fr: 'Je suis une personne qui travaille dur et j’ai deux ans expérience.',
            feedback: 'Presque ! Attention : « who works hard » et « two years of experience ».',
          },
          {
            en: 'Me, my name is Ulrich, I am come from Congo.',
            fr: 'Moi, mon nom est Ulrich, je suis venir du Congo.',
            feedback: 'Trop haché. « I’m Ulrich, I’m from Congo, and I’m a hard-working… ».',
          },
        ],
      },
      {
        other: { en: 'Why do you want this job?', fr: 'Pourquoi voulez-vous ce poste ?' },
        prompt: 'Explique ta motivation.',
        options: [
          {
            en: 'Because I want money and a job.',
            fr: 'Parce que je veux de l’argent et un travail.',
            feedback: 'Trop direct. Parle de ce que tu aimes faire : « Because I enjoy helping customers… ».',
          },
          {
            en: 'Because I enjoy helping customers and I want to grow.',
            fr: 'Parce que j’aime aider les clients et je veux progresser.',
            ok: true,
          },
          {
            en: 'For because the job is good for me.',
            fr: 'Pour parce que le travail est bon pour moi.',
            feedback: 'On commence directement par « Because… » ou « I want this job because… ».',
          },
        ],
      },
      {
        other: { en: 'What is your greatest strength?', fr: 'Quelle est votre plus grande qualité ?' },
        prompt: 'Donne une qualité avec un exemple.',
        options: [
          {
            en: 'I stay calm under pressure and I learn fast.',
            fr: 'Je reste calme sous pression et j’apprends vite.',
            ok: true,
          },
          {
            en: 'I am very strong physically.',
            fr: 'Je suis très fort physiquement.',
            feedback: 'Ici « strength » veut dire une qualité de caractère, pas la force physique.',
          },
          {
            en: 'My strength is I can do everything.',
            fr: 'Ma qualité est je peux tout faire.',
            feedback: 'Trop vague. Choisis une qualité précise : « I stay calm under pressure ».',
          },
        ],
      },
      {
        other: { en: 'Tell me about a difficult situation at work.', fr: 'Parlez-moi d’une situation difficile au travail.' },
        prompt: 'Raconte une situation au passé.',
        options: [
          {
            en: 'A customer was angry, so I listened and found a solution.',
            fr: 'Un client était en colère, donc j’ai écouté et trouvé une solution.',
            ok: true,
          },
          {
            en: 'A customer is angry and I listen him.',
            fr: 'Un client est en colère et je l’écoute.',
            feedback: 'Au passé : « was angry », « I listened to him ».',
          },
          {
            en: 'It was very difficult but I don’t remember.',
            fr: 'C’était très difficile mais je ne me souviens pas.',
            feedback: 'Donne un exemple simple : « A customer was angry, so I listened… ».',
          },
        ],
      },
      {
        other: { en: 'Where do you see yourself in three years?', fr: 'Où vous voyez-vous dans trois ans ?' },
        prompt: 'Parle de ton projet.',
        options: [
          {
            en: 'I want to earn much money.',
            fr: 'Je veux gagner beaucoup d’argent.',
            feedback: 'Parle de ton évolution : « In a team leader role, still learning ».',
          },
          {
            en: 'In three years I am manager.',
            fr: 'Dans trois ans je suis manager.',
            feedback: 'Plus naturel : « In a team leader role, still learning ».',
          },
          {
            en: 'In a team leader role, still learning.',
            fr: 'Dans un rôle de chef d’équipe, en continuant d’apprendre.',
            ok: true,
          },
        ],
      },
      {
        other: { en: 'Do you have any questions for us?', fr: 'Avez-vous des questions pour nous ?' },
        prompt: 'Pose une question simple.',
        options: [
          { en: 'Yes, what does a typical day look like?', fr: 'Oui, à quoi ressemble une journée type ?', ok: true },
          {
            en: 'Yes, how much is the salary please?',
            fr: 'Oui, combien est le salaire s’il vous plaît ?',
            feedback: 'Question légitime, mais à garder pour plus tard si possible. Demande plutôt une journée type.',
          },
          {
            en: 'No, I have no question, thank you for asking me.',
            fr: 'Non, je n’ai pas de question, merci de m’avoir demandé.',
            feedback: 'Poser une question montre ton intérêt : « What does a typical day look like? ».',
          },
        ],
      },
    ],
  },
  {
    id: 's6',
    emoji: '🗂️',
    title: 'À la réunion',
    place: 'Point d’équipe au bureau',
    level: 'b1',
    minutes: 4,
    goal: 'Faire le point, demander une validation, proposer un résumé.',
    steps: [
      {
        other: { en: 'Can you give us an update on the project?', fr: 'Peux-tu nous faire un point sur le projet ?' },
        prompt: 'Dis où en est le projet.',
        options: [
          {
            en: 'Yes, we finished the first step and we’re on time.',
            fr: 'Oui, nous avons fini la première étape et nous sommes dans les délais.',
            ok: true,
          },
          {
            en: 'Yes, the project is going good actually.',
            fr: 'Oui, le projet va bien en fait.',
            feedback: '« Going good » est familier : « we’re on time » est plus clair.',
          },
          {
            en: 'We are doing the first step, but we are late because we started late and the client changed many things.',
            fr: 'Nous faisons la première étape, mais nous sommes en retard parce que nous avons commencé tard et le client a changé beaucoup de choses.',
            feedback: 'Trop long. Résume : « We finished the first step and we’re on time ».',
          },
        ],
      },
      {
        other: { en: 'What about the budget?', fr: 'Et le budget ?' },
        prompt: 'Dis que le budget est respecté, mais qu’il faut deux semaines de plus.',
        options: [
          {
            en: 'The budget is good, but we want two weeks more.',
            fr: 'Le budget est bon, mais nous voulons deux semaines plus.',
            feedback: 'On dit « within budget » et « two more weeks ».',
          },
          {
            en: "We're still within budget, but we need two more weeks.",
            fr: 'Nous sommes toujours dans le budget, mais il nous faut deux semaines de plus.',
            ok: true,
          },
          {
            en: 'No problem with money, but delayed two weeks.',
            fr: 'Pas de problème avec l’argent, mais retardé deux semaines.',
            feedback: 'Fais une phrase complète : « We’re still within budget, but… ».',
          },
        ],
      },
      {
        other: { en: 'Do you need anything from us?', fr: 'As-tu besoin de quelque chose de notre part ?' },
        prompt: 'Demande leur accord avant vendredi.',
        options: [
          {
            en: 'Yes, I need you approve before Friday.',
            fr: 'Oui, j’ai besoin que vous approuviez avant vendredi.',
            feedback: 'Après « need », on met « your approval » : « I need your approval by Friday ».',
          },
          {
            en: 'Yes, I need that you are agree until Friday.',
            fr: 'Oui, j’ai besoin que vous êtes d’accord jusqu’à vendredi.',
            feedback: 'On dit « your approval by Friday ».',
          },
          {
            en: 'Yes, I need your approval by Friday.',
            fr: 'Oui, j’ai besoin de votre accord avant vendredi.',
            ok: true,
          },
        ],
      },
      {
        other: { en: 'Sorry, could you repeat that?', fr: 'Pardon, peux-tu répéter ?' },
        prompt: 'Répète poliment.',
        options: [
          {
            en: 'Of course. I need your approval by Friday.',
            fr: 'Bien sûr. J’ai besoin de votre accord avant vendredi.',
            ok: true,
          },
          {
            en: 'I repeat: approval Friday.',
            fr: 'Je répète : accord vendredi.',
            feedback: 'Répète poliment : « Of course. I need your approval by Friday ».',
          },
          {
            en: 'No problem, I say it again the same thing.',
            fr: 'Pas de problème, je redis la même chose.',
            feedback: 'Simple : « Of course. I need your approval by Friday ».',
          },
        ],
      },
      {
        other: { en: 'Great. Can you send us a summary?', fr: 'Parfait. Peux-tu nous envoyer un résumé ?' },
        prompt: 'Promets de l’envoyer après la réunion.',
        options: [
          {
            en: "I'll send it to you right after the meeting.",
            fr: 'Je vous l’envoie juste après la réunion.',
            ok: true,
          },
          {
            en: 'Yes, I send you it after the reunion.',
            fr: 'Oui, je vous l’envoie après la réunion.',
            feedback: 'Au futur proche : « I’ll send it to you after the meeting ».',
          },
          {
            en: 'I will send to you the summary tomorrow maybe.',
            fr: 'Je vous enverrai le résumé demain peut-être.',
            feedback: 'Plus précis : « I’ll send it to you right after the meeting ».',
          },
        ],
      },
    ],
  },
];

export function conversationById(id: string | undefined): ConversationScenario | undefined {
  return CONVERSATIONS.find((c) => c.id === id);
}

export const CONVERSATION_LEVEL_LABEL: Record<ConversationScenario['level'], string> = {
  a1: 'A1 — débit facile',
  a2: 'A2 — vie quotidienne',
  b1: 'B1 — entretien et travail',
};
