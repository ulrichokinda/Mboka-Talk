// ---------------------------------------------------------------------------
// Grammaire progressive par niveau (fiche projet — Priorité 5, §5.2)
// Un parcours continu A1 → B2, façon Babbel : chaque niveau est une suite de
// leçons au format standard de l'app (objectif → vocabulaire → phrases →
// dialogue → test auto-généré → SRS). La règle arrive TOUJOURS après l'usage :
// le tronc commun et les modules métiers font pratiquer, ces leçons expliquent.
//
// Anti-doublon (§3.3/§5.2) : un point de grammaire vit dans UN SEUL niveau.
// Les 6 leçons « Verbes modaux » (src/data/modaux.ts) sont reclassées ici
// (A2/B1) — même identifiant `m-*`, même page /lesson/:id, même quiz.
// ---------------------------------------------------------------------------

import type { Lesson, Pack } from '../types';
import { MODAUX_LESSONS, MODAUX_PACK } from './modaux';

export interface GrammarLevel {
  id: 'a1' | 'a2' | 'b1' | 'b2';
  title: string;
  subtitle: string;
  lessonIds: string[];
}

/** Palette violette distincte par niveau (de plus en plus profond). */
const LEVEL_COLORS: Record<GrammarLevel['id'], string> = {
  a1: '#a78bfa',
  a2: '#8b5cf6',
  b1: '#7c3aed',
  b2: '#6d28d9',
};

// ---------------------------------------------------------------------------
// Leçons nouvelles (hors modaux reclassés)
// ---------------------------------------------------------------------------

