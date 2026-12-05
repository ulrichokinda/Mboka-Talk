// Types du domaine Mboka Talk

export interface VocabItem {
  en: string;
  fr: string;
  /** Phrase d'exemple en anglais */
  example?: string;
  /** Traduction de l'exemple */
  exampleFr?: string;
}

export interface PhraseItem {
  en: string;
  fr: string;
}

export interface DialogueLine {
  who: 'A' | 'B';
  en: string;
  fr: string;
}

export interface Lesson {
  id: string;
  packId: string;
  order: number;
  title: string;
  /** Durée indicative en minutes */
  durationMin: number;
  /** Objectif pédagogique affiché en début de leçon */
  goal: string;
  /** Mise en situation (français) */
  intro: string;
  vocab: VocabItem[];
  phrases: PhraseItem[];
  dialogue: DialogueLine[];
  /** Étiquettes des deux rôles du dialogue (« Vous » = ta partie à répéter) */
  speakers: { a: string; b: string };
  /** Conseil pratique */
  tip?: string;
  /** Règle en une phrase (leçons de grammaire) → carte SRS `rule:` (fiche §5.5) */
  rule?: string;
  /** Niveau du parcours de grammaire : 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2' (fiche §5.2) */
  grammarLevel?: 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2';
}

export interface Pack {
  id: string;
  title: string;
  subtitle: string;
  /** Pack gratuit (premier) ou payant (simulation V1) */
  priceFcfa?: number;
  color: string;
  lessonIds: string[];
  /** Module métier (ex. « Chauffeur ») : regroupé sous les modules professionnels */
  profession?: string;
  /** Emplacement : 'lessons' (page Packs, défaut) ou 'grammar' (page Grammaire) */
  section?: 'lessons' | 'grammar';
  /** Fiche d'urgence du module métier : les phrases à connaître absolument */
  emergency?: { en: string; fr: string }[];
}

// ---- Progression utilisateur ----

export interface ProgressState {
  xp: number;
  streak: number;
  /** Record de streak (fiche §7.2, tableau de bord) */
  streakBest?: number;
  lastActiveDay: string; // YYYY-MM-DD
  completedLessons: Record<string, string>; // lessonId -> date ISO
  /** sons difficiles travaillés : focusId -> date ISO */
  soundsCompleted: Record<string, string>;
  /** activité par jour : YYYY-MM-DD -> nombre d'actions */
  activity: Record<string, number>;
  /** Jeu de quiz « verbes modaux » : meilleur score (bonnes réponses sur 10) */
  modalQuizBest?: number;
  /** Quiz « boîte à outils » : meilleur score (bonnes réponses sur 10) */
  toolboxQuizBest?: number;
  /** Jour de grâce du streak consommé cette semaine (fiche §4.2), format YYYY-MM-DD de la semaine (lundi) */
  graceWeek?: string;
  /** Défi quotidien du jour déjà réussi : YYYY-MM-DD (fiche §4.3) */
  dailyDone?: string;
  /** Heures d'activité : '0'..'23' -> nombre d'actions (fiche §7.1, rappel intelligent) */
  activityHour?: Record<string, number>;
  /** La proposition du mode lite a déjà été faite (détection 2G/saveData, fiche §8.3) */
  dataSaverProposed?: boolean;
  /** Mon code de parrain (fiche §7.3), 6 chars base36 */
  referralCode?: string;
  /** Code d'un parrain saisi (filleul) — marque le code comme consommé */
  referralUsed?: string;
  /** Date ISO du 1er partage de mon code (déclenche la récompense parrain à J+2) */
  referralSharedAt?: string;
  /** Date ISO de réception de la récompense parrain */
  referralRewarded?: string;
  /** Résultat du test de niveau initial (fiche §6.3) */
  placement?: PlacementResult;
  /** L'utilisateur a passé le test de niveau (« Passer » au 1er lancement) */
  placementSkipped?: boolean;
  /** Chapitres validés par le test de passage : id -> date ISO */
  chaptersPassed?: Record<string, string>;
  /** Dialogues d'écoute travaillés : id -> date ISO (fiche §6.1) */
  listensCompleted: Record<string, string>;
  /** Missions d'écrit complétées : id -> date ISO (fiche §6.2) */
  writingCompleted: Record<string, string>;
  /** Histoires lues : id -> date ISO (fiche §10) */
  storiesCompleted?: Record<string, string>;
  /** Chansons travaillées : id -> date ISO (fiche §11) */
  songsCompleted?: Record<string, string>;
  /** Vidéo associée à une chanson : songId -> id YouTube, mémorisé hors-ligne (fiche §11.1) */
  songVideos?: Record<string, string>;
  /** Recalage manuel des lignes clés : songId -> { texte de ligne -> secondes } (§11.2) */
  songLineAt?: Record<string, Record<string, number>>;
  /** Meilleur score du karaoké synchronisé : songId -> points (§11.3) */
  songKaraokeBest?: Record<string, number>;
}

