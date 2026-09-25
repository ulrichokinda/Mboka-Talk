// Écrit guidé (fiche projet — Priorité 6, §6.2) : 18 missions de messages réels
// (6 SMS · 6 WhatsApp · 6 e-mail ≤ 60 mots), A1 → B1. Correction 100 % locale,
// sans IA : checklist obligatoire (regex) + pièges du francophone (regex) +
// comparaison au message modèle. Le modèle reste la vraie correction pédagogique.
//
// Ajouter une mission = ajouter une entrée ici. Texte seul (~15 Ko), zéro audio.

import type { WritingTask } from '../types';

// Pièges récurrents réutilisables entre missions (détection par regex, sans IA).
const T = {
  agree: {
    pattern: /\bi\s+am\s+agree\b/i,
    fix: 'I agree',
    note: '« agree » est un verbe : pas de « am » devant (« I am agree » n’existe pas).',
  },
  years: {
    pattern: /\bi\s+have\s+\d+\s+years\b/i,
    fix: 'I am … years old',
    note: 'L’âge se dit « I am 25 years old », jamais « I have 25 years ».',
  },
  depend: {
    pattern: /\bit\s+is\s+depends\b/i,
    fix: 'It depends',
    note: '« depend » est déjà un verbe : pas de « is » devant.',
  },
  infos: {
    pattern: /\binformations\b/i,
    fix: 'information (indénombrable)',
    note: '« information » n’a pas de pluriel en anglais.',
  },
  spaceBeforePunct: {
    pattern: /\s+[!?;.]/,
    fix: 'pas d’espace avant la ponctuation',
    note: 'En anglais, on colle la ponctuation au mot précédent : « tomorrow. » et non « tomorrow . »',
  },
  veryGoodClose: {
    pattern: /(^|\n)\s*very good\s*(\n|$)/i,
    fix: 'Best regards',
    note: '« Very good » ne clôt pas un e-mail. Utilise « Best regards » ou « Thank you ».',
  },
  iWillSendToYou: {
    pattern: /\bsend\s+to\s+you\b/i,
    fix: 'send you',
    note: '« I will send you the price » — pas de « to » avec « send you ».',
  },
  doubleSubject: {
    pattern: /\bi\s+will\s+i\s+am\b/i,
    fix: 'I will … / I am …',
    note: 'Un seul sujet par phrase : « I will call you » ou « I am coming », pas les deux collés.',
  },
} as const;

