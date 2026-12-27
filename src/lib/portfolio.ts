// Portfolio de preuves (fiche §13.16 rang 11) : un récapitulatif EXPORTABLE de
// ce que l'apprenant sait faire (phrases écrites et corrigées, leçons, sons
// maîtrisés, scénarios terminés, niveau). Pour un chauffeur ou un vigile, la
// valeur d'apprendre l'anglais est de POUVOIR LE PROUVER.
//
// Tout est calculé sur l'appareil à partir de la progression déjà enregistrée :
// aucun réseau, aucune donnée envoyée. Le texte est prêt à partager ou à
// enregistrer en .txt.

import { SOUNDS } from '../data/sounds';
import { LESSONS } from '../data/lessons';
import type { CommunityState } from './community';
import { learnerLevel } from './learnerLevel';
import { ficheStatus } from './soundFiches';
import type { ProgressState } from '../types';

export interface Portfolio {
  name: string;
  country: string;
  level: string;
  xp: number;
  streak: number;
  lessonsDone: number;
  lessonsTotal: number;
  soundsMastered: number;
  soundsTotal: number;
  writingDone: number;
  listeningDone: number;
  storiesDone: number;
  conversationsDone: number;
  chaptersPassed: number;
  postsWritten: number;
  correctionsProposed: number;
  correctionsAccepted: number;
  generatedAt: string;
}

function countKeys(record: Record<string, unknown> | undefined): number {
  return record && typeof record === 'object' ? Object.keys(record).length : 0;
}

export function buildPortfolio(input: {
  progress: ProgressState;
  community?: CommunityState | null;
  now?: Date;
}): Portfolio {
  const { progress, community } = input;
  const now = input.now ?? new Date();
  const profile = community?.profile ?? null;
  const mine = profile && community ? community.posts.filter((p) => p.authorId === profile.id) : [];
  return {
    name: profile?.pseudo ?? 'Apprenant',
    country: profile?.country ?? '',
    level: learnerLevel(progress).toUpperCase(),
    xp: progress.xp ?? 0,
    streak: progress.streak ?? 0,
    lessonsDone: countKeys(progress.completedLessons),
    lessonsTotal: LESSONS.length,
    soundsMastered: SOUNDS.filter((s) => ficheStatus(progress, s.id) === 'mastered').length,
    soundsTotal: SOUNDS.length,
    writingDone: countKeys(progress.writingCompleted),
    listeningDone: countKeys(progress.listensCompleted),
    storiesDone: countKeys(progress.storiesCompleted),
    conversationsDone: countKeys(progress.conversationsDone),
    chaptersPassed: countKeys(progress.chaptersPassed),
    postsWritten: mine.filter((p) => !p.replyTo).length,
    correctionsProposed: mine.filter((p) => Boolean(p.replyTo)).length,
    correctionsAccepted: mine.filter((p) => Boolean(p.replyTo) && p.accepted === true).length,
    generatedAt: now.toISOString(),
  };
}

/** Texte prêt à partager sur WhatsApp ou à copier. */
export function portfolioText(p: Portfolio): string {
  const lines = [
    `Mboka Talk — portfolio de ${p.name}`,
    `Niveau estimé : ${p.level}`,
    '',
    `• ${p.lessonsDone}/${p.lessonsTotal} leçons terminées`,
    `• ${p.soundsMastered}/${p.soundsTotal} fiches « Sons difficiles » maîtrisées`,
    `• ${p.writingDone} messages écrits · ${p.listeningDone} écoutes · ${p.storiesDone} histoires`,
    `• ${p.conversationsDone} conversations guidées terminées`,
    `• ${p.chaptersPassed} test(s) de chapitre réussi(s)`,
    `• Communauté : ${p.postsWritten} phrase(s) écrite(s), ${p.correctionsProposed} correction(s) proposée(s), ${p.correctionsAccepted} acceptée(s)`,
    `• ${p.xp} XP · série de ${p.streak} jour(s)`,
    '',
    `Généré sur mon téléphone le ${p.generatedAt.slice(0, 10)} — Mboka Talk`,
  ];
  return lines.join('\n');
}

/** Nom de fichier stable pour l'export .txt. */
export function portfolioFilename(p: Portfolio): string {
  const slug = p.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `mboka-portfolio-${slug || 'apprenant'}-${p.generatedAt.slice(0, 10)}.txt`;
}
