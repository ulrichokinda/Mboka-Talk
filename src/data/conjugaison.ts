// Module conjugaison anglaise (fiche §9) : 8 temps utiles A1→B2, exemples
// contextualisés repris des situations de l'app (§9.2), verbes irréguliers du
// corpus existant. Consultation + entraînement ; chaque fiche renvoie vers sa
// leçon-mère de la grammaire progressive (§5.2) et inversement.

import type { ConjugTense, ConjugQuizItem, ConjugTransform, IrregularVerb } from '../types';

export const CONJUGATION_TENSES: ConjugTense[] = [
  {
    id: 'pres-simple',
    title: 'Présent simple',
    priority: 3,
    level: 'a1',
    lessonId: 'g-a1-be',
    rule: 'Verbe nu (I/you/we/they) + -s à la 3e personne (he/she/it) : habitude, fait stable, horaire.',
    exception: 'Négatif et question avec do/does — jamais les deux -s : « Does she works? » est faux.',
    usage: 'Routines, prix, disponibilité : « The shop opens at eight. »',
    table: {
      forms: [
        { en: 'I work', fr: 'je travaille' },
        { en: 'You work', fr: 'tu travailles' },
        { en: 'He/She works', short: "He's working", fr: 'il/elle travaille' },
        { en: 'We work', fr: 'nous travaillons' },
        { en: 'They work', fr: 'ils travaillent' },
      ],
      negative: {
        rule: 'do not (don’t) / does not (doesn’t) + verbe nu',
        examples: ['I don’t work here.', 'She doesn’t take cards.'],
      },
      question: {
        rule: 'Do/Does + sujet + verbe nu ?',
        examples: ['Do you take mobile money?', 'Does the shop open on Sunday?'],
      },
    },
    examples: [
      { en: 'The shop opens at eight.', fr: 'La boutique ouvre à huit heures.', source: 'Quotidien (tronc)' },
      { en: 'She takes mobile money.', fr: 'Elle accepte le mobile money.', source: 'Vente' },
      { en: 'The fare to the airport is 4,500 francs.', fr: 'La course pour l’aéroport est de 4 500 francs.', source: 'Chauffeur' },
    ],
    srsFront: 'Présent simple : quand l’utilise-t-on ?',
    srsBack: 'Habitude, fait stable, horaire. Verbe + -s à la 3e personne (he works), négation/question avec do/does.',
  },
  {
    id: 'pres-cont',
    title: 'Présent continu',
    priority: 3,
    level: 'a1',
    rule: 'be (conjugué) + verbe-ing : action en cours au moment où l’on parle.',
    exception: 'Les verbes d’état (know, want, like, need) refusent normalement la forme -ing : « I want », pas « I am wanting ».',
    usage: '« I’m coming » — dire ce qui se passe maintenant.',
    table: {
      forms: [
        { en: 'I am working', short: "I'm working", fr: 'je suis en train de travailler' },
        { en: 'You are working', short: "You're working", fr: 'tu es en train de travailler' },
        { en: 'He/She is working', short: "He's working", fr: 'il/elle est en train de travailler' },
        { en: 'We are working', short: "We're working", fr: 'nous sommes en train de travailler' },
        { en: 'They are working', short: "They're working", fr: 'ils sont en train de travailler' },
      ],
      negative: {
        rule: 'be + not + -ing (I’m not, he isn’t)',
        examples: ['I’m not coming, sorry.', 'The technician isn’t answering.'],
      },
      question: {
        rule: 'Be + sujet + -ing ?',
        examples: ['Are you coming now?', 'Is the client waiting?'],
      },
    },
    examples: [
      { en: 'I’m coming in ten minutes.', fr: 'J’arrive dans dix minutes.', source: 'Chauffeur (dialogue §6.1)' },
      { en: 'The couple is taking photos near the fountain.', fr: 'Le couple prend des photos près de la fontaine.', source: 'Guide' },
      { en: 'We’re waiting for the boarding call.', fr: 'Nous attendons l’appel d’embarquement.', source: 'Aéroport' },
    ],
    srsFront: 'Présent continu : quelle structure ?',
    srsBack: 'be + verbe-ing (I’m working). Action en cours maintenant. Verbes d’état (know, want) sans -ing.',
  },
  {
    id: 'past-simple',
    title: 'Passé simple',
    priority: 3,
    level: 'a2',
    lessonId: 'g-a2-past-simple',
    rule: 'Verbe + -ed (réguliers) ou 2e colonne (irréguliers) : action finie et datée.',
    exception: 'Le verbe est déjà au passé, donc pas de did + passé : « Did she paid? » est faux → « Did she pay? ».',
    usage: 'Raconter un incident, un paiement, une visite passée.',
    table: {
      forms: [
        { en: 'I worked', fr: 'j’ai travaillé' },
        { en: 'You worked', fr: 'tu as travaillé' },
        { en: 'He/She worked', fr: 'il/elle a travaillé' },
        { en: 'We worked', fr: 'nous avons travaillé' },
        { en: 'They worked', fr: 'ils ont travaillé' },
      ],
      negative: {
        rule: 'did not (didn’t) + verbe nu',
        examples: ['The payment didn’t go through.', 'I didn’t see the client.'],
      },
      question: {
        rule: 'Did + sujet + verbe nu ?',
        examples: ['Did you receive my payment?', 'When did the flight land?'],
      },
    },
    examples: [
      { en: 'The client paid by mobile money yesterday.', fr: 'Le client a payé par mobile money hier.', source: 'Vente' },
      { en: 'I received the payment this morning.', fr: 'J’ai reçu le paiement ce matin.', source: 'Chauffeur' },
      { en: 'My line was cut this morning without any warning.', fr: 'Ma ligne a été coupée ce matin sans prévenir.', source: 'Centre d’appels (dialogue §6.1)' },
    ],
    srsFront: 'Passé simple : marqueur de temps + structure',
    srsBack: 'Action finie et datée (yesterday, last week). Verbe -ed / irrégulier ; question/négation avec did + verbe nu.',
  },
  {
    id: 'past-cont',
    title: 'Passé continu',
    priority: 2,
    level: 'a2',
    rule: 'was/were + verbe-ing : action en cours dans le passé, souvent interrompue.',
    exception: 'Se combine avec le passé simple : « I was leaving when he called. » — fond (continu) + événement (simple).',
    usage: 'Donner le contexte d’un incident : « I was waiting for the client. »',
    table: {
      forms: [
        { en: 'I was working', fr: 'je travaillais' },
        { en: 'You were working', fr: 'tu travaillais' },
        { en: 'He/She was working', fr: 'il/elle travaillait' },
        { en: 'We were working', fr: 'nous travaillions' },
        { en: 'They were working', fr: 'ils travaillaient' },
      ],
      negative: {
        rule: 'was/were + not + -ing (wasn’t, weren’t)',
        examples: ['I wasn’t driving fast.', 'We weren’t waiting outside.'],
      },
      question: {
        rule: 'Was/Were + sujet + -ing ?',
        examples: ['Were you waiting long?', 'Was he using his phone?'],
      },
    },
    examples: [
      { en: 'I was waiting at exit B when you called.', fr: 'J’attendais à la sortie B quand tu as appelé.', source: 'Chauffeur' },
      { en: 'The guest was sleeping when the power went off.', fr: 'Le client dormait quand le courant est parti.', source: 'Hôtellerie' },
    ],
    srsFront: 'Passé continu : à quoi sert-il ?',
    srsBack: 'was/were + -ing : action en cours dans le passé, souvent interrompue par un passé simple.',
  },
  {
    id: 'present-perfect',
    title: 'Present perfect',
    priority: 3,
    level: 'b1',
    lessonId: 'g-b1-present-perfect',
    rule: 'have/has + participe passé (3e colonne) : lien entre le passé et maintenant — résultat, expérience, nouvelle.',
    exception: 'Avec un moment daté (yesterday, in 2020), on repasse au passé simple : « I have paid yesterday » est faux.',
    usage: '« Have you received…? » — vérifier un résultat actuel.',
    table: {
      forms: [
        { en: 'I have worked', short: "I've worked", fr: 'j’ai travaillé (résultat actuel)' },
        { en: 'You have worked', short: "You've worked", fr: 'tu as travaillé' },
        { en: 'He/She has worked', short: "He's worked", fr: 'il/elle a travaillé' },
        { en: 'We have worked', short: "We've worked", fr: 'nous avons travaillé' },
        { en: 'They have worked', short: "They've worked", fr: 'ils ont travaillé' },
      ],
      negative: {
        rule: 'have/has + not + participe (haven’t, hasn’t)',
        examples: ['I haven’t received the file.', 'The technician hasn’t arrived yet.'],
      },
      question: {
        rule: 'Have/Has + sujet + participe ?',
        examples: ['Have you received my payment?', 'Has the room been cleaned?'],
      },
    },
    examples: [
      { en: 'Have you received my payment?', fr: 'Avez-vous reçu mon paiement ?', source: 'Centre d’appels' },
      { en: 'I’ve confirmed the order of 200 pieces.', fr: 'J’ai confirmé la commande de 200 pièces.', source: 'Vente (WhatsApp §6.2)' },
      { en: 'The problem is fixed — your line has been restored.', fr: 'Le problème est réglé — votre ligne a été rétablie.', source: 'Centre d’appels' },
    ],
    srsFront: 'Present perfect : structure et emploi',
    srsBack: 'have/has + participe passé. Résultat actuel, expérience, nouvelle. Moment daté → passé simple.',
  },
  {
    id: 'future',
    title: 'Futur — will et going to',
    priority: 3,
    level: 'a2',
    lessonId: 'g-a2-future',
    rule: 'will + verbe nu = décision/promesse sur le moment ; be going to + verbe nu = projet déjà prévu.',
    exception: 'Après will/going to, verbe nu : « I’ll to call » est faux. Négatif : won’t.',
    usage: 'Délais, promesses, livraisons : « I’ll send you the price list. »',
    table: {
      forms: [
        { en: 'I will work', short: "I'll work", fr: 'je travaillerai' },
        { en: 'You will work', short: "You'll work", fr: 'tu travailleras' },
        { en: 'He/She will work', short: "He'll work", fr: 'il/elle travaillera' },
        { en: 'We will work', short: "We'll work", fr: 'nous travaillerons' },
        { en: 'They will work', short: "They'll work", fr: 'ils travailleront' },
      ],
      negative: {
        rule: 'will not (won’t) + verbe nu',
        examples: ['I won’t be late.', 'The shop won’t open before Monday.'],
      },
      question: {
        rule: 'Will + sujet + verbe nu ?',
        examples: ['Will you be there at six?', 'Will the delivery arrive tomorrow?'],
      },
    },
    examples: [
      { en: 'I’ll send you the price list by WhatsApp.', fr: 'Je vous envoie la liste de prix par WhatsApp.', source: 'Vente (dialogue §6.1)' },
      { en: 'The taxi will be at the entrance at 8:15.', fr: 'Le taxi sera à l’entrée à 8 h 15.', source: 'Hôtellerie' },
      { en: 'We’re going to open a second shop.', fr: 'On va ouvrir une deuxième boutique.', source: 'Quotidien' },
    ],
    srsFront: 'Futur : will ou going to ?',
    srsBack: 'will = décision/promesse sur le moment (I’ll call). going to = projet déjà prévu (I’m going to open a shop).',
  },
  {
    id: 'cond-0-1',
    title: 'Conditionnels 0 et 1 — if… then',
    priority: 3,
    level: 'b1',
    lessonId: 'g-b1-conditionals',
    rule: 'Conditionnel 0 (vérité générale) : If + présent, présent. Conditionnel 1 (réel futur) : If + présent, will.',
    exception: 'Jamais de will dans la partie if : « If it will rain » est faux → « If it rains, I will stay. »',
    usage: 'La structure d’or du commerce : « If you take two, I give you a discount. »',
    table: {
      forms: [
        { en: 'If you heat ice, it melts.', fr: 'Si tu chauffes la glace, elle fond. (type 0)' },
        { en: 'If you pay now, I will give a discount.', fr: 'Si tu paies maintenant, je fais une remise. (type 1)' },
        { en: 'If the client comes, I call you.', short: 'If the client comes, I’ll call you.', fr: 'Si le client vient, je t’appelle. (type 1 contracté)' },
        { en: 'If we leave now, we will catch the flight.', fr: 'Si on part maintenant, on attrape le vol. (type 1)' },
        { en: 'If he doesn’t confirm, the order is cancelled.', fr: 'S’il ne confirme pas, la commande est annulée. (type 0/1)' },
      ],
      negative: {
        rule: 'if + don’t/doesn’t, ou will not dans la conséquence',
        examples: ['If you don’t pay, we don’t deliver.', 'If it rains, we won’t go out.'],
      },
      question: {
        rule: 'Question dans la conséquence : Will… if… ?',
        examples: ['Will you come if I pay the taxi?', 'What happens if the flight is late?'],
      },
    },
    examples: [
      { en: 'If you take two, I give you a discount.', fr: 'Si tu en prends deux, je te fais une remise.', source: 'Négociation (règle §5.2)' },
      { en: 'If you pay now, delivery is free.', fr: 'Si vous payez maintenant, la livraison est gratuite.', source: 'Vente' },
    ],
    srsFront: 'Conditionnel 1 : où va le will ?',
    srsBack: 'Jamais dans le if ! If + présent, will + verbe nu : « If you pay now, I will give a discount. »',
  },
  {
    id: 'cond-2',
    title: 'Conditionnel 2 — l’hypothèse',
    priority: 2,
    level: 'b2',
    lessonId: 'g-b2-cond-2',
    rule: 'If + passé simple, would + verbe nu : hypothèse irréelle ou très improbable (ou simplement polie).',
    exception: 'Au conditionnel 2, be devient were à toutes les personnes : « If I were you… ».',
    usage: 'Proposer poliment : « I would take the suite if it were cheaper. »',
    table: {
      forms: [
        { en: 'If I had time, I would visit the museum.', short: "…I'd visit the museum.", fr: 'Si j’avais le temps, je visiterais le musée.' },
        { en: 'If I were you, I would take the offer.', short: 'If I were you, I’d take the offer.', fr: 'À ta place, j’accepterais l’offre.' },
        { en: 'If the price were lower, we would buy 200 pieces.', fr: 'Si le prix était plus bas, nous achèterions 200 pièces.' },
        { en: 'We would stay longer if the hotel had a pool.', fr: 'Nous resterions plus longtemps si l’hôtel avait une piscine.' },
        { en: 'She would help if you asked politely.', fr: 'Elle aiderait si tu demandais poliment.' },
      ],
      negative: {
        rule: 'would not (wouldn’t) + verbe nu',
        examples: ['I wouldn’t accept that price.', 'If we left late, we wouldn’t catch the flight.'],
      },
      question: {
        rule: 'Would + sujet + verbe nu if… ?',
        examples: ['Would you come if I paid the ticket?', 'What would you do if the client refuses?'],
      },
    },
    examples: [
      { en: 'I would take the suite if it were cheaper.', fr: 'Je prendrais la suite si elle était moins chère.', source: 'Hôtellerie' },
      { en: 'Would you lower the price if I took both?', fr: 'Baisseries-tu le prix si je prenais les deux ?', source: 'Vente (négociation)' },
    ],
    srsFront: 'Conditionnel 2 : structure + forme de be',
    srsBack: 'If + passé simple, would + verbe nu. be → were à toutes les personnes : « If I were you… »',
  },
];