export const WRITING_TASKS: WritingTask[] = [
  // ======================= SMS (6) =======================
  {
    id: 'w-sms-retard',
    channel: 'sms',
    level: 'a1',
    packId: 'pack-debut',
    title: 'Prévenir d’un retard (SMS)',
    brief:
      'Tu es en retard à un rendez-vous avec un client anglophone. Envoie-lui un SMS : excuse-toi et donne ta nouvelle heure d’arrivée (10 h 30).',
    required: [
      { key: 'sorry', label: 'Une excuse', patterns: [/sorry/i] },
      { key: 'late', label: 'Dire qu’on est en retard', patterns: [/late|delayed/i] },
      { key: 'time', label: 'La nouvelle heure (10:30)', patterns: [/10\s*[:.]?\s*30|half past ten/i] },
    ],
    traps: [T.spaceBeforePunct, T.doubleSubject],
    fragments: [
      { text: 'I am', ok: true },
      { text: 'You are', ok: false },
      { text: ' sorry,', ok: true },
      { text: ' happy,', ok: false },
      { text: ' I am late.', ok: true },
      { text: ' I am lost.', ok: false },
      { text: ' I will arrive at 10:30.', ok: true },
      { text: ' I leave now.', ok: false },
    ],
    correctOrder: ['I am', ' sorry,', ' I am late.', ' I will arrive at 10:30.'],
    model: {
      en: 'I am sorry, I am late. I will arrive at 10:30. Thank you for waiting.',
      fr: 'Je suis désolé, je suis en retard. J’arriverai à 10 h 30. Merci d’attendre.',
    },
    lessonIds: ['t-heures'],
  },
  {
    id: 'w-sms-confirmation',
    channel: 'sms',
    level: 'a1',
    packId: 'pack-debut',
    title: 'Confirmer un rendez-vous (SMS)',
    brief:
      'Confirme par SMS ton rendez-vous de demain 14 h avec le fournisseur. Demande-lui de confirmer.',
    required: [
      { key: 'tomorrow', label: 'Demain', patterns: [/tomorrow/i] },
      { key: 'time', label: 'L’heure (2 pm / 14:00)', patterns: [/2\s*pm|14\s*[:.]?00|two pm/i] },
      { key: 'confirm', label: 'Demander confirmation', patterns: [/confirm/i] },
    ],
    traps: [T.spaceBeforePunct],
    fragments: [
      { text: 'Our meeting is', ok: true },
      { text: 'Our money is', ok: false },
      { text: ' tomorrow at 2 pm.', ok: true },
      { text: ' yesterday at 2 pm.', ok: false },
      { text: ' Please confirm.', ok: true },
      { text: ' Please cancel.', ok: false },
    ],
    correctOrder: ['Our meeting is', ' tomorrow at 2 pm.', ' Please confirm.'],
    model: {
      en: 'Our meeting is tomorrow at 2 pm. Please confirm. Thank you!',
      fr: 'Notre rendez-vous est demain à 14 h. Merci de confirmer. Merci !',
    },
    lessonIds: ['t-heures'],
  },
  {
    id: 'w-sms-livraison',
    channel: 'sms',
    level: 'a1',
    packId: 'pro-vente',
    title: 'Annoncer une livraison (SMS)',
    brief:
      'Un client attend sa commande. Envoie-lui un SMS : la livraison arrive demain matin et tu es désolé pour l’attente.',
    required: [
      { key: 'delivery', label: 'La livraison', patterns: [/deliver/i] },
      { key: 'tomorrow', label: 'Demain matin', patterns: [/tomorrow/i] },
      { key: 'sorry', label: 'Une excuse', patterns: [/sorry/i] },
    ],
    traps: [T.spaceBeforePunct, T.iWillSendToYou],
    fragments: [
      { text: 'Your delivery arrives', ok: true },
      { text: 'Your invoice arrives', ok: false },
      { text: ' tomorrow morning.', ok: true },
      { text: ' yesterday morning.', ok: false },
      { text: ' Sorry for the wait.', ok: true },
      { text: ' Happy for the wait.', ok: false },
    ],
    correctOrder: ['Your delivery arrives', ' tomorrow morning.', ' Sorry for the wait.'],
    model: {
      en: 'Your delivery arrives tomorrow morning. Sorry for the wait. Thank you!',
      fr: 'Votre livraison arrive demain matin. Désolé pour l’attente. Merci !',
    },
    lessonIds: ['ve-4-paiement'],
  },
  {
    id: 'w-sms-paiement',
    channel: 'sms',
    level: 'a2',
    packId: 'pro-chauffeur',
    title: 'Envoyer les coordonnées de paiement (SMS)',
    brief:
      'Un client doit te payer par mobile money. Envoie-lui un SMS avec le montant (15 000 francs) et une question de confirmation.',
    required: [
      { key: 'amount', label: 'Le montant (15 000)', patterns: [/15[\s,]*000|fifteen thousand/i] },
      { key: 'momo', label: 'Mobile money', patterns: [/mobile\s*money|momo/i] },
      { key: 'confirm', label: 'Demander de confirmer', patterns: [/confirm|let me know/i] },
    ],
    traps: [T.spaceBeforePunct],
    fragments: [
      { text: 'The fare is 15,000 francs.', ok: true },
      { text: 'The fear is 15,000 francs.', ok: false },
      { text: ' Send by mobile money,', ok: true },
      { text: ' Send by mobile phone,', ok: false },
      { text: ' please confirm when done.', ok: true },
      { text: ' please forget when done.', ok: false },
    ],
    correctOrder: ['The fare is 15,000 francs.', ' Send by mobile money,', ' please confirm when done.'],
    model: {
      en: 'The fare is 15,000 francs. Send by mobile money, please confirm when done.',
      fr: 'La course est à 15 000 francs. Envoie par mobile money, confirme quand c’est fait.',
    },
    lessonIds: ['ch-2-prix'],
  },
  {
    id: 'w-sms-absence',
    channel: 'sms',
    level: 'a2',
    packId: 'pack-debut',
    title: 'Se faire remplacer (SMS)',
    brief:
      'Tu es malade et tu ne peux pas aller au travail. Envoie un SMS à ton chef : dis que tu es malade et que tu reviens demain.',
    required: [
      { key: 'sick', label: 'Être malade', patterns: [/sick|ill|not well/i] },
      { key: 'today', label: 'Ne pas venir aujourd’hui', patterns: [/today/i] },
      { key: 'back', label: 'Revenir demain', patterns: [/tomorrow|back/i] },
    ],
    traps: [T.spaceBeforePunct],
    fragments: [
      { text: 'I am sick today.', ok: true },
      { text: 'I am sick yesterday.', ok: false },
      { text: ' I cannot come to work.', ok: true },
      { text: ' I can come to work.', ok: false },
      { text: ' I will be back tomorrow.', ok: true },
      { text: ' I will be back last week.', ok: false },
    ],
    correctOrder: ['I am sick today.', ' I cannot come to work.', ' I will be back tomorrow.'],
    model: {
      en: 'I am sick today. I cannot come to work. I will be back tomorrow.',
      fr: 'Je suis malade aujourd’hui. Je ne peux pas venir travailler. Je serai de retour demain.',
    },
    lessonIds: ['t-medecin'],
  },
  {
    id: 'w-sms-adresse',
    channel: 'sms',
    level: 'a1',
    packId: 'pro-chauffeur',
    title: 'Confirmer le lieu de prise en charge (SMS)',
    brief:
      'Un client a réservé ta course. Envoie-lui un SMS : tu es en route et tu demandes le point exact de rendez-vous.',
    required: [
      { key: 'coming', label: 'Dire qu’on arrive', patterns: [/coming|on my way|arriving/i] },
      { key: 'where', label: 'Demander le lieu', patterns: [/where/i] },
      { key: 'you', label: 'Formule polie (please)', patterns: [/please/i] },
    ],
    traps: [T.spaceBeforePunct],
    fragments: [
      { text: 'I am coming now.', ok: true },
      { text: 'I am going now.', ok: false },
      { text: ' Where is the pick-up point,', ok: true },
      { text: ' What is the pick-up point,', ok: false },
      { text: ' please?', ok: true },
      { text: ' thanks?', ok: false },
    ],
    correctOrder: ['I am coming now.', ' Where is the pick-up point,', ' please?'],
    model: {
      en: 'I am coming now. Where is the pick-up point, please?',
      fr: 'J’arrive. Où est le point de prise en charge, s’il vous plaît ?',
    },
    lessonIds: ['ch-1-accueil'],
  },

  // ======================= WhatsApp (6) =======================
  {
    id: 'w-wa-prix',
    channel: 'whatsapp',
    level: 'a2',
    packId: 'pro-vente',
    title: 'Envoyer une liste de prix (WhatsApp)',
    brief:
      'Un client veut tes prix. Envoie-lui un message WhatsApp : tu envoies la liste de prix ce soir et tu restes disponible pour des questions.',
    required: [
      { key: 'pricelist', label: 'La liste de prix', patterns: [/price\s*list|prices/i] },
      { key: 'tonight', label: 'Ce soir', patterns: [/tonight|this evening/i] },
      { key: 'available', label: 'Rester disponible', patterns: [/available|ask/i] },
    ],
    traps: [T.iWillSendToYou, T.spaceBeforePunct],
    fragments: [
      { text: 'I will send you', ok: true },
      { text: 'I will send to you', ok: false },
      { text: ' the price list tonight.', ok: true },
      { text: ' the price list yesterday.', ok: false },
      { text: ' Ask me if you have questions.', ok: true },
      { text: ' Ask me if you have money.', ok: false },
    ],
    correctOrder: ['I will send you', ' the price list tonight.', ' Ask me if you have questions.'],
    model: {
      en: 'I will send you the price list tonight. Ask me if you have questions.',
      fr: 'Je vous envoie la liste de prix ce soir. Posez-moi vos questions si besoin.',
    },
    lessonIds: ['ve-5-apres'],
  },
  {
    id: 'w-wa-stock',
    channel: 'whatsapp',
    level: 'a2',
    packId: 'pro-vente',
    title: 'Répondre sur la disponibilité (WhatsApp)',
    brief:
      'Un client demande si l’article est disponible. Réponds sur WhatsApp : oui en bleu, non en rouge, et propose de le garder pour lui.',
    required: [
      { key: 'available', label: 'Disponibilité', patterns: [/available|in stock/i] },
      { key: 'keep', label: 'Le garder pour le client', patterns: [/keep|reserve|hold/i] },
      { key: 'you', label: 'S’adresser au client (you)', patterns: [/\byou\b/i] },
    ],
    traps: [T.spaceBeforePunct],
    fragments: [
      { text: 'Yes, it is available in blue.', ok: true },
      { text: 'Yes, it is available yesterday.', ok: false },
      { text: ' I can keep it for you', ok: true },
      { text: ' I can keep it for me', ok: false },
      { text: ' until tomorrow.', ok: true },
      { text: ' until last week.', ok: false },
    ],
    correctOrder: ['Yes, it is available in blue.', ' I can keep it for you', ' until tomorrow.'],
    model: {
      en: 'Yes, it is available in blue. I can keep it for you until tomorrow.',
      fr: 'Oui, il est disponible en bleu. Je peux vous le garder jusqu’à demain.',
    },
    lessonIds: ['ve-2-produit'],
  },
  {
    id: 'w-wa-commande',
    channel: 'whatsapp',
    level: 'b1',
    packId: 'pro-vente',
    title: 'Confirmer une commande (WhatsApp)',
    brief:
      'Un importateur a commandé 200 pièces. Confirme sur WhatsApp : la commande, le prix unitaire 3 000 F, la livraison le 28.',
    required: [
      { key: 'pieces', label: 'La quantité (200)', patterns: [/200|two hundred/i] },
      { key: 'price', label: 'Le prix unitaire (3 000)', patterns: [/3[\s,]*000|three thousand/i] },
      { key: 'date', label: 'La livraison (le 28)', patterns: [/28/i] },
    ],
    traps: [T.iWillSendToYou, T.spaceBeforePunct, T.infos],
    fragments: [
      { text: 'Your order of 200 pieces is confirmed.', ok: true },
      { text: 'Your order of 200 pieces is cancelled.', ok: false },
      { text: ' Unit price: 3,000 francs.', ok: true },
      { text: ' Unit price: 30,000 francs.', ok: false },
      { text: ' Delivery on the 28th.', ok: true },
      { text: ' Delivery on the 82nd.', ok: false },
    ],
    correctOrder: [
      'Your order of 200 pieces is confirmed.',
      ' Unit price: 3,000 francs.',
      ' Delivery on the 28th.',
    ],
    model: {
      en: 'Your order of 200 pieces is confirmed. Unit price: 3,000 francs. Delivery on the 28th.',
      fr: 'Votre commande de 200 pièces est confirmée. Prix unitaire : 3 000 F. Livraison le 28.',
    },
    lessonIds: ['ve-3-nego'],
  },
  {
    id: 'w-wa-changement',
    channel: 'whatsapp',
    level: 'a2',
    packId: 'pro-chauffeur',
    title: 'Prévenir d’un changement (WhatsApp)',
    brief:
      'Le client attend ta voiture, mais tu es bloqué dans la circulation. Préviens sur WhatsApp : 15 minutes de retard et une excuse.',
    required: [
      { key: 'traffic', label: 'Bloqué (trafic)', patterns: [/traffic|stuck|delayed/i] },
      { key: 'minutes', label: '15 minutes de retard', patterns: [/15|fifteen/i] },
      { key: 'sorry', label: 'Une excuse', patterns: [/sorry/i] },
    ],
    traps: [T.spaceBeforePunct],
    fragments: [
      { text: 'I am stuck in traffic.', ok: true },
      { text: 'I am lucky in traffic.', ok: false },
      { text: ' I will be 15 minutes late.', ok: true },
      { text: ' I will be 15 minutes early.', ok: false },
      { text: ' I am sorry about that.', ok: true },
      { text: ' I am happy about that.', ok: false },
    ],
    correctOrder: ['I am stuck in traffic.', ' I will be 15 minutes late.', ' I am sorry about that.'],
    model: {
      en: 'I am stuck in traffic. I will be 15 minutes late. I am sorry about that.',
      fr: 'Je suis bloqué dans la circulation. J’aurai 15 minutes de retard. Je suis désolé.',
    },
    lessonIds: ['ch-5-telephone'],
  },
  {
    id: 'w-wa-hotel-navette',
    channel: 'whatsapp',
    level: 'a2',
    packId: 'pro-hotel',
    title: 'Confirmer la navette (WhatsApp)',
    brief:
      'Un client de l’hôtel demande la navette. Confirme sur WhatsApp : prise en charge à 6 h à la réception et demande son numéro de chambre.',
    required: [
      { key: 'shuttle', label: 'La navette', patterns: [/shuttle/i] },
      { key: 'time', label: '6 heures', patterns: [/6\s*(am|:00)?/i] },
      { key: 'room', label: 'Numéro de chambre', patterns: [/room/i] },
    ],
    traps: [T.spaceBeforePunct],
    fragments: [
      { text: 'The airport shuttle picks you up at 6 am', ok: true },
      { text: 'The airport shuttle picks you up at 6 pm', ok: false },
      { text: ' at the reception.', ok: true },
      { text: ' at the market.', ok: false },
      { text: ' What is your room number?', ok: true },
      { text: ' What is your room key?', ok: false },
    ],
    correctOrder: [
      'The airport shuttle picks you up at 6 am',
      ' at the reception.',
      ' What is your room number?',
    ],
    model: {
      en: 'The airport shuttle picks you up at 6 am at the reception. What is your room number?',
      fr: 'La navette aéroport passe vous prendre à 6 h à la réception. Quel est votre numéro de chambre ?',
    },
    lessonIds: ['ho-3-demandes'],
  },
  {
    id: 'w-wa-visite',
    channel: 'whatsapp',
    level: 'b1',
    packId: 'pro-securite',
    title: 'Prévenir d’une visite (WhatsApp)',
    brief:
      'Un visiteur anglophone attend un rendez-vous demain à 9 h. Envoie le message du service : nom du visiteur à donner à l’accueil et badge à récupérer.',
    required: [
      { key: 'tomorrow', label: 'Demain à 9 h', patterns: [/tomorrow/i] },
      { key: 'name', label: 'Donner son nom à l’accueil', patterns: [/name/i] },
      { key: 'badge', label: 'Le badge', patterns: [/badge|pass/i] },
    ],
    traps: [T.spaceBeforePunct, T.infos],
    fragments: [
      { text: 'Your visit is tomorrow at 9 am.', ok: true },
      { text: 'Your visit is yesterday at 9 am.', ok: false },
      { text: ' Give your name at the reception,', ok: true },
      { text: ' Hide your name at the reception,', ok: false },
      { text: ' then collect your badge.', ok: true },
      { text: ' then forget your badge.', ok: false },
    ],
    correctOrder: [
      'Your visit is tomorrow at 9 am.',
      ' Give your name at the reception,',
      ' then collect your badge.',
    ],
    model: {
      en: 'Your visit is tomorrow at 9 am. Give your name at the reception, then collect your badge.',
      fr: 'Votre visite est demain à 9 h. Donnez votre nom à l’accueil, puis récupérez votre badge.',
    },
    lessonIds: ['sc-2-visiteurs'],
  },

  // ======================= E-mail (6) =======================
  {
    id: 'w-mail-reponse',
    channel: 'email',
    level: 'b1',
    packId: 'pro-callcenter',
    title: 'Répondre à une réclamation (e-mail)',
    brief:
      'Un client a écrit pour une ligne coupée. Réponds par e-mail : excuse-toi, dis que le problème est réglé et que la ligne revient dans l’heure. Termine par « Best regards ».',
    required: [
      { key: 'sorry', label: 'Une excuse', patterns: [/sorry|apolog/i] },
      { key: 'fixed', label: 'Le problème est réglé', patterns: [/fixed|solved|resolved|restored|back/i] },
      { key: 'close', label: 'Formule de clôture', patterns: [/best regards|kind regards|sincerely/i] },
    ],
    traps: [T.veryGoodClose, T.spaceBeforePunct, T.infos],
    fragments: [
      { text: 'Dear Sir,\n\n', ok: true },
      { text: 'Hello my friend,\n\n', ok: false },
      { text: 'I am sorry about your line.\n', ok: true },
      { text: 'I am happy about your line.\n', ok: false },
      { text: 'The problem is fixed, your line will be back within one hour.\n\n', ok: true },
      { text: 'The problem is strange, your line will never be back.\n\n', ok: false },
      { text: 'Best regards,\nGrace', ok: true },
      { text: 'Very good,\nGrace', ok: false },
    ],
    correctOrder: [
      'Dear Sir,\n\n',
      'I am sorry about your line.\n',
      'The problem is fixed, your line will be back within one hour.\n\n',
      'Best regards,\nGrace',
    ],
    model: {
      en: 'Dear Sir,\nI am sorry about your line. The problem is fixed, your line will be back within one hour.\nBest regards,\nGrace',
      fr: 'Monsieur,\nJe suis désolé pour votre ligne. Le problème est réglé : elle revient dans l’heure.\nCordialement,\nGrace',
    },
    lessonIds: ['cc-1-ouverture'],
  },
  {
    id: 'w-mail-devis',
    channel: 'email',
    level: 'b1',
    packId: 'pro-vente',
    title: 'Demander un devis (e-mail)',
    brief:
      'Tu achètes chez un fournisseur étranger. Écris un e-mail simple : demande le prix pour 100 pièces, le délai de livraison et les conditions de paiement.',
    required: [
      { key: 'price', label: 'Le prix pour 100 pièces', patterns: [/100|one hundred/i] },
      { key: 'delivery', label: 'Le délai de livraison', patterns: [/deliver|lead time/i] },
      { key: 'payment', label: 'Les conditions de paiement', patterns: [/payment|pay/i] },
    ],
    traps: [T.infos, T.spaceBeforePunct],
    fragments: [
      { text: 'Dear Sir,\n\n', ok: true },
      { text: 'Hey you,\n\n', ok: false },
      { text: 'I would like the price for 100 pieces.\n', ok: true },
      { text: 'I would like the prize for 100 pieces.\n', ok: false },
      { text: 'What is the delivery time and the payment terms?\n\n', ok: true },
      { text: 'What is the delivery food and the payment terms?\n\n', ok: false },
      { text: 'Best regards,\nChristian', ok: true },
      { text: 'Very good,\nChristian', ok: false },
    ],
    correctOrder: [
      'Dear Sir,\n\n',
      'I would like the price for 100 pieces.\n',
      'What is the delivery time and the payment terms?\n\n',
      'Best regards,\nChristian',
    ],
    model: {
      en: 'Dear Sir,\nI would like the price for 100 pieces. What is the delivery time and the payment terms?\nBest regards,\nChristian',
      fr: 'Monsieur,\nJe souhaite le prix pour 100 pièces. Quel est le délai de livraison et les conditions de paiement ?\nCordialement,\nChristian',
    },
    lessonIds: ['ve-5-apres'],
  },
  {
    id: 'w-mail-entretien',
    channel: 'email',
    level: 'b1',
    packId: 'pack-voyage',
    title: 'Confirmer un entretien (e-mail)',
    brief:
      'Un recruteur t’a proposé un entretien mardi 10 h. Confirme par e-mail : merci, présence confirmée, une pièce d’identité demandée ? Termine par « Best regards ».',
    required: [
      { key: 'thanks', label: 'Un remerciement', patterns: [/thank/i] },
      { key: 'confirm', label: 'Confirmer la présence', patterns: [/confirm|attend|come/i] },
      { key: 'close', label: 'Formule de clôture', patterns: [/best regards|kind regards|sincerely/i] },
    ],
    traps: [T.veryGoodClose, T.spaceBeforePunct],
    fragments: [
      { text: 'Dear Madam,\n\n', ok: true },
      { text: 'Dear money,\n\n', ok: false },
      { text: 'Thank you for the interview invitation.\n', ok: true },
      { text: 'Sorry for the interview invitation.\n', ok: false },
      { text: 'I confirm my presence on Tuesday at 10 am.\n\n', ok: true },
      { text: 'I confirm my absence on Tuesday at 10 am.\n\n', ok: false },
      { text: 'Best regards,\nAminata', ok: true },
      { text: 'Very good,\nAminata', ok: false },
    ],
    correctOrder: [
      'Dear Madam,\n\n',
      'Thank you for the interview invitation.\n',
      'I confirm my presence on Tuesday at 10 am.\n\n',
      'Best regards,\nAminata',
    ],
    model: {
      en: 'Dear Madam,\nThank you for the interview invitation. I confirm my presence on Tuesday at 10 am.\nBest regards,\nAminata',
      fr: 'Madame,\nMerci pour l’invitation à l’entretien. Je confirme ma présence mardi à 10 h.\nCordialement,\nAminata',
    },
    lessonIds: ['l-entretien'],
  },
  {
    id: 'w-mail-reservation',
    channel: 'email',
    level: 'a2',
    packId: 'pro-hotel',
    title: 'Répondre à une demande de réservation (e-mail)',
    brief:
      'Un client écrit pour réserver une chambre du 12 au 14. Réponds : disponibilité confirmée, prix 45 000 F la nuit petit-déjeuner compris.',
    required: [
      { key: 'available', label: 'Disponibilité confirmée', patterns: [/available|confirm/i] },
      { key: 'price', label: 'Le prix (45 000)', patterns: [/45[\s,]*000|forty-five thousand/i] },
      { key: 'breakfast', label: 'Petit-déjeuner compris', patterns: [/breakfast/i] },
    ],
    traps: [T.spaceBeforePunct],
    fragments: [
      { text: 'Dear Sir,\n\n', ok: true },
      { text: 'Dear chair,\n\n', ok: false },
      { text: 'The room is available from the 12th to the 14th.\n', ok: true },
      { text: 'The room is available from the 41st to the 14th.\n', ok: false },
      { text: 'The price is 45,000 francs per night, breakfast included.\n\n', ok: true },
      { text: 'The price is 45,000 francs per night, breakfast cancelled.\n\n', ok: false },
      { text: 'Best regards,\nReception', ok: true },
      { text: 'Very good,\nReception', ok: false },
    ],
    correctOrder: [
      'Dear Sir,\n\n',
      'The room is available from the 12th to the 14th.\n',
      'The price is 45,000 francs per night, breakfast included.\n\n',
      'Best regards,\nReception',
    ],
    model: {
      en: 'Dear Sir,\nThe room is available from the 12th to the 14th. The price is 45,000 francs per night, breakfast included.\nBest regards,\nReception',
      fr: 'Monsieur,\nLa chambre est disponible du 12 au 14. Prix : 45 000 F la nuit, petit-déjeuner compris.\nCordialement,\nLa réception',
    },
    lessonIds: ['ho-1-reservation'],
  },
  {
    id: 'w-mail-excuse',
    channel: 'email',
    level: 'b1',
    packId: 'pro-callcenter',
    title: 'S’excuser après un incident (e-mail)',
    brief:
      'Un client a attendu 2 heures au téléphone. Écris un e-mail d’excuse : tu comprends, tu t’excuses, un geste commercial est prévu (appel de rappel aujourd’hui).',
    required: [
      { key: 'understand', label: 'Comprendre le client', patterns: [/understand/i] },
      { key: 'sorry', label: 'S’excuser', patterns: [/sorry|apolog/i] },
      { key: 'solution', label: 'Une solution (rappel)', patterns: [/call you back|rappel|callback|today/i] },
    ],
    traps: [T.veryGoodClose, T.spaceBeforePunct, T.agree],
    fragments: [
      { text: 'Dear Madam,\n\n', ok: true },
      { text: 'Dear window,\n\n', ok: false },
      { text: 'I understand your waiting time was too long.\n', ok: true },
      { text: 'I am agree your waiting time was too long.\n', ok: false },
      { text: 'I am very sorry about that.\n', ok: true },
      { text: 'I am very happy about that.\n', ok: false },
      { text: 'I will call you back today with a solution.\n\n', ok: true },
      { text: 'I will call you back never with a solution.\n\n', ok: false },
      { text: 'Best regards,\nService client', ok: true },
      { text: 'Very good,\nService client', ok: false },
    ],
    correctOrder: [
      'Dear Madam,\n\n',
      'I understand your waiting time was too long.\n',
      'I am very sorry about that.\n',
      'I will call you back today with a solution.\n\n',
      'Best regards,\nService client',
    ],
    model: {
      en: 'Dear Madam,\nI understand your waiting time was too long. I am very sorry about that. I will call you back today with a solution.\nBest regards,\nService client',
      fr: 'Madame,\nJe comprends que votre attente ait été trop longue. Je suis vraiment désolé. Je vous rappelle aujourd’hui avec une solution.\nCordialement,\nLe service client',
    },
    lessonIds: ['cc-5-colere'],
  },
  {
    id: 'w-mail-livraison',
    channel: 'email',
    level: 'b1',
    packId: 'pro-vente',
    title: 'Annoncer un retard de livraison (e-mail)',
    brief:
      'La livraison prévue le 15 prend 5 jours de retard. Écris au client : excuse-toi, nouvelle date le 20, la livraison reste suivie par WhatsApp.',
    required: [
      { key: 'sorry', label: 'Une excuse', patterns: [/sorry|apolog/i] },
      { key: 'newdate', label: 'La nouvelle date (le 20)', patterns: [/20/i] },
      { key: 'update', label: 'Tenir informé (WhatsApp)', patterns: [/whatsapp|update|inform/i] },
    ],
    traps: [T.iWillSendToYou, T.spaceBeforePunct],
    fragments: [
      { text: 'Dear Sir,\n\n', ok: true },
      { text: 'Dear sir,\n\n', ok: false },
      { text: 'I am sorry, your delivery is delayed.\n', ok: true },
      { text: 'I am happy, your delivery is delayed.\n', ok: false },
      { text: 'The new date is the 20th.\n', ok: true },
      { text: 'The new date is the 2nd of last month.\n', ok: false },
      { text: 'I will send you updates by WhatsApp.\n\n', ok: true },
      { text: 'I will send to you updates by WhatsApp.\n\n', ok: false },
      { text: 'Best regards,\nSales', ok: true },
      { text: 'Very good,\nSales', ok: false },
    ],
    correctOrder: [
      'Dear Sir,\n\n',
      'I am sorry, your delivery is delayed.\n',
      'The new date is the 20th.\n',
      'I will send you updates by WhatsApp.\n\n',
      'Best regards,\nSales',
    ],
    model: {
      en: 'Dear Sir,\nI am sorry, your delivery is delayed. The new date is the 20th. I will send you updates by WhatsApp.\nBest regards,\nSales',
      fr: 'Monsieur,\nDésolé, votre livraison est retardée. Nouvelle date : le 20. Je vous envoie les nouvelles par WhatsApp.\nCordialement,\nLe service vente',
    },
    lessonIds: ['ve-5-apres'],
  },
];

export const WRITING_BY_ID: Record<string, WritingTask> = Object.fromEntries(
  WRITING_TASKS.map((t) => [t.id, t]),
);
