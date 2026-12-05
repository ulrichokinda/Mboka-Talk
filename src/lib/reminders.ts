// Rappel intelligent (fiche §7.1) : l'app apprend l'heure habituelle de
// révision de l'utilisateur et programme une notification locale à cette
// heure-là — déclenchée par l'OS (TimestampTrigger), zéro serveur, zéro FCM.
//
// Principe :
// - capture : `touchActivity()` enregistre l'heure courante dans
//   progress.activityHour (24 compteurs) ;
// - fiabilité : l'heure n'est utilisée qu'après MIN_DAYS_DAYS jours actifs —
//   avant, on ne suppose rien et on ne notifie pas ;
// - planification glissante : à chaque ouverture d'app on (re)planifie la
//   prochaine notification pour « demain à l'heure habituelle » (ou après-
//   demain si cette heure est déjà passée aujourd'hui) ;
// - anti-spam : si l'app a été ouverte aujourd'hui, le trigger prévu pour
//   aujourd'hui est annulé (l'utilisateur est déjà venu) ;
// - dégradation : pas de support TimestampTrigger (iOS PWA, vieux navigateurs)
//   → pas de notification, l'app reste 100 % utile.

import type { ProgressState } from '../types';
import { todayKey } from './dates';

/** Jours d'activité avant de considérer l'heure habituelle comme fiable. */
export const MIN_ACTIVE_DAYS = 5;

/** Texte du rappel (français, court, orienté bénéfice — fiche §7.1). */
export const REMINDER_TEXT =
  '🇨🇬 C’est l’heure Mboka — 5 min d’anglais avant ce soir ? Ton streak t’attend.';

/**
 * Texte du rappel quand on connaît la position dans le parcours : un objectif
 * concret (« 2 unités pour finir le chapitre ») retient mieux qu'un rappel
 * générique, et rappelle que le travail est presque fini.
 */
export function chapterReminderText(chapterTitle: string | undefined, remaining: number): string {
  if (!chapterTitle || remaining <= 0) return REMINDER_TEXT;
  return `🇨🇬 ${remaining} unité${remaining > 1 ? 's' : ''} pour finir « ${chapterTitle} ». 5 min maintenant ?`;
}

/** Heure du rappel hebdomadaire : lundi matin, quand le concours change. */
export const WEEKLY_REMINDER_HOUR = 8;

/** Étiquette stable de la notification hebdomadaire (annulation ciblée). */
export const WEEKLY_REMINDER_TAG = 'mboka-weekly-reminder';

/** Texte de l’annonce du lundi : le nouveau concours de la semaine. */
export const WEEKLY_CONTEST_TEXT =
  '🗓️ Nouveau concours de la semaine : 10 questions, un score, la moyenne de ton pays. À toi de jouer.';

/**
 * Prochain lundi à l'heure dite. Si on est lundi avant l'heure, c'est
 * aujourd'hui ; une fois l'heure passée (ou un autre jour), c'est la semaine
 * suivante — jamais deux annonces pour la même semaine.
 */
export function nextMondayTimestamp(
  hour = WEEKLY_REMINDER_HOUR,
  now = new Date(),
): number {
  const t = new Date(now);
  t.setHours(hour, 0, 0, 0);
  let delta = (1 - t.getDay() + 7) % 7; // 0 = lundi
  if (delta === 0 && t.getTime() <= now.getTime()) delta = 7;
  t.setDate(t.getDate() + delta);
  return t.getTime();
}

/** Enregistre une action à l'heure courante (appelé par touchActivity). */
export function recordActivityHour(
  activityHour: Record<string, number> | undefined,
  date = new Date(),
): Record<string, number> {
  const next = { ...(activityHour ?? {}) };
  const h = String(date.getHours());
  next[h] = (next[h] ?? 0) + 1;
  return next;
}

/**
 * Nombre de jours actifs observés (somme des compteurs d'heures).
 * Fallback sur progress.activity si activityHour est encore vide (profils
 * existants) : les jours déjà actifs servent au seuil de fiabilité.
 */
function observedActiveDays(
  activityHour: Record<string, number> | undefined,
  fallbackDays = 0,
): number {
  if (!activityHour) return fallbackDays;
  const total = Object.values(activityHour).reduce((a, b) => a + b, 0);
  return total > 0 ? total : fallbackDays;
}

/**
 * L'heure habituelle de révision : le mode (heure la plus fréquente) des
 * actions enregistrées. Retourne null tant que les données sont insuffisantes.
 */
export function usualHour(
  activityHour: Record<string, number> | undefined,
  activeDays: number,
): number | null {
  if (!activityHour || activeDays < MIN_ACTIVE_DAYS) return null;
  let best = -1;
  let bestCount = -1;
  for (let h = 0; h < 24; h++) {
    const c = activityHour[String(h)] ?? 0;
    if (c > bestCount) {
      best = h;
      bestCount = c;
    }
  }
  return bestCount > 0 ? best : null;
}

/** Prochain déclenchement : demain (ou après-demain) à l'heure habituelle. */
export function nextReminderTimestamp(hour: number, now = new Date()): number {
  const t = new Date(now);
  t.setHours(hour, 0, 0, 0);
  if (t.getTime() <= now.getTime()) t.setDate(t.getDate() + 1);
  return t.getTime();
}

/** Aperçu convivial pour Réglages : « vers 19 h ». */
export function usualHourLabel(hour: number): string {
  return `vers ${hour} h`;
}

export interface ReminderPlan {
  /** true si une notification peut être programmée sur cet appareil. */
  supported: boolean;
  /** true si la permission notifications est accordée. */
  permission: 'granted' | 'denied' | 'default';
  /** true si l'heure habituelle est fiable (assez de jours actifs). */
  reliable: boolean;
  /** Heure habituelle apprise (null si insuffisant). */
  hour: number | null;
  /** Timestamp du prochain déclenchement (si planifiable). */
  nextAt: number | null;
}

/** Décision locale : faut-il programmer le rappel, et pour quand ? */
export function planReminder(
  progress: Pick<ProgressState, 'activityHour' | 'activity'>,
  permission: 'granted' | 'denied' | 'default' | 'unsupported',
  now = new Date(),
): ReminderPlan {
  const supported = permission !== 'unsupported';
  const permissionState: ReminderPlan['permission'] =
    permission === 'unsupported' ? 'default' : permission;
  const activeDays = observedActiveDays(progress.activityHour, Object.keys(progress.activity ?? {}).length);
  const hour = usualHour(progress.activityHour, activeDays);
  const reliable = hour !== null;
  return {
    supported,
    permission: permissionState,
    reliable,
    hour,
    nextAt:
      supported && permissionState === 'granted' && reliable
        ? nextReminderTimestamp(hour as number, now)
        : null,
  };
}

/** Clé du jour pour l'anti-spam : pas de rappel le jour d'une ouverture. */
export function reminderTagForDay(dayKey = todayKey()): string {
  return `mboka-reminder-${dayKey}`;
}