export type SrsBox = 0 | 1 | 2 | 3 | 4 | 5;

type SrsCardKind =
  | 'vocab'
  | 'phrase'
  | 'rule'
  | 'sound'
  | 'expression'
  | 'listen'
  | 'write';

export interface SrsCard {
  /** clé stable : `vocab/phrase:<lessonId>:<index>`, `rule:<lessonId>`, `sound:<focusId>`, `real:<id>` */
  id: string;
  kind: SrsCardKind;
  lessonId: string;
  en: string;
  fr: string;
  example?: string;
  exampleFr?: string;
  box: SrsBox;
  /** date ISO à laquelle la carte redevient due */
  dueAt: string;
  reviews: number;
  lapses: number;
}

export interface ReviewResult {
  card: SrsCard;
  /** 'fail' | 'again' | 'ok' */
  grade: 'fail' | 'again' | 'ok';
}

export interface Settings {
  soundEnabled: boolean;
  autoPlay: boolean;
  unlockedPacks: string[];
  /** Transcriptions des écoutes visibles (fiche §6.1 — défaut : cachées) */
  showTranscripts: boolean;
  /** Rappel quotidien intelligent (fiche §7.1 — effectif seulement si permission accordée) */
  remindersEnabled?: boolean;
  /** L'incitation à activer le rappel a déjà été montrée/gérée */
  reminderPrompted?: boolean;
  /**
   * Rappel du lundi (annonce du nouveau concours hebdomadaire).
   * Absent = activé : le réglage existe pour pouvoir le couper.
   */
  weeklyReminderEnabled?: boolean;
  /** Semaine (lundi `YYYY-MM-DD`) dont l'annonce du concours a déjà été vue */
  weeklyAnnouncementSeen?: string;
  /** Vitesse de la prononciation : 0.5 (lent), 1 (normal), 2 (rapide) */
  speechSpeed?: number;
  /** Langue de l'interface (fiche §8.1 — 'fr' par défaut) */
  uiLang?: string;
  /** Vitesse de lecture des chansons, mémorisée d'une session à l'autre (fiche §11.3) */
  songSpeed?: number;
  /** Palier de difficulté choisi par l'utilisateur pour le karaoké (§11.3) */
  songDifficulty?: string;
  /** Mode économie de données (fiche §8.3 — audio TTS, MP3 non annoncés hors-ligne) */
  dataSaver?: boolean;
}

// ---- Module « Sons difficiles » (discrimination phonétique sans IA) ----

/** Mot d'exemple d'un focus sonore, avec contexte métier éventuel. */
interface SoundWord {
  en: string;
  fr: string;
  /** Contexte d'usage (ex. « vendeur », « réception ») */
  job?: string;
}

/** Paire minimale : deux mots qui ne diffèrent que par le son travaillé. */
interface SoundPair {
  id: string;
  a: string;
  b: string;
  /** Ce qui change entre les deux (en français, pour l'oreille) */
  note: string;
  /** Contexte métier d'usage (ex. « vendeur : chip vs cheap ») */
  job?: string;
}

