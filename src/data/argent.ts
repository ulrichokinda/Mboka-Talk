// Module « Argent et sécurité » (payant) : banque, mobile money, contrats,
// crédit — et surtout reconnaître une arnaque avant de perdre son argent.
// Format identique aux autres leçons. Contenu panafricain (aucun pays unique).

import type { Lesson, Pack } from '../types';

export const PACK: Pack = {
  id: 'pack-argent',
  title: 'Argent et sécurité',
  subtitle: 'Banque, mobile money, contrats et arnaques : protéger son argent',
  priceFcfa: 2000,
  color: '#7c6b2f',
  lessonIds: ['ar-1-banque', 'ar-2-mobile-money', 'ar-3-arnaque', 'ar-4-contrat', 'ar-5-credit'],
};

export const LESSONS: Lesson[] = [
  {
    id: 'ar-1-banque',
    packId: 'pack-argent',
    order: 1,
    title: 'À la banque : compte et virement',
    durationMin: 7,
    goal: 'Ouvrir un compte, envoyer de l’argent et comprendre les frais.',
    intro:
      'Un virement mal expliqué peut coûter cher. Les mots d’une banque anglophone — account, transfer, fees, balance — reviennent à chaque opération.',
    vocab: [
      { en: 'an account', fr: 'un compte' },
      {
        en: 'to open an account',
        fr: 'ouvrir un compte',
        example: 'I’d like to open an account.',
        exampleFr: 'Je voudrais ouvrir un compte.',
      },
      { en: 'a transfer', fr: 'un virement' },
      { en: 'a withdrawal', fr: 'un retrait' },
      { en: 'the balance', fr: 'le solde' },
      { en: 'the fees', fr: 'les frais' },
      { en: 'a card', fr: 'une carte' },
      { en: 'a branch', fr: 'une agence' },
    ],
    phrases: [
      { en: 'I’d like to open a bank account.', fr: 'Je voudrais ouvrir un compte bancaire.' },
      { en: 'What documents do you need?', fr: 'De quels documents avez-vous besoin ?' },
      { en: 'I want to transfer money to this account.', fr: 'Je veux virer de l’argent sur ce compte.' },
      { en: 'What are the fees?', fr: 'Quels sont les frais ?' },
      { en: 'Can I check my balance?', fr: 'Puis-je vérifier mon solde ?' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good morning. I’d like to open a bank account.',
        fr: 'Bonjour. Je voudrais ouvrir un compte bancaire.',
      },
      {
        who: 'B',
        en: 'Of course. Do you have your ID card and proof of address?',
        fr: 'Bien sûr. Avez-vous votre carte d’identité et un justificatif de domicile ?',
      },
      {
        who: 'A',
        en: 'Yes. What are the fees for a transfer?',
        fr: 'Oui. Quels sont les frais pour un virement ?',
      },
      {
        who: 'B',
        en: 'Two thousand francs per transfer. Withdrawals are free at this branch.',
        fr: 'Deux mille francs par virement. Les retraits sont gratuits dans cette agence.',
      },
      {
        who: 'A',
        en: 'Good. I want to transfer money to this account today.',
        fr: 'Bien. Je veux virer de l’argent sur ce compte aujourd’hui.',
      },
      {
        who: 'B',
        en: 'Fill in this form. You can check your balance on your phone after that.',
        fr: 'Remplissez ce formulaire. Vous pourrez vérifier votre solde sur votre téléphone ensuite.',
      },
    ],
    speakers: { a: 'Vous', b: 'Conseiller bancaire' },
    tip: '« Fees » = frais bancaires ; « cost » = le prix d’un objet. On dit « bank charges » quand on parle des frais en général.',
  },
  {
    id: 'ar-2-mobile-money',
    packId: 'pack-argent',
    order: 2,
    title: 'Mobile money : envoyer, retirer, payer',
    durationMin: 7,
    goal: 'Faire une opération mobile money en anglais et garder la preuve du paiement.',
    intro:
      'Envoyer de l’argent à un cousin, retirer chez un agent, payer un client : les trois opérations se disent avec peu de mots — mais il faut les bons.',
    vocab: [
      { en: 'mobile money', fr: 'argent mobile' },
      { en: 'to send', fr: 'envoyer' },
      { en: 'to withdraw', fr: 'retirer' },
      { en: 'an agent', fr: 'un agent' },
      { en: 'the PIN code', fr: 'le code PIN' },
      { en: 'a receipt', fr: 'un reçu' },
      { en: 'a fee', fr: 'des frais' },
      { en: 'the balance', fr: 'le solde' },
    ],
    phrases: [
      { en: 'I’d like to send 5,000 francs.', fr: 'Je voudrais envoyer 5 000 francs.' },
      { en: 'Give me the number, please.', fr: 'Donnez-moi le numéro, s’il vous plaît.' },
      { en: 'Enter your PIN code.', fr: 'Saisissez votre code PIN.' },
      { en: 'The agent has no cash.', fr: 'L’agent n’a pas d’espèces.' },
      { en: 'Keep the receipt.', fr: 'Gardez le reçu.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Hello. I’d like to send 5,000 francs to this number.',
        fr: 'Bonjour. Je voudrais envoyer 5 000 francs à ce numéro.',
      },
      {
        who: 'B',
        en: 'Give me the number and your ID, please. The fee is 100 francs.',
        fr: 'Donnez-moi le numéro et votre pièce, s’il vous plaît. Les frais sont de 100 francs.',
      },
      { who: 'A', en: 'Here you go. Should I keep the receipt?', fr: 'Voilà. Dois-je garder le reçu ?' },
      {
        who: 'B',
        en: 'Yes, always keep it. Now enter your PIN code on your phone.',
        fr: 'Oui, gardez-le toujours. Maintenant, saisissez votre code PIN sur votre téléphone.',
      },
      {
        who: 'A',
        en: 'The transfer is done. Can I also withdraw 2,000 francs?',
        fr: 'Le transfert est fait. Puis-je aussi retirer 2 000 francs ?',
      },
      {
        who: 'B',
        en: 'Sorry, the agent has no cash today. Try the shop next door.',
        fr: 'Désolé, l’agent n’a pas d’espèces aujourd’hui. Essayez la boutique d’à côté.',
      },
    ],
    speakers: { a: 'Vous', b: 'Agent mobile money' },
    tip: '« PIN » se prononce « pinne ». Ne dicte jamais ton code à voix haute, même à un agent : c’est toi qui le saisis.',
  },
  {
    id: 'ar-3-arnaque',
    packId: 'pack-argent',
    order: 3,
    title: 'Repérer une arnaque',
    durationMin: 7,
    goal: 'Reconnaître un faux message et refuser de donner son code ou de cliquer.',
    intro:
      '« Vous avez gagné », « votre compte est bloqué », un faux agent qui demande ton code : les arnaques arrivent en anglais aussi. Les phrases pour refuser et signaler sauvent un salaire.',
    vocab: [
      { en: 'a scam', fr: 'une arnaque' },
      { en: 'fraud', fr: 'la fraude' },
      { en: 'to share', fr: 'partager' },
      { en: 'the PIN code', fr: 'le code PIN' },
      { en: 'a link', fr: 'un lien' },
      { en: 'to report', fr: 'signaler' },
      { en: 'suspicious', fr: 'suspect(e)' },
      { en: 'a prize', fr: 'un prix, un lot' },
    ],
    phrases: [
      { en: 'This message looks suspicious.', fr: 'Ce message semble suspect.' },
      { en: 'Never share your PIN code.', fr: 'Ne partagez jamais votre code PIN.' },
      { en: 'Don’t click on that link.', fr: 'Ne cliquez pas sur ce lien.' },
      { en: 'Someone is pretending to be from the bank.', fr: 'Quelqu’un se fait passer pour la banque.' },
      { en: 'I want to report a fraud.', fr: 'Je veux signaler une fraude.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'I received a message: I won a prize, but they ask for my PIN code.',
        fr: 'J’ai reçu un message : j’ai gagné un lot, mais ils demandent mon code PIN.',
      },
      {
        who: 'B',
        en: 'That is a scam. Never share your PIN code, not even with an agent.',
        fr: 'C’est une arnaque. Ne partagez jamais votre code PIN, même pas avec un agent.',
      },
      { who: 'A', en: 'They also sent a link. Should I open it?', fr: 'Ils ont aussi envoyé un lien. Dois-je l’ouvrir ?' },
      {
        who: 'B',
        en: 'No, don’t click on that link. Call your bank and report the fraud.',
        fr: 'Non, ne cliquez pas sur ce lien. Appelez votre banque et signalez la fraude.',
      },
      {
        who: 'A',
        en: 'What if they say my account is blocked?',
        fr: 'Et s’ils disent que mon compte est bloqué ?',
      },
      {
        who: 'B',
        en: 'A real bank never asks for your code by message. Go to the branch instead.',
        fr: 'Une vraie banque ne demande jamais votre code par message. Allez plutôt à l’agence.',
      },
    ],
    speakers: { a: 'Vous', b: 'Ami' },
    tip: 'Retiens la phrase qui coupe court : « A bank never asks for your PIN by SMS or WhatsApp. » Personne ne peut te la retourner.',
  },
  {
    id: 'ar-4-contrat',
    packId: 'pack-argent',
    order: 4,
    title: 'Lire un contrat et négocier',
    durationMin: 7,
    goal: 'Comprendre les clauses importantes et demander à modifier une condition.',
    intro:
      'Un contrat signé trop vite se paie pendant des mois. Les mots contract, clause, term et deadline permettent de lire l’essentiel et de négocier avant de signer.',
    vocab: [
      { en: 'a contract', fr: 'un contrat' },
      { en: 'a clause', fr: 'une clause' },
      { en: 'the terms', fr: 'les conditions' },
      { en: 'to sign', fr: 'signer' },
      {
        en: 'to agree',
        fr: 'être d’accord',
        example: 'I don’t agree with this term.',
        exampleFr: 'Je ne suis pas d’accord avec cette condition.',
      },
      { en: 'the deadline', fr: 'la date limite' },
      { en: 'a penalty', fr: 'une pénalité' },
      { en: 'a copy', fr: 'une copie' },
    ],
    phrases: [
      { en: 'Could I have a copy of the contract?', fr: 'Puis-je avoir une copie du contrat ?' },
      { en: 'What does this clause mean?', fr: 'Que signifie cette clause ?' },
      { en: 'I don’t agree with this term.', fr: 'Je ne suis pas d’accord avec cette condition.' },
      { en: 'Can we change the deadline?', fr: 'Pouvons-nous changer la date limite ?' },
      { en: 'I’ll sign after reading it.', fr: 'Je signerai après l’avoir lu.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'I read the contract. Could I have a copy, please?',
        fr: 'J’ai lu le contrat. Puis-je en avoir une copie, s’il vous plaît ?',
      },
      {
        who: 'B',
        en: 'Of course. Do you have any questions?',
        fr: 'Bien sûr. Avez-vous des questions ?',
      },
      {
        who: 'A',
        en: 'Yes. What does this clause mean, exactly?',
        fr: 'Oui. Que signifie cette clause, exactement ?',
      },
      {
        who: 'B',
        en: 'It means you pay a penalty if you are late.',
        fr: 'Cela signifie que vous payez une pénalité si vous êtes en retard.',
      },
      {
        who: 'A',
        en: 'The deadline is too short. Can we change it to the end of the month?',
        fr: 'La date limite est trop courte. Pouvons-nous la déplacer à la fin du mois ?',
      },
      {
        who: 'B',
        en: 'Yes, we can. I’ll prepare a new contract. Sign it after reading it.',
        fr: 'Oui, c’est possible. Je prépare un nouveau contrat. Signez-le après lecture.',
      },
    ],
    speakers: { a: 'Vous', b: 'Fournisseur' },
    tip: '« Terms » = les conditions d’un contrat. « A term » seul = une période ou un trimestre d’école.',
  },
  {
    id: 'ar-5-credit',
    packId: 'pack-argent',
    order: 5,
    title: 'Crédit, épargne et tontine',
    durationMin: 7,
    goal: 'Demander un prêt, comprendre le taux et parler de son épargne.',
    intro:
      'Prêt, intérêts, mensualités, tontine : que ce soit à la banque ou entre amis, parler d’argent en anglais demande des mots précis et des phrases honnêtes.',
    vocab: [
      { en: 'a loan', fr: 'un prêt' },
      { en: 'the interest rate', fr: 'le taux d’intérêt' },
      { en: 'to save', fr: 'économiser, épargner' },
      { en: 'savings', fr: 'l’épargne' },
      { en: 'to borrow', fr: 'emprunter' },
      { en: 'to repay', fr: 'rembourser' },
      { en: 'an instalment', fr: 'une mensualité, un versement' },
      { en: 'a tontine', fr: 'une tontine' },
    ],
    phrases: [
      { en: 'I’d like a small loan.', fr: 'Je voudrais un petit prêt.' },
      { en: 'What is the interest rate?', fr: 'Quel est le taux d’intérêt ?' },
      { en: 'How much do I repay each month?', fr: 'Combien dois-je rembourser chaque mois ?' },
      { en: 'I save a little every week.', fr: 'J’épargne un peu chaque semaine.' },
      { en: 'Our tontine meets on Saturdays.', fr: 'Notre tontine se réunit le samedi.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good morning. I’d like a small loan for my shop.',
        fr: 'Bonjour. Je voudrais un petit prêt pour ma boutique.',
      },
      {
        who: 'B',
        en: 'How much do you need, and for how long?',
        fr: 'De combien avez-vous besoin, et pour combien de temps ?',
      },
      {
        who: 'A',
        en: 'Two hundred thousand francs, for six months. What is the interest rate?',
        fr: 'Deux cent mille francs, pour six mois. Quel est le taux d’intérêt ?',
      },
      {
        who: 'B',
        en: 'Five percent per year. You repay about 35,000 francs each month.',
        fr: 'Cinq pour cent par an. Vous remboursez environ 35 000 francs par mois.',
      },
      {
        who: 'A',
        en: 'I save a little every week, so the instalment is possible.',
        fr: 'J’épargne un peu chaque semaine, donc la mensualité est possible.',
      },
      {
        who: 'B',
        en: 'Good. Your tontine can also help if you are late.',
        fr: 'Bien. Votre tontine peut aussi aider si vous êtes en retard.',
      },
    ],
    speakers: { a: 'Vous', b: 'Agent de crédit' },
    tip: 'Trois verbes à ne pas confondre : « to borrow » = emprunter, « to lend » = prêter, « to repay » = rembourser.',
  },
];