export const CONJ_TENSE_BY_ID: Record<string, ConjugTense> = Object.fromEntries(
  CONJUGATION_TENSES.map((t) => [t.id, t]),
);

/** Les 20 verbes irréguliers les plus fréquents du corpus de l'app (§9.1). */
export const IRREGULAR_VERBS: IrregularVerb[] = [
  { base: 'be', past: 'was/were', participle: 'been', fr: 'être', source: 'Partout' },
  { base: 'have', past: 'had', participle: 'had', fr: 'avoir', source: 'Partout' },
  { base: 'do', past: 'did', participle: 'done', fr: 'faire', source: 'Partout' },
  { base: 'go', past: 'went', participle: 'gone', fr: 'aller', source: 'Tronc, aéroport' },
  { base: 'come', past: 'came', participle: 'come', fr: 'venir', source: 'Chauffeur, accueil' },
  { base: 'get', past: 'got', participle: 'got', fr: 'obtenir, recevoir', source: 'Quotidien, vente' },
  { base: 'make', past: 'made', participle: 'made', fr: 'fabriquer, faire', source: 'Vente' },
  { base: 'take', past: 'took', participle: 'taken', fr: 'prendre', source: 'Vente, aéroport' },
  { base: 'pay', past: 'paid', participle: 'paid', fr: 'payer', source: 'Vente, chauffeur' },
  { base: 'send', past: 'sent', participle: 'sent', fr: 'envoyer', source: 'Vente (WhatsApp)' },
  { base: 'receive', past: 'received', participle: 'received', fr: 'recevoir', source: 'Centre d’appels' },
  { base: 'call', past: 'called', participle: 'called', fr: 'appeler', source: 'Centre d’appels' },
  { base: 'give', past: 'gave', participle: 'given', fr: 'donner', source: 'Vente, accueil' },
  { base: 'know', past: 'knew', participle: 'known', fr: 'savoir, connaître', source: 'Quotidien' },
  { base: 'see', past: 'saw', participle: 'seen', fr: 'voir', source: 'Guide, sécurité' },
  { base: 'say', past: 'said', participle: 'said', fr: 'dire', source: 'Partout' },
  { base: 'tell', past: 'told', participle: 'told', fr: 'dire à', source: 'Téléphone (tronc)' },
  { base: 'think', past: 'thought', participle: 'thought', fr: 'penser', source: 'Quotidien' },
  { base: 'leave', past: 'left', participle: 'left', fr: 'partir, laisser', source: 'Hôtellerie' },
  { base: 'bring', past: 'brought', participle: 'brought', fr: 'apporter', source: 'Guide, vente' },
];