const GRAMMAR_NEW_LESSONS: Lesson[] = [
  // ================================ A1 ==================================
  {
    id: 'g-a1-be',
    packId: 'pack-grammar',
    order: 1,
    title: 'A1 · BE — être et avoir',
    durationMin: 6,
    grammarLevel: 'a1',
    goal: 'Utiliser am/is/are correctement pour se présenter et parler du travail.',
    rule: 'BE a 3 formes au présent : I am, you/he/she/it is, we/you/they are — contractées : I’m, he’s, they’re.',
    intro:
      '« Be » est le verbe le plus utilisé de l’anglais. Tu l’as déjà utilisé sans le savoir dans « I’m Patrick » ou « She’s a receptionist ». Ici tu apprends la règle complète — et pourquoi on ne dit jamais « I be ».',
    vocab: [
      {
        en: 'I am / I’m',
        fr: 'je suis',
        example: 'I’m a driver.',
        exampleFr: 'Je suis chauffeur.',
      },
      {
        en: 'you are / you’re',
        fr: 'tu es, vous êtes',
        example: 'You’re welcome.',
        exampleFr: 'Je vous en prie.',
      },
      {
        en: 'he/she is',
        fr: 'il/elle est',
        example: 'She’s at work.',
        exampleFr: 'Elle est au travail.',
      },
      {
        en: 'we are / we’re',
        fr: 'nous sommes',
        example: 'We’re open.',
        exampleFr: 'Nous sommes ouverts.',
      },
      {
        en: 'they are / they’re',
        fr: 'ils/elles sont',
        example: 'They’re clients.',
        exampleFr: 'Ce sont des clients.',
      },
      {
        en: 'not',
        fr: 'ne… pas (négation)',
        example: 'I’m not tired.',
        exampleFr: 'Je ne suis pas fatigué.',
      },
      { en: 'a / an', fr: 'un, une', example: 'She’s an agent.', exampleFr: 'C’est une agente.' },
    ],
    phrases: [
      { en: 'I’m a taxi driver.', fr: 'Je suis chauffeur de taxi.' },
      { en: 'She’s not here today.', fr: 'Elle n’est pas là aujourd’hui.' },
      { en: 'We’re open at six.', fr: 'Nous sommes ouverts à six heures.' },
      { en: 'Are you the manager?', fr: 'Êtes-vous le gérant ?' },
      { en: 'It’s very important.', fr: 'C’est très important.' },
    ],
    dialogue: [
      { who: 'A', en: 'Hello. Are you the manager?', fr: 'Bonjour. Êtes-vous le gérant ?' },
      {
        who: 'B',
        en: 'No, I’m the receptionist. He’s in his office.',
        fr: 'Non, je suis le réceptionniste. Il est dans son bureau.',
      },
      { who: 'A', en: 'Is the hotel full tonight?', fr: 'L’hôtel est complet ce soir ?' },
      {
        who: 'B',
        en: 'No, we’re not full. We have rooms.',
        fr: 'Non, nous ne sommes pas complets. Nous avons des chambres.',
      },
      { who: 'A', en: 'Great. You’re very kind.', fr: 'Parfait. Vous êtes très aimable.' },
    ],
    speakers: { a: 'Client', b: 'Vous (réception)' },
    tip: 'À la question, on inverse : « Are you…? », « Is she…? ». Et « an » devant un son voyelle : an agent, an airport — mais a bus, a hotel.',
  },
  {
    id: 'g-a1-questions',
    packId: 'pack-grammar',
    order: 2,
    title: 'A1 · Questions — what, where, when',
    durationMin: 6,
    grammarLevel: 'a1',
    goal: 'Poser les questions essentielles du quotidien et du travail.',
    rule: 'Question en « mot-qu » + auxiliaire + sujet : Where DO you work? / Where IS the station?',
    intro:
      'Les questions « what, where, when, how » font tourner toutes les conversations de travail. La structure est fixe : mot-question, auxiliaire (do/is/are), sujet, verbe. Une fois cette mécanique comprise, tu peux tout demander.',
    vocab: [
      { en: 'what', fr: 'quoi, que', example: 'What do you need?', exampleFr: 'Que voulez-vous ?' },
      {
        en: 'where',
        fr: 'où',
        example: 'Where is the bus stop?',
        exampleFr: 'Où est l’arrêt de bus ?',
      },
      { en: 'when', fr: 'quand', example: 'When do you open?', exampleFr: 'Quand ouvrez-vous ?' },
      {
        en: 'how much',
        fr: 'combien (prix)',
        example: 'How much is it?',
        exampleFr: 'C’est combien ?',
      },
      {
        en: 'how many',
        fr: 'combien (nombre)',
        example: 'How many bags?',
        exampleFr: 'Combien de sacs ?',
      },
      { en: 'who', fr: 'qui', example: 'Who is speaking?', exampleFr: 'Qui est à l’appareil ?' },
      {
        en: 'why',
        fr: 'pourquoi',
        example: 'Why are you late?',
        exampleFr: 'Pourquoi es-tu en retard ?',
      },
    ],
    phrases: [
      { en: 'What do you need, sir?', fr: 'Que voulez-vous, monsieur ?' },
      { en: 'Where do you want to go?', fr: 'Où voulez-vous aller ?' },
      { en: 'When does the shop open?', fr: 'Quand ouvre la boutique ?' },
      { en: 'How much is the room?', fr: 'Combien coûte la chambre ?' },
      { en: 'How many people are coming?', fr: 'Combien de personnes viennent ?' },
    ],
    dialogue: [
      { who: 'A', en: 'Good morning. What do you need?', fr: 'Bonjour. Que voulez-vous ?' },
      {
        who: 'B',
        en: 'I need a taxi to the airport. How much is it?',
        fr: 'Il me faut un taxi pour l’aéroport. C’est combien ?',
      },
      {
        who: 'A',
        en: 'Ten thousand francs. How many bags do you have?',
        fr: 'Dix mille francs. Vous avez combien de sacs ?',
      },
      { who: 'B', en: 'Two. When do we leave?', fr: 'Deux. Quand partons-nous ?' },
      { who: 'A', en: 'Now, if you’re ready.', fr: 'Maintenant, si vous êtes prêt.' },
    ],
    speakers: { a: 'Vous (chauffeur)', b: 'Client' },
    tip: 'Avec « do/does » le verbe reste nu : « When does the shop open? » (pas « opens »). Avec « be », pas de « do » : « Where is the station? » — jamais « Where do is… ».',
  },
  {
    id: 'g-a1-plurals',
    packId: 'pack-grammar',
    order: 3,
    title: 'A1 · Pluriels et quantités',
    durationMin: 5,
    grammarLevel: 'a1',
    goal: 'Parler de plusieurs objets, clients ou bagages sans erreur.',
    rule: 'Pluriel régulier = +s (bags) ; -es après s/x/ch/sh (watches) ; irréguliers à connaître : man→men, child→children, person→people.',
    intro:
      'Au marché, à l’hôtel, à l’aéroport : compter et parler de quantités est une erreur fréquente du francophone (« two mens », « three childrens »). Règle courte et liste d’irréguliers — c’est tout.',
    vocab: [
      { en: 'bag / bags', fr: 'sac / sacs' },
      { en: 'room / rooms', fr: 'chambre / chambres' },
      { en: 'watch / watches', fr: 'montre / montres (+es)' },
      { en: 'man / men', fr: 'homme / hommes (irrégulier)' },
      { en: 'woman / women', fr: 'femme / femmes (irrégulier)' },
      { en: 'child / children', fr: 'enfant / enfants (irrégulier)' },
      { en: 'person / people', fr: 'personne / personnes (irrégulier)' },
    ],
    phrases: [
      { en: 'Two bags, please.', fr: 'Deux sacs, s’il vous plaît.' },
      { en: 'How many rooms do you need?', fr: 'Combien de chambres voulez-vous ?' },
      { en: 'These watches are cheap.', fr: 'Ces montres sont bon marché.' },
      { en: 'Three men are waiting outside.', fr: 'Trois hommes attendent dehors.' },
      { en: 'Many people come on Saturday.', fr: 'Beaucoup de gens viennent samedi.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'How many people are in the group?',
        fr: 'Combien de personnes dans le groupe ?',
      },
      { who: 'B', en: 'Six adults and two children.', fr: 'Six adultes et deux enfants.' },
      { who: 'A', en: 'And how many rooms?', fr: 'Et combien de chambres ?' },
      { who: 'B', en: 'Three rooms, for two nights.', fr: 'Trois chambres, pour deux nuits.' },
      { who: 'A', en: 'Perfect. The rooms are ready.', fr: 'Parfait. Les chambres sont prêtes.' },
    ],
    speakers: { a: 'Vous (réception)', b: 'Guide' },
    tip: 'Attention : « people » est déjà un pluriel — jamais « peoples » pour dire des personnes. Et « information/advice/money » sont indénombrables : « much money », pas « many moneys ».',
  },
  {
    id: 'g-a1-imperative',
    packId: 'pack-grammar',
    order: 4,
    title: 'A1 · Impératif — donner des instructions',
    durationMin: 5,
    grammarLevel: 'a1',
    goal: 'Donner une consigne claire et polie (clients, collègues, passagers).',
    rule: 'Impératif = verbe nu : Stop here. Wait here. Négation : Don’t + verbe. Adoucir avec please ou let’s.',
    intro:
      'Le chauffeur dit « Fasten your seatbelt », le vigile dit « Wait here », le serveur dit « Have a good day ». L’impératif anglais est simple : le verbe nu. Ce qui compte, c’est le « please » — sans lui, une consigne devient un ordre.',
    vocab: [
      {
        en: 'wait',
        fr: 'attendre',
        example: 'Wait here, please.',
        exampleFr: 'Attendez ici, s’il vous plaît.',
      },
      { en: 'follow', fr: 'suivre', example: 'Follow me.', exampleFr: 'Suivez-moi.' },
      {
        en: 'sign',
        fr: 'signer',
        example: 'Sign here, please.',
        exampleFr: 'Signez ici, s’il vous plaît.',
      },
      {
        en: "don't",
        fr: 'ne… pas (impératif)',
        example: 'Don’t worry.',
        exampleFr: 'Ne vous inquiétez pas.',
      },
      { en: "let's", fr: 'faisons, allons-y', example: 'Let’s go.', exampleFr: 'Allons-y.' },
      {
        en: 'take',
        fr: 'prendre',
        example: 'Take your change.',
        exampleFr: 'Prenez votre monnaie.',
      },
    ],
    phrases: [
      { en: 'Wait here, please.', fr: 'Attendez ici, s’il vous plaît.' },
      { en: 'Follow me, madam.', fr: 'Suivez-moi, madame.' },
      { en: 'Don’t worry, I’m the driver.', fr: 'Ne vous inquiétez pas, c’est moi le chauffeur.' },
      { en: 'Let’s start the meeting.', fr: 'Commençons la réunion.' },
      { en: 'Have a good day!', fr: 'Bonne journée !' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'I don’t know this city. What do I do?',
        fr: 'Je ne connais pas cette ville. Que faire ?',
      },
      {
        who: 'B',
        en: 'Follow me. Wait here while I park the car.',
        fr: 'Suivez-moi. Attendez ici pendant que je me gare.',
      },
      { who: 'A', en: 'Is it safe to leave my bags?', fr: 'C’est sûr de laisser mes sacs ?' },
      {
        who: 'B',
        en: 'Yes. But don’t leave your phone in the taxi.',
        fr: 'Oui. Mais ne laissez pas votre téléphone dans le taxi.',
      },
      { who: 'A', en: 'Okay. Thank you!', fr: 'D’accord. Merci !' },
    ],
    speakers: { a: 'Passager', b: 'Vous (chauffeur)' },
    tip: '« Let’s » = « faisons » ensemble (vous + l’autre). « Please » en fin de phrase sonne naturel : « Wait here, please ».',
  },

  // ================================ A2 ==================================
  {
    id: 'g-a2-past-simple',
    packId: 'pack-grammar',
    order: 5,
    title: 'A2 · Past simple — raconter le passé',
    durationMin: 7,
    grammarLevel: 'a2',
    goal: 'Raconter ce qui s’est passé hier ou la semaine dernière.',
    rule: 'Réguliers : verbe + -ed (worked). Irréguliers courants : go→went, come→came, have→had, do→did. Négation/question avec did + verbe nu.',
    intro:
      'Le client raconte son arrivée, tu racontes ta journée. Le passé simple est partout — et les irréguliers sont une vingtaine à connaître vraiment. La bonne nouvelle : les questions et négations reprennent le verbe nu.',
    vocab: [
      { en: 'worked', fr: 'travaillé (passé de work)' },
      { en: 'went', fr: 'allé (passé de go)' },
      { en: 'came', fr: 'venu (passé de come)' },
      { en: 'had', fr: 'eu (passé de have)' },
      { en: 'did', fr: 'fait (passé de do)' },
      {
        en: 'yesterday',
        fr: 'hier',
        example: 'Yesterday, I worked a lot.',
        exampleFr: 'Hier, j’ai beaucoup travaillé.',
      },
      {
        en: 'last week',
        fr: 'la semaine dernière',
        example: 'Last week, we went to Lomé.',
        exampleFr: 'La semaine dernière, nous sommes allés à Lomé.',
      },
    ],
    phrases: [
      { en: 'I worked ten hours yesterday.', fr: 'J’ai travaillé dix heures hier.' },
      {
        en: 'We went to the market last Sunday.',
        fr: 'Nous sommes allés au marché dimanche dernier.',
      },
      { en: 'Did you see the client?', fr: 'Avez-vous vu le client ?' },
      { en: 'I didn’t have time.', fr: 'Je n’ai pas eu le temps.' },
      { en: 'The bus came late.', fr: 'Le bus est arrivé en retard.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Where were you yesterday? The client called.',
        fr: 'Où étiez-vous hier ? Le client a appelé.',
      },
      {
        who: 'B',
        en: 'I went to the port. I had a big delivery.',
        fr: 'Je suis allé au port. J’avais une grosse livraison.',
      },
      { who: 'A', en: 'Did you finish the sale?', fr: 'Avez-vous fini la vente ?' },
      {
        who: 'B',
        en: 'No, I didn’t finish. We meet again tomorrow.',
        fr: 'Non, je n’ai pas fini. On se revoit demain.',
      },
      {
        who: 'A',
        en: 'Okay. I told him you called.',
        fr: 'D’accord. Je lui ai dit que vous aviez appelé.',
      },
    ],
    speakers: { a: 'Collègue', b: 'Vous' },
    tip: 'À la question/négation, le verbe redevient nu : « Did you see…? », « I didn’t see… » — jamais « Did you saw » ou « I didn’t saw ».',
  },
  {
    id: 'g-a2-future',
    packId: 'pack-grammar',
    order: 6,
    title: 'A2 · Futur — will et going to',
    durationMin: 6,
    grammarLevel: 'a2',
    goal: 'Parler de demain : décisions, promesses et projets.',
    rule: 'will + verbe nu = décision/promise (I’ll call you). be going to + verbe = projet prévu (I’m going to open a shop).',
    intro:
      'Deux futurs, deux usages. « I’ll call you back » : promesse sur le vif. « I’m going to open a shop » : projet réfléchi. Les anglophones mélangent les deux, mais cette distinction te fait sonner juste immédiatement.',
    vocab: [
      {
        en: "I'll / I will",
        fr: 'je vais (décision, promesse)',
        example: 'I’ll send it today.',
        exampleFr: 'Je l’envoie aujourd’hui.',
      },
      {
        en: 'going to',
        fr: 'aller (projet)',
        example: 'I’m going to travel in May.',
        exampleFr: 'Je vais voyager en mai.',
      },
      {
        en: 'tomorrow',
        fr: 'demain',
        example: 'I’ll come tomorrow.',
        exampleFr: 'Je viendrai demain.',
      },
      {
        en: 'next week',
        fr: 'la semaine prochaine',
        example: 'Next week, I’m going to Dakar.',
        exampleFr: 'La semaine prochaine, je vais à Dakar.',
      },
      {
        en: 'promise',
        fr: 'promettre',
        example: 'I promise I’ll pay.',
        exampleFr: 'Je promets de payer.',
      },
      {
        en: 'plan',
        fr: 'plan, projet',
        example: 'What’s your plan?',
        exampleFr: 'Quel est ton plan ?',
      },
    ],
    phrases: [
      { en: 'I’ll call you back in five minutes.', fr: 'Je vous rappelle dans cinq minutes.' },
      { en: 'We’re going to open at eight.', fr: 'Nous allons ouvrir à huit heures.' },
      { en: 'I won’t be late tomorrow.', fr: 'Je ne serai pas en retard demain.' },
      { en: 'The shop is going to close early.', fr: 'La boutique va fermer tôt.' },
      { en: 'I’ll pay you next week.', fr: 'Je te paierai la semaine prochaine.' },
    ],
    dialogue: [
      { who: 'A', en: 'The client is waiting for his money.', fr: 'Le client attend son argent.' },
      {
        who: 'B',
        en: 'I’ll send it by mobile money now. I promise.',
        fr: 'Je l’envoie par mobile money maintenant. Je promets.',
      },
      {
        who: 'A',
        en: 'And the delivery next week?',
        fr: 'Et la livraison de la semaine prochaine ?',
      },
      {
        who: 'B',
        en: 'We’re going to use a bigger truck.',
        fr: 'Nous allons utiliser un camion plus grand.',
      },
      { who: 'A', en: 'Good. I’ll tell the client.', fr: 'Bien. Je le dirai au client.' },
    ],
    speakers: { a: 'Collègue', b: 'Vous' },
    tip: '« won’t » = « will not » contracté. Après will/going to, verbe nu : « I’ll call », jamais « I’ll to call ».',
  },
  {
    id: 'g-a2-phrasal-daily',
    packId: 'pack-grammar',
    order: 7,
    title: 'A2 · Phrasal verbs du quotidien',
    durationMin: 6,
    grammarLevel: 'a2',
    goal: 'Comprendre et utiliser les verbes à particule de la vie de tous les jours.',
    rule: 'Verbe + particule = nouveau sens : get up (se lever), go out (sortir), come back (revenir), wake up (se réveiller). Le sens n’est pas devinable à partir du verbe seul.',
    intro:
      'Les anglophones préfèrent « get up » à « rise » et « come back » à « return ». Ces verbes à deux mots sont partout dans la conversation réelle — en voici les six que tu entendras chaque jour.',
    vocab: [
      {
        en: 'get up',
        fr: 'se lever (lit)',
        example: 'I get up at five.',
        exampleFr: 'Je me lève à cinq heures.',
      },
      {
        en: 'wake up',
        fr: 'se réveiller',
        example: 'Wake up! It’s late.',
        exampleFr: 'Réveille-toi ! C’est tard.',
      },
      {
        en: 'go out',
        fr: 'sortir',
        example: 'We go out on Friday.',
        exampleFr: 'On sort le vendredi.',
      },
      {
        en: 'come back',
        fr: 'revenir',
        example: 'Come back tomorrow.',
        exampleFr: 'Revenez demain.',
      },
      {
        en: 'stand up',
        fr: 'se lever (debout)',
        example: 'Please stand up.',
        exampleFr: 'Levez-vous, s’il vous plaît.',
      },
      {
        en: 'sit down',
        fr: 's’asseoir',
        example: 'Sit down, please.',
        exampleFr: 'Asseyez-vous, s’il vous plaît.',
      },
    ],
    phrases: [
      { en: 'I get up at five every day.', fr: 'Je me lève à cinq heures tous les jours.' },
      {
        en: 'The shop closes at seven. Come back tomorrow!',
        fr: 'La boutique ferme à sept heures. Revenez demain !',
      },
      {
        en: 'Sit down, please. The manager is coming.',
        fr: 'Asseyez-vous, s’il vous plaît. Le gérant arrive.',
      },
      { en: 'We go out with friends on Saturday.', fr: 'On sort avec des amis le samedi.' },
      { en: 'Don’t wake up the baby!', fr: 'Ne réveille pas le bébé !' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'What time do you get up on Sunday?',
        fr: 'À quelle heure te lèves-tu le dimanche ?',
      },
      {
        who: 'B',
        en: 'Six o’clock. I open the shop early.',
        fr: 'Six heures. J’ouvre la boutique tôt.',
      },
      { who: 'A', en: 'And after work, do you go out?', fr: 'Et après le travail, tu sors ?' },
      {
        who: 'B',
        en: 'Sometimes. I come back home at nine.',
        fr: 'Parfois. Je rentre à neuf heures.',
      },
      {
        who: 'A',
        en: 'You work a lot. Sit down, rest a minute!',
        fr: 'Tu travailles beaucoup. Assieds-toi, repose-toi une minute !',
      },
    ],
    speakers: { a: 'Ami', b: 'Vous' },
    tip: 'Ces verbes acceptent l’impératif naturellement : « Get up! », « Come back! ». Et « come back » ≠ « go back » : come = vers le locuteur, go = loin de lui.',
  },
  // Les 6 leçons « Verbes modaux » (src/data/modaux.ts) sont reclassées ici
  // (A2/B1) — leurs ids `m-*` sont réutilisés, donc aucun doublon de contenu.

  // ================================ B1 ==================================
  {
    id: 'g-b1-present-perfect',
    packId: 'pack-grammar',
    order: 8,
    title: 'B1 · Present perfect — l’expérience',
    durationMin: 7,
    grammarLevel: 'b1',
    goal: 'Parler de ton expérience (I have worked…) sans mélanger avec le passé simple.',
    rule: 'have/has + participe passé : I have worked here for two years. Usage : lien avec le présent (expérience, résultat). Time words : ever, never, already, since, for.',
    intro:
      '« I have three years of experience » est correct — mais un anglophone dira « I have worked in sales for three years ». Le present perfect relie le passé au présent : c’est LE temps de l’entretien d’embauche.',
    vocab: [
      { en: 'have worked', fr: 'ai travaillé (expérience)' },
      { en: 'have seen', fr: 'ai vu' },
      { en: 'have been', fr: 'ai été, suis allé' },
      {
        en: 'ever',
        fr: 'déjà (question)',
        example: 'Have you ever been to Accra?',
        exampleFr: 'Êtes-vous déjà allé à Accra ?',
      },
      {
        en: 'never',
        fr: 'jamais',
        example: 'I’ve never driven a truck.',
        exampleFr: 'Je n’ai jamais conduit de camion.',
      },
      {
        en: 'for',
        fr: 'pendant (durée)',
        example: 'for three years',
        exampleFr: 'pendant trois ans',
      },
      {
        en: 'since',
        fr: 'depuis (point de départ)',
        example: 'since 2020',
        exampleFr: 'depuis 2020',
      },
    ],
    phrases: [
      {
        en: 'I have worked in sales for three years.',
        fr: 'Je travaille dans la vente depuis trois ans.',
      },
      {
        en: 'Have you ever worked with foreigners?',
        fr: 'Avez-vous déjà travaillé avec des étrangers ?',
      },
      {
        en: 'I’ve never had a problem with a client.',
        fr: 'Je n’ai jamais eu de problème avec un client.',
      },
      { en: 'She has been with us since January.', fr: 'Elle est avec nous depuis janvier.' },
      { en: 'We have already sent the invoice.', fr: 'Nous avons déjà envoyé la facture.' },
    ],
    dialogue: [
      { who: 'A', en: 'Tell me about your experience.', fr: 'Parlez-moi de votre expérience.' },
      {
        who: 'B',
        en: 'I have worked in a hotel for four years. I have never been late.',
        fr: 'Je travaille dans un hôtel depuis quatre ans. Je n’ai jamais été en retard.',
      },
      { who: 'A', en: 'Have you ever managed a team?', fr: 'Avez-vous déjà géré une équipe ?' },
      {
        who: 'B',
        en: 'Yes, I have. Two people, last year.',
        fr: 'Oui. Deux personnes, l’an dernier.',
      },
      {
        who: 'A',
        en: 'Good. You have the experience we need.',
        fr: 'Bien. Vous avez l’expérience qu’il nous faut.',
      },
    ],
    speakers: { a: 'Recruteur', b: 'Vous' },
    tip: 'Avec « for/since » et une durée jusqu’à maintenant → present perfect. Avec une date finie (yesterday, in 2020) → past simple : « I started in 2020 ».',
  },
  {
    id: 'g-b1-conditionals',
    packId: 'pack-grammar',
    order: 9,
    title: 'B1 · Conditionnels 0 et 1 — if… then',
    durationMin: 7,
    grammarLevel: 'b1',
    goal: 'Construire « si… alors » pour négocier, promettre et prévenir.',
    rule: 'Conditionnel 0 (vérité générale) : If you heat ice, it melts. Conditionnel 1 (réel futur) : If it rains, I WILL stay home. Pas de will dans le if !',
    intro:
      'La négociation est pleine de « si » : « If you take two, I give you a discount ». Le conditionnel 1 est la structure d’or du commerce. Erreur classique : mettre « will » dans la partie « if » — jamais.',
    vocab: [
      { en: 'if', fr: 'si', example: 'If you pay now…', exampleFr: 'Si vous payez maintenant…' },
      {
        en: 'discount',
        fr: 'réduction',
        example: 'If you take two, I give a discount.',
        exampleFr: 'Si vous en prenez deux, je fais une réduction.',
      },
      {
        en: 'deliver',
        fr: 'livrer',
        example: 'If we deliver today…',
        exampleFr: 'Si nous livrons aujourd’hui…',
      },
      {
        en: 'rain',
        fr: 'pleuvoir',
        example: 'If it rains, we wait.',
        exampleFr: 'S’il pleut, on attend.',
      },
      {
        en: 'agree',
        fr: 'être d’accord',
        example: 'If you agree, we sign.',
        exampleFr: 'Si vous êtes d’accord, on signe.',
      },
      {
        en: 'in case',
        fr: 'au cas où',
        example: 'Take an umbrella in case it rains.',
        exampleFr: 'Prends un parapluie au cas où il pleuvrait.',
      },
    ],
    phrases: [
      {
        en: 'If you pay now, I give you a discount.',
        fr: 'Si vous payez maintenant, je vous fais une réduction.',
      },
      {
        en: 'If the client agrees, we sign the contract.',
        fr: 'Si le client est d’accord, on signe le contrat.',
      },
      {
        en: 'If it rains, we won’t deliver today.',
        fr: 'S’il pleut, nous ne livrerons pas aujourd’hui.',
      },
      { en: 'Call me if you have a problem.', fr: 'Appelle-moi si tu as un problème.' },
      {
        en: 'If you wait until Friday, the price changes.',
        fr: 'Si vous attendez vendredi, le prix change.',
      },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Ten thousand for the whole order?',
        fr: 'Dix mille pour toute la commande ?',
      },
      {
        who: 'B',
        en: 'If you pay now, I give you a discount: nine thousand.',
        fr: 'Si vous payez maintenant, je vous fais une réduction : neuf mille.',
      },
      { who: 'A', en: 'And if I pay next week?', fr: 'Et si je paie la semaine prochaine ?' },
      {
        who: 'B',
        en: 'If you pay next week, the price stays ten thousand.',
        fr: 'Si vous payez la semaine prochaine, le prix reste dix mille.',
      },
      { who: 'A', en: 'Then I pay now. Deal.', fr: 'Alors je paie maintenant. Marché conclu.' },
    ],
    speakers: { a: 'Client', b: 'Vous (vendeur)' },
    tip: 'Structure : If + présent, will/futur. « If you pay now, I WILL give… » — le « will » va dans la conséquence, jamais dans le « if ».',
  },
  {
    id: 'g-b1-phrasal-pro',
    packId: 'pack-grammar',
    order: 10,
    title: 'B1 · Phrasal verbs du travail',
    durationMin: 6,
    grammarLevel: 'b1',
    goal: 'Maîtriser les verbes à particule que l’entourage professionnel attend.',
    rule: 'Phrasal verbs pro à connaître : call back (rappeler), fill in (remplir), put off (reporter), hand in (rendre), turn up (arriver), deal with (gérer).',
    intro:
      'Dans un bureau, un hôtel ou un centre d’appels, ces verbes reviennent sans arrêt. « Please fill in this form », « He didn’t turn up », « We’ll put off the meeting » — impossible de travailler sans eux.',
    vocab: [
      {
        en: 'call back',
        fr: 'rappeler (téléphone)',
        example: 'I’ll call you back.',
        exampleFr: 'Je vous rappelle.',
      },
      {
        en: 'fill in',
        fr: 'remplir (formulaire)',
        example: 'Fill in this form, please.',
        exampleFr: 'Remplissez ce formulaire, s’il vous plaît.',
      },
      {
        en: 'put off',
        fr: 'reporter',
        example: 'They put off the meeting.',
        exampleFr: 'Ils ont reporté la réunion.',
      },
      {
        en: 'hand in',
        fr: 'rendre, remettre',
        example: 'Hand in the report today.',
        exampleFr: 'Rendez le rapport aujourd’hui.',
      },
      {
        en: 'turn up',
        fr: 'arriver (se pointer)',
        example: 'He didn’t turn up.',
        exampleFr: 'Il n’est pas venu.',
      },
      {
        en: 'deal with',
        fr: 'gérer, s’occuper de',
        example: 'I’ll deal with it.',
        exampleFr: 'Je m’en occupe.',
      },
    ],
    phrases: [
      { en: 'I’ll call you back as soon as possible.', fr: 'Je vous rappelle dès que possible.' },
      {
        en: 'Please fill in this form and sign at the bottom.',
        fr: 'Remplissez ce formulaire et signez en bas.',
      },
      { en: 'The meeting is put off until Monday.', fr: 'La réunion est reportée à lundi.' },
      { en: 'Hand in your report before Friday.', fr: 'Rendez votre rapport avant vendredi.' },
      {
        en: 'Don’t worry, I’ll deal with the client.',
        fr: 'Ne vous inquiétez pas, je m’occupe du client.',
      },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'The manager isn’t here. He didn’t turn up this morning.',
        fr: 'Le gérant n’est pas là. Il n’est pas venu ce matin.',
      },
      { who: 'B', en: 'Really? Is the meeting put off?', fr: 'Ah bon ? La réunion est reportée ?' },
      {
        who: 'A',
        en: 'Yes, until Monday. Please fill in this form for the visit.',
        fr: 'Oui, jusqu’à lundi. Remplissez ce formulaire pour la visite.',
      },
      {
        who: 'B',
        en: 'Sure. Can you ask him to call me back?',
        fr: 'Bien sûr. Pouvez-vous lui demander de me rappeler ?',
      },
      { who: 'A', en: 'Of course. I’ll deal with it.', fr: 'Bien sûr. Je m’en occupe.' },
    ],
    speakers: { a: 'Vous (accueil)', b: 'Visiteur' },
    tip: 'Ces verbes sont séparables quand il y a un pronom : « call HIM back », « fill IT in » — jamais « call back him ».',
  },

  // ================================ B2 ==================================
  {
    id: 'g-b2-cond-2',
    packId: 'pack-grammar',
    order: 11,
    title: 'B2 · Conditionnel 2 — l’hypothèse',
    durationMin: 7,
    grammarLevel: 'b2',
    goal: 'Exprimer l’hypothèse irréelle ou le rêve (If I had…, I would…).',
    rule: 'If + past simple, would + verbe nu : If I had a car, I would drive you. « were » pour toutes les personnes à l’écrit soigné : If I were you…',
    intro:
      '« If I were you, I would accept » : le conditionnel 2 parle de l’irréel du présent — le rêve, le conseil décalé, la négociation imaginative. Le « passé » ici n’est pas un temps passé : c’est le mode hypothétique.',
    vocab: [
      {
        en: 'would',
        fr: '…rais (conditionnel)',
        example: 'I would accept.',
        exampleFr: 'J’accepterais.',
      },
      {
        en: 'if I were you',
        fr: 'si j’étais toi',
        example: 'If I were you, I’d wait.',
        exampleFr: 'À ta place, j’attendrais.',
      },
      {
        en: 'afford',
        fr: 'se permettre (acheter)',
        example: 'I would buy it if I could afford it.',
        exampleFr: 'Je l’achèterais si je pouvais me le permettre.',
      },
      {
        en: 'instead',
        fr: 'à la place',
        example: 'I would take a taxi instead.',
        exampleFr: 'Je prendrais un taxi à la place.',
      },
      {
        en: 'dream',
        fr: 'rêve',
        example: 'My dream: I would open a school.',
        exampleFr: 'Mon rêve : j’ouvrirais une école.',
      },
      {
        en: 'advice',
        fr: 'conseil',
        example: 'That’s my advice.',
        exampleFr: 'C’est mon conseil.',
      },
    ],
    phrases: [
      {
        en: 'If I had more time, I would learn Spanish too.',
        fr: 'Si j’avais plus de temps, j’apprendrais aussi l’espagnol.',
      },
      { en: 'If I were you, I would accept the offer.', fr: 'À ta place, j’accepterais l’offre.' },
      {
        en: 'I would buy a car if I could afford it.',
        fr: 'J’achèterais une voiture si je pouvais me le permettre.',
      },
      {
        en: 'If we opened a branch in Dakar, we would sell more.',
        fr: 'Si on ouvrait une succursale à Dakar, on vendrait plus.',
      },
      { en: 'What would you do in my place?', fr: 'Que ferais-tu à ma place ?' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'If you were the manager, what would you change?',
        fr: 'Si tu étais le gérant, que changerais-tu ?',
      },
      {
        who: 'B',
        en: 'I would open earlier. And I would hire two people.',
        fr: 'J’ouvrirais plus tôt. Et j’embaucherais deux personnes.',
      },
      { who: 'A', en: 'We don’t have the budget.', fr: 'On n’a pas le budget.' },
      {
        who: 'B',
        en: 'If we had more clients, we would have the budget.',
        fr: 'Si on avait plus de clients, on aurait le budget.',
      },
      {
        who: 'A',
        en: 'True. Let’s talk about it next month.',
        fr: 'C’est vrai. On en parle le mois prochain.',
      },
    ],
    speakers: { a: 'Vous', b: 'Collègue' },
    tip: '« If I were you » (et non « was ») est la formule de conseil la plus utilisée de l’anglais parlé. À l’oral, « I would » se contracte en « I’d ».',
  },
  {
    id: 'g-b2-registers',
    packId: 'pack-grammar',
    order: 12,
    title: 'B2 · Registres — direct, neutre, formel',
    durationMin: 7,
    grammarLevel: 'b2',
    goal: 'Doser la politesse : dire la même chose de trois façons selon l’interlocuteur.',
    rule: 'Direct : Give me the bill. Neutre : Can I have the bill? Formel : Could I possibly have the bill? Plus la demande est longue, plus elle est polie.',
    intro:
      'Un anglophone juge ta politesse à la LONGUEUR de ta demande. « Give me water » à un client = agressif. La même idée, dosée : « Could I have some water, please? ». Ce niveau te fait passer de « correct » à « professionnel ».',
    vocab: [
      { en: 'Could I possibly…?', fr: 'Pourrais-je éventuellement…? (très formel)' },
      {
        en: 'I was wondering if…',
        fr: 'Je me demandais si… (formule douce)',
        example: 'I was wondering if you could help.',
        exampleFr: 'Je me demandais si vous pouviez aider.',
      },
      {
        en: 'Would you mind + -ing',
        fr: 'Cela vous dérangerait-il de…',
        example: 'Would you mind waiting?',
        exampleFr: 'Cela vous dérangerait-il d’attendre ?',
      },
      {
        en: 'I’m afraid…',
        fr: 'J’ai bien peur que… (refus doux)',
        example: 'I’m afraid not.',
        exampleFr: 'J’ai bien peur que non.',
      },
      {
        en: 'unfortunately',
        fr: 'malheureusement',
        example: 'Unfortunately, we’re full.',
        exampleFr: 'Malheureusement, nous sommes complets.',
      },
      {
        en: 'appropriate',
        fr: 'approprié',
        example: 'It’s not appropriate here.',
        exampleFr: 'Ce n’est pas approprié ici.',
      },
    ],
    phrases: [
      {
        en: 'Give me the menu. → Could I see the menu, please?',
        fr: 'Direct → poli : la même demande, deux tonalités.',
      },
      {
        en: 'Would you mind waiting a moment?',
        fr: 'Cela vous dérangerait-il d’attendre un instant ?',
      },
      {
        en: 'I’m afraid the room is not available tonight.',
        fr: 'J’ai bien peur que la chambre ne soit pas disponible ce soir.',
      },
      {
        en: 'I was wondering if you could help me.',
        fr: 'Je me demandais si vous pouviez m’aider.',
      },
      {
        en: 'Unfortunately, we can’t make it today.',
        fr: 'Malheureusement, nous ne pourrons pas le faire aujourd’hui.',
      },
    ],
    dialogue: [
      { who: 'A', en: 'Give me a room for tonight.', fr: 'Donnez-moi une chambre pour ce soir.' },
      {
        who: 'B',
        en: 'Certainly, sir. … I’m afraid we’re fully booked.',
        fr: 'Certainement, monsieur. … J’ai bien peur que nous soyons complets.',
      },
      {
        who: 'A',
        en: 'What?! That’s not good service.',
        fr: 'Quoi ?! Ce n’est pas un bon service.',
      },
      {
        who: 'B',
        en: 'Would you mind trying the hotel next door? I can call them.',
        fr: 'Cela vous dérangerait-il d’essayer l’hôtel voisin ? Je peux les appeler.',
      },
      { who: 'A', en: '… Yes. That would help. Thank you.', fr: '… Oui. Ça m’aiderait. Merci.' },
    ],
    speakers: { a: 'Client pressé', b: 'Vous (réception)' },
    tip: 'Refuser doucement : « I’m afraid… » + « Would you mind…? » pour la solution. La longueur de la phrase EST la politesse en anglais.',
  },
];

