// Parcours en chapitres (couche ajoutée au-dessus du contenu existant).
//
// Rien n'est réécrit ici : une unité ne fait que RÉFÉRENCER des leçons déjà
// présentes dans `src/data/` (tronc commun, voyage, grammaire, verbes modaux).
// Ajouter un chapitre = ajouter un objet dans CHAPTERS ; ajouter une unité =
// ajouter une entrée `lessonIds` (aucune refonte de l'app).
//
// Les leçons référencées restent accessibles par les écrans existants (Packs,
// Grammaire) : le parcours est une autre porte d'entrée, pas un remplacement.

export interface CurriculumUnit {
  id: string;
  /** Titre affiché ; à défaut, le titre de la première leçon de l'unité. */
  title?: string;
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
  level: 'A1',
  access: 'free',
  color: '#6b8f4e',
  units: [
    {
      id: 'c1-u1',
      title: 'Saluer et se présenter',
      lessonIds: ['l-se-presenter', 'l-bonjour'],
      soundId: 'th',
    },
    { id: 'c1-u2', title: 'Les nombres et les prix', lessonIds: ['l-nombres'] },
    { id: 'c1-u3', title: 'Au marché', lessonIds: ['l-marche'], soundId: 'ship-sheep' },
    { id: 'c1-u4', title: 'Au téléphone', lessonIds: ['l-telephone'], listenId: 'ec-debut-telephone' },
    { id: 'c1-u5', title: 'Payer et négocier (dont mobile money)', lessonIds: ['l-commerce', 't-numerique'] },
    { id: 'c1-u6', title: 'À table, commander', lessonIds: ['t-resto'] },
    { id: 'c1-u7', title: 'L’heure et les rendez-vous', lessonIds: ['t-heures'], listenId: 'ec-debut-rdv' },
    { id: 'c1-u8', title: 'Urgence et santé', lessonIds: ['t-urgence', 't-medecin'], listenId: 'ec-debut-urgence' },
    { id: 'c1-u9', title: 'Se faire comprendre', lessonIds: ['t-comprendre'] },
    { id: 'c1-u10', title: 'Le matin : se préparer et partir', lessonIds: ['q-1-matin'] },
    { id: 'c1-u11', title: 'Le soir : rentrer et se reposer', lessonIds: ['q-2-soir'] },
    { id: 'c1-u12', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch2: CurriculumChapter = {
  id: 'c2',
  title: 'La ville et les services',
  subtitle: 'Se déplacer, demander son chemin, comprendre les réponses.',
  level: 'A1+',
  access: 'paid',
  color: '#c08a2e',
  units: [
    { id: 'c2-u1', title: 'En ville : demander son chemin', lessonIds: ['l-ville'], listenId: 'ec-debut-arrivee' },
    { id: 'c2-u2', title: 'Décrire avec BE', lessonIds: ['g-a1-be'] },
    { id: 'c2-u3', title: 'Poser des questions', lessonIds: ['g-a1-questions'] },
    { id: 'c2-u4', title: 'Le pluriel sans hésiter', lessonIds: ['g-a1-plurals'] },
    { id: 'c2-u5', title: 'Donner un ordre poli', lessonIds: ['g-a1-imperative'] },
    { id: 'c2-u6', title: 'Dans le taxi : la conversation', lessonIds: ['q-3-taxi'] },
    { id: 'c2-u7', title: 'À la boutique du quartier', lessonIds: ['q-4-boutique'] },
    { id: 'c2-u8', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch3: CurriculumChapter = {
  id: 'c3',
  title: 'Voyager',
  subtitle: 'Aéroport, hôtel, déplacements : se débrouiller seul en voyage.',
  level: 'A2',
  access: 'paid',
  color: '#4a7fa5',
  units: [
    { id: 'c3-u1', title: 'À l’aéroport', lessonIds: ['l-aeroport'], listenId: 'ec-aeroport-correspondance' },
    { id: 'c3-u2', title: 'Raconter un trajet (passé)', lessonIds: ['g-a2-past-simple'] },
    { id: 'c3-u3', title: 'Parler de ses projets (futur)', lessonIds: ['g-a2-future'] },
    { id: 'c3-u4', title: 'Décrocher un emploi', lessonIds: ['l-entretien'] },
    { id: 'c3-u5', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch4: CurriculumChapter = {
  id: 'c4',
  title: 'Au travail',
  subtitle: 'Compétences, obligations, politesse : les verbes modaux de la vie professionnelle.',
  level: 'A2',
  access: 'paid',
  color: '#8a5a3c',
  units: [
    { id: 'c4-u1', title: 'Can : savoir faire', lessonIds: ['m-can'] },
    { id: 'c4-u2', title: 'Could : demander poliment', lessonIds: ['m-could'] },
    { id: 'c4-u3', title: 'Must : obligation', lessonIds: ['m-must'] },
    { id: 'c4-u4', title: 'Have to : contrainte', lessonIds: ['m-have-to'] },
    { id: 'c4-u5', title: 'Should : conseil', lessonIds: ['m-should'] },
    { id: 'c4-u6', title: 'May / might : la possibilité', lessonIds: ['m-may-might'] },
    { id: 'c4-u7', title: 'Les phrasal verbs du quotidien', lessonIds: ['g-a2-phrasal-daily'] },
    { id: 'c4-u8', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch5: CurriculumChapter = {
  id: 'c5',
  title: 'Gérer les situations difficiles',
  subtitle: 'Réclamation, refus poli, condition, nuance : rester maître de l’échange.',
  level: 'B1',
  access: 'paid',
  color: '#7a5b9e',
  units: [
    { id: 'c5-u1', title: 'Present perfect : le bilan', lessonIds: ['g-b1-present-perfect'] },
    { id: 'c5-u2', title: 'Les conditionnels', lessonIds: ['g-b1-conditionals'] },
    { id: 'c5-u3', title: 'Phrasal verbs professionnels', lessonIds: ['g-b1-phrasal-pro'] },
    { id: 'c5-u4', title: 'Conditionnel 2 : l’hypothèse', lessonIds: ['g-b2-cond-2'] },
    { id: 'c5-u5', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch6: CurriculumChapter = {
  id: 'c6',
  title: 'Prendre la parole',
  subtitle: 'Registres, inversion, argumentation : parler avec précision.',
  level: 'B1+',
  access: 'paid',
  color: '#b4522b',
  units: [
    { id: 'c6-u1', title: 'Choisir son registre', lessonIds: ['g-b2-registers'] },
    { id: 'c6-u2', title: 'L’inversion pour insister', lessonIds: ['g-c1-inversion'] },
    { id: 'c6-u3', title: 'Le passif de presse', lessonIds: ['g-c1-passive-reporting'] },
    { id: 'c6-u4', title: 'Connecteurs et argumentation', lessonIds: ['g-c1-discourse'] },
    { id: 'c6-u5', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

// ---------------------------------------------------------------------------
// Chapitres métiers et avancés (ajoutés) : ils réutilisent eux aussi des
// leçons existantes (modules professionnels, grammaire C2) — aucun contenu
// nouveau n'est dupliqué, aucune leçon n'est retirée des packs.
// ---------------------------------------------------------------------------

const ch7: CurriculumChapter = {
  id: 'c7',
  title: 'Au volant',
  subtitle: 'Chauffeur de taxi, VTC ou interurbain : accueillir, négocier, conduire, encaisser.',
  level: 'B1',
  access: 'paid',
  prerequisiteId: 'c2',
  color: '#c05a2e',
  units: [
    { id: 'c7-u1', title: 'Accueillir et comprendre la destination', lessonIds: ['ch-1-accueil'] },
    { id: 'c7-u2', title: 'Négocier et annoncer le prix', lessonIds: ['ch-2-prix'] },
    { id: 'c7-u3', title: 'En route : circulation et indications', lessonIds: ['ch-3-route'] },
    { id: 'c7-u4', title: 'Paiement, monnaie et mobile money', lessonIds: ['ch-4-paiement'] },
    { id: 'c7-u5', title: 'Au téléphone avec le client', lessonIds: ['ch-5-telephone'] },
    { id: 'c7-u6', title: 'Situations difficiles', lessonIds: ['ch-6-difficile'] },
    { id: 'c7-u7', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch8: CurriculumChapter = {
  id: 'c8',
  title: 'Sécurité et accueil',
  subtitle: 'Contrôler un accès, orienter, refuser poliment, gérer une urgence et rendre compte.',
  level: 'B1',
  access: 'paid',
  prerequisiteId: 'c2',
  color: '#4f6b7a',
  units: [
    { id: 'c8-u1', title: 'Accueillir et contrôler l’accès', lessonIds: ['sc-1-accueil'] },
    { id: 'c8-u2', title: 'Enregistrer et orienter les visiteurs', lessonIds: ['sc-2-visiteurs'] },
    { id: 'c8-u3', title: 'Refuser poliment l’accès', lessonIds: ['sc-3-refus'] },
    { id: 'c8-u4', title: 'Urgences et évacuation', lessonIds: ['sc-4-crise'] },
    { id: 'c8-u5', title: 'Compte-rendu et appel radio', lessonIds: ['sc-5-rapport'] },
    { id: 'c8-u6', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch9: CurriculumChapter = {
  id: 'c9',
  title: 'Hôtellerie',
  subtitle: 'Réception, check-in, demandes, réclamations et service en chambre.',
  level: 'B1+',
  access: 'paid',
  prerequisiteId: 'c2',
  color: '#a8577a',
  units: [
    { id: 'c9-u1', title: 'Réception : réservations', lessonIds: ['ho-1-reservation'] },
    { id: 'c9-u2', title: 'Check-in et check-out', lessonIds: ['ho-2-checkin'] },
    { id: 'c9-u3', title: 'Répondre aux demandes des clients', lessonIds: ['ho-3-demandes'] },
    { id: 'c9-u4', title: 'Gérer une réclamation', lessonIds: ['ho-4-reclamation'] },
    { id: 'c9-u5', title: 'Au restaurant : prendre la commande', lessonIds: ['ho-5-restaurant'] },
    { id: 'c9-u6', title: 'Service en chambre et étages', lessonIds: ['ho-6-chambre'] },
    { id: 'c9-u7', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch10: CurriculumChapter = {
  id: 'c10',
  title: 'Aéroport et tourisme',
  subtitle: 'Enregistrement, annonces, imprévus, cabine — puis accueil et guidage de groupes.',
  level: 'B1+',
  access: 'paid',
  prerequisiteId: 'c2',
  color: '#3f7f8c',
  units: [
    { id: 'c10-u1', title: 'Enregistrement et bagages', lessonIds: ['ae-1-enregistrement'] },
    { id: 'c10-u2', title: 'Annonces et embarquement', lessonIds: ['ae-2-annonces'] },
    { id: 'c10-u3', title: 'Vol retardé ou annulé', lessonIds: ['ae-3-imprevus'] },
    { id: 'c10-u4', title: 'À bord : accueil et sécurité', lessonIds: ['ae-4-cabine'] },
    { id: 'c10-u5', title: 'Service en vol et passagers', lessonIds: ['ae-5-service'] },
    { id: 'c10-u6', title: 'Accueillir un groupe', lessonIds: ['gu-1-accueil'] },
    { id: 'c10-u7', title: 'Présenter les sites', lessonIds: ['gu-2-sites'] },
    { id: 'c10-u8', title: 'Gérer le groupe', lessonIds: ['gu-3-groupe'] },
    { id: 'c10-u9', title: 'Souvenirs et marchandage', lessonIds: ['gu-4-achats'] },
    { id: 'c10-u10', title: 'Incidents et fin de visite', lessonIds: ['gu-5-incidents'] },
    { id: 'c10-u11', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch11: CurriculumChapter = {
  id: 'c11',
  title: 'Vente et relation client',
  subtitle: 'Vendre, encaisser, fidéliser — et tenir un appel difficile jusqu’à la clôture.',
  level: 'B2',
  access: 'paid',
  prerequisiteId: 'c2',
  color: '#8a6d1f',
  units: [
    { id: 'c11-u1', title: 'Accueillir et comprendre le besoin', lessonIds: ['ve-1-accueil'] },
    { id: 'c11-u2', title: 'Présenter les produits', lessonIds: ['ve-2-produit'] },
    { id: 'c11-u3', title: 'Négocier et conclure', lessonIds: ['ve-3-nego'] },
    { id: 'c11-u4', title: 'Paiement, reçu et monnaie', lessonIds: ['ve-4-paiement'] },
    { id: 'c11-u5', title: 'Après-vente et fournisseurs', lessonIds: ['ve-5-apres'] },
    { id: 'c11-u6', title: 'Ouvrir l’appel', lessonIds: ['cc-1-ouverture'] },
    { id: 'c11-u7', title: 'Vérifier l’identité', lessonIds: ['cc-2-identite'] },
    { id: 'c11-u8', title: 'Guider une procédure pas à pas', lessonIds: ['cc-3-procedure'] },
    { id: 'c11-u9', title: 'Mise en attente, transfert et rappel', lessonIds: ['cc-4-attente'] },
    { id: 'c11-u10', title: 'Client mécontent', lessonIds: ['cc-5-colere'] },
    { id: 'c11-u11', title: 'Clore l’appel et gérer le suivi', lessonIds: ['cc-6-cloture'] },
    { id: 'c11-u12', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch12: CurriculumChapter = {
  id: 'c12',
  title: 'Nuance et maîtrise',
  subtitle: 'Subjonctif, idiomes et sous-entendus : dire exactement ce que tu veux dire.',
  level: 'C1',
  access: 'paid',
  color: '#6b4a8a',
  units: [
    { id: 'c12-u1', title: 'Subjonctif et formules figées', lessonIds: ['g-c2-subjunctive'] },
    { id: 'c12-u2', title: 'Idiomes et collocations du travail', lessonIds: ['g-c2-idioms'] },
    { id: 'c12-u3', title: 'Litote, atténuation et sous-entendus', lessonIds: ['g-c2-nuance'] },
    { id: 'c12-u4', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

// Parcours thématiques (ajoutés) : ils bifurquent tôt (chapitre 1 pour la vie
// pratique, chapitre 2 pour l’argent) et restent lisibles depuis le parcours.
const ch13: CurriculumChapter = {
  id: 'c13',
  title: 'Vie pratique et démarches',
  subtitle: 'Papiers, guichet, logement, école, hôpital : se débrouiller dans l’administration.',
  level: 'A2',
  access: 'free',
  prerequisiteId: 'c1',
  color: '#0f766e',
  units: [
    { id: 'c13-u1', title: 'Papiers et pièces d’identité', lessonIds: ['vp-1-papiers'] },
    { id: 'c13-u2', title: 'Au guichet : formulaire et dossier', lessonIds: ['vp-2-guichet'] },
    { id: 'c13-u3', title: 'Louer un logement', lessonIds: ['vp-3-logement'] },
    { id: 'c13-u4', title: 'L’école et les rendez-vous parents', lessonIds: ['vp-4-ecole'] },
    { id: 'c13-u5', title: 'À l’hôpital et l’assurance', lessonIds: ['vp-5-hopital'] },
    {
      id: 'c13-u6',
      title: 'Déplacer ou annuler un rendez-vous',
      lessonIds: ['vp-6-rendez-vous'],
    },
    { id: 'c13-u7', title: 'Entre voisins : rendre service', lessonIds: ['q-5-voisins'] },
    { id: 'c13-u8', title: 'La famille au quotidien', lessonIds: ['q-6-famille'] },
    { id: 'c13-u9', title: 'Une fête au quartier', lessonIds: ['q-7-fete'] },
    { id: 'c13-u10', title: 'Révision du chapitre', lessonIds: [], kind: 'review' },
  ],
};

const ch14: CurriculumChapter = {
  id: 'c14',
  title: 'Argent et sécurité',
  subtitle: 'Banque, mobile money, contrats et arnaques : protéger son argent.',
  level: 'B1',
  access: 'paid',
  prerequisiteId: 'c2',
  color: '#7c6b2f',
  units: [
    { id: 'c14-u1', title: 'À la banque : compte et virement', lessonIds: ['ar-1-banque'] },
    {
      id: 'c14-u2',
      title: 'Mobile money : envoyer, retirer, payer',
      lessonIds: ['ar-2-mobile-money'],
    },
    { id: 'c14-u3', title: 'Repérer une arnaque', lessonIds: ['ar-3-arnaque'] },
    { id: 'c14-u4', title: 'Lire un contrat et négocier', lessonIds: ['ar-4-contrat'] },
    { id: 'c14-u5', title: 'Crédit, épargne et tontine', lessonIds: ['ar-5-credit'] },
    { id: 'c14-u6', title: 'Parler de son salaire et de son travail', lessonIds: ['q-8-salaire'] },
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
