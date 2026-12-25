import { describe, expect, it } from 'vitest';
import { buildAchievements, nextAchievement } from './achievements';

const base = {
  progress: {
    completedLessons: {},
    streak: 0,
    streakBest: 0,
    conversationsDone: {},
  },
  words: 0,
  chaptersPassed: 0,
};

describe('badges', () => {
  it('un nouveau venu n’a aucun badge et le prochain est « Premier pas »', () => {
    const list = buildAchievements(base);
    expect(list.every((a) => !a.earned)).toBe(true);
    expect(nextAchievement(list)?.id).toBe('first-lesson');
  });

  it('gagne les badges au fil des leçons, des jours et des conversations', () => {
    const list = buildAchievements({
      progress: {
        completedLessons: { l1: 'x', l2: 'x', l3: 'x', l4: 'x', l5: 'x' },
        streak: 2,
        streakBest: 3,
        conversationsDone: { s1: 'x' },
      },
      words: 50,
      chaptersPassed: 1,
    });
    const earned = list.filter((a) => a.earned).map((a) => a.id);
    expect(earned).toEqual([
      'first-lesson',
      'lessons-5',
      'words-50',
      'streak-3',
      'chapter-1',
      'talk-1',
    ]);
    expect(earned).not.toContain('lessons-20');
    expect(nextAchievement(list)?.id).toBe('lessons-20');
  });

  it('tous les badges gagnés → plus de prochain', () => {
    const list = buildAchievements({
      progress: {
        completedLessons: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`l${i}`, 'x'])),
        streak: 7,
        streakBest: 7,
        conversationsDone: Object.fromEntries(
          Array.from({ length: 6 }, (_, i) => [`s${i + 1}`, 'x']),
        ),
      },
      words: 80,
      chaptersPassed: 2,
    });
    expect(list.every((a) => a.earned)).toBe(true);
    expect(nextAchievement(list)).toBeNull();
  });
});