// ---------------------------------------------------------------------------
// Assemblage : leçons reclassées (modaux) + nouvelles, niveaux, pack
// ---------------------------------------------------------------------------

/**
 * Les 6 leçons « Verbes modaux » reclassées gardent leurs identifiants `m-*`
 * (même page /lesson/:id, même quiz) : capacité/obligation pratique en A2,
 * nuance (interdiction, conseil, probabilité) en B1.
 */
export const MODAUX_A2_IDS = ['m-can', 'm-could', 'm-have-to'];
export const MODAUX_B1_IDS = ['m-must', 'm-should', 'm-may-might'];

/** Ordre des modaux reclassés dans le parcours (après les 14 leçons nouvelles). */
const MODAUX_ORDER: Record<string, number> = {
  'm-can': 13,
  'm-could': 14,
  'm-have-to': 15,
  'm-must': 16,
  'm-should': 17,
  'm-may-might': 18,
};

export const GRAMMAR_LEVELS: GrammarLevel[] = [
  {
    id: 'a1',
    title: 'A1 · Fondations',
    subtitle: 'BE, questions, pluriels, impératif — la mécanique de base',
    lessonIds: ['g-a1-be', 'g-a1-questions', 'g-a1-plurals', 'g-a1-imperative'],
  },
  {
    id: 'a2',
    title: 'A2 · Passé, futur et modaux',
    subtitle: 'Raconter hier et demain, modaux essentiels, phrasal verbs du quotidien',
    lessonIds: ['g-a2-past-simple', 'g-a2-future', 'g-a2-phrasal-daily', ...MODAUX_A2_IDS],
  },
  {
    id: 'b1',
    title: 'B1 · Travail et nuance',
    subtitle: 'Present perfect, conditionnels, phrasal verbs pro',
    lessonIds: [...MODAUX_B1_IDS, 'g-b1-present-perfect', 'g-b1-conditionals', 'g-b1-phrasal-pro'],
  },
  {
    id: 'b2',
    title: 'B2 · Précision',
    subtitle: 'Hypothèse, registres — vers l’autonomie',
    lessonIds: ['g-b2-cond-2', 'g-b2-registers'],
  },
];

