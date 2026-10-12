// ---------------------------------------------------------------------------
// Boîte à outils — TO BE et TO HAVE (fiche §5.2)
//
// Les deux verbes les plus fréquents de l’anglais, et les deux plus mal
// utilisés par un francophone. La cause est toujours la même : là où le
// français dit « avoir », l’anglais dit souvent « être » (j’ai faim = I’m
// hungry ; j’ai 20 ans = I’m 20). Chaque section donne l’usage, les exemples,
// puis les pièges côte à côte — faux d’un côté, juste de l’autre.
// ---------------------------------------------------------------------------

import type { BeHaveSection } from '../types';

export const BE_HAVE_SECTIONS: BeHaveSection[] = [
  {
    id: 'be-identite',
    verb: 'be',
    title: 'BE — dire qui on est ou ce qu’on est',
    rule: 'I am, you are, he/she/it is, we/you/they are. Après BE, un nom avec a/an : I’m a driver.',
    explanation:
      'BE sert d’abord à présenter : un métier, une nationalité, une situation. Formes contractées (I’m, you’re, he’s) : elles sont la norme à l’oral, et le négatif est « I’m not ». La question se fait en inversant : Are you…? Is she…? — on n’ajoute jamais « do ».',
    examples: [
      { en: 'I’m a taxi driver.', fr: 'Je suis chauffeur de taxi.' },
      { en: 'She’s a nurse at the clinic.', fr: 'Elle est infirmière à la clinique.' },
      { en: 'We’re students here.', fr: 'Nous sommes étudiants ici.' },
      { en: 'He’s not the manager.', fr: 'Il n’est pas le gérant.' },
      { en: 'Are you the owner of this shop?', fr: 'Êtes-vous le propriétaire de cette boutique ?' },
      { en: 'I’m not from here, I’m from Mali.', fr: 'Je ne suis pas d’ici, je viens du Mali.' },
      { en: 'They’re my colleagues.', fr: 'Ce sont mes collègues.' },
      { en: 'Is this your first visit?', fr: 'C’est votre première visite ?' },
    ],
  },
  {
    id: 'be-etat',
    verb: 'be',
    title: 'BE — décrire un état ou une qualité',
    rule: 'BE + adjectif : I’m tired, the room is clean. L’adjectif ne s’accorde jamais.',
    explanation:
      'C’est ici que le français et l’anglais se séparent le plus : beaucoup de choses que le français « possède » (faim, soif, froid, peur, raison, tort, 20 ans), l’anglais les « est ». I’m hungry se dit mot à mot « je suis faim » — et c’est correct en anglais.',
    examples: [
      { en: 'I’m tired after the trip.', fr: 'Je suis fatigué après le voyage.' },
      { en: 'The room is clean and quiet.', fr: 'La chambre est propre et tranquille.' },
      { en: 'We’re ready for the meeting.', fr: 'Nous sommes prêts pour la réunion.' },
      { en: 'The shop is closed on Sunday.', fr: 'La boutique est fermée le dimanche.' },
      { en: 'I’m free after four.', fr: 'Je suis libre après quatre heures.' },
      { en: 'Be careful with the parcel.', fr: 'Faites attention avec le colis.' },
    ],
    traps: [
      {
        fr: 'J’ai faim / j’ai soif',
        wrong: 'I have hungry. / I have thirst.',
        right: 'I’m hungry. / I’m thirsty.',
        note: 'L’anglais utilise BE pour la faim, la soif, le froid, la chaleur, la peur.',
      },
      {
        fr: 'J’ai froid / j’ai chaud',
        wrong: 'I have cold. / I have hot.',
        right: 'I’m cold. / I’m hot.',
        note: 'Même règle : BE + adjectif. « It’s cold » parle du temps qu’il fait.',
      },
      {
        fr: 'J’ai raison / j’ai tort',
        wrong: 'I have right. / I have wrong.',
        right: 'I’m right. / I’m wrong.',
        note: 'BE + adjectif. « You’re right » = tu as raison.',
      },
      {
        fr: 'Je suis d’accord',
        wrong: 'I am agree.',
        right: 'I agree.',
        note: '« Agree » est déjà un verbe : on ne met jamais BE devant.',
      },
      {
        fr: 'Je suis 20 ans',
        wrong: 'I have 20 years.',
        right: 'I’m 20 (years old).',
        note: 'L’âge se dit avec BE en anglais, alors qu’il se « possède » en français.',
      },
    ],
  },
  {
    id: 'be-lieu',
    verb: 'be',
    title: 'BE — dire où l’on est',
    rule: 'BE + lieu : at pour un point, in pour un intérieur ou une ville, on pour une surface.',
    explanation:
      'La préposition change selon la nature du lieu, pas selon le français : at work, at the market, in the office, on the bus. Retiens les groupes figés (at home, at school) : ce sont eux qu’on entend tous les jours.',
    examples: [
      { en: 'I’m at work until six.', fr: 'Je suis au travail jusqu’à six heures.' },
      { en: 'She’s in the office.', fr: 'Elle est dans le bureau.' },
      { en: 'The keys are on the table.', fr: 'Les clés sont sur la table.' },
      { en: 'We’re at home this evening.', fr: 'Nous sommes à la maison ce soir.' },
      { en: 'Is there a bank near the market?', fr: 'Y a-t-il une banque près du marché ?' },
      { en: 'They’re at the station now.', fr: 'Ils sont à la gare en ce moment.' },
    ],
    traps: [
      {
        fr: 'Je suis à la maison',
        wrong: 'I’m in home.',
        right: 'I’m at home.',
        note: '« Home » s’emploie sans préposition avec « go home », et avec « at » pour la position.',
      },
      {
        fr: 'Je suis dans le bus',
        wrong: 'I’m in the bus.',
        right: 'I’m on the bus.',
        note: 'Transports publics : ON (on the bus, on the train). Voiture et taxi : IN.',
      },
    ],
  },
  {
    id: 'be-continu',
    verb: 'be',
    title: 'BE + -ing — l’action en cours',
    rule: 'BE + verbe-ing : I’m working. Forme négative : I’m not working. Question : Are you working?',
    explanation:
      'Le présent continu décrit ce qui se passe MAINTENANT, pas ce qu’on fait d’habitude. « I work in a hotel » = mon métier ; « I’m working in a hotel » = en ce moment, temporairement.',
    examples: [
      { en: 'Sorry, I’m working now.', fr: 'Désolé, je travaille en ce moment.' },
      { en: 'She’s talking to a client.', fr: 'Elle parle à un client.' },
      { en: 'We’re waiting for the bus.', fr: 'Nous attendons le bus.' },
      { en: 'They’re not answering the phone.', fr: 'Ils ne répondent pas au téléphone.' },
      { en: 'I’m looking for a job at the moment.', fr: 'Je cherche un travail en ce moment.' },
      { en: 'What are you doing tonight?', fr: 'Que fais-tu ce soir ?' },
    ],
    traps: [
      {
        fr: 'Je cherche un travail (là, maintenant)',
        wrong: 'I search a job.',
        right: 'I’m looking for a job.',
        note: '« Chercher » se dit « look FOR ». Et pour l’action en cours, c’est le continu.',
      },
    ],
  },
  {
    id: 'be-passe',
    verb: 'be',
    title: 'BE au passé — was / were',
    rule: 'I/he/she/it was, you/we/they were. Négatif : wasn’t / weren’t.',
    explanation:
      'BE est irrégulier au passé mais très régulier dans son usage : il décrit un état ou une position dans le passé. On le trouve partout dans les récits : the shop was closed, we were late.',
    examples: [
      { en: 'I was at the market yesterday.', fr: 'J’étais au marché hier.' },
      { en: 'The road was blocked.', fr: 'La route était bloquée.' },
      { en: 'They were very kind to us.', fr: 'Ils ont été très gentils avec nous.' },
      { en: 'She wasn’t at work on Monday.', fr: 'Elle n’était pas au travail lundi.' },
      { en: 'Were you at the meeting?', fr: 'Étiez-vous à la réunion ?' },
      { en: 'It was a long day.', fr: 'C’était une longue journée.' },
    ],
  },
  {
    id: 'have-possession',
    verb: 'have',
    title: 'HAVE — posséder, avoir à soi',
    rule: 'I/you/we/they have, he/she/it has. Négatif et question avec do/does : I don’t have, Does she have…?',
    explanation:
      'HAVE couvre ce qu’on possède (un téléphone, une boutique), la famille (I have two children) et les caractéristiques (This phone has a good battery). En anglais britannique on entend aussi « have got » : I’ve got a car.',
    examples: [
      { en: 'I have a small shop near the market.', fr: 'J’ai une petite boutique près du marché.' },
      { en: 'She has two children.', fr: 'Elle a deux enfants.' },
      { en: 'Do you have change?', fr: 'Avez-vous la monnaie ?' },
      { en: 'He doesn’t have a car.', fr: 'Il n’a pas de voiture.' },
      { en: 'This phone has a good battery.', fr: 'Ce téléphone a une bonne batterie.' },
      { en: 'We have a meeting at nine.', fr: 'Nous avons une réunion à neuf heures.' },
    ],
    traps: [
      {
        fr: 'Je n’ai pas de temps',
        wrong: 'I have not time.',
        right: 'I don’t have time.',
        note: 'Le négatif se fait avec « don’t/doesn’t », sauf en anglais très formel.',
      },
      {
        fr: 'Combien de frères as-tu ?',
        wrong: 'How many brothers have you?',
        right: 'How many brothers do you have?',
        note: 'Question avec « do ». (Les Britanniques disent aussi : Have you got… ?)',
      },
    ],
  },
  {
    id: 'have-experience',
    verb: 'have',
    title: 'HAVE + participe — l’expérience (present perfect)',
    rule: 'have/has + participe passé : I have worked, she has finished.',
    explanation:
      'C’est LE temps de l’entretien d’embauche et du bilan : il relie le passé au présent. « I have worked here for two years » = j’y travaille encore aujourd’hui. Avec une date finie (yesterday, in 2020), on repasse au passé simple.',
    examples: [
      { en: 'I have worked in sales for three years.', fr: 'Je travaille dans la vente depuis trois ans.' },
      { en: 'She has just left the office.', fr: 'Elle vient de quitter le bureau.' },
      { en: 'Have you ever been to Accra?', fr: 'Êtes-vous déjà allé à Accra ?' },
      { en: 'We have already paid the invoice.', fr: 'Nous avons déjà payé la facture.' },
      { en: 'I haven’t received the money yet.', fr: 'Je n’ai pas encore reçu l’argent.' },
      { en: 'The delivery has arrived.', fr: 'La livraison est arrivée.' },
    ],
    traps: [
      {
        fr: 'J’ai vu ce film hier',
        wrong: 'I have seen this film yesterday.',
        right: 'I saw this film yesterday.',
        note: 'Date finie (yesterday, last week) → passé simple. Le present perfect ne supporte pas une date passée précise.',
      },
      {
        fr: 'Je travaille ici depuis 2020',
        wrong: 'I work here since 2020.',
        right: 'I have worked here since 2020.',
        note: '« Depuis + une date » se rend au present perfect, pas au présent.',
      },
    ],
  },
  {
    id: 'have-actions',
    verb: 'have',
    title: 'HAVE — faire une action courte',
    rule: 'have + nom : have breakfast, have a shower, have a rest, have a look.',
    explanation:
      'Ici HAVE ne veut pas dire « posséder » mais « prendre / faire » : le français dirait « prendre une douche », « faire une pause ». C’est une liste à mémoriser telle quelle — l’anglais l’emploie constamment.',
    examples: [
      { en: 'I have breakfast at six.', fr: 'Je prends mon petit-déjeuner à six heures.' },
      { en: 'She’s having a shower.', fr: 'Elle prend une douche.' },
      { en: 'Let’s have a rest.', fr: 'Prenons une pause.' },
      { en: 'Can I have a look?', fr: 'Puis-je jeter un coup d’œil ?' },
      { en: 'We had a good time yesterday.', fr: 'Nous nous sommes bien amusés hier.' },
      { en: 'Have a seat, please.', fr: 'Asseyez-vous, je vous en prie.' },
    ],
    traps: [
      {
        fr: 'Je prends le petit-déjeuner',
        wrong: 'I take my breakfast.',
        right: 'I have breakfast.',
        note: '« Take » ne s’emploie pas avec les repas. Mais on dit bien « take a taxi » et « take a photo ».',
      },
    ],
  },
  {
    id: 'have-obligation',
    verb: 'have',
    title: 'HAVE TO — devoir',
    rule: 'have to / has to + verbe nu : I have to go, she has to sign.',
    explanation:
      'HAVE TO exprime une obligation venue de l’extérieur (une règle, un patron, une loi). « Must » est plus fort et vient du locuteur. Au passé : had to. Au négatif, « don’t have to » signifie « ne pas être obligé » — attention, « mustn’t » veut dire « interdiction ».',
    examples: [
      { en: 'I have to work on Saturday.', fr: 'Je dois travailler samedi.' },
      { en: 'You have to fill in this form.', fr: 'Vous devez remplir ce formulaire.' },
      { en: 'She has to sign here.', fr: 'Elle doit signer ici.' },
      { en: 'We had to wait two hours.', fr: 'Nous avons dû attendre deux heures.' },
      { en: 'You don’t have to pay now.', fr: 'Vous n’êtes pas obligé de payer maintenant.' },
      { en: 'Do I have to bring the original?', fr: 'Dois-je apporter l’original ?' },
    ],
    traps: [
      {
        fr: 'Je dois partir maintenant',
        wrong: 'I must to go now.',
        right: 'I have to go now. / I must go now.',
        note: 'Après « must » et « have to », le verbe reste nu : jamais « to » ni « -s ».',
      },
      {
        fr: 'Il ne faut pas (interdiction)',
        wrong: 'You don’t have to smoke.',
        right: 'You mustn’t smoke.',
        note: '« don’t have to » = ce n’est pas obligatoire ; « mustn’t » = c’est interdit.',
      },
    ],
  },
  {
    id: 'have-passe',
    verb: 'have',
    title: 'HAVE au passé — had',
    rule: 'had pour toutes les personnes. Négatif : didn’t have (possession) ou hadn’t (auxiliaire).',
    explanation:
      'Attention à ne pas mélanger les deux rôles de HAVE : auxiliaire du present perfect (« I have finished ») et verbe plein de la possession (« I have a car »). Au passé, le premier donne « had » et le second « had » aussi, mais le négatif diffère.',
    examples: [
      { en: 'I had a motorbike last year.', fr: 'J’avais une moto l’an dernier.' },
      { en: 'She had a fever yesterday.', fr: 'Elle avait de la fièvre hier.' },
      { en: 'We had three clients this morning.', fr: 'Nous avons eu trois clients ce matin.' },
      { en: 'I didn’t have time to check.', fr: 'Je n’ai pas eu le temps de vérifier.' },
      { en: 'Did you have a good trip?', fr: 'As-tu fait bon voyage ?' },
      { en: 'By then, they had already left.', fr: 'À ce moment-là, ils étaient déjà partis.' },
    ],
  },
];