/** Phrase de shadowing : on écoute, puis on répète pour soi-même (sans IA). */
interface SoundShadowLine {
  /** Optionnel : stable dans l'ordre du focus sinon (index) */
  id?: string;
  en: string;
  fr: string;
  /** Métier lié (étiquette courte) */
  job?: string;
}

/** Un focus sonore = un son (ou une opposition de sons) à travailler. */
export interface SoundFocus {
  id: string;
  title: string;
  /** Ex. « /θ/ vs /s/ » */
  ipa: string;
  /** Difficulté ressentie 1-3 */
  difficulty: 1 | 2 | 3;
  /** Pourquoi c'est dur pour un francophone (Afrique francophone) */
  why: string;
  /** Astuce d'articulation */
  tip: string;
  pairs: SoundPair[];
  words: SoundWord[];
  shadowing: SoundShadowLine[];
  /** Ids des packs métiers où ce son compte le plus (liens croisés) */
  jobs: string[];
}

// ---- Écoute progressive (fiche §6.1) : dialogues réels à comprendre ----

/** Ligne d'un dialogue d'écoute : même structure que DialogueLine + rôle nommé. */
interface ListenLine {
  /** Optionnel : stable sinon par index */
  id?: string;
  who: 'A' | 'B';
  /** Nom court du rôle (« Chauffeur », « Client ») */
  name?: string;
  en: string;
  fr: string;
}

/** Question QCM d'écoute (globale ou ciblée sur une réplique). */
export interface ListenQuestion {
  q: string;
 options: string[];
  answer: string;
  /** Explication affichée après réponse */
  explain: string;
  /** Index de la réplique concernée (question ciblée) — global si absent */
  lineIndex?: number;
}

/** Un dialogue d'écoute = une situation réelle complète à comprendre. */
export interface ListenExercise {
  id: string;
  title: string;
  /** Pack métier ou tronc de rattachement (liens croisés) */
  packId: string;
  /** 'a1' | 'a2' | 'b1' — repère de niveau affiché */
  level: 'a1' | 'a2' | 'b1';
  /** Mise en situation (français, une phrase) */
  scene: string;
  lines: ListenLine[];
  /** 2-3 questions de compréhension globale (1re écoute, sans texte) */
  global: ListenQuestion[];
  /** Questions ciblées par réplique (2e écoute segmentée) */
  perLine?: ListenQuestion[];
  /** Mots/expressions du dialogue ajoutables à la révision */
  keywords?: { en: string; fr: string }[];
}

// ---- Écrit guidé (fiche §6.2) : SMS, WhatsApp, e-mail ----

/** Mission d'écrit : un message réel à produire (≤ 60 mots), corrigé localement. */
export interface WritingTask {
  id: string;
  /** Canal du message réel */
  channel: 'sms' | 'whatsapp' | 'email';
  /** 'a1' | 'a2' | 'b1' — repère de niveau affiché */
  level: 'a1' | 'a2' | 'b1';
  /** Pack de rattachement (liens croisés) */
  packId: string;
  /** Titre court */
  title: string;
  /** Consigne concrète en français */
  brief: string;
  /** Éléments obligatoires : vérifiés par expressions régulières */
  required: { key: string; label: string; patterns: RegExp[] }[];
  /** Pièges du francophone : détection → correction → explication */
  traps: { pattern: RegExp; fix: string; note: string }[];
  /** Fragments corrects + leurres (mission guidée, niveau 1) */
  fragments: { text: string; ok: boolean }[];
  /** Ordre correct des fragments ok */
  correctOrder: string[];
  /** Message modèle (la cible, EN/FR) */
  model: { en: string; fr: string };
  /** Leçons qui préparent la mission (renvoi croisé) */
  lessonIds?: string[];
}

