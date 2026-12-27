import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../data/curriculum';
import { soundsForLesson } from './soundLinks';
import { soundsForChapter } from '../data/sounds';

describe('liens croisés leçon → Sons difficiles', () => {
  it('chaque leçon d’un chapitre à fiches obtient au moins la fiche du chapitre', () => {
    const chapter = CHAPTERS.find((c) => soundsForChapter(c.id).length > 0)!;
    const lessonId = chapter.units.flatMap((u) => u.lessonIds)[0];
    const linked = soundsForLesson(lessonId);
    expect(linked.length).toBeGreaterThan(0);
    expect(linked.map((f) => f.id)).toContain(soundsForChapter(chapter.id)[0].id);
  });

  it('renvoie vide pour une leçon sans chapitre', () => {
    expect(soundsForLesson('inconnue')).toEqual([]);
  });
});
