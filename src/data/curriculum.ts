// Parcours en chapitres.
//
// Le parcours est indépendant des packs de leçons : chaque chapitre possède
// ses propres leçons exclusives (identifiants `px-*`, définies dans
// `src/data/parcoursPlus.ts`). Aucune leçon du parcours n'est référencée dans
// un pack de la page Packs, et aucune leçon des packs n'est référencée ici.

interface CurriculumExample {
  en: string;
  fr: string;
}

export interface CurriculumUnit {
  id: string;
  /** Titre affiché ; à défaut, le titre de la première leçon de l'unité. */
  title?: string;
  /** Illustration concrète de la vie quotidienne (chemin public). */
  image?: string;
  /** Exemple concret du quotidien pour cette unité. */
  example?: CurriculumExample;
  lessonIds: string[];
  /** Son difficile travaillé en fin d'unité (module « Sons difficiles ») */
  soundId?: string;
  /** Dialogue d'écoute progressive associé */
  listenId?: string;
  /** Unité de révision : elle ouvre la session SRS, elle n'a pas de leçon. */
  kind?: 'lesson' | 'review';
}

export interface CurriculumChapter {
  id: string;
  title: string;
  subtitle: string;
  /** Illustration concrète de la vie quotidienne (chemin public). */
  image?: string;
  /** Habitude ou exemple concret du quotidien pour ce chapitre. */
  example?: CurriculumExample;
  level: 'A1' | 'A1+' | 'A2' | 'B1' | 'B1+' | 'B2' | 'C1';
  /** Gratuit pour toujours, ou inclus dans l'abonnement mensuel. */
  access: 'free' | 'paid';
  /**
   * Chapitre qui ouvre celui-ci (défaut : le chapitre précédent). Les parcours
   * métiers pointent sur le chapitre 2 : ils forment une bifurcation parallèle,
   * pas une étape de plus dans la chaîne du tronc.
   */
  prerequisiteId?: string;
  color: string;
  units: CurriculumUnit[];
}

