// Console de modération (fiche §13.8.1, §13.8.6, §13.16 rang 5) : signalements,
// quatre actions d'un tap, journal de 6 mois, interrupteur général.
//
// Tenable par UNE personne : rien à rédiger, rien à chercher. Chaque
// signalement reçu arrive dans une file locale avec son texte ; on choisit :
//   • masquer  → le contenu disparaît pour tout le monde sur cet appareil ;
//   • restaurer → on annule un masquage ou un bannissement de pseudo ;
//   • bannir   → le pseudo est masqué partout (ses phrases sont cachées) ;
//   • ignorer  → le signalement est classé sans suite.
// Chaque action est datée dans le journal, conservé 180 jours.
//
// L'interrupteur général combine deux choses :
//   • le drapeau distant `config/community.enabled` (lu par tous les appareils,
//     écrit uniquement par l'admin/Worker) ;
//   • une pause locale (`pausedLocally`), utile pour tester sans toucher au serveur.

import type { CommunityPost } from './community';
import { KEYS, storage } from './storage';

export type ModerationAction = 'hide' | 'restore' | 'ban' | 'ignore';
type ReportStatus = 'open' | 'hidden' | 'restored' | 'banned' | 'ignored';

export interface ReportEntry {
  id: string;
  postId: string;
  salonId: string;
  pseudo: string;
  authorId: string;
  text: string;
  reportedAt: string;
  status: ReportStatus;
  handledAt?: string;
}

interface ModerationLogEntry {
  id: string;
  at: string;
  action: ModerationAction;
  postId: string;
  pseudo: string;
}

export interface ModerationState {
  reports: ReportEntry[];
  log: ModerationLogEntry[];
  /** Pseudos bannis : leurs contenus sont masqués sur cet appareil. */
  mutedPseudos: string[];
  /** Pause locale de la communauté (en plus du drapeau distant). */
  pausedLocally: boolean;
}

/** Journal conservé 6 mois (fiche §13.16 rang 5). */
const LOG_RETENTION_DAYS = 180;

export function emptyModeration(): ModerationState {
  return { reports: [], log: [], mutedPseudos: [], pausedLocally: false };
}

function newId(prefix: string): string {
  const c = globalThis.crypto;
  if (c?.randomUUID) return `${prefix}_${c.randomUUID()}`;
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function addLog(state: ModerationState, entry: Omit<ModerationLogEntry, 'id'>): ModerationLogEntry[] {
  return [...state.log, { id: newId('log'), ...entry }];
}

/** Enregistre un signalement (un seul par publication, jamais de doublon). */
export function addReport(
  state: ModerationState,
  post: Pick<CommunityPost, 'id' | 'salonId' | 'pseudo' | 'authorId' | 'text'>,
  now: string = new Date().toISOString(),
): ModerationState {
  if (state.reports.some((r) => r.postId === post.id)) return state;
  const report: ReportEntry = {
    id: newId('rep'),
    postId: post.id,
    salonId: post.salonId,
    pseudo: post.pseudo,
    authorId: post.authorId,
    text: post.text,
    reportedAt: now,
    status: 'open',
  };
  return { ...state, reports: [report, ...state.reports].slice(0, 500) };
}

/** Actions d'un tap sur un signalement. */
export function resolveReport(
  state: ModerationState,
  reportId: string,
  action: ModerationAction,
  now: string = new Date().toISOString(),
): ModerationState {
  const report = state.reports.find((r) => r.id === reportId);
  if (!report) return state;
  const status: ReportStatus =
    action === 'hide'
      ? 'hidden'
      : action === 'restore'
        ? 'restored'
        : action === 'ban'
          ? 'banned'
          : 'ignored';
  let mutedPseudos = state.mutedPseudos;
  if (action === 'ban') {
    mutedPseudos = [...new Set([...mutedPseudos, report.pseudo])];
  } else if (action === 'restore') {
    mutedPseudos = mutedPseudos.filter((p) => p !== report.pseudo);
  }
  const reports = state.reports.map((r) => {
    if (r.id === reportId) return { ...r, status, handledAt: now };
    // Bannir un pseudo règle du même coup ses autres signalements ouverts.
    if (action === 'ban' && r.pseudo === report.pseudo && r.status === 'open') {
      return { ...r, status: 'banned' as ReportStatus, handledAt: now };
    }
    return r;
  });
  const log = addLog(state, { at: now, action, postId: report.postId, pseudo: report.pseudo });
  return pruneModeration({ ...state, reports, mutedPseudos, log }, now);
}

export function isPseudoMuted(state: ModerationState, pseudo: string): boolean {
  return state.mutedPseudos.some((p) => p.toLowerCase() === pseudo.toLowerCase());
}

export function openReports(state: ModerationState): ReportEntry[] {
  return state.reports.filter((r) => r.status === 'open');
}

/** Retire du journal ce qui a plus de 180 jours. */
export function pruneModeration(
  state: ModerationState,
  now: string = new Date().toISOString(),
): ModerationState {
  const limit = new Date(now).getTime() - LOG_RETENTION_DAYS * 86_400_000;
  const log = state.log.filter((entry) => {
    const t = new Date(entry.at).getTime();
    return Number.isFinite(t) && t >= limit;
  });
  return log.length === state.log.length ? state : { ...state, log };
}

/** Le drapeau distant `config/community` : `enabled` (absent = actif). */
export function parseCommunitySwitch(data: unknown): boolean {
  if (data && typeof data === 'object' && typeof (data as { enabled?: unknown }).enabled === 'boolean') {
    return (data as { enabled: boolean }).enabled;
  }
  return true;
}

/** La communauté est-elle ouverte ? (drapeau distant ET pause locale) */
export function isCommunityEnabled(state: ModerationState, remoteEnabled: boolean | null): boolean {
  if (state.pausedLocally) return false;
  return remoteEnabled !== false;
}

export async function loadModerationState(): Promise<ModerationState> {
  const saved = await storage.get<ModerationState>(KEYS.moderation, emptyModeration());
  if (!saved || typeof saved !== 'object') return emptyModeration();
  return {
    reports: Array.isArray(saved.reports) ? saved.reports : [],
    log: Array.isArray(saved.log) ? saved.log : [],
    mutedPseudos: Array.isArray(saved.mutedPseudos) ? saved.mutedPseudos : [],
    pausedLocally: Boolean(saved.pausedLocally),
  };
}

export async function saveModerationState(state: ModerationState): Promise<void> {
  await storage.set(KEYS.moderation, state);
}