/** Toutes les leçons de grammaire (modaux reclassés + nouvelles), ordre du parcours. */
export const GRAMMAR_LESSONS: Lesson[] = [
  ...GRAMMAR_NEW_LESSONS,
  // Leçons modaux existantes reclassées dans A2 (champ grammarLevel ajouté).
  ...MODAUX_LESSONS.map((l) => ({
    ...l,
    packId: 'pack-grammar',
    order: MODAUX_ORDER[l.id] ?? 99,
    grammarLevel: (MODAUX_B1_IDS.includes(l.id) ? 'b1' : 'a2') as 'a2' | 'b1',
    rule:
      l.rule ??
      (l.id === 'm-can'
        ? 'can = capacité/permission : invariable, verbe nu après.'
        : l.id === 'm-could'
          ? 'could = demande polie ou capacité passée.'
          : l.id === 'm-must'
            ? 'must = obligation forte ; mustn’t = interdiction.'
            : l.id === 'm-have-to'
              ? 'have to = obligation extérieure ; se conjugue avec do.'
              : l.id === 'm-should'
                ? 'should = conseil ; shouldn’t = conseil d’éviter.'
                : 'may/might = probabilité ; may plus probable que might.'),
  })),
];

/** Pack grammaire (virtuel : présenté dans l'onglet Grammaire, pas dans Packs). */
export const GRAMMAR_PACK: Pack = {
  ...MODAUX_PACK,
  id: 'pack-grammar',
  title: 'Grammaire progressive',
  subtitle: 'A1 → B2 : la règle derrière ce que tu pratiques déjà',
  section: 'grammar',
  color: '#6d28d9',
  lessonIds: GRAMMAR_LESSONS.map((l) => l.id),
};

/** Couleur d'un niveau (pour l'UI). */
export function levelColor(id: GrammarLevel['id']): string {
  return LEVEL_COLORS[id];
}