// ---- Exercices (fiche §9.3) : QCM + transformations ----

const T = CONJ_TENSE_BY_ID;

export const CONJUGATION_QUIZ: ConjugQuizItem[] = [
  // Présent simple — distracteurs : 3e personne sans -s, do/does mal formés
  { tenseId: 'pres-simple', prompt: 'The shop ___ at eight.', options: ['open', 'opens', 'opening', 'is open at'], answer: 'opens', explain: '3e personne (the shop = it) → -s : « opens ». Habitude/horaire → présent simple.' },
  { tenseId: 'pres-simple', prompt: '___ you take mobile money?', options: ['Do', 'Does', 'Are', 'Is'], answer: 'Do', explain: 'Question au présent simple : Do + sujet + verbe nu. « You » prend Do (pas Does).' },
  { tenseId: 'pres-simple', prompt: 'She ___ cards, only cash.', options: ['don’t accept', 'doesn’t accept', 'doesn’t accepts', 'not accept'], answer: 'doesn’t accept', explain: 'Négatif 3e personne : doesn’t + verbe nu. « Doesn’t accepts » double le -s.' },
  { tenseId: 'pres-simple', prompt: 'My father ___ a taxi in Abidjan.', options: ['drive', 'drives', 'driving', 'is drive'], answer: 'drives', explain: 'He → -s au présent simple.' },
  { tenseId: 'pres-simple', prompt: 'Where ___ the client wait?', options: ['do', 'does', 'is', 'has'], answer: 'does', explain: 'the client = he/she → Does. Le verbe reste nu : « Where does he wait? ».' },
  { tenseId: 'pres-simple', prompt: 'I ___ in Cocody, my shop is in Adjamé.', options: ['lives', 'live', 'living', 'am live'], answer: 'live', explain: 'I → verbe nu au présent simple (pas de -s).' },
  { tenseId: 'pres-simple', prompt: 'He never ___ his phone during a ride.', options: ['check', 'checks', 'checking', 'is check'], answer: 'checks', explain: 'he → -s. « Never » n’empêche pas le présent simple d’habitude.' },

  // Présent continu — distracteurs : be oublié, verbe d’état en -ing
  { tenseId: 'pres-cont', prompt: 'I ___ now, I’ll be there in ten minutes.', options: ['come', 'am coming', 'comes', 'coming'], answer: 'am coming', explain: 'Action en cours → be + -ing : « I am coming » (contracté : I’m coming).' },
  { tenseId: 'pres-cont', prompt: 'The client ___ for you outside.', options: ['wait', 'waits', 'is waiting', 'waiting'], answer: 'is waiting', explain: 'be + -ing : « is waiting ». Sans « is », il manque l’auxiliaire.' },
  { tenseId: 'pres-cont', prompt: 'I ___ the price of this fabric. (besoin, état)', options: ['am wanting', 'want', 'wants', 'do wanting'], answer: 'want', explain: 'Verbe d’état (want, know, like) → pas de -ing : « I want ».' },
  { tenseId: 'pres-cont', prompt: '___ they boarding now?', options: ['Do', 'Is', 'Are', 'Have'], answer: 'Are', explain: 'be + -ing à la question : Are they boarding? (they → are).' },
  { tenseId: 'pres-cont', prompt: 'He ___ a call, call back later.', options: ['have', 'is having a', 'has', 'having'], answer: 'is having a', explain: 'Action en cours → is + -ing. (have = état prend pas -ing, mais « have a call » = action).' },

  // Passé simple — distracteurs : did + passé, -ed sur irrégulier
  { tenseId: 'past-simple', prompt: 'The client ___ by mobile money yesterday.', options: ['payed', 'paid', 'pays', 'has paid yesterday'], answer: 'paid', explain: 'Pay est irrégulier : pay → paid. « Yesterday » impose le passé simple.' },
  { tenseId: 'past-simple', prompt: '___ you receive my payment?', options: ['Did', 'Have', 'Do', 'Was'], answer: 'Did', explain: 'Did + verbe nu : « Did you receive…? ». Receive reste nu après did.' },
  { tenseId: 'past-simple', prompt: 'I ___ the payment this morning.', options: ['receive', 'received', 'receiving', 'have received this morning'], answer: 'received', explain: 'Moment daté (this morning, fini) → passé simple : received.' },
  { tenseId: 'past-simple', prompt: 'She ___ work yesterday, the shop was closed.', options: ['didn’t', 'don’t', 'doesn’t', 'not'], answer: 'didn’t', explain: 'Passé simple négatif : didn’t + verbe nu (work).' },
  { tenseId: 'past-simple', prompt: 'When ___ the flight land?', options: ['did', 'was', 'has', 'does'], answer: 'did', explain: 'Verbe d’action au passé → did + sujet + verbe nu.' },
  { tenseId: 'past-simple', prompt: 'We ___ two hundred pieces last month.', options: ['selled', 'sold', 'sell', 'have sold last month'], answer: 'sold', explain: 'Sell est irrégulier : sell → sold. « Last month » → passé simple.' },

  // Passé continu
  { tenseId: 'past-cont', prompt: 'I ___ at exit B when you called.', options: ['waited', 'was waiting', 'am waiting', 'have waited'], answer: 'was waiting', explain: 'Fond de l’action (en cours) → was + -ing. L’événement (you called) prend le passé simple.' },
  { tenseId: 'past-cont', prompt: 'The guests ___ dinner when the power went off.', options: ['had', 'were having', 'have had', 'having'], answer: 'were having', explain: 'was/were + -ing pour l’action interrompue (they → were).' },
  { tenseId: 'past-cont', prompt: '___ you waiting long when the taxi arrived?', options: ['Did', 'Have', 'Were', 'Was'], answer: 'Were', explain: 'you → were (was/were + -ing).' },

  // Present perfect — distracteurs : have + passé simple, moment daté
  { tenseId: 'present-perfect', prompt: '___ you received my payment?', options: ['Did', 'Have', 'Are', 'Do'], answer: 'Have', explain: 'have + participe passé (received) : résultat actuel — vérifier maintenant.' },
  { tenseId: 'present-perfect', prompt: 'I ___ the file yet. (pas encore)', options: ['didn’t receive', 'haven’t received', 'don’t received', 'not received'], answer: 'haven’t received', explain: 'yet signe le present perfect : haven’t + participe.' },
  { tenseId: 'present-perfect', prompt: 'She ___ to three countries in Africa.', options: ['has travelled', 'have travelled', 'travelled since', 'is travelled'], answer: 'has travelled', explain: 'Expérience sans date précise → has (she) + participe (travelled).' },
  { tenseId: 'present-perfect', prompt: 'I have paid the order ___.', options: ['yesterday', 'since yesterday', 'two days ago', 'this week'], answer: 'this week', explain: 'Present perfect = période non finie (this week). Yesterday/ago → passé simple.' },

  // Futur — distracteurs : will + to, going to mal formé
  { tenseId: 'future', prompt: 'I’ll ___ you the price list by WhatsApp.', options: ['to send', 'send', 'sending', 'sent'], answer: 'send', explain: 'will → verbe nu : « I’ll send » (jamais I’ll to send).' },
  { tenseId: 'future', prompt: 'We ___ open a second shop. (projet déjà prévu)', options: ['will', 'are going to', 'go to', 'would'], answer: 'are going to', explain: 'Projet déjà prévu → be going to : « We are going to open… ».' },
  { tenseId: 'future', prompt: 'The taxi ___ at the entrance at 8:15.', options: ['will be', 'wills be', 'is be', 'will being'], answer: 'will be', explain: 'will + be (nu). « Wills » n’existe jamais : will est invariable.' },
  { tenseId: 'future', prompt: 'Don’t worry, I ___ be late.', options: ['will not', 'won’t', 'don’t will', 'am not will'], answer: 'won’t', explain: 'Négatif de will : won’t + verbe nu (I won’t be late).' },
  { tenseId: 'future', prompt: '___ you be there at six?', options: ['Do', 'Are', 'Will', 'Have'], answer: 'Will', explain: 'Question au futur : Will + sujet + verbe nu.' },

  // Conditionnels 0-1 — distracteur principal : will dans le if
  { tenseId: 'cond-0-1', prompt: 'If you take two, I ___ you a discount.', options: ['will give', 'give', 'gave', 'would gave'], answer: 'will give', explain: 'Type 1 : If + présent, will + verbe nu → « I will give » (I’ll give).' },
  { tenseId: 'cond-0-1', prompt: 'If it ___ tomorrow, the delivery is delayed.', options: ['will rain', 'rains', 'rained', 'would rain'], answer: 'rains', explain: 'Jamais de will dans le if : If + présent simple (rains).' },
  { tenseId: 'cond-0-1', prompt: 'If you heat ice, it ___.', options: ['will melts', 'melted', 'melts', 'would melt'], answer: 'melts', explain: 'Type 0 (vérité générale) : If + présent, présent.' },
  { tenseId: 'cond-0-1', prompt: 'If he ___ confirm, the order is cancelled.', options: ['won’t', 'don’t', 'doesn’t', 'not'], answer: 'doesn’t', explain: 'Dans le if : négation au présent simple (doesn’t confirm). Pas de won’t ici.' },

  // Conditionnel 2 — distracteurs : would + passé, if I was (toléré mais were enseigné)
  { tenseId: 'cond-2', prompt: 'If I ___ you, I would take the offer.', options: ['am', 'was being', 'were', 'would be'], answer: 'were', explain: 'Conditionnel 2 : be → were à toutes les personnes (If I were you…).' },
  { tenseId: 'cond-2', prompt: 'If the price were lower, we ___ 200 pieces.', options: ['will buy', 'would buy', 'bought', 'would bought'], answer: 'would buy', explain: 'would + verbe nu dans la conséquence du conditionnel 2.' },
  { tenseId: 'cond-2', prompt: 'I would take the suite if it ___ cheaper.', options: ['is', 'will be', 'were', 'would be'], answer: 'were', explain: 'Après if au conditionnel 2 : passé simple de be = were.' },
];