const ch1: CurriculumChapter = {
  id: 'c1',
  title: 'Premiers pas',
  subtitle: 'Le quotidien immédiat : saluer, compter, acheter, appeler, se faire comprendre.',
  image: '/images/parcours/dates.svg',
  example: {
    en: 'Every Monday, I check the dates of my appointments.',
    fr: 'Chaque lundi, je vérifie les dates de mes rendez-vous.',
  },
  level: 'A1',
  access: 'free',
  color: '#6b8f4e',
  units: [
    {
      id: 'c1-plus',
      title: 'Les jours, les mois et les dates',
      image: '/images/parcours/dates.svg',
      example: {
        en: 'The market is busy on Saturday morning.',
        fr: 'Le marché est animé le samedi matin.',
      },
      lessonIds: ['px-c1-dates'],
    },
    {
      id: 'c1-plus2',
      title: 'L’heure et les rendez-vous',
      image: '/images/parcours/dates.svg',
      example: {
        en: 'I leave the house at half past six every morning.',
        fr: 'Je quitte la maison à six heures et demie chaque matin.',
      },
      lessonIds: ['px-c1-heure'],
    },
    {
      id: 'c1-plus3',
      title: 'La routine du matin',
      image: '/images/parcours/dates.svg',
      example: {
        en: 'On Sundays, I rest with my family.',
        fr: 'Le dimanche, je me repose avec ma famille.',
      },
      lessonIds: ['px-c1-quotidien'],
    },
    {
      id: 'c1-plus4',
      title: 'Prendre et confirmer un rendez-vous',
      image: '/images/parcours/dates.svg',
      example: {
        en: 'I write the appointment in my diary.',
        fr: 'J’écris le rendez-vous dans mon agenda.',
      },
      lessonIds: ['px-c1-rendez-vous'],
    },
    { id: 'c1-u12', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch2: CurriculumChapter = {
  id: 'c2',
  title: 'La ville et les services',
  subtitle: 'Se déplacer, demander son chemin, comprendre les réponses.',
  image: '/images/parcours/courses.svg',
  example: {
    en: 'I buy fresh eggs at the shop on my street.',
    fr: 'J’achète des œufs frais à la boutique de ma rue.',
  },
  level: 'A1+',
  access: 'paid',
  color: '#c08a2e',
  units: [
    {
      id: 'c2-plus',
      title: 'Faire ses courses au quartier',
      image: '/images/parcours/courses.svg',
      example: {
        en: 'I always keep small change for the shop.',
        fr: 'Je garde toujours de la petite monnaie pour la boutique.',
      },
      lessonIds: ['px-c2-courses'],
    },
    {
      id: 'c2-plus2',
      title: 'Demander et donner son chemin',
      image: '/images/parcours/courses.svg',
      example: {
        en: 'It is five minutes on foot.',
        fr: 'C’est à cinq minutes à pied.',
      },
      lessonIds: ['px-c2-chemin'],
    },
    {
      id: 'c2-plus3',
      title: 'Chez le tailleur',
      image: '/images/parcours/courses.svg',
      example: {
        en: 'The tailor takes my measurements before cutting the cloth.',
        fr: 'Le tailleur prend mes mesures avant de couper le tissu.',
      },
      lessonIds: ['px-c2-tailleur'],
    },
    {
      id: 'c2-plus4',
      title: 'À la pharmacie',
      image: '/images/parcours/courses.svg',
      example: {
        en: 'At the pharmacy, I explain my symptoms.',
        fr: 'À la pharmacie, j’explique mes symptômes.',
      },
      lessonIds: ['px-c2-pharmacie'],
    },
    { id: 'c2-u8', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch3: CurriculumChapter = {
  id: 'c3',
  title: 'Voyager',
  subtitle: 'Aéroport, hôtel, déplacements : se débrouiller seul en voyage.',
  image: '/images/parcours/hotel.svg',
  example: {
    en: 'Travellers check in at the hotel after a long trip.',
    fr: 'Les voyageurs s’enregistrent à l’hôtel après un long trajet.',
  },
  level: 'A2',
  access: 'paid',
  color: '#4a7fa5',
  units: [
    {
      id: 'c3-plus',
      title: 'À l’hôtel : réserver et s’installer',
      image: '/images/parcours/hotel.svg',
      example: {
        en: 'I ask for a room on a quiet floor.',
        fr: 'Je demande une chambre dans un étage calme.',
      },
      lessonIds: ['px-c3-hotel'],
    },
    {
      id: 'c3-plus2',
      title: 'Commander au restaurant',
      image: '/images/parcours/hotel.svg',
      example: {
        en: 'On the road, we stop at a small restaurant for lunch.',
        fr: 'En route, nous nous arrêtons dans un petit restaurant pour déjeuner.',
      },
      lessonIds: ['px-c3-restaurant'],
    },
    {
      id: 'c3-plus3',
      title: 'À la gare routière',
      image: '/images/parcours/hotel.svg',
      example: {
        en: 'I buy my bus ticket one day before the trip.',
        fr: 'J’achète mon billet de bus un jour avant le voyage.',
      },
      lessonIds: ['px-c3-gare'],
    },
    {
      id: 'c3-plus4',
      title: 'Vol retardé ou annulé',
      image: '/images/parcours/hotel.svg',
      example: {
        en: 'When the flight is late, I ask for the next available flight.',
        fr: 'Quand le vol est en retard, je demande le prochain vol disponible.',
      },
      lessonIds: ['px-c3-retard-vol'],
    },
    { id: 'c3-u5', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch4: CurriculumChapter = {
  id: 'c4',
  title: 'Au travail',
  subtitle: 'Compétences, obligations, politesse : les verbes modaux de la vie professionnelle.',
  image: '/images/parcours/reunion.svg',
  example: {
    en: 'At work, we start each week with a short meeting.',
    fr: 'Au travail, nous commençons chaque semaine par une courte réunion.',
  },
  level: 'A2',
  access: 'paid',
  color: '#8a5a3c',
  units: [
    {
      id: 'c4-plus',
      title: 'Réunion et collègues : proposer, confirmer',
      image: '/images/parcours/reunion.svg',
      example: {
        en: 'I write down the decisions before leaving the meeting.',
        fr: 'Je note les décisions avant de quitter la réunion.',
      },
      lessonIds: ['px-c4-reunion'],
    },
    {
      id: 'c4-plus2',
      title: 'Écrire un e-mail professionnel',
      image: '/images/parcours/reunion.svg',
      example: {
        en: 'I send a short summary after the meeting.',
        fr: 'J’envoie un court résumé après la réunion.',
      },
      lessonIds: ['px-c4-email'],
    },
    {
      id: 'c4-plus3',
      title: 'Téléphoner au bureau',
      image: '/images/parcours/reunion.svg',
      example: {
        en: 'I write down the caller’s name and number.',
        fr: 'Je note le nom et le numéro de l’appelant.',
      },
      lessonIds: ['px-c4-telephone'],
    },
    {
      id: 'c4-plus4',
      title: 'Demander un congé',
      image: '/images/parcours/reunion.svg',
      example: {
        en: 'I ask for leave two weeks before the date.',
        fr: 'Je demande mon congé deux semaines avant la date.',
      },
      lessonIds: ['px-c4-conge'],
    },
    { id: 'c4-u8', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch5: CurriculumChapter = {
  id: 'c5',
  title: 'Gérer les situations difficiles',
  subtitle: 'Réclamation, refus poli, condition, nuance : rester maître de l’échange.',
  image: '/images/parcours/reclamation.svg',
  example: {
    en: 'If a product is damaged, I show my receipt and stay calm.',
    fr: 'Si un produit est abîmé, je montre mon reçu et je reste calme.',
  },
  level: 'B1',
  access: 'paid',
  color: '#7a5b9e',
  units: [
    {
      id: 'c5-plus',
      title: 'Réclamation : rester calme et obtenir réparation',
      image: '/images/parcours/reclamation.svg',
      example: {
        en: 'I ask for a receipt or a refund the same day.',
        fr: 'Je demande un reçu ou un remboursement le jour même.',
      },
      lessonIds: ['px-c5-reclamation'],
    },
    {
      id: 'c5-plus2',
      title: 'Refuser poliment',
      image: '/images/parcours/reclamation.svg',
      example: {
        en: 'When I refuse, I look for another solution.',
        fr: 'Quand je refuse, je cherche une autre solution.',
      },
      lessonIds: ['px-c5-refus'],
    },
    {
      id: 'c5-plus3',
      title: 'S’excuser et réparer',
      image: '/images/parcours/reclamation.svg',
      example: {
        en: 'When I make a mistake, I say sorry and fix it.',
        fr: 'Quand je fais une erreur, je m’excuse et je la répare.',
      },
      lessonIds: ['px-c5-excuse'],
    },
    {
      id: 'c5-plus4',
      title: 'Un problème avec un voisin',
      image: '/images/parcours/reclamation.svg',
      example: {
        en: 'I speak calmly with my neighbour about the noise.',
        fr: 'Je parle calmement avec mon voisin au sujet du bruit.',
      },
      lessonIds: ['px-c5-voisin'],
    },
    { id: 'c5-u5', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch6: CurriculumChapter = {
  id: 'c6',
  title: 'Prendre la parole',
  subtitle: 'Registres, inversion, argumentation : parler avec précision.',
  image: '/images/parcours/opinion.svg',
  example: {
    en: 'With friends, I listen first and then give my opinion.',
    fr: 'Avec mes amis, j’écoute d’abord puis je donne mon avis.',
  },
  level: 'B1+',
  access: 'paid',
  color: '#b4522b',
  units: [
    {
      id: 'c6-plus',
      title: 'Donner son opinion et nuancer',
      image: '/images/parcours/opinion.svg',
      example: {
        en: 'At family supper, everyone gives their point of view.',
        fr: 'Au repas de famille, chacun donne son point de vue.',
      },
      lessonIds: ['px-c6-opinion'],
    },
    {
      id: 'c6-plus2',
      title: 'Exprimer un désaccord poli',
      image: '/images/parcours/opinion.svg',
      example: {
        en: 'At the meeting, I disagree and give a reason.',
        fr: 'En réunion, je ne suis pas d’accord et je donne une raison.',
      },
      lessonIds: ['px-c6-desaccord'],
    },
    {
      id: 'c6-plus3',
      title: 'Présenter un projet en 3 minutes',
      image: '/images/parcours/opinion.svg',
      example: {
        en: 'Before the partners, I present the plan in three steps.',
        fr: 'Devant les partenaires, je présente le plan en trois étapes.',
      },
      lessonIds: ['px-c6-expose'],
    },
    {
      id: 'c6-plus4',
      title: 'Demander de préciser',
      image: '/images/parcours/opinion.svg',
      example: {
        en: 'When an answer is vague, I ask for an example.',
        fr: 'Quand une réponse est vague, je demande un exemple.',
      },
      lessonIds: ['px-c6-clarifier'],
    },
    { id: 'c6-u5', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch7: CurriculumChapter = {
  id: 'c7',
  title: 'Au volant',
  subtitle: 'Chauffeur de taxi, VTC ou interurbain : accueillir, négocier, conduire, encaisser.',
  image: '/images/parcours/annulation.svg',
  example: {
    en: 'I call the client before I cancel a trip.',
    fr: 'J’appelle le client avant d’annuler une course.',
  },
  level: 'B1',
  access: 'paid',
  prerequisiteId: 'c2',
  color: '#c05a2e',
  units: [
    {
      id: 'c7-plus',
      title: 'Client en retard et course annulée',
      image: '/images/parcours/annulation.svg',
      example: {
        en: 'I always keep my phone charged between two rides.',
        fr: 'Je garde toujours mon téléphone chargé entre deux courses.',
      },
      lessonIds: ['px-c7-annulation'],
    },
    {
      id: 'c7-plus2',
      title: 'Accueillir le passager à bord',
      image: '/images/parcours/annulation.svg',
      example: {
        en: 'I greet the passenger and confirm the destination.',
        fr: 'J’accueille le passager et je confirme la destination.',
      },
      lessonIds: ['px-c7-accueil'],
    },
    {
      id: 'c7-plus3',
      title: 'Expliquer l’itinéraire',
      image: '/images/parcours/annulation.svg',
      example: {
        en: 'I warn the passenger that the road is busy.',
        fr: 'Je préviens le passager que la route est chargée.',
      },
      lessonIds: ['px-c7-itineraire'],
    },
    {
      id: 'c7-plus4',
      title: 'Encaisser la course',
      image: '/images/parcours/annulation.svg',
      example: {
        en: 'At the end of the ride, I give the change.',
        fr: 'À la fin de la course, je rends la monnaie.',
      },
      lessonIds: ['px-c7-paiement'],
    },
    { id: 'c7-u7', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch8: CurriculumChapter = {
  id: 'c8',
  title: 'Sécurité et accueil',
  subtitle: 'Contrôler un accès, orienter, refuser poliment, gérer une urgence et rendre compte.',
  image: '/images/parcours/incident.svg',
  example: {
    en: 'At night, the guard walks around the building every hour.',
    fr: 'La nuit, le vigile fait le tour du bâtiment toutes les heures.',
  },
  level: 'B1',
  access: 'paid',
  prerequisiteId: 'c2',
  color: '#4f6b7a',
  units: [
    {
      id: 'c8-plus',
      title: 'Incident de nuit : alerter et consigner',
      image: '/images/parcours/incident.svg',
      example: {
        en: 'I write every event in the logbook with the time.',
        fr: 'Je note chaque événement dans le cahier avec l’heure.',
      },
      lessonIds: ['px-c8-incident'],
    },
    {
      id: 'c8-plus2',
      title: 'Contrôler les entrées',
      image: '/images/parcours/incident.svg',
      example: {
        en: 'I ask visitors to sign in before they enter.',
        fr: 'Je demande aux visiteurs de signer avant d’entrer.',
      },
      lessonIds: ['px-c8-visite'],
    },
    {
      id: 'c8-plus3',
      title: 'Appeler les secours',
      image: '/images/parcours/incident.svg',
      example: {
        en: 'In an emergency, I call the ambulance and stay with the person.',
        fr: 'En cas d’urgence, j’appelle l’ambulance et je reste avec la personne.',
      },
      lessonIds: ['px-c8-urgence'],
    },
    {
      id: 'c8-plus4',
      title: 'Passer le relais',
      image: '/images/parcours/incident.svg',
      example: {
        en: 'At six o’clock, I hand over the keys to the next guard.',
        fr: 'À six heures, je remets les clés au vigile suivant.',
      },
      lessonIds: ['px-c8-passation'],
    },
    { id: 'c8-u6', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch9: CurriculumChapter = {
  id: 'c9',
  title: 'Hôtellerie',
  subtitle: 'Réception, check-in, demandes, réclamations et service en chambre.',
  image: '/images/parcours/groupe.svg',
  example: {
    en: 'When a group arrives, the team prepares the keys in advance.',
    fr: 'Quand un groupe arrive, l’équipe prépare les clés à l’avance.',
  },
  level: 'B1+',
  access: 'paid',
  prerequisiteId: 'c2',
  color: '#a8577a',
  units: [
    {
      id: 'c9-plus',
      title: 'Accueillir un groupe à l’hôtel',
      image: '/images/parcours/groupe.svg',
      example: {
        en: 'I count the luggage before giving the rooms.',
        fr: 'Je compte les bagages avant de distribuer les chambres.',
      },
      lessonIds: ['px-c9-groupe'],
    },
    {
      id: 'c9-plus2',
      title: 'Check-in et remise des clés',
      image: '/images/parcours/groupe.svg',
      example: {
        en: 'I welcome the guest and give the key card.',
        fr: 'J’accueille le client et je lui remets la carte de chambre.',
      },
      lessonIds: ['px-c9-checkin'],
    },
    {
      id: 'c9-plus3',
      title: 'Service en chambre',
      image: '/images/parcours/groupe.svg',
      example: {
        en: 'I bring breakfast and towels to room 204.',
        fr: 'J’apporte le petit-déjeuner et des serviettes à la chambre 204.',
      },
      lessonIds: ['px-c9-service'],
    },
    {
      id: 'c9-plus4',
      title: 'Client mécontent de sa chambre',
      image: '/images/parcours/groupe.svg',
      example: {
        en: 'When the air conditioning is broken, I offer another room.',
        fr: 'Quand la climatisation ne marche pas, je propose une autre chambre.',
      },
      lessonIds: ['px-c9-plainte'],
    },
    { id: 'c9-u7', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch10: CurriculumChapter = {
  id: 'c10',
  title: 'Aéroport et tourisme',
  subtitle: 'Enregistrement, annonces, imprévus, cabine — puis accueil et guidage de groupes.',
  image: '/images/parcours/correspondance.svg',
  example: {
    en: 'Passengers in a hurry ask for the gate and the time left.',
    fr: 'Les passagers pressés demandent la porte et le temps restant.',
  },
  level: 'B1+',
  access: 'paid',
  prerequisiteId: 'c2',
  color: '#3f7f8c',
  units: [
    {
      id: 'c10-plus',
      title: 'Passager en correspondance serrée',
      image: '/images/parcours/correspondance.svg',
      example: {
        en: 'I keep my boarding pass in my pocket at the airport.',
        fr: 'Je garde ma carte d’embarquement dans ma poche à l’aéroport.',
      },
      lessonIds: ['px-c10-correspondance'],
    },
    {
      id: 'c10-plus2',
      title: 'Comprendre et faire une annonce',
      image: '/images/parcours/correspondance.svg',
      example: {
        en: 'I speak slowly when I announce a delay at the gate.',
        fr: 'Je parle lentement quand j’annonce un retard à la porte.',
      },
      lessonIds: ['px-c10-annonce'],
    },
    {
      id: 'c10-plus3',
      title: 'Bagage perdu ou retardé',
      image: '/images/parcours/correspondance.svg',
      example: {
        en: 'I fill in a form when my suitcase does not arrive.',
        fr: 'Je remplis un formulaire quand ma valise n’arrive pas.',
      },
      lessonIds: ['px-c10-bagage'],
    },
    {
      id: 'c10-plus4',
      title: 'Faire visiter un site touristique',
      image: '/images/parcours/correspondance.svg',
      example: {
        en: 'I give the meeting time before the group visits the museum.',
        fr: 'Je donne l’heure de rendez-vous avant que le groupe visite le musée.',
      },
      lessonIds: ['px-c10-visite'],
    },
    { id: 'c10-u11', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch11: CurriculumChapter = {
  id: 'c11',
  title: 'Vente et relation client',
  subtitle: 'Vendre, encaisser, fidéliser — et tenir un appel difficile jusqu’à la clôture.',
  image: '/images/parcours/fidelite.svg',
  example: {
    en: 'A good shopkeeper remembers regular customers and their orders.',
    fr: 'Un bon commerçant se souvient des clients réguliers et de leurs commandes.',
  },
  level: 'B2',
  access: 'paid',
  prerequisiteId: 'c2',
  color: '#8a6d1f',
  units: [
    {
      id: 'c11-plus',
      title: 'Relancer un client et fidéliser',
      image: '/images/parcours/fidelite.svg',
      example: {
        en: 'I send a short message to the client when new stock arrives.',
        fr: 'J’envoie un court message au client quand un nouvel arrivage arrive.',
      },
      lessonIds: ['px-c11-fidelite'],
    },
    {
      id: 'c11-plus2',
      title: 'Découvrir le besoin et conseiller',
      image: '/images/parcours/fidelite.svg',
      example: {
        en: 'I ask questions before I show a product.',
        fr: 'Je pose des questions avant de montrer un produit.',
      },
      lessonIds: ['px-c11-besoin'],
    },
    {
      id: 'c11-plus3',
      title: 'Encaisser et rendre la monnaie',
      image: '/images/parcours/fidelite.svg',
      example: {
        en: 'I count the change twice before giving it.',
        fr: 'Je compte la monnaie deux fois avant de la donner.',
      },
      lessonIds: ['px-c11-encaisser'],
    },
    {
      id: 'c11-plus4',
      title: 'Après-vente : suivre une commande',
      image: '/images/parcours/fidelite.svg',
      example: {
        en: 'I send a short message when the order is ready.',
        fr: 'J’envoie un court message quand la commande est prête.',
      },
      lessonIds: ['px-c11-sav'],
    },
    { id: 'c11-u12', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch12: CurriculumChapter = {
  id: 'c12',
  title: 'Nuance et maîtrise',
  subtitle: 'Subjonctif, idiomes et sous-entendus : dire exactement ce que tu veux dire.',
  image: '/images/parcours/nego.svg',
  example: {
    en: 'When I buy in bulk, I ask for a fair price and offer to pay part now.',
    fr: 'Quand j’achète en gros, je demande un prix juste et je propose de payer une partie tout de suite.',
  },
  level: 'C1',
  access: 'paid',
  color: '#6b4a8a',
  units: [
    {
      id: 'c12-plus',
      title: 'Négociation fine : concessions et limites',
      image: '/images/parcours/nego.svg',
      example: {
        en: 'I write the final price on the order before signing.',
        fr: 'J’écris le prix final sur la commande avant de signer.',
      },
      lessonIds: ['px-c12-nego'],
    },
    {
      id: 'c12-plus2',
      title: 'Exprimer un souhait et un doute',
      image: '/images/parcours/nego.svg',
      example: {
        en: 'I suggest that we review the contract before signing.',
        fr: 'Je suggère que nous relisions le contrat avant de signer.',
      },
      lessonIds: ['px-c12-souhaits'],
    },
    {
      id: 'c12-plus3',
      title: 'Politesse indirecte et sous-entendus',
      image: '/images/parcours/nego.svg',
      example: {
        en: 'I listen for the hints before I reply.',
        fr: 'Je repère les sous-entendus avant de répondre.',
      },
      lessonIds: ['px-c12-implicite'],
    },
    {
      id: 'c12-plus4',
      title: 'Argumenter avec méthode',
      image: '/images/parcours/nego.svg',
      example: {
        en: 'I give one fact, one example and a clear conclusion.',
        fr: 'Je donne un fait, un exemple et une conclusion claire.',
      },
      lessonIds: ['px-c12-argumenter'],
    },
    { id: 'c12-u4', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch13: CurriculumChapter = {
  id: 'c13',
  title: 'Vie pratique et démarches',
  subtitle: 'Papiers, guichet, logement, école, hôpital : se débrouiller dans l’administration.',
  image: '/images/parcours/lettre.svg',
  example: {
    en: 'I keep a folder with my letters, receipts and copies.',
    fr: 'Je garde un dossier avec mes lettres, reçus et copies.',
  },
  level: 'A2',
  access: 'free',
  prerequisiteId: 'c1',
  color: '#0f766e',
  units: [
    {
      id: 'c13-plus',
      title: 'Répondre à un courrier administratif',
      image: '/images/parcours/lettre.svg',
      example: {
        en: 'I reply to official letters before the deadline.',
        fr: 'Je réponds aux lettres officielles avant la date limite.',
      },
      lessonIds: ['px-c13-lettre'],
    },
    {
      id: 'c13-plus2',
      title: 'Au guichet : demander un document',
      image: '/images/parcours/lettre.svg',
      example: {
        en: 'At the town hall, I show my ID to get a birth certificate.',
        fr: 'À la mairie, je montre ma pièce d’identité pour obtenir un acte de naissance.',
      },
      lessonIds: ['px-c13-guichet'],
    },
    {
      id: 'c13-plus3',
      title: 'Chercher un logement et lire un bail',
      image: '/images/parcours/lettre.svg',
      example: {
        en: 'Before renting a room, I ask who pays for the water.',
        fr: 'Avant de louer une chambre, je demande qui paie l’eau.',
      },
      lessonIds: ['px-c13-logement'],
    },
    {
      id: 'c13-plus4',
      title: 'Prendre rendez-vous chez le médecin',
      image: '/images/parcours/lettre.svg',
      example: {
        en: 'I call the clinic to book an appointment for my child.',
        fr: 'J’appelle la clinique pour prendre rendez-vous pour mon enfant.',
      },
      lessonIds: ['px-c13-medecin'],
    },
    { id: 'c13-u10', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch14: CurriculumChapter = {
  id: 'c14',
  title: 'Argent et sécurité',
  subtitle: 'Banque, mobile money, contrats et arnaques : protéger son argent.',
  image: '/images/parcours/budget.svg',
  example: {
    en: 'At the end of each month, we review our spending at home.',
    fr: 'À la fin de chaque mois, nous regardons nos dépenses à la maison.',
  },
  level: 'B1',
  access: 'paid',
  prerequisiteId: 'c2',
  color: '#7c6b2f',
  units: [
    {
      id: 'c14-plus',
      title: 'Préparer un budget mensuel',
      image: '/images/parcours/budget.svg',
      example: {
        en: 'I put a small amount aside for unexpected costs.',
        fr: 'Je mets une petite somme de côté pour les imprévus.',
      },
      lessonIds: ['px-c14-budget'],
    },
    {
      id: 'c14-plus2',
      title: 'À la banque : ouvrir un compte',
      image: '/images/parcours/budget.svg',
      example: {
        en: 'I bring my ID and a photo to open a bank account.',
        fr: 'J’apporte ma pièce d’identité et une photo pour ouvrir un compte bancaire.',
      },
      lessonIds: ['px-c14-banque'],
    },
    {
      id: 'c14-plus3',
      title: 'Mobile money : envoyer et vérifier',
      image: '/images/parcours/budget.svg',
      example: {
        en: 'I check the name before I send money.',
        fr: 'Je vérifie le nom avant d’envoyer de l’argent.',
      },
      lessonIds: ['px-c14-mobile'],
    },
    {
      id: 'c14-plus4',
      title: 'Repérer une arnaque et réagir',
      image: '/images/parcours/budget.svg',
      example: {
        en: 'When a stranger asks for my PIN, I hang up.',
        fr: 'Quand un inconnu me demande mon code, je raccroche.',
      },
      lessonIds: ['px-c14-arnaque'],
    },
    { id: 'c14-u7', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

export const CHAPTERS: CurriculumChapter[] = [
  ch1,
  ch2,
  ch3,
  ch4,
  ch5,
  ch6,
  ch7,
  ch8,
  ch9,
  ch10,
  ch11,
  ch12,
  ch13,
  ch14,
];

export const CHAPTERS_BY_ID: Record<string, CurriculumChapter> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, c]),
);

/** Toutes les leçons référencées par le parcours (une seule fois chacune). */
export const CURRICULUM_LESSON_IDS: string[] = [
  ...new Set(CHAPTERS.flatMap((c) => c.units.flatMap((u) => u.lessonIds))),
];

/** Chapitre de l'apprenant déduit du test de niveau (jamais verrouillant). */
export function chapterForPlacement(
  level: 'a1' | 'a2' | 'b1' | undefined,
  chapters: CurriculumChapter[] = CHAPTERS,
): string {
  if (level === 'b1') return chapters[2]?.id ?? chapters[0].id;
  if (level === 'a2') return chapters[1]?.id ?? chapters[0].id;
  return chapters[0].id;
}
