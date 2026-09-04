// Module métier « Vente & Commerce » (fiche projet — Priorité 1)
// Marché, boutique, import-export : accueillir, vendre, encaisser, fidéliser.

import type { Lesson, Pack } from '../../types';

export const PACK: Pack = {
  id: 'pro-vente',
  title: 'Vente & Commerce',
  subtitle: 'Marché, boutique, import-export',
  priceFcfa: 2000,
  color: '#a85266',
  profession: 'Vente',
  lessonIds: ['ve-1-accueil', 've-2-produit', 've-3-nego', 've-4-paiement', 've-5-apres'],
  emergency: [
    { en: 'Welcome! What are you looking for?', fr: 'Bienvenue ! Que cherchez-vous ?' },
    { en: 'This fabric is 100% cotton.', fr: 'Ce tissu est 100 % coton.' },
    { en: 'What size do you wear?', fr: 'Quelle taille portez-vous ?' },
    {
      en: 'For you, I can do 8,000 — final price.',
      fr: 'Pour vous, je peux faire 8 000 — prix final.',
    },
    { en: 'That’s my best price.', fr: 'C’est mon dernier prix.' },
    {
      en: 'I’m sorry, we don’t exchange after 7 days.',
      fr: 'Désolé, pas d’échange après 7 jours.',
    },
    { en: 'How many pieces do you need?', fr: 'De combien de pièces avez-vous besoin ?' },
    {
      en: 'I’ll send you the price list by WhatsApp.',
      fr: 'Je vous envoie la liste de prix par WhatsApp.',
    },
    { en: 'Cash or mobile money?', fr: 'Espèces ou mobile money ?' },
    {
      en: 'Can you confirm the delivery date?',
      fr: 'Pouvez-vous confirmer la date de livraison ?',
    },
  ],
};