export const CONJUGATION_TRANSFORMS: ConjugTransform[] = [
  // Présent simple
  { tenseId: 'pres-simple', task: 'Mets à la forme question', prompt: 'She works here.', answer: 'Does she work here?', explain: 'Does + sujet + verbe nu : work (le -s disparaît).' },
  { tenseId: 'pres-simple', task: 'Mets à la forme négative', prompt: 'He takes cards.', answer: 'He doesn’t take cards.', alt: 'He does not take cards.', explain: 'doesn’t + verbe nu (take, sans -s).' },
  { tenseId: 'pres-simple', task: 'Mets à la 3e personne (he)', prompt: 'I finish at five.', answer: 'He finishes at five.', explain: 'he → -s (et -es après un s sonore : finish → finishes).' },
  // Présent continu
  { tenseId: 'pres-cont', task: 'Mets au présent continu', prompt: 'I come now.', answer: 'I am coming now.', alt: "I'm coming now.", explain: 'be + -ing : I am coming (contracté : I’m coming).' },
  { tenseId: 'pres-cont', task: 'Mets à la forme négative', prompt: 'The technician is answering.', answer: 'The technician isn’t answering.', alt: 'The technician is not answering.', explain: 'be + not : isn’t answering.' },
  { tenseId: 'pres-cont', task: 'Mets à la forme question', prompt: 'They are waiting.', answer: 'Are they waiting?', explain: 'Inversion be/sujet : Are they waiting?' },
  // Passé simple
  { tenseId: 'past-simple', task: 'Mets au passé (le marqueur est donné)', prompt: 'The client pays cash. → hier', answer: 'The client paid cash yesterday.', explain: 'hier → passé simple ; pay devient paid (irrégulier).' },
  { tenseId: 'past-simple', task: 'Mets à la forme question', prompt: 'She received the payment.', answer: 'Did she receive the payment?', explain: 'Did + sujet + verbe nu : receive sans -ed.' },
  { tenseId: 'past-simple', task: 'Mets à la forme négative', prompt: 'The payment went through.', answer: 'The payment didn’t go through.', explain: 'didn’t + verbe nu (go, pas went).' },
  { tenseId: 'past-simple', task: 'Mets au passé', prompt: 'I send the invoice. → hier', answer: 'I sent the invoice yesterday.', explain: 'send → sent (irrégulier).' },
  // Passé continu
  { tenseId: 'past-cont', task: 'Mets au passé continu', prompt: 'I wait for the client when he arrived.', answer: 'I was waiting for the client when he arrived.', explain: 'Fond (was waiting) + événement (arrived).' },
  { tenseId: 'past-cont', task: 'Mets au passé continu (they)', prompt: 'They have dinner when I called.', answer: 'They were having dinner when I called.', explain: 'they → were + -ing.' },
  // Present perfect
  { tenseId: 'present-perfect', task: 'Mets au present perfect', prompt: 'I receive your message.', answer: 'I have received your message.', alt: "I've received your message.", explain: 'have + participe passé : received (régulier, -ed).' },
  { tenseId: 'present-perfect', task: 'Mets à la forme question', prompt: 'You have confirmed the order.', answer: 'Have you confirmed the order?', explain: 'Inversion have/sujet : Have you confirmed…?' },
  { tenseId: 'present-perfect', task: 'Choisis le bon temps : la date est finie', prompt: 'I ___ the order yesterday. (receive)', answer: 'received', explain: 'yesterday = daté, fini → passé simple, pas present perfect.' },
  { tenseId: 'present-perfect', task: 'Mets à la forme négative', prompt: 'The technician has arrived.', answer: 'The technician hasn’t arrived yet.', alt: 'The technician has not arrived.', explain: 'hasn’t + participe (arrived).' },
  // Futur
  { tenseId: 'future', task: 'Mets au futur (promesse)', prompt: 'I send the price list today.', answer: 'I will send the price list today.', alt: "I'll send the price list today.", explain: 'will + verbe nu : send (sans -s, sans to).' },
  { tenseId: 'future', task: 'Mets au futur avec going to (projet prévu)', prompt: 'We open a second shop in December. (décision prise)', answer: 'We are going to open a second shop in December.', alt: "We're going to open a second shop in December.", explain: 'Projet déjà prévu → be going to + verbe nu.' },
  { tenseId: 'future', task: 'Mets à la forme négative', prompt: 'I will be late.', answer: 'I won’t be late.', alt: 'I will not be late.', explain: 'won’t + verbe nu.' },
  { tenseId: 'future', task: 'Mets à la forme question', prompt: 'You will confirm the delivery.', answer: 'Will you confirm the delivery?', explain: 'Will + sujet + verbe nu ?' },
  // Conditionnels
  { tenseId: 'cond-0-1', task: 'Complète le conditionnel 1 (la remise suit le paiement)', prompt: 'If you pay now, I ___ (give) a discount.', answer: 'will give', alt: "I'll give a discount|will give a discount", explain: 'Type 1 : if + présent → will + verbe nu dans la conséquence.' },
  { tenseId: 'cond-0-1', task: 'Corrige l’erreur (will mal placé)', prompt: 'If it will rain, we will stay here.', answer: 'If it rains, we will stay here.', explain: 'Pas de will dans le if : If + présent simple.' },
  { tenseId: 'cond-2', task: 'Mets au conditionnel 2', prompt: 'If I have time, I visit the museum. (hypothèse irréelle)', answer: 'If I had time, I would visit the museum.', alt: "If I had time, I'd visit the museum.", explain: 'If + passé simple (had), would + verbe nu (would visit).' },
  { tenseId: 'cond-2', task: 'Complète poliment (hypothèse)', prompt: 'Would you lower the price if I ___ (take) both?', answer: 'took', explain: 'Dans le if du conditionnel 2 : passé simple (take → took).' },
  { tenseId: 'cond-2', task: 'Mets à la forme négative', prompt: 'I would accept that price.', answer: 'I wouldn’t accept that price.', alt: 'I would not accept that price.', explain: 'wouldn’t + verbe nu.' },
];

/** Fiche par id de temps pour le quiz. */
export function quizTense(id: string): ConjugTense | undefined {
  return T[id];
}

/**
 * Fiche de conjugaison liée à une leçon (renvoi croisé §9.4 : la leçon affiche
 * « Table de conjugaison » quand elle couvre un temps du conjugueur).
 */
export function conjugationOfLesson(lessonId: string): ConjugTense | undefined {
  return CONJUGATION_TENSES.find((t) => t.lessonId === lessonId);
}
