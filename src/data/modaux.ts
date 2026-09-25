// ---------------------------------------------------------------------------
// Pack « Verbes modaux » (can, could, may, might, must, have to, should…)
// Cours + explications + exercices (auto-générés via le pipeline des leçons)
// + jeu de quiz dédié (10 questions tirées du pool ci-dessous).
//
// Un modal n'est pas un verbe comme les autres : jamais de « to » après,
// jamais de -s à la 3e personne (« she can », pas « she cans »). C'est LE
// point que le francophone casse en disant « I can to speak » ou « she cans ».
// ---------------------------------------------------------------------------

import type { Lesson, Pack } from '../types';
import { buildModalQuiz, type ModalQuizQuestion } from '../lib/modalQuiz';

export const MODAUX_PACK: Pack = {
  id: 'pack-modaux',
  title: 'Verbes modaux',
  subtitle: 'Can, could, must, should… parler poliment et correctement',
  // V1 : gratuit — le pack est le cours de référence ; monétisation décidée plus tard.
  // Présenté dans l'onglet « Grammaire », pas dans Packs.
  section: 'grammar',
  color: '#7c5cbf',
  lessonIds: ['m-can', 'm-could', 'm-must', 'm-have-to', 'm-should', 'm-may-might'],
};

export const MODAUX_LESSONS: Lesson[] = [
  // ------------------------------------------------------------------ 1. CAN
  {
    id: 'm-can',
    packId: 'pack-modaux',
    order: 1,
    title: 'CAN — capacité et permission',
    durationMin: 7,
    goal: 'Dire ce que tu sais faire (I can drive) et demander la permission poliment (Can I…?).',
    intro:
      '« Can » est le modal le plus utile : capacité, permission, demande. Un client demande « Can you help me? », tu réponds « Yes, I can ». Une seule forme pour toutes les personnes : I can, you can, she can — jamais de -s.',
    vocab: [
      { en: 'can', fr: 'pouvoir (capacité, permission)' },
      { en: "can't / cannot", fr: 'ne pas pouvoir' },
      {
        en: 'to speak',
        fr: 'parler',
        example: 'I can speak a little English.',
        exampleFr: 'Je peux parler un peu anglais.',
      },
      {
        en: 'to drive',
        fr: 'conduire',
        example: 'I can drive you to the hotel.',
        exampleFr: 'Je peux vous emmener à l’hôtel.',
      },
      {
        en: 'to help',
        fr: 'aider',
        example: 'Can I help you?',
        exampleFr: 'Puis-je vous aider ?',
      },
      {
        en: 'here',
        fr: 'ici',
        example: 'You can pay here.',
        exampleFr: 'Vous pouvez payer ici.',
      },
      {
        en: 'question',
        fr: 'question',
        example: 'Can I ask a question?',
        exampleFr: 'Puis-je poser une question ?',
      },
    ],
    phrases: [
      { en: 'I can speak a little English.', fr: 'Je peux parler un peu anglais.' },
      { en: 'Can I help you?', fr: 'Puis-je vous aider ?' },
      { en: 'Can you repeat, please?', fr: 'Peux-tu répéter, s’il vous plaît ?' },
      { en: 'You can pay by mobile money.', fr: 'Vous pouvez payer par mobile money.' },
      { en: 'Sorry, I can’t help you.', fr: 'Désolé, je ne peux pas vous aider.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Excuse me, can you help me? I’m looking for the market.',
        fr: 'Excusez-moi, pouvez-vous m’aider ? Je cherche le marché.',
      },
      { who: 'B', en: 'Yes, I can. It’s near the bank.', fr: 'Oui. Il est près de la banque.' },
      {
        who: 'A',
        en: 'Can I pay by mobile money there?',
        fr: 'Puis-je payer par mobile money là-bas ?',
      },
      {
        who: 'B',
        en: 'Yes, you can. But the taxi driver can’t take cards.',
        fr: 'Oui. Mais le chauffeur de taxi ne peut pas prendre la carte.',
      },
      { who: 'A', en: 'Thank you, you really help me.', fr: 'Merci, vous m’aidez vraiment.' },
    ],
    speakers: { a: 'Vous', b: 'Passant' },
    tip: 'Jamais de « to » après « can » : « I can to speak » est faux — dis « I can speak ». Et pas de -s : « she can », jamais « she cans ».',
  },

  // ---------------------------------------------------------------- 2. COULD
  {
    id: 'm-could',
    packId: 'pack-modaux',
    order: 2,
    title: 'COULD — demande polie et passé',
    durationMin: 7,
    goal: 'Demander poliment (Could you…?) et parler d’une capacité dans le passé (I could…).',
    intro:
      '« Could » est le « can » du passé — et la version polie de « can ». Avec un client ou un supérieur, « Could you help me? » est plus respectueux que « Can you help me? ». C’est le modal du service.',
    vocab: [
      { en: 'could', fr: 'pouvoir (poli) / pouvoir (passé)' },
      {
        en: 'to repeat',
        fr: 'répéter',
        example: 'Could you repeat, please?',
        exampleFr: 'Pourriez-vous répéter, s’il vous plaît ?',
      },
      {
        en: 'to open',
        fr: 'ouvrir',
        example: 'Could you open the window?',
        exampleFr: 'Pourriez-vous ouvrir la fenêtre ?',
      },
      {
        en: 'when I was young',
        fr: 'quand j’étais jeune',
        example: 'When I was young, I could run fast.',
        exampleFr: 'Quand j’étais jeune, je pouvais courir vite.',
      },
      {
        en: 'possible',
        fr: 'possible',
        example: 'It could be possible.',
        exampleFr: 'Ce serait possible.',
      },
      { en: 'of course', fr: 'bien sûr' },
    ],
    phrases: [
      { en: 'Could you repeat, please?', fr: 'Pourriez-vous répéter, s’il vous plaît ?' },
      { en: 'Could you help me, please?', fr: 'Pourriez-vous m’aider, s’il vous plaît ?' },
      {
        en: 'When I was young, I could work all day.',
        fr: 'Quand j’étais jeune, je pouvais travailler toute la journée.',
      },
      {
        en: 'Could I have the bill, please?',
        fr: 'Pourrais-je avoir l’addition, s’il vous plaît ?',
      },
      { en: 'Of course I can.', fr: 'Bien sûr que je peux.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good evening. Could I have the bill, please?',
        fr: 'Bonsoir. Pourrais-je avoir l’addition, s’il vous plaît ?',
      },
      { who: 'B', en: 'Of course. Here you are.', fr: 'Bien sûr. Voilà.' },
      {
        who: 'A',
        en: 'Could you check it? I think there is a mistake.',
        fr: 'Pourriez-vous vérifier ? Je crois qu’il y a une erreur.',
      },
      {
        who: 'B',
        en: 'I’m sorry, sir. I could call the manager.',
        fr: 'Désolé, monsieur. Je peux appeler le gérant.',
      },
      { who: 'A', en: 'Yes, please. Thank you.', fr: 'Oui, s’il vous plaît. Merci.' },
    ],
    speakers: { a: 'Client', b: 'Vous (serveur)' },
    tip: '« Could you…? » n’est pas le passé : c’est la demande polie. Avec un client, dis toujours « Could » plutôt que « Can » — c’est la marque du service professionnel.',
  },

  // ----------------------------------------------------------------- 3. MUST
  {
    id: 'm-must',
    packId: 'pack-modaux',
    order: 3,
    title: 'MUST — obligation forte',
    durationMin: 6,
    goal: 'Exprimer une obligation forte ou une interdiction (You must stop, You mustn’t smoke).',
    intro:
      '« Must » exprime une obligation que TU juges nécessaire — règle, sécurité, loi. « You must wear a helmet » : pas le choix. Sa négation « mustn’t » n’est pas l’absence d’obligation : c’est l’interdiction.',
    vocab: [
      { en: 'must', fr: 'devoir (obligation forte)' },
      { en: "mustn't", fr: 'interdiction (ne pas avoir le droit)' },
      {
        en: 'to stop',
        fr: 's’arrêter',
        example: 'You must stop at the red light.',
        exampleFr: 'Tu dois t’arrêter au feu rouge.',
      },
      {
        en: 'to wear',
        fr: 'porter (vêtement, casque)',
        example: 'You must wear your seatbelt.',
        exampleFr: 'Tu dois attacher ta ceinture.',
      },
      {
        en: 'fast',
        fr: 'vite, rapide',
        example: 'You mustn’t drive too fast.',
        exampleFr: 'Tu ne dois pas conduire trop vite.',
      },
      { en: 'rule', fr: 'règle' },
      {
        en: 'important',
        fr: 'important',
        example: 'It’s very important.',
        exampleFr: 'C’est très important.',
      },
    ],
    phrases: [
      { en: 'You must stop at the red light.', fr: 'Vous devez vous arrêter au feu rouge.' },
      { en: 'I must go now.', fr: 'Je dois y aller maintenant.' },
      { en: 'You mustn’t smoke here.', fr: 'Il est interdit de fumer ici.' },
      {
        en: 'You must wear a helmet.',
        fr: 'Vous devez porter un casque.',
      },
      {
        en: 'Passengers must show their passport.',
        fr: 'Les passagers doivent montrer leur passeport.',
      },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Sir, you must wear your seatbelt. It’s the rule.',
        fr: 'Monsieur, vous devez attacher votre ceinture. C’est la règle.',
      },
      { who: 'B', en: 'Oh, sorry. Is it obligatory?', fr: 'Oh, pardon. C’est obligatoire ?' },
      {
        who: 'A',
        en: 'Yes. And I must drive slowly in this street.',
        fr: 'Oui. Et je dois conduire lentement dans cette rue.',
      },
      {
        who: 'B',
        en: 'I understand. You mustn’t take risks.',
        fr: 'Je comprends. Vous ne devez pas prendre de risques.',
      },
      { who: 'A', en: 'Exactly. We’re almost there.', fr: 'Exactement. Nous y sommes presque.' },
    ],
    speakers: { a: 'Vous (chauffeur)', b: 'Passager' },
    tip: '« mustn’t » ≠ « don’t have to ». « You mustn’t smoke » = interdit. « You don’t have to smoke » = tu n’es pas obligé (tu peux si tu veux). Confondre les deux peut coûter cher !',
  },

  // -------------------------------------------------------------- 4. HAVE TO
  {
    id: 'm-have-to',
    packId: 'pack-modaux',
    order: 4,
    title: 'HAVE TO — obligation extérieure',
    durationMin: 7,
    goal: 'Parler des obligations imposées par le travail, les horaires ou les circonstances.',
    intro:
      '« Have to » = l’obligation qui vient de l’extérieur : le patron, l’horaire, la loi. « I have to work on Saturday » : c’est l’entreprise qui décide. Contrairement à « must », il change avec la personne : I have to, she has to.',
    vocab: [
      { en: 'have to / has to', fr: 'être obligé de' },
      { en: 'had to', fr: 'était obligé de (passé)' },
      {
        en: 'to work',
        fr: 'travailler',
        example: 'I have to work on Saturday.',
        exampleFr: 'Je dois travailler samedi.',
      },
      {
        en: 'to leave',
        fr: 'partir',
        example: 'I have to leave early.',
        exampleFr: 'Je dois partir tôt.',
      },
      {
        en: 'to wait',
        fr: 'attendre',
        example: 'You have to wait here.',
        exampleFr: 'Vous devez attendre ici.',
      },
      {
        en: 'tomorrow',
        fr: 'demain',
        example: 'I have to go tomorrow.',
        exampleFr: 'Je dois y aller demain.',
      },
      { en: 'obligatory', fr: 'obligatoire' },
    ],
    phrases: [
      { en: 'I have to work on Saturday.', fr: 'Je dois travailler samedi.' },
      { en: 'She has to leave early.', fr: 'Elle doit partir tôt.' },
      { en: 'You have to wait here.', fr: 'Vous devez attendre ici.' },
      { en: 'Yesterday, I had to pay extra.', fr: 'Hier, j’ai dû payer un supplément.' },
      {
        en: 'I don’t have to work on Sunday.',
        fr: 'Je ne suis pas obligé de travailler dimanche.',
      },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Sorry, I have to leave now. My boss is waiting.',
        fr: 'Désolé, je dois partir maintenant. Mon patron attend.',
      },
      {
        who: 'B',
        en: 'Already? What time do you have to be at work?',
        fr: 'Déjà ? À quelle heure dois-tu être au travail ?',
      },
      {
        who: 'A',
        en: 'At six. And tomorrow I have to start even earlier.',
        fr: 'À six heures. Et demain je dois commencer encore plus tôt.',
      },
      {
        who: 'B',
        en: 'You work a lot! You don’t have to accept everything.',
        fr: 'Tu travailles beaucoup ! Tu n’es pas obligé d’accepter tout.',
      },
      {
        who: 'A',
        en: 'I know, but I have to pay my rent.',
        fr: 'Je sais, mais je dois payer mon loyer.',
      },
    ],
    speakers: { a: 'Vous', b: 'Ami' },
    tip: 'Question et négation avec « do » : « Do you have to work? », « I don’t have to wait ». « Must » lui, n’utilise pas « do » : « Must I go? ». C’est LA différence de comportement entre les deux modaux.',
  },

  // --------------------------------------------------------------- 5. SHOULD
  {
    id: 'm-should',
    packId: 'pack-modaux',
    order: 5,
    title: 'SHOULD — conseil',
    durationMin: 6,
    goal: 'Donner et demander un conseil (You should rest, What should I do?).',
    intro:
      '« Should » = le conseil, la recommandation. Ni obligation (must), ni capacité (can) : le bon réflexe pour conseiller un client, un collègue… ou demander son avis. « You look tired — you should rest ».',
    vocab: [
      { en: 'should', fr: 'devrais (conseil)' },
      { en: "shouldn't", fr: 'ne devrais pas' },
      {
        en: 'to rest',
        fr: 'se reposer',
        example: 'You should rest a little.',
        exampleFr: 'Tu devrais te reposer un peu.',
      },
      {
        en: 'to see a doctor',
        fr: 'consulter un médecin',
        example: 'You should see a doctor.',
        exampleFr: 'Tu devrais consulter un médecin.',
      },
      {
        en: 'to try',
        fr: 'essayer',
        example: 'You should try the fish.',
        exampleFr: 'Tu devrais goûter le poisson.',
      },
      {
        en: 'problem',
        fr: 'problème',
        example: 'What should I do about this problem?',
        exampleFr: 'Que devrais-je faire avec ce problème ?',
      },
      { en: 'advice', fr: 'conseil' },
    ],
    phrases: [
      { en: 'You should rest.', fr: 'Tu devrais te reposer.' },
      { en: 'You should see a doctor.', fr: 'Tu devrais consulter un médecin.' },
      { en: 'You shouldn’t work too late.', fr: 'Tu ne devrais pas travailler trop tard.' },
      { en: 'What should I do?', fr: 'Que devrais-je faire ?' },
      { en: 'You should try this restaurant.', fr: 'Tu devrais essayer ce restaurant.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'I’m very tired. I work every day.',
        fr: 'Je suis très fatigué. Je travaille tous les jours.',
      },
      {
        who: 'B',
        en: 'You should rest on Sunday. You shouldn’t work seven days.',
        fr: 'Tu devrais te reposer dimanche. Tu ne devrais pas travailler sept jours.',
      },
      {
        who: 'A',
        en: 'I know. Do you think I should see a doctor?',
        fr: 'Je sais. Tu crois que je devrais consulter un médecin ?',
      },
      {
        who: 'B',
        en: 'Yes, if it continues. And you should drink more water.',
        fr: 'Oui, si ça continue. Et tu devrais boire plus d’eau.',
      },
      { who: 'A', en: 'Good advice. Thank you.', fr: 'Bon conseil. Merci.' },
    ],
    speakers: { a: 'Vous', b: 'Ami' },
    tip: 'Pour demander un conseil : « What should I do? » ou « Do you think I should…? ». C’est la formule que les anglophones utilisent mille fois par jour.',
  },

  // ------------------------------------------------------------ 6. MAY/MIGHT
  {
    id: 'm-may-might',
    packId: 'pack-modaux',
    order: 6,
    title: 'MAY / MIGHT — probabilité',
    durationMin: 6,
    goal: 'Parler de ce qui est possible (It may rain, He might be late) sans s’engager.',
    intro:
      '« May » et « might » expriment la possibilité : « It may rain » (il va peut-être pleuvoir). « Might » est un peu moins probable que « may ». En Afrique, où la pluie décide du marché et de la route, c’est le modal du quotidien.',
    vocab: [
      { en: 'may', fr: 'peut-être (probable)' },
      { en: 'might', fr: 'pourrait (moins probable)' },
      {
        en: 'rain',
        fr: 'pluie',
        example: 'It may rain this afternoon.',
        exampleFr: 'Il va peut-être pleuvoir cet après-midi.',
      },
      {
        en: 'to be late',
        fr: 'être en retard',
        example: 'The client might be late.',
        exampleFr: 'Le client pourrait être en retard.',
      },
      {
        en: 'maybe',
        fr: 'peut-être (adverbe)',
        example: 'Maybe tomorrow.',
        exampleFr: 'Peut-être demain.',
      },
      {
        en: 'to come',
        fr: 'venir',
        example: 'She may come with us.',
        exampleFr: 'Elle viendra peut-être avec nous.',
      },
      { en: 'possible', fr: 'possible' },
    ],
    phrases: [
      { en: 'It may rain this afternoon.', fr: 'Il va peut-être pleuvoir cet après-midi.' },
      { en: 'The client might be late.', fr: 'Le client pourrait être en retard.' },
      { en: 'I may be late tomorrow.', fr: 'Je serai peut-être en retard demain.' },
      { en: 'She might not come today.', fr: 'Elle ne viendra peut-être pas aujourd’hui.' },
      { en: 'We may close early if it rains.', fr: 'Nous fermerons peut-être tôt s’il pleut.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Is the client coming at ten?',
        fr: 'Le client vient à dix heures ?',
      },
      {
        who: 'B',
        en: 'He might be late. There’s a lot of traffic.',
        fr: 'Il pourrait être en retard. Il y a beaucoup de circulation.',
      },
      {
        who: 'A',
        en: 'It may also rain. The road to the port is bad.',
        fr: 'Il pourrait aussi pleuvoir. La route du port est mauvaise.',
      },
      {
        who: 'B',
        en: 'Then we may close the shop early today.',
        fr: 'Alors nous fermerons peut-être la boutique tôt aujourd’hui.',
      },
      { who: 'A', en: 'Good idea. We’ll see.', fr: 'Bonne idée. On verra.' },
    ],
    speakers: { a: 'Vous', b: 'Collègue' },
    tip: '« May I…? » existe aussi pour demander la permission, très formel : « May I come in? ». Dans le langage courant, « Can I…? » suffit.',
  },
];