// ---- Conjugaison anglaise (fiche §9) : fiches de temps + exercices ----

/** Une forme conjuguée affichée dans le tableau (contractions incluses d'emblée, §9.1). */
interface ConjugForm {
  en: string;
  /** Contraction usuelle si elle existe (I am → I'm) */
  short?: string;
  fr: string;
}

/** Tableau de conjugaison : les 6 personnes (affirmatif) + négatif/question. */
interface ConjugTable {
  forms: ConjugForm[];
  negative: { rule: string; examples: string[] };
  question: { rule: string; examples: string[] };
}

/** Un temps de conjugaison = une fiche (§9.1). */
export interface ConjugTense {
  id: string;
  title: string;
  /** Priorité pédagogique (étoiles affichées) */
  priority: 1 | 2 | 3;
  /** Niveau de la leçon-mère (repère, oriente sans verrouiller) */
  level: 'a1' | 'a2' | 'b1' | 'b2';
  /** Leçon de grammaire qui approfondit le temps (renvoi croisé §9.4) */
  lessonId?: string;
  /** Règle en français : une phrase + une exception (format « La règle » §5.2) */
  rule: string;
  exception: string;
  /** Emploi principal (une ligne, orienté situations pro) */
  usage: string;
  table: ConjugTable;
  /** Exemples contextualisés (§9.2) — source citée si reprise de l'app */
  examples: { en: string; fr: string; source?: string }[];
  /** Contenu de la carte SRS conj:<time> (§9.3) */
  srsFront: string;
  srsBack: string;
}

/** Verbe irrégulier du corpus (les 20 plus fréquents du vocabulaire existant, §9.1). */
export interface IrregularVerb {
  base: string;
  past: string;
  participle: string;
  fr: string;
  /** Où le verbe apparaît dans l'app (leçon ou module) */
  source: string;
}

