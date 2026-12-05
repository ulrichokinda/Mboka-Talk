import { describe, expect, it } from 'vitest';
import { learningMetrics } from './metrics';

const base = {
  activity: {} as Record<string, number>,
  completedLessons: {} as Record<string, string>,
  chaptersPassed: {} as Record<string, string>,
};

describe('mesure locale de l’apprentissage', () => {
  it('profil vide : rien n’est activé, aucune rétention', () => {
    const m = learningMetrics({ progress: base, chaptersTotal: 12, subscribed: false });
    expect(m.activated).toBe(false);
    expect(m.retainedJ7).toBe(false);
    expect(m.firstDay).toBeNull();
    expect(m.activeDays).toBe(0);
    expect(m.chaptersPassed).toBe(0);
    expect(m.chaptersTotal).toBe(12);
  });

  it('une leçon terminée active l’apprenant', () => {
    const m = learningMetrics({
      progress: { ...base, completedLessons: { 'l-bonjour': '2026-01-01T10:00:00.000Z' } },
      chaptersTotal: 12,
      subscribed: true,
    });
    expect(m.activated).toBe(true);
    expect(m.lessonsDone).toBe(1);
    expect(m.subscribed).toBe(true);
  });

  it('rétention J7 : activité dans la semaine qui suit la première (J+7 à J+13)', () => {
    const at = (days: string[]) =>
      learningMetrics({
        progress: { ...base, activity: Object.fromEntries(days.map((d) => [d, 1])) },
        chaptersTotal: 12,
        subscribed: false,
      });

    expect(at(['2026-01-01', '2026-01-07']).retainedJ7).toBe(false); // J+6 : encore la 1re semaine
    expect(at(['2026-01-01', '2026-01-08']).retainedJ7).toBe(true); // J+7
    expect(at(['2026-01-01', '2026-01-14']).retainedJ7).toBe(true); // J+13
    expect(at(['2026-01-01', '2026-01-15']).retainedJ7).toBe(false); // J+14 : fenêtre passée

    const retained = at(['2026-01-01', '2026-01-10']);
    expect(retained.firstDay).toBe('2026-01-01');
    expect(retained.activeDays).toBe(2);
  });

  it('un retour 54 jours plus tard n’est PAS une rétention J7', () => {
    const m = learningMetrics({
      progress: {
        ...base,
        activity: { '2026-10-12': 8, '2026-12-05': 1 },
      },
      chaptersTotal: 12,
      subscribed: false,
    });
    expect(m.activeDays).toBe(2);
    expect(m.retainedJ7).toBe(false);
  });

  it('mesure glissante : actif dans les 7 derniers jours, même après une pause', () => {
    const progress = { ...base, activity: { '2026-01-01': 2, '2026-03-20': 1 } };
    const recent = learningMetrics({
      progress,
      chaptersTotal: 12,
      subscribed: false,
      now: new Date(2026, 2, 22, 10, 0, 0), // 22 mars : l'activité du 20 est à J-2
    });
    expect(recent.activeLast7Days).toBe(true);
    expect(recent.activeDaysLast7).toBe(1);
    expect(recent.retainedJ7).toBe(false); // la cohorte reste ancrée au 1er janvier

    const stale = learningMetrics({
      progress,
      chaptersTotal: 12,
      subscribed: false,
      now: new Date(2026, 3, 1, 10, 0, 0), // 1er avril : plus rien depuis 12 jours
    });
    expect(stale.activeLast7Days).toBe(false);
    expect(stale.activeDaysLast7).toBe(0);
  });

  it('fenêtre glissante : J-6 compte, J-7 ne compte plus', () => {
    const progress = { ...base, activity: { '2026-01-09': 1 } };
    const j6 = learningMetrics({
      progress,
      chaptersTotal: 12,
      subscribed: false,
      now: new Date(2026, 0, 15, 9, 0, 0),
    });
    const j7 = learningMetrics({
      progress,
      chaptersTotal: 12,
      subscribed: false,
      now: new Date(2026, 0, 16, 9, 0, 0),
    });
    expect(j6.activeLast7Days).toBe(true);
    expect(j7.activeLast7Days).toBe(false);
  });

  it('compte les chapitres validés et ignore les jours à zéro action', () => {
    const m = learningMetrics({
      progress: {
        ...base,
        activity: { '2026-02-01': 3, '2026-02-02': 0 },
        chaptersPassed: { c1: 'x', c2: 'y' },
      },
      chaptersTotal: 12,
      subscribed: false,
    });
    expect(m.activeDays).toBe(1);
    expect(m.chaptersPassed).toBe(2);
  });
});
