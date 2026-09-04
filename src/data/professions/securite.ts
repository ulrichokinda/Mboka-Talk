// Module métier « Sécurité / Vigile » (fiche projet — Priorité 1)
// Contrôle d'accès, visiteurs, refus polis, urgences, compte-rendu radio.

import type { Lesson, Pack } from '../../types';

export const PACK: Pack = {
  id: 'pro-securite',
  title: 'Sécurité / Vigile',
  subtitle: 'Gardiennage, contrôle d’accès, gestion des visiteurs',
  priceFcfa: 2000,
  color: '#6d6155',
  profession: 'Sécurité',
  lessonIds: ['sc-1-accueil', 'sc-2-visiteurs', 'sc-3-refus', 'sc-4-crise', 'sc-5-rapport'],
  emergency: [
    {
      en: 'Good morning. Can I see your ID/badge, please?',
      fr: 'Bonjour. Puis-je voir votre pièce d’identité/badge ?',
    },
    { en: 'Please sign in here.', fr: 'Veuillez vous inscrire ici.' },
    { en: 'Who are you here to see?', fr: 'Qui venez-vous voir ?' },
    { en: 'I’ll call the office to confirm.', fr: 'Je vais appeler le bureau pour confirmer.' },
    { en: 'I’m sorry, this area is restricted.', fr: 'Désolé, cette zone est interdite.' },
    { en: 'Please wait here.', fr: 'Attendez ici, s’il vous plaît.' },
    { en: 'Please stay calm.', fr: 'Restez calme, s’il vous plaît.' },
    { en: 'I’m going to call my supervisor.', fr: 'Je vais appeler mon responsable.' },
    { en: 'Fire! Please leave the building.', fr: 'Au feu ! Veuillez quitter le bâtiment.' },
    { en: 'The meeting room is on the 3rd floor.', fr: 'La salle de réunion est au 3e étage.' },
  ],
};