export const LESSONS: Lesson[] = [
  {
    id: 've-1-accueil',
    packId: 'pro-vente',
    order: 1,
    title: 'Accueillir et comprendre le besoin',
    durationMin: 6,
    goal: 'Accueillir un client anglophone et comprendre ce qu’il cherche.',
    intro:
      'Le premier contact décide de la vente. Accueillir, poser la bonne question, écouter : le client te dit lui-même ce qu’il veut.',
    vocab: [
      { en: 'to welcome', fr: 'accueillir' },
      {
        en: 'to look for',
        fr: 'chercher',
        example: 'I’m looking for a gift.',
        exampleFr: 'Je cherche un cadeau.',
      },
      { en: 'to help', fr: 'aider' },
      { en: 'the customer', fr: 'le client' },
      { en: 'the price', fr: 'le prix' },
      { en: 'a gift', fr: 'un cadeau' },
      { en: 'for myself', fr: 'pour moi-même' },
      {
        en: 'to show',
        fr: 'montrer',
        example: 'Can you show me this one?',
        exampleFr: 'Pouvez-vous me montrer celui-ci ?',
      },
    ],
    phrases: [
      { en: 'Welcome! How can I help you?', fr: 'Bienvenue ! Comment puis-je vous aider ?' },
      { en: 'What are you looking for?', fr: 'Que cherchez-vous ?' },
      { en: 'Is it for yourself or a gift?', fr: 'C’est pour vous ou pour offrir ?' },
      { en: 'I can show you what we have.', fr: 'Je peux vous montrer ce que nous avons.' },
      { en: 'Take your time.', fr: 'Prenez votre temps.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Welcome to my shop! How can I help you?',
        fr: 'Bienvenue dans ma boutique ! Comment puis-je vous aider ?',
      },
      {
        who: 'B',
        en: 'I’m looking for a gift for my wife.',
        fr: 'Je cherche un cadeau pour ma femme.',
      },
      { who: 'A', en: 'Is she here with you?', fr: 'Est-elle là avec vous ?' },
      { who: 'B', en: 'No, she’s waiting outside.', fr: 'Non, elle m’attend dehors.' },
      {
        who: 'A',
        en: 'Perfect, we can keep it a secret! Do you prefer clothes or accessories?',
        fr: 'Parfait, on peut garder le secret ! Préférez-vous les vêtements ou les accessoires ?',
      },
      {
        who: 'B',
        en: 'Accessories, I think. What do you suggest?',
        fr: 'Les accessoires, je pense. Que suggérez-vous ?',
      },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Poser des questions précises (« for yourself or a gift? ») te permet de vendre mieux et plus vite.',
  },
  {
    id: 've-2-produit',
    packId: 'pro-vente',
    order: 2,
    title: 'Présenter les produits',
    durationMin: 7,
    goal: 'Décrire un produit : qualité, matière, taille, couleur, origine.',
    intro:
      '« C’est du vrai coton », « ça vient d’ici » : savoir décrire ton produit en anglais justifie ton prix et rassure le client.',
    vocab: [
      { en: 'the fabric', fr: 'le tissu' },
      { en: 'cotton', fr: 'le coton' },
      { en: 'the quality', fr: 'la qualité' },
      { en: 'the size', fr: 'la taille, la pointure' },
      { en: 'the color', fr: 'la couleur' },
      { en: 'made in', fr: 'fabriqué à/en' },
      { en: 'handmade', fr: 'fait main' },
      {
        en: 'to try on',
        fr: 'essayer',
        example: 'You can try it on.',
        exampleFr: 'Vous pouvez l’essayer.',
      },
    ],
    phrases: [
      { en: 'This fabric is 100% cotton.', fr: 'Ce tissu est 100 % coton.' },
      { en: 'It’s handmade, look at the details.', fr: 'C’est fait main, regardez les détails.' },
      { en: 'What size do you wear?', fr: 'Quelle taille portez-vous ?' },
      { en: 'We have it in black, white and blue.', fr: 'Nous l’avons en noir, blanc et bleu.' },
      {
        en: 'You can try it on, the fitting room is there.',
        fr: 'Vous pouvez l’essayer, la cabine est là-bas.',
      },
    ],
    dialogue: [
      { who: 'B', en: 'How much is this shirt?', fr: 'C’est combien, cette chemise ?' },
      {
        who: 'A',
        en: '12,000 francs. It’s very good quality — 100% cotton.',
        fr: '12 000 francs. C’est de très bonne qualité — 100 % coton.',
      },
      { who: 'B', en: 'Is it made here?', fr: 'Est-elle fabriquée ici ?' },
      {
        who: 'A',
        en: 'Yes, it’s made by local tailors. Look at the details.',
        fr: 'Oui, elle est faite par des tailleurs locaux. Regardez les détails.',
      },
      { who: 'B', en: 'Do you have it in blue?', fr: 'L’avez-vous en bleu ?' },
      {
        who: 'A',
        en: 'Yes, and you can try it on. The fitting room is over there.',
        fr: 'Oui, et vous pouvez l’essayer. La cabine est là-bas.',
      },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Trois arguments suffisent : matière, origine, usage. « 100% cotton » et « handmade » justifient le prix.',
  },
  {
    id: 've-3-nego',
    packId: 'pro-vente',
    order: 3,
    title: 'Négocier et conclure',
    durationMin: 7,
    goal: 'Négocier le prix avec un sourire et conclure la vente.',
    intro:
      'Négocier est normal — surtout avec un client étranger. Ton prix de départ laisse de la marge, ton prix final est ferme.',
    vocab: [
      { en: 'too expensive', fr: 'trop cher' },
      { en: 'a discount', fr: 'une réduction' },
      { en: 'the final price', fr: 'le dernier prix' },
      { en: 'to reduce', fr: 'baisser, réduire' },
      { en: 'the best price', fr: 'le meilleur prix' },
      { en: 'for you', fr: 'pour vous' },
      { en: 'a regular customer', fr: 'un client régulier' },
      { en: 'to close the sale', fr: 'conclure la vente' },
    ],
    phrases: [
      {
        en: 'For you, I can do 8,000 — final price.',
        fr: 'Pour vous, je peux faire 8 000 — prix final.',
      },
      { en: 'I’m sorry, that’s my best price.', fr: 'Désolé, c’est mon meilleur prix.' },
      {
        en: 'If you take two, I can give you a discount.',
        fr: 'Si vous prenez deux, je peux vous faire une réduction.',
      },
      {
        en: 'You’re a regular customer, so for you: 10,000.',
        fr: 'Vous êtes un client régulier, alors pour vous : 10 000.',
      },
      {
        en: 'Okay, deal! I’ll pack it for you.',
        fr: 'D’accord, marché conclu ! Je vous l’emballe.',
      },
    ],
    dialogue: [
      {
        who: 'B',
        en: '12,000 is too expensive. Can you do 8,000?',
        fr: '12 000 c’est trop cher. Pouvez-vous faire 8 000 ?',
      },
      {
        who: 'A',
        en: '8,000 is very low… For you, I can do 10,000.',
        fr: '8 000, c’est très bas… Pour vous, je peux faire 10 000.',
      },
      { who: 'B', en: '9,000 and I take two shirts.', fr: '9 000 et je prends deux chemises.' },
      {
        who: 'A',
        en: 'Two shirts at 9,000 each… Okay, for two pieces, deal!',
        fr: 'Deux chemises à 9 000 chacune… D’accord, pour deux pièces, marché conclu !',
      },
      { who: 'B', en: 'Great, you have a deal!', fr: 'Parfait, c’est une affaire !' },
      {
        who: 'A',
        en: 'I’ll pack them for you right now.',
        fr: 'Je vous les emballe tout de suite.',
      },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Ne dis jamais « non » brutalement : propose un geste en échange (« if you take two… »). Et reste sur ton prix final.',
  },
  {
    id: 've-4-paiement',
    packId: 'pro-vente',
    order: 4,
    title: 'Paiement, reçu et monnaie',
    durationMin: 6,
    goal: 'Encaisser en espèces ou par mobile money et donner le reçu.',
    intro:
      'Fin de vente : on annonce le total, on propose le paiement, on rend la monnaie ou on vérifie le mobile money. Propre et rapide.',
    vocab: [
      { en: 'the total', fr: 'le total' },
      { en: 'cash', fr: 'les espèces' },
      { en: 'mobile money', fr: 'le mobile money' },
      { en: 'the receipt', fr: 'le reçu' },
      { en: 'the change', fr: 'la monnaie' },
      {
        en: 'to confirm',
        fr: 'confirmer',
        example: 'Can you confirm the payment?',
        exampleFr: 'Pouvez-vous confirmer le paiement ?',
      },
      { en: 'to check', fr: 'vérifier' },
      { en: 'the phone number', fr: 'le numéro de téléphone' },
    ],
    phrases: [
      { en: 'That will be 18,000 francs in total.', fr: 'Ça fera 18 000 francs en tout.' },
      { en: 'Cash or mobile money?', fr: 'Espèces ou mobile money ?' },
      {
        en: 'Can I have your phone number for the payment?',
        fr: 'Puis-je avoir votre numéro pour le paiement ?',
      },
      {
        en: 'I received the payment. Here is your receipt.',
        fr: 'J’ai reçu le paiement. Voici votre reçu.',
      },
      { en: 'Here is your change: 2,000 francs.', fr: 'Voici votre monnaie : 2 000 francs.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'That will be 18,000 francs in total.',
        fr: 'Ça fera 18 000 francs en tout.',
      },
      { who: 'B', en: 'Can I pay by mobile money?', fr: 'Puis-je payer par mobile money ?' },
      {
        who: 'A',
        en: 'Of course. What is your number? I’ll send you a request.',
        fr: 'Bien sûr. Quel est votre numéro ? Je vous envoie une demande.',
      },
      { who: 'B', en: 'It’s 07 55 22 18 43.', fr: 'C’est le 07 55 22 18 43.' },
      {
        who: 'A',
        en: 'Please confirm the payment on your phone.',
        fr: 'Confirmez le paiement sur votre téléphone.',
      },
      { who: 'B', en: 'Done! I confirmed it.', fr: 'C’est fait ! J’ai confirmé.' },
      {
        who: 'A',
        en: 'I received it. Here is your receipt. Thank you!',
        fr: 'J’ai reçu. Voici votre reçu. Merci !',
      },
    ],
    speakers: { a: 'Vous', b: 'Client' },
    tip: 'Mobile money : propose-le toujours, beaucoup de clients ne paient plus en espèces. Reçu systématique = confiance.',
  },
  {
    id: 've-5-apres',
    packId: 'pro-vente',
    order: 5,
    title: 'Après-vente et fournisseurs',
    durationMin: 7,
    goal: 'Gérer un échange ou une réclamation et parler aux fournisseurs étrangers.',
    intro:
      'Un client revient avec un article, ou tu appelles un fournisseur à l’étranger : des phrases claires protègent ta réputation et ton stock.',
    vocab: [
      { en: 'to exchange', fr: 'échanger' },
      { en: 'to return', fr: 'retourner, rendre' },
      { en: 'a refund', fr: 'un remboursement' },
      { en: 'the receipt', fr: 'le reçu, la facture' },
      { en: 'the supplier', fr: 'le fournisseur' },
      { en: 'the delivery', fr: 'la livraison' },
      { en: 'the order', fr: 'la commande' },
      { en: 'the price list', fr: 'la liste de prix' },
    ],
    phrases: [
      { en: 'Do you have the receipt?', fr: 'Avez-vous le reçu ?' },
      {
        en: 'I’m sorry, we don’t exchange after 7 days.',
        fr: 'Désolé, pas d’échange après 7 jours.',
      },
      {
        en: 'I can exchange it, but not refund it.',
        fr: 'Je peux vous l’échanger, mais pas vous rembourser.',
      },
      {
        en: 'Can you confirm the delivery date?',
        fr: 'Pouvez-vous confirmer la date de livraison ?',
      },
      {
        en: 'I’ll send you the price list by WhatsApp.',
        fr: 'Je vous envoie la liste de prix par WhatsApp.',
      },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Hello, this is Awa from the shop in Abidjan. I ordered 200 pieces last week.',
        fr: 'Bonjour, ici Awa de la boutique d’Abidjan. J’ai commandé 200 pièces la semaine dernière.',
      },
      {
        who: 'B',
        en: 'Yes, Ms Awa. Your order is ready.',
        fr: 'Oui, Mme Awa. Votre commande est prête.',
      },
      {
        who: 'A',
        en: 'Can you confirm the delivery date?',
        fr: 'Pouvez-vous confirmer la date de livraison ?',
      },
      {
        who: 'B',
        en: 'The ship leaves on Friday. Delivery in about three weeks.',
        fr: 'Le bateau part vendredi. Livraison dans environ trois semaines.',
      },
      { who: 'A', en: 'And the price is still the same?', fr: 'Et le prix est toujours le même ?' },
      {
        who: 'B',
        en: 'Yes, the price list is unchanged. I’ll send it again by WhatsApp.',
        fr: 'Oui, la liste de prix est inchangée. Je vous la renvoie par WhatsApp.',
      },
    ],
    speakers: { a: 'Vous', b: 'Fournisseur' },
    tip: 'Avec un fournisseur : commande, quantité, prix, délai. Quatre points, dans cet ordre — et confirme par écrit (WhatsApp).',
  },
];