/** Question de quiz conjugaison — format quiz modaux (§9.3). */
export interface ConjugQuizItem {
  /** Temps concerné (lien fiche) */
  tenseId: string;
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

/** Exercice de transformation (§9.3) : mettre au temps/forme demandée. */
export interface ConjugTransform {
  tenseId: string;
  /** Consigne affichée (« Mets à la forme question ») */
  task: string;
  prompt: string;
  answer: string;
  /** Alternative acceptée (insensible casse/ponctuation, §6.2) — variantes séparées par | */
  alt?: string;
  explain: string;
}

// ---- Histoires courtes (fiche §10) : immersion narrative ancrée en Afrique ----

/** Un paragraphe d'histoire : EN (jouable) + FR (masqué par défaut, §10.2). */
interface StoryParagraph {
  en: string;
  fr: string;
}

/** Mot du glossaire : surligné dans le texte, traduction au clic (§10.2). */
interface StoryWord {
  en: string;
  fr: string;
}

/** Question de compréhension (QCM ou vrai/faux, §10.2). */
export interface StoryQuestion {
  q: string;
  options: string[];
  answer: string;
  explain: string;
}

/** Une histoire courte : création originale, conte adapté, ou texte libre importé (§10.1). */
export interface Story {
  id: string;
  title: { en: string; fr: string };
  /**
   * 'original'  — création Mboka Talk ;
   * 'folktale'  — conte traditionnel, adaptation libre (domaine public, §10.1) ;
   * 'sourced'   — texte sous licence libre importé d'une source citée (CC BY…).
   */
  origin: { kind: 'original' | 'folktale' | 'sourced'; note: string };
  /** Attributions obligatoires pour tout texte importé (licence libre, §10.1.4). */
  attribution?: {
    /** Auteur du texte original (crédit obligatoire sous CC BY) */
    author: string;
    /** URL de la page source de l'histoire (licence vérifiable) */
    sourceUrl: string;
    /** Nom de la licence, p.ex. 'CC BY 4.0' */
    license: string;
    /** Lien vers le texte de la licence */
    licenseUrl: string;
    /** Nom de la plateforme/source (p.ex. 'African Storybook') */
    sourceName: string;
    /** Pays/ région d'origine du récit (ancrage culturel §10.1) */
    country?: string;
  };
  level: 'a1' | 'a2' | 'b1';
  /** Situation (une phrase FR) */
  intro: string;
  paragraphs: StoryParagraph[];
  glossary: StoryWord[];
  questions: StoryQuestion[];
  /** Leçons/packs qui préparent le vocabulaire (renvoi croisé §10.5) */
  relatedLessons?: string[];
}

// ---- Chansons (fiche §11) : apprendre l'anglais par la musique ----

/** Genre musical (fiche §11) — regroupement de la liste et ambiance. */
type SongGenre = 'gospel' | 'rap' | 'rnb' | 'populaire';

/** Ligne clé d'une chanson, horodatée pour le défilement synchronisé (§11.2). */
export interface SongLine {
  /** Instant de la vidéo, en secondes */
  at: number;
  en: string;
  fr: string;
}

/**
 * Une chanson enseignée : citation courte attribuée, jamais de paroles intégrales
 * (§11.2 point 3 — aucune reproduction de texte protégé).
 */
export interface Song {
  id: string;
  title: string;
  artist: string;
  genre: SongGenre;
  level: 'a1' | 'a2' | 'b1';
  /** Pays / scène musicale : contexte culturel affiché sur la fiche */
  scene: string;
  /** Une phrase FR : ce qu'on apprend avec cette chanson */
  intro: string;
  /** Requête de recherche YouTube Data v3 (« titre artiste ») — §11.1 */
  youtubeQuery: string;
  /** id YouTube embarqué et vérifié, si on en fournit un (facultatif) */
  videoId?: string;
  /** Droits : citation courte attribuée en V1 (§11.2 point 3) */
  rights: { kind: 'citation' | 'original'; note: string };
  /** Lignes clés synchronisées (3-6) */
  lines: SongLine[];
  /** Expressions à retenir, ajoutables à la révision en un geste */
  glossary: StoryWord[];
  questions: StoryQuestion[];
  /** Transformations corrigées localement (forme écrite correcte, §11.4) */
  transforms?: SongTransform[];
  /** Leçons qui préparent le vocabulaire (renvoi croisé §11.6) */
  relatedLessons?: string[];
}

/**
 * Transformation (§11.4) : remettre une expression entendue en contexte utile,
 * corrigée localement par normalisation (même mécanique que §6.2 / §9.3).
 */
export interface SongTransform {
  /** Consigne affichée (« Mets à la forme négative ») */
  task: string;
  prompt: string;
  answer: string;
  /** Variantes acceptées (contractions…), séparées par | */
  alt?: string;
  explain: string;
}

// ---- Comptes & paiements (fiche §12) ----

/**
 * Compte utilisateur (fiche §12.1). `provider` distingue un vrai compte
 * Firebase d'un compte de démonstration local (utilisé quand Firebase n'est
 * pas configuré : l'app reste 100 % utilisable hors-ligne).
 */
export interface AccountUser {
  uid: string;
  email?: string;
  displayName?: string;
  phone?: string;
  provider: 'firebase' | 'local';
  /** Date ISO de création du compte (ou de 1re connexion locale) */
  createdAt: string;
}

/** Statut d'un encaissement SasPay (fiche §12.2). */
export type PaymentStatus = 'pending' | 'success' | 'failed';

/**
 * Abonnement mensuel unique (fiche §12.2 — « un seul abonnement, tous les
 * packs »). `expiresAt` est recalculé à chaque encaissement confirmé ; l'app
 * le relit hors-ligne pour décider du déblocage (jamais de vérification réseau
 * à l'ouverture).
 */
export interface Subscription {
  status: 'active' | 'canceled';
  startedAt: string;
  expiresAt: string;
  /** Id de la dernière transaction (reçus) */
  lastPaymentId?: string;
}

/**
 * Un encaissement (reçu local, fiche §12.3) : cotise l'abonnement mensuel ou
 * un code d'accès. Sert d'« entitlement » restaurable sur un autre appareil.
 */
export interface Purchase {
  /** Id de transaction SasPay (ou id local en mode simulation) */
  id: string;
  packId: string;
  amountFcfa: number;
  /** Devise ISO 4217 — XOF pour la zone franc CFA */
  currency: string;
  status: PaymentStatus;
  /** Fournisseur d'encaissement (SasPay) */
  provider: 'saspay';
  /** Réseau mobile money utilisé (ex. « mtn_bj », « orange_ci ») */
  network?: string;
  /** Numéro débité (chiffres seuls, jamais affiché en entier) */
  msisdn?: string;
  createdAt: string;
  /** Date ISO de confirmation serveur (mode `success`) */
  verifiedAt?: string;
  /** Source du déblocage : abonnement, code d'accès, parrainage */
  via?: 'checkout' | 'access-code' | 'referral';
  /** Intervalle de facturation (abonnement mensuel) */
  interval?: 'month';
}

// ---- Test de niveau initial (fiche §6.3) ----

export interface PlacementQuestion {
  /** Type de question : écoute, vocabulaire utile, lecture rapide */
  kind: 'listen' | 'vocab' | 'read';
  q: string;
  options: string[];
  answer: string;
  /** Texte à écouter (audio préenregistré ou TTS) */
  audio?: string;
  /** Focus « sons difficiles » si l'audio préenregistré existe */
  audioFocus?: string;
  /** Question plus difficile : posée seulement si le calibrage est bon */
  hard?: boolean;
  explain: string;
}

export interface PlacementResult {
  /** Niveau suggéré */
  level: 'a1' | 'a2' | 'b1';
  /** Date ISO du passage */
  date: string;
  /** Score brut : bonnes réponses / questions posées */
  score: number;
  asked: number;
}

// ---- Boîte à outils (fiche §5.2) : références consultables hors-ligne ----
// Quatre familles de contenu « on cherche un mot, pas une leçon » : 400 phrases
// du quotidien, adverbes, prépositions, verbes groupés par fonction, adjectifs,
// et les tables BE / HAVE — tout est bilingue et toujours accompagné d'un
// exemple complet, parce qu'un mot sans phrase ne s'apprend pas.

/** Paire EN/FR minimale (phrase utile ou exemple). */
interface ToolPhrase {
  en: string;
  fr: string;
}

/** Un thème de phrases utiles (ex. « Au marché »), 20 phrases chacune. */
export interface PhraseTheme {
  id: string;
  title: string;
  emoji: string;
  /** À quoi sert le thème, en une phrase */
  subtitle: string;
  phrases: ToolPhrase[];
}

/** Entrée de référence : la forme, son sens, son mode d'emploi, un exemple. */
export interface ToolEntry {
  en: string;
  fr: string;
  /** Mode d'emploi : position dans la phrase, construction, piège du français */
  note?: string;
  example: string;
  exampleFr: string;
}

/** Groupe d'entrées (ex. « Adverbes de fréquence »). */
export interface ToolGroup {
  id: string;
  title: string;
  emoji: string;
  /** La règle générale du groupe, en une phrase */
  subtitle: string;
  entries: ToolEntry[];
}

/** Erreur classique du francophone, corrigée côte à côte. */
interface BeHaveTrap {
  /** Le sens à rendre, en français */
  fr: string;
  /** Ce que dit le francophone (faux) */
  wrong: string;
  /** Ce que dit l'anglophone (juste) */
  right: string;
  note: string;
}

/** Une section des tables BE / HAVE : un usage, ses exemples, ses pièges. */
export interface BeHaveSection {
  id: string;
  verb: 'be' | 'have';
  title: string;
  /** La règle en une ligne */
  rule: string;
  explanation: string;
  examples: ToolPhrase[];
  traps?: BeHaveTrap[];
}
