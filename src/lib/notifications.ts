// Notifications locales sur Android (Capacitor Local Notifications).
//
// L'ancien mécanisme (Notification Triggers, `showTrigger`) n'a jamais été
// livré par Chromium : dans le WebView de l'APK, il ne déclenchait rien. Ici,
// c'est le plugin natif qui programme l'alarme via AlarmManager, donc la
// notification part même quand l'app est fermée.
//
// Sur le web (PWA), aucune de ces fonctions ne fait quoi que ce soit : la
// réponse garantie est l'annonce affichée à la première ouverture de la
// semaine (voir weeklyAnnouncement.ts).

import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

/** Identifiants stables : reprogrammer remplace la notification existante. */
export const DAILY_NOTIFICATION_ID = 1001;
export const WEEKLY_NOTIFICATION_ID = 1002;

/** Canal Android des rappels (visible dans les réglages système de l'app). */
const CHANNEL_ID = 'mboka-rappels';

/** true dans l'app Android (pas dans le navigateur). */
export function nativeNotificationsAvailable(): boolean {
  return Capacitor.isNativePlatform();
}

/** Crée le canal une fois ; un canal existant garde ses réglages utilisateur. */
async function ensureChannel(): Promise<void> {
  if (Capacitor.getPlatform() !== 'android') return;
  try {
    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: 'Rappels Mboka Talk',
      description: 'Le rappel du jour et le concours du lundi.',
      importance: 3,
      vibration: true,
    });
  } catch {
    // Canal déjà créé (Android ignore la mise à jour) ou plateforme sans canal.
  }
}

/** La permission d'afficher des notifications est-elle accordée ? */
export async function notificationPermissionGranted(): Promise<boolean> {
  if (!nativeNotificationsAvailable()) return false;
  try {
    const status = await LocalNotifications.checkPermissions();
    return status.display === 'granted';
  } catch {
    return false;
  }
}

/** Demande la permission (Android 13+ affiche la boîte système). */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!nativeNotificationsAvailable()) return false;
  try {
    const status = await LocalNotifications.checkPermissions();
    if (status.display === 'granted') return true;
    const asked = await LocalNotifications.requestPermissions();
    return asked.display === 'granted';
  } catch {
    return false;
  }
}

export interface LocalReminder {
  id: number;
  title: string;
  body: string;
  /** Instant de déclenchement (timestamp ms) */
  at: number;
}

/**
 * Programme (ou reprogramme) un rappel local. Retourne true si l'OS l'a
 * réellement accepté — sinon l'app continue sans notification, sans erreur.
 */
export async function scheduleLocalReminder({
  id,
  title,
  body,
  at,
}: LocalReminder): Promise<boolean> {
  if (!nativeNotificationsAvailable()) return false;
  try {
    await ensureChannel();
    // Remplace une programmation précédente du même id (pas de doublon).
    await LocalNotifications.cancel({ notifications: [{ id }] });
    await LocalNotifications.schedule({
      notifications: [
        {
          id,
          title,
          body,
          channelId: CHANNEL_ID,
          schedule: { at: new Date(at), allowWhileIdle: true },
        },
      ],
    });
    return true;
  } catch {
    // Permission exacte refusée, alarmes désactivées par l'utilisateur, etc.
    return false;
  }
}

/** Annule un rappel programmé (sans toucher aux réglages de l'app). */
export async function cancelLocalReminder(id: number): Promise<void> {
  if (!nativeNotificationsAvailable()) return;
  try {
    await LocalNotifications.cancel({ notifications: [{ id }] });
  } catch {
    /* rien à annuler, ou plugin indisponible */
  }
}