export const LESSONS: Lesson[] = [
  {
    id: 'sc-1-accueil',
    packId: 'pro-securite',
    order: 1,
    title: 'Accueillir et contrôler l’accès',
    durationMin: 6,
    goal: 'Accueillir un visiteur anglophone et vérifier son badge ou son identité avec politesse.',
    intro:
      'Tu es le premier visage du bâtiment. Un contrôle poli et ferme protège tout le monde — clients, personnel et toi-même.',
    vocab: [
      { en: 'the security guard', fr: 'l’agent de sécurité' },
      { en: 'the ID', fr: 'la pièce d’identité' },
      { en: 'the badge', fr: 'le badge' },
      { en: 'to check', fr: 'vérifier' },
      { en: 'the entrance', fr: 'l’entrée' },
      { en: 'an appointment', fr: 'un rendez-vous' },
      {
        en: 'to announce',
        fr: 'annoncer',
        example: 'I’ll announce you to the office.',
        exampleFr: 'Je vais vous annoncer au bureau.',
      },
      { en: 'an employee', fr: 'un employé' },
    ],
    phrases: [
      {
        en: 'Good morning, sir. Can I see your ID, please?',
        fr: 'Bonjour monsieur. Puis-je voir votre pièce d’identité ?',
      },
      { en: 'Do you have an appointment?', fr: 'Avez-vous un rendez-vous ?' },
      { en: 'Who are you here to see?', fr: 'Qui venez-vous voir ?' },
      { en: 'Please sign in here.', fr: 'Veuillez vous inscrire ici.' },
      { en: 'Take the elevator to the 4th floor.', fr: 'Prenez l’ascenseur jusqu’au 4e étage.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good morning, sir. Can I see your ID, please?',
        fr: 'Bonjour monsieur. Puis-je voir votre pièce d’identité ?',
      },
      { who: 'B', en: 'Yes, here it is.', fr: 'Oui, la voici.' },
      { who: 'A', en: 'Thank you. Who are you here to see?', fr: 'Merci. Qui venez-vous voir ?' },
      {
        who: 'B',
        en: 'Mrs Diallo, in the marketing department.',
        fr: 'Mme Diallo, au service marketing.',
      },
      { who: 'A', en: 'Do you have an appointment?', fr: 'Avez-vous un rendez-vous ?' },
      { who: 'B', en: 'Yes, at 10:30.', fr: 'Oui, à 10 h 30.' },
      {
        who: 'A',
        en: 'Perfect. Please sign in here, then take the elevator to the 4th floor.',
        fr: 'Parfait. Inscrivez-vous ici, puis prenez l’ascenseur jusqu’au 4e étage.',
      },
    ],
    speakers: { a: 'Vous', b: 'Visiteur' },
    tip: '« May I see your ID, please? » est poli et ferme. Évite « Give me your ID », trop brusque.',
  },
  {
    id: 'sc-2-visiteurs',
    packId: 'pro-securite',
    order: 2,
    title: 'Enregistrer et orienter les visiteurs',
    durationMin: 6,
    goal: 'Remplir le registre des visiteurs et indiquer clairement où aller dans le bâtiment.',
    intro:
      'Registre, appel au bureau, indications : un visiteur bien orienté ne traîne pas dans les couloirs et le bâtiment reste sûr.',
    vocab: [
      { en: 'the register', fr: 'le registre' },
      { en: 'the company', fr: 'la société' },
      { en: 'the office', fr: 'le bureau' },
      { en: 'the meeting room', fr: 'la salle de réunion' },
      { en: 'the parking lot', fr: 'le parking' },
      { en: 'the floor', fr: 'l’étage' },
      { en: 'to sign out', fr: 'signer à la sortie' },
      { en: 'the building', fr: 'le bâtiment' },
    ],
    phrases: [
      { en: 'Can you write your name here, please?', fr: 'Pouvez-vous écrire votre nom ici ?' },
      { en: 'Which company are you from?', fr: 'De quelle société venez-vous ?' },
      { en: 'The meeting room is on the 3rd floor.', fr: 'La salle de réunion est au 3e étage.' },
      { en: 'The parking lot is behind the building.', fr: 'Le parking est derrière le bâtiment.' },
      { en: 'Please sign out when you leave.', fr: 'Veuillez signer à la sortie en partant.' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Good morning. Please write your name and company here.',
        fr: 'Bonjour. Écrivez votre nom et votre société ici.',
      },
      { who: 'B', en: 'Sure. Here you go.', fr: 'Bien sûr. Voilà.' },
      {
        who: 'A',
        en: 'Thank you, Mr Johnson. Who is your contact?',
        fr: 'Merci, M. Johnson. Qui est votre contact ?',
      },
      { who: 'B', en: 'Mr Kouassi, in logistics.', fr: 'M. Kouassi, à la logistique.' },
      {
        who: 'A',
        en: 'I’ll call his office to announce you. Please wait one minute.',
        fr: 'Je vais appeler son bureau pour vous annoncer. Attendez une minute.',
      },
      {
        who: 'A',
        en: 'Okay, you can go up. Second floor, office 204. Sign out when you leave.',
        fr: 'C’est bon, vous pouvez monter. Deuxième étage, bureau 204. Signez à la sortie.',
      },
    ],
    speakers: { a: 'Vous', b: 'Visiteur' },
    tip: '« Sign out when you leave » : on le rappelle à tous les visiteurs, même pressés.',
  },
  {
    id: 'sc-3-refus',
    packId: 'pro-securite',
    order: 3,
    title: 'Refuser poliment l’accès',
    durationMin: 7,
    goal: 'Refuser l’entrée dans une zone interdite avec politesse et fermeté.',
    intro:
      'Refuser n’est pas agressif : c’est ta mission. La technique : excuses + règle + solution (appeler le responsable).',
    vocab: [
      { en: 'restricted', fr: 'interdit, restreint' },
      { en: 'not allowed', fr: 'pas autorisé' },
      { en: 'without authorization', fr: 'sans autorisation' },
      { en: 'an exception', fr: 'une exception' },
      { en: 'the supervisor', fr: 'le responsable, le supérieur' },
      { en: 'to insist', fr: 'insister' },
      { en: 'the gate', fr: 'le portail' },
      { en: 'to follow the rules', fr: 'suivre les règles' },
    ],
    phrases: [
      {
        en: 'I’m sorry, sir, this area is restricted.',
        fr: 'Je suis désolé monsieur, cette zone est interdite.',
      },
      {
        en: 'You can’t enter without authorization.',
        fr: 'Vous ne pouvez pas entrer sans autorisation.',
      },
      {
        en: 'I’m afraid I can’t make an exception.',
        fr: 'Je crains de ne pas pouvoir faire d’exception.',
      },
      {
        en: 'Please wait here, I’ll call my supervisor.',
        fr: 'Attendez ici, je vais appeler mon responsable.',
      },
      { en: 'Thank you for your patience.', fr: 'Merci de votre patience.' },
    ],
    dialogue: [
      {
        who: 'B',
        en: 'I need to go to the warehouse. Open the gate.',
        fr: 'Je dois aller à l’entrepôt. Ouvrez le portail.',
      },
      {
        who: 'A',
        en: 'I’m sorry, sir. This area is restricted without authorization.',
        fr: 'Je suis désolé monsieur. Cette zone est interdite sans autorisation.',
      },
      {
        who: 'B',
        en: 'But I come here every week! Just open it.',
        fr: 'Mais je viens ici chaque semaine ! Ouvrez.',
      },
      {
        who: 'A',
        en: 'I understand, but I can’t make an exception. Please wait — I’ll call my supervisor.',
        fr: 'Je comprends, mais je ne peux pas faire d’exception. Attendez, j’appelle mon responsable.',
      },
      { who: 'B', en: 'Fine. But hurry up.', fr: 'Bon. Mais dépêchez-vous.' },
      {
        who: 'A',
        en: 'Thank you for your patience, sir.',
        fr: 'Merci de votre patience, monsieur.',
      },
    ],
    speakers: { a: 'Vous', b: 'Visiteur' },
    tip: 'Refuse sans te justifier trop : « I’m sorry, sir, it’s not allowed. » Propose toujours un recours.',
  },
  {
    id: 'sc-4-crise',
    packId: 'pro-securite',
    order: 4,
    title: 'Urgences et évacuation',
    durationMin: 7,
    goal: 'Donner des consignes claires et réagir vite en cas d’incendie ou d’urgence.',
    intro:
      'Incendie, alerte, personne en danger : dans une urgence, tes phrases doivent être courtes et sans ambiguïté.',
    vocab: [
      { en: 'fire', fr: 'le feu' },
      { en: 'the alarm', fr: 'l’alarme' },
      { en: 'to evacuate', fr: 'évacuer' },
      { en: 'the exit', fr: 'la sortie' },
      { en: 'the assembly point', fr: 'le point de rassemblement' },
      { en: 'the fire brigade', fr: 'les pompiers' },
      { en: 'an ambulance', fr: 'une ambulance' },
      { en: 'calmly', fr: 'calmement' },
    ],
    phrases: [
      {
        en: 'Fire! Please leave the building calmly.',
        fr: 'Au feu ! Quittez le bâtiment calmement.',
      },
      { en: 'Use the stairs, not the elevator.', fr: 'Prenez les escaliers, pas l’ascenseur.' },
      {
        en: 'Go to the assembly point outside.',
        fr: 'Rendez-vous au point de rassemblement dehors.',
      },
      { en: 'I’m calling the fire brigade now.', fr: 'J’appelle les pompiers maintenant.' },
      { en: 'Is everybody out?', fr: 'Tout le monde est sorti ?' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Ladies and gentlemen, please stay calm. Leave the building by the stairs.',
        fr: 'Mesdames et messieurs, restez calmes. Quittez le bâtiment par les escaliers.',
      },
      { who: 'B', en: 'Where do we go?', fr: 'Où doit-on aller ?' },
      {
        who: 'A',
        en: 'Follow me to the assembly point, near the main gate. Don’t take the elevator.',
        fr: 'Suivez-moi au point de rassemblement, près de l’entrée principale. Pas d’ascenseur.',
      },
      { who: 'B', en: 'Okay, we’re following you.', fr: 'D’accord, on vous suit.' },
      {
        who: 'A',
        en: 'Good. Stay together and keep moving.',
        fr: 'Bien. Restez ensemble et continuez d’avancer.',
      },
    ],
    speakers: { a: 'Vous', b: 'Visiteur' },
    tip: 'En urgence, ordres courts : « Leave now! », « Use the stairs! », « Follow me! » Pas de phrases longues.',
  },
  {
    id: 'sc-5-rapport',
    packId: 'pro-securite',
    order: 5,
    title: 'Compte-rendu et appel radio',
    durationMin: 6,
    goal: 'Signaler un incident par radio ou par téléphone, simplement et précisément.',
    intro:
      'Un bon agent ne garde pas l’information pour lui : il la transmet. Position, situation, action — voilà un compte-rendu clair.',
    vocab: [
      { en: 'the report', fr: 'le rapport, le compte-rendu' },
      { en: 'an incident', fr: 'un incident' },
      { en: 'to report', fr: 'signaler' },
      { en: 'the control room', fr: 'la salle de contrôle' },
      { en: 'over', fr: 'à vous (radio)' },
      { en: 'I repeat', fr: 'je répète' },
      { en: 'under control', fr: 'sous contrôle' },
      { en: 'to copy', fr: 'recevoir, comprendre (radio)' },
    ],
    phrases: [
      { en: 'Control, this is guard one. Over.', fr: 'Contrôle, ici garde un. À vous.' },
      {
        en: 'I’m reporting an incident at the main gate. Over.',
        fr: 'Je signale un incident à l’entrée principale. À vous.',
      },
      {
        en: 'A visitor refused to sign the register.',
        fr: 'Un visiteur a refusé de signer le registre.',
      },
      { en: 'Everything is under control. Over.', fr: 'Tout est sous contrôle. À vous.' },
      { en: 'Do you copy?', fr: 'Vous me recevez ?' },
    ],
    dialogue: [
      {
        who: 'A',
        en: 'Control, this is guard one at the main gate. Over.',
        fr: 'Contrôle, ici garde un, à l’entrée principale. À vous.',
      },
      { who: 'B', en: 'Guard one, go ahead. Over.', fr: 'Garde un, allez-y. À vous.' },
      {
        who: 'A',
        en: 'A visitor without an appointment wants to see the director. I repeat: no appointment. Over.',
        fr: 'Un visiteur sans rendez-vous veut voir le directeur. Je répète : pas de rendez-vous. À vous.',
      },
      {
        who: 'B',
        en: 'Keep him at the entrance. The security officer is on his way. Over.',
        fr: 'Gardez-le à l’entrée. L’agent de sécurité arrive. À vous.',
      },
      {
        who: 'A',
        en: 'Roger. Waiting at the entrance. Over.',
        fr: 'Reçu. J’attends à l’entrée. À vous.',
      },
    ],
    speakers: { a: 'Vous', b: 'Contrôle' },
    tip: 'À la radio : « Over » = à vous de parler ; « Roger » = reçu. Annonce : qui tu es, où tu es, ce qui se passe.',
  },
];