// Étiquette de leçon par identifiant — utilisée par le quiz pour citer le cours.
export const MODAUX_TITLE_BY_ID: Record<string, string> = Object.fromEntries(
  MODAUX_LESSONS.map((l) => [l.id, l.title]),
);

// ---------------------------------------------------------------------------
// Pool de questions du jeu de quiz (12+ par modal → 70+ au total)
// ---------------------------------------------------------------------------

export interface ModalQuizItem {
  modal: string; // 'can' | 'could' | 'must' | 'have to' | 'should' | 'may/might'
  /** intitulé affiché (phrase à trous ou question de sens) */
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

export const MODAL_QUIZ_POOL: ModalQuizItem[] = [
  // ---- can ----
  {
    modal: 'can',
    prompt: 'Je ___ speak a little English.',
    options: ['can', 'cans', 'can to'],
    answer: 'can',
    explain: '« can » est invariable : pas de -s, jamais de « to » après.',
  },
  {
    modal: 'can',
    prompt: 'She ___ drive a bus.',
    options: ['can', 'cans', 'can to'],
    answer: 'can',
    explain: 'Pas de -s à la 3e personne : « she can ».',
  },
  {
    modal: 'can',
    prompt: '___ I help you, madam?',
    options: ['Can', 'Cans', 'Can to'],
    answer: 'Can',
    explain: '« Can I…? » = demande de permission/service.',
  },
  {
    modal: 'can',
    prompt: 'I want ___ swim. → Quelle phrase est CORRECTE ?',
    options: ['I can swim.', 'I can to swim.', 'I cans swim.'],
    answer: 'I can swim.',
    explain: 'Après un modal, le verbe reste à l’infinitif SANS « to ».',
  },
  {
    modal: 'can',
    prompt: 'Négation de « can » à l’oral :',
    options: ["can't", 'don’t can', 'not can'],
    answer: "can't",
    explain: '« can’t » = cannot. On ne dit jamais « don’t can ».',
  },
  {
    modal: 'can',
    prompt: 'Un client demande : « Can you help me? » Tu réponds :',
    options: ['Yes, I can.', 'Yes, I cans.', 'Yes, I can to.'],
    answer: 'Yes, I can.',
    explain: 'Réponse courte : « Yes, I can » / « No, I can’t ».',
  },
  {
    modal: 'can',
    prompt: '« You can pay by mobile money. » Cela exprime :',
    options: ['une possibilité offert', 'une obligation', 'un conseil'],
    answer: 'une possibilité offert',
    explain: '« can » exprime aussi la possibilité qu’on offre au client.',
  },
  {
    modal: 'can',
    prompt: 'Traduis : « Je ne peux pas venir demain. »',
    options: ["I can't come tomorrow.", 'I don’t can come tomorrow.', 'I can’t to come tomorrow.'],
    answer: "I can't come tomorrow.",
    explain: '« can’t » + verbe nu : pas de « to », pas de « don’t ».',
  },
  {
    modal: 'can',
    prompt: '___ you repeat the price, please?',
    options: ['Can', 'Are', 'Do'],
    answer: 'Can',
    explain: 'Demande directe : « Can you…? » + verbe nu.',
  },
  {
    modal: 'can',
    prompt: 'Le petit frère de 5 ans ___ already swim.',
    options: ['can', 'cans', 'is'],
    answer: 'can',
    explain: 'Capacité, toutes personnes confondues : « he can ».',
  },
  {
    modal: 'can',
    prompt: '« Can I have the menu? » signifie :',
    options: ['Puis-je avoir le menu ?', 'Je peux cuisiner ?', 'Je dois payer le menu ?'],
    answer: 'Puis-je avoir le menu ?',
    explain: '« Can I have…? » = demande polie de recevoir quelque chose.',
  },
  {
    modal: 'can',
    prompt: 'Réponse courte correcte à « Can you drive? » :',
    options: ["No, I can't.", 'No, I don’t can.', 'No, I can’t to.'],
    answer: "No, I can't.",
    explain: 'Réponse courte : « No, I can’t ».',
  },

  // ---- could ----
  {
    modal: 'could',
    prompt: '___ you help me, please? (le plus poli)',
    options: ['Could', 'Can', 'Must'],
    answer: 'Could',
    explain: '« Could you…? » est la demande la plus polie.',
  },
  {
    modal: 'could',
    prompt: 'Quand j’étais jeune, je ___ courir vite.',
    options: ['could', 'can', 'should'],
    answer: 'could',
    explain: '« could » = capacité dans le passé.',
  },
  {
    modal: 'could',
    prompt: '___ I have the bill, please?',
    options: ['Could', 'Must', 'Am'],
    answer: 'Could',
    explain: '« Could I have…? » = demande polie au restaurant/hôtel.',
  },
  {
    modal: 'could',
    prompt: '« Could you repeat? » est…',
    options: ['plus poli que « Can you repeat? »', 'au passé', 'une obligation'],
    answer: 'plus poli que « Can you repeat? »',
    explain: '« could » adoucit la demande — standard du service.',
  },
  {
    modal: 'could',
    prompt: 'À l’hôtel : « ___ you spell your name, please? »',
    options: ['Could', 'Must', 'May be'],
    answer: 'Could',
    explain: 'Demande professionnelle standard à la réception.',
  },
  {
    modal: 'could',
    prompt: 'Réponse polie à « Could you open the window? » :',
    options: ['Of course.', 'I could.', 'Yes, I do.'],
    answer: 'Of course.',
    explain: 'On répond « Of course », « Certainly », « No problem » — pas « I could ».',
  },
  {
    modal: 'could',
    prompt: '« When I lived in Accra, I ___ walk to work. »',
    options: ['could', 'can', 'must'],
    answer: 'could',
    explain: 'Habitude/capacité passée avec « when I lived ».',
  },
  {
    modal: 'could',
    prompt: '« It could rain » signifie :',
    options: ['il pourrait pleuvoir', 'il doit pleuvoir', 'il a plu'],
    answer: 'il pourrait pleuvoir',
    explain: '« could » exprime aussi une possibilité (un peu moins sûre que « may »).',
  },
  {
    modal: 'could',
    prompt: '« Could » + verbe : quelle forme ?',
    options: ['infinitif sans « to »', 'infinitif avec « to »', 'verbe en -ing'],
    answer: 'infinitif sans « to »',
    explain: 'Comme tous les modaux : « could go », jamais « could to go ».',
  },
  {
    modal: 'could',
    prompt: 'Au restaurant, la demande la plus polie :',
    options: ['Could I order, please?', 'Can I order?', 'I order now.'],
    answer: 'Could I order, please?',
    explain: '« Could… please? » = maximum de politesse.',
  },
  {
    modal: 'could',
    prompt: '« Sorry, I ___ hear you. Can you speak louder? »',
    options: ["can't", 'mustn’t', 'shouldn’t'],
    answer: "can't",
    explain: 'Incapacité présente : « can’t hear ».',
  },
  {
    modal: 'could',
    prompt: '« Could you wait here? » — le client répond :',
    options: ['No problem.', 'Yes, I could.', 'I must.'],
    answer: 'No problem.',
    explain: 'On accepte avec « No problem / Of course / Sure ».',
  },

  // ---- must ----
  {
    modal: 'must',
    prompt: 'You ___ stop at the red light. (obligation forte)',
    options: ['must', 'should', 'may'],
    answer: 'must',
    explain: 'Règle de sécurité = « must ».',
  },
  {
    modal: 'must',
    prompt: '« You mustn’t smoke here » signifie :',
    options: ['c’est interdit', 'ce n’est pas obligatoire', 'tu devrais éviter'],
    answer: 'c’est interdit',
    explain: '« mustn’t » = interdiction absolue.',
  },
  {
    modal: 'must',
    prompt: 'I ___ go now, it’s late.',
    options: ['must', 'should', 'might'],
    answer: 'must',
    explain: 'Obligation que l’on s’impose : « I must go ».',
  },
  {
    modal: 'must',
    prompt: 'Passengers ___ show their passport.',
    options: ['must', 'may', 'could'],
    answer: 'must',
    explain: 'Exigence officielle : « must ».',
  },
  {
    modal: 'must',
    prompt: '« You ___ wear a helmet » (loi) :',
    options: ['must', 'might', 'could'],
    answer: 'must',
    explain: 'Obligation légale : « must ».',
  },
  {
    modal: 'must',
    prompt: '« You mustn’t drive fast » veut dire :',
    options: [
      'interdiction de conduire vite',
      'pas obligé de conduire vite',
      'conseil de conduire vite',
    ],
    answer: 'interdiction de conduire vite',
    explain: '« mustn’t » = interdiction, pas simple conseil.',
  },
  {
    modal: 'must',
    prompt: 'Après « must », le verbe est :',
    options: ['à l’infinitif sans « to »', 'à l’infinitif avec « to »', 'en -ing'],
    answer: 'à l’infinitif sans « to »',
    explain: '« must go », jamais « must to go ».',
  },
  {
    modal: 'must',
    prompt: '« You mustn’t touch the paintings » (musée) :',
    options: ['interdiction', 'conseil', 'possibilité'],
    answer: 'interdiction',
    explain: 'Règle du lieu = « mustn’t ».',
  },
  {
    modal: 'must',
    prompt: 'Je ___ d’abord vérifier l’addition. (ressenti personnel)',
    options: ['must', 'have to', 'might'],
    answer: 'must',
    explain: '« must » = obligation venant de celui qui parle.',
  },
  {
    modal: 'must',
    prompt: 'Sur le chantier : « You ___ wear boots. » (règle du site)',
    options: ['must', 'may', 'might'],
    answer: 'must',
    explain: 'Règle de sécurité = « must ».',
  },
  {
    modal: 'must',
    prompt: '« I mustn’t forget the client’s name » :',
    options: ['interdiction de soi-même', 'pas d’obligation', 'conseil'],
    answer: 'interdiction de soi-même',
    explain: '« mustn’t » s’applique aussi à soi : « je ne dois surtout pas oublier ».',
  },
  {
    modal: 'must',
    prompt: 'Le chauffeur dit : « You ___ fasten your seatbelt. »',
    options: ['must', 'may', 'might'],
    answer: 'must',
    explain: 'Obligation de sécurité imposée par le chauffeur.',
  },

  // ---- have to ----
  {
    modal: 'have to',
    prompt: 'She ___ leave early today. (3e personne)',
    options: ['has to', 'have to', 'haves to'],
    answer: 'has to',
    explain: '« have to » s’accorde : he/she/it → « has to ».',
  },
  {
    modal: 'have to',
    prompt: 'I ___ work on Saturday. (le patron décide)',
    options: ['have to', 'must', 'should'],
    answer: 'have to',
    explain: 'Obligation extérieure (patron, horaire) = « have to ».',
  },
  {
    modal: 'have to',
    prompt: '___ you have to work tomorrow?',
    options: ['Do', 'Must', 'Are'],
    answer: 'Do',
    explain: '« have to » se conjugue avec « do » : « Do you have to…? ».',
  },
  {
    modal: 'have to',
    prompt: '« I don’t have to work Sunday » signifie :',
    options: ['je ne suis pas obligé', 'c’est interdit', 'je dois travailler'],
    answer: 'je ne suis pas obligé',
    explain:
      '« don’t have to » = absence d’obligation (libre choix). Compare avec « mustn’t » = interdiction !',
  },
  {
    modal: 'have to',
    prompt: 'Hier, j’ai dû payer un supplément : « Yesterday, I ___ pay extra. »',
    options: ['had to', 'have to', 'must'],
    answer: 'had to',
    explain: 'Passé de « have to » = « had to ». (« must » n’a pas de passé.)',
  },
  {
    modal: 'have to',
    prompt: 'You ___ wait here — the doctor will call you. (procédure)',
    options: ['have to', 'may', 'could'],
    answer: 'have to',
    explain: 'Procédure/consigne de l’établissement = « have to ».',
  },
  {
    modal: 'have to',
    prompt: 'Le passé de « must » pour une obligation extérieure :',
    options: ['had to', 'musted', 'have to'],
    answer: 'had to',
    explain: 'Pour le passé, on utilise « had to » (même sens que « must »).',
  },
  {
    modal: 'have to',
    prompt: '« Do I have to wear a tie? » signifie :',
    options: [
      'suis-je obligé de porter une cravate ?',
      'puis-je porter une cravate ?',
      'dois-je éviter la cravate ?',
    ],
    answer: 'suis-je obligé de porter une cravate ?',
    explain: '« have to » = obligation ; la question demande si c’est imposé.',
  },
  {
    modal: 'have to',
    prompt: 'He ___ wait outside — c’est la règle du magasin.',
    options: ['has to', 'have to', 'must to'],
    answer: 'has to',
    explain: '3e personne : « has to » + verbe nu.',
  },
  {
    modal: 'have to',
    prompt: 'Choisis la phrase CORRECTE :',
    options: ['I have to go.', 'I have go.', 'I have to to go.'],
    answer: 'I have to go.',
    explain: '« have to » + infinitif. Une seule fois « to » !',
  },
  {
    modal: 'have to',
    prompt: '« We had to close early » signifie :',
    options: [
      'nous avons dû fermer tôt',
      'nous devrons fermer tôt',
      'on nous a interdit de fermer',
    ],
    answer: 'nous avons dû fermer tôt',
    explain: '« had to » = obligation au passé.',
  },
  {
    modal: 'have to',
    prompt: 'Demander si l’obligation existe :',
    options: ['Do I have to…?', 'Must I have to…?', 'Do I must…?'],
    answer: 'Do I have to…?',
    explain: 'Question avec « do » : « Do I have to…? ». « Do I must » n’existe pas.',
  },

  // ---- should ----
  {
    modal: 'should',
    prompt: 'You look tired. You ___ rest.',
    options: ['should', 'must', 'can'],
    answer: 'should',
    explain: 'Conseil doux = « should ».',
  },
  {
    modal: 'should',
    prompt: 'Tu as de la fièvre : « You ___ see a doctor. »',
    options: ['should', 'may', 'can'],
    answer: 'should',
    explain: 'Recommandation santé = « should ».',
  },
  {
    modal: 'should',
    prompt: '« You shouldn’t work too late » exprime :',
    options: ['un conseil négatif', 'une interdiction', 'une obligation'],
    answer: 'un conseil négatif',
    explain: '« shouldn’t » = conseil d’éviter, pas interdiction.',
  },
  {
    modal: 'should',
    prompt: 'Demander un conseil :',
    options: ['What should I do?', 'What must I do?', 'What I should do?'],
    answer: 'What should I do?',
    explain: 'Inversion à la question : « What should I do? ».',
  },
  {
    modal: 'should',
    prompt: 'À un touriste : « You ___ try the grilled fish. »',
    options: ['should', 'must', 'has to'],
    answer: 'should',
    explain: 'Recommandation amicale = « should ».',
  },
  {
    modal: 'should',
    prompt: '« Should » + verbe :',
    options: ['infinitif sans « to »', 'infinitif avec « to »', 'verbe en -ing'],
    answer: 'infinitif sans « to »',
    explain: '« should go », jamais « should to go ».',
  },
  {
    modal: 'should',
    prompt: 'Le client est mécontent. Le serveur ___ stay calm.',
    options: ['should', 'mustn’t', 'might'],
    answer: 'should',
    explain: 'Conseil professionnel = « should ».',
  },
  {
    modal: 'should',
    prompt: '« Do you think I ___ accept the offer? »',
    options: ['should', 'should to', 'will should'],
    answer: 'should',
    explain: '« Do you think I should…? » = demander un avis.',
  },
  {
    modal: 'should',
    prompt: '« You shouldn’t smoke » est ___ que « You mustn’t smoke ».',
    options: ['plus doux', 'plus fort', 'identique'],
    answer: 'plus doux',
    explain: '« shouldn’t » = conseil ; « mustn’t » = interdiction absolue.',
  },
  {
    modal: 'should',
    prompt: 'Il fait très chaud : « You ___ drink water. » (conseil)',
    options: ['should', 'have to', 'may'],
    answer: 'should',
    explain: 'Conseil santé = « should ».',
  },
  {
    modal: 'should',
    prompt: '« Should I call the manager? » — réponse d’accord :',
    options: ['Yes, you should.', 'Yes, you must to.', 'Yes, you should to.'],
    answer: 'Yes, you should.',
    explain: 'Réponse courte : « Yes, you should ».',
  },
  {
    modal: 'should',
    prompt: '« I think shops ___ open on time. » (opinion)',
    options: ['should', 'have to', 'might'],
    answer: 'should',
    explain: 'Opinion sur ce qui serait bien = « should ».',
  },

  // ---- may / might ----
  {
    modal: 'may/might',
    prompt: 'Il va peut-être pleuvoir : « It ___ rain. »',
    options: ['may', 'must', 'should'],
    answer: 'may',
    explain: '« may » = possibilité réelle.',
  },
  {
    modal: 'may/might',
    prompt: 'Le client ___ be late. (moins probable)',
    options: ['might', 'must', 'should'],
    answer: 'might',
    explain: '« might » = possibilité plus incertaine que « may ».',
  },
  {
    modal: 'may/might',
    prompt: '« May I come in? » est :',
    options: ['une demande très polie de permission', 'une obligation', 'une prédiction'],
    answer: 'une demande très polie de permission',
    explain: '« May I…? » = permission formelle.',
  },
  {
    modal: 'may/might',
    prompt: '« She might not come » signifie :',
    options: ['elle ne viendra peut-être pas', 'elle ne doit pas venir', 'elle ne peut pas venir'],
    answer: 'elle ne viendra peut-être pas',
    explain: '« might not » = possibilité négative.',
  },
  {
    modal: 'may/might',
    prompt: '« We ___ close early if it rains. » (possibilité)',
    options: ['may', 'must', 'should'],
    answer: 'may',
    explain: 'Possibilité conditionnelle = « may ».',
  },
  {
    modal: 'may/might',
    prompt: 'Quel modal exprime la possibilité la PLUS incertaine ?',
    options: ['might', 'may', 'must'],
    answer: 'might',
    explain: 'Ordre de certitude : may > might (might = le moins sûr).',
  },
  {
    modal: 'may/might',
    prompt: '« It may rain » est ___ que « It might rain ».',
    options: ['plus probable', 'moins probable', 'identique'],
    answer: 'plus probable',
    explain: '« may » ≈ 50 % de chance, « might » un peu moins.',
  },
  {
    modal: 'may/might',
    prompt: 'Après « may/might », le verbe est :',
    options: ['à l’infinitif sans « to »', 'avec « to »', 'en -ing'],
    answer: 'à l’infinitif sans « to »',
    explain: '« may come », jamais « may to come ».',
  },
  {
    modal: 'may/might',
    prompt: 'La boutique ___ be open on Sunday. (incertain)',
    options: ['might', 'must', 'has to'],
    answer: 'might',
    explain: 'Incertain = « might » (ou « may »).',
  },
  {
    modal: 'may/might',
    prompt: '« May God bless you » utilise « may » pour :',
    options: ['un souhait', 'une obligation', 'une capacité'],
    answer: 'un souhait',
    explain: '« may » sert aussi aux vœux/formules fixes.',
  },
  {
    modal: 'may/might',
    prompt: 'Le patron ___ sign the contract tomorrow. (possible)',
    options: ['may', 'must', 'should'],
    answer: 'may',
    explain: 'Possibilité = « may » (ou « might »).',
  },
  {
    modal: 'may/might',
    prompt: 'Quelle phrase est INCORRECTE ?',
    options: ['She cans come.', 'She may come.', 'She might come.'],
    answer: 'She cans come.',
    explain: 'Aucun modal ne prend de -s : « she can/may/might come ».',
  },
];

/** Tire 10 questions équilibrées du pool (mélange, sans doublon de prompt). */
export function pickQuizQuestions(
  pool: ModalQuizItem[] = MODAL_QUIZ_POOL,
  n = 10,
): ModalQuizItem[] {
  const seen = new Set<string>();
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const picked: ModalQuizItem[] = [];
  for (const q of shuffled) {
    if (seen.has(q.prompt)) continue;
    seen.add(q.prompt);
    picked.push(q);
    if (picked.length === n) break;
  }
  return picked;
}

export type { ModalQuizQuestion, buildModalQuiz };
