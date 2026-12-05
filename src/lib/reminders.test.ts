import { describe, expect, it } from 'vitest';
import {
  MIN_ACTIVE_DAYS,
  nextMondayTimestamp,
  nextReminderTimestamp,
  planReminder,
  recordActivityHour,
  reminderTagForDay,
  REMINDER_TEXT,
  usualHour,
  usualHourLabel,
  WEEKLY_CONTEST_TEXT,
  WEEKLY_REMINDER_HOUR,
} from './reminders';

// Mercredi 15 janvier 2025, 14 h 30 locales.
const NOON = new Date(2025, 0, 15, 14, 30, 0);

describe('rappel intelligent (fiche §7.1)', () => {
  it('recordActivityHour incrémente le compteur de l’heure courante', () => {
    const a = recordActivityHour(undefined, NOON);
    expect(a['14']).toBe(1);
    const b = recordActivityHour(a, NOON);
    expect(b['14']).toBe(2);
    const c = recordActivityHour(b, new Date(2025, 0, 16, 19, 0, 0));
    expect(c['19']).toBe(1);
    expect(c['14']).toBe(2);
  });

  it('usualHour : null tant que le seuil de fiabilité n’est pas atteint', () => {
    const hours = recordActivityHour(undefined, NOON);
    expect(usualHour(hours, MIN_ACTIVE_DAYS - 1)).toBeNull();
    // 5 jours actifs mais une seule heure vue → cette heure devient fiable.
    expect(usualHour(hours, MIN_ACTIVE_DAYS)).toBe(14);
  });

  it('usualHour prend le mode (heure la plus fréquente)', () => {
    let hours = recordActivityHour(undefined, NOON);
    for (let i = 0; i < 3; i++) hours = recordActivityHour(hours, new Date(2025, 0, 16, 19, 0, 0));
    hours = recordActivityHour(hours, new Date(2025, 0, 17, 8, 0, 0));
    expect(usualHour(hours, 10)).toBe(19);
  });

  it('nextReminderTimestamp : demain à l’heure habituelle (ou après-demain si passée)', () => {
    const t1 = nextReminderTimestamp(19, NOON); // 19 h > 14 h 30 → aujourd'hui 19 h
    expect(new Date(t1).getDate()).toBe(15);
    expect(new Date(t1).getHours()).toBe(19);
    const t2 = nextReminderTimestamp(9, NOON); // 9 h déjà passée → demain
    expect(new Date(t2).getDate()).toBe(16);
    expect(new Date(t2).getHours()).toBe(9);
  });

  it('planReminder : pas de notification sans permission ou sans fiabilité', () => {
    const progress = { activityHour: recordActivityHour(undefined, NOON), activity: {} };
    // Permission pas encore accordée.
    expect(planReminder(progress, 'default', NOON).nextAt).toBeNull();
    // Permission accordée mais données insuffisantes.
    expect(planReminder(progress, 'granted', NOON).nextAt).toBeNull();
    // API absente.
    const p = planReminder(progress, 'unsupported', NOON);
    expect(p.supported).toBe(false);
    expect(p.nextAt).toBeNull();
  });

  it('planReminder : tout réuni → un timestamp pour l’heure habituelle', () => {
    let hours = recordActivityHour(undefined, NOON);
    for (let i = 0; i < 6; i++) hours = recordActivityHour(hours, new Date(2025, 0, 16, 19, 0, 0));
    const plan = planReminder({ activityHour: hours, activity: {} }, 'granted', NOON);
    expect(plan.reliable).toBe(true);
    expect(plan.hour).toBe(19);
    expect(plan.nextAt).not.toBeNull();
  });

  it('planReminder retombe sur activity (jours) pour le seuil si activityHour est vide', () => {
    const progress = { activityHour: undefined, activity: { '2025-01-15': 5 } };
    const plan = planReminder(progress, 'granted', NOON);
    expect(plan.reliable).toBe(false); // 1 jour < MIN_ACTIVE_DAYS
  });

  it('nextMondayTimestamp : lundi à 8 h, une seule annonce par semaine', () => {
    // Mercredi 15 janvier 2025 14 h 30 → lundi 20 janvier 8 h.
    const wed = nextMondayTimestamp(WEEKLY_REMINDER_HOUR, NOON);
    expect(new Date(wed).getDay()).toBe(1);
    expect(new Date(wed).getDate()).toBe(20);
    expect(new Date(wed).getHours()).toBe(WEEKLY_REMINDER_HOUR);
    // Lundi 20 janvier 7 h → le jour même à 8 h.
    const before = nextMondayTimestamp(WEEKLY_REMINDER_HOUR, new Date(2025, 0, 20, 7, 0, 0));
    expect(new Date(before).getDate()).toBe(20);
    // Lundi 20 janvier 9 h → lundi suivant (pas de doublon).
    const after = nextMondayTimestamp(WEEKLY_REMINDER_HOUR, new Date(2025, 0, 20, 9, 0, 0));
    expect(new Date(after).getDate()).toBe(27);
    // Dimanche 19 janvier → lendemain.
    const sunday = nextMondayTimestamp(WEEKLY_REMINDER_HOUR, new Date(2025, 0, 19, 22, 0, 0));
    expect(new Date(sunday).getDate()).toBe(20);
  });

  it('annonce du lundi : texte du concours', () => {
    expect(WEEKLY_CONTEST_TEXT).toContain('concours');
    expect(WEEKLY_CONTEST_TEXT).toContain('10 questions');
  });

  it('texte et étiquettes', () => {
    expect(REMINDER_TEXT).toContain('5 min');
    expect(usualHourLabel(19)).toBe('vers 19 h');
    expect(reminderTagForDay('2025-01-15')).toBe('mboka-reminder-2025-01-15');
  });
});
