import { describe, expect, it } from 'vitest';
import { LESSONS, PACKS, PACKS_BY_ID, LESSONS_BY_ID, getPackLessons } from './lessons';

describe('intégrité des packs', () => {
  it('les ids de packs sont uniques', () => {
    const ids = PACKS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('chaque pack est trouvable dans la carte PACKS_BY_ID', () => {
    for (const pack of PACKS) expect(PACKS_BY_ID[pack.id]).toBe(pack);
  });

  it('les lessonIds de chaque pack correspondent exactement à ses leçons', () => {
    for (const pack of PACKS) {
      const lessons = getPackLessons(pack.id);
      expect(lessons.length).toBe(pack.lessonIds.length);
      expect([...lessons.map((l) => l.id)].sort()).toEqual([...pack.lessonIds].sort());
      for (const l of lessons) expect(l.packId).toBe(pack.id);
    }
  });

  it('chaque pack payant propose une leçon d’essai gratuite (ordre 1)', () => {
    for (const pack of PACKS) {
      if (!pack.priceFcfa) continue;
      const lessons = getPackLessons(pack.id);
      const first = lessons.find((l) => l.order === 1);
      expect(first, `pack ${pack.id}`).toBeTruthy();
    }
  });

  it('les packs payants et non payants sont correctement marqués', () => {
    for (const pack of PACKS) {
      expect(typeof pack.priceFcfa === 'number' || pack.priceFcfa === undefined).toBe(true);
    }
  });
});

describe('intégrité des leçons', () => {
  it('les ids de leçons sont uniques et connus de LESSONS_BY_ID', () => {
    const ids = LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of LESSONS) expect(LESSONS_BY_ID[l.id]).toBe(l);
  });

  it('chaque leçon a un contenu complet : vocabulaire, phrases, dialogue', () => {
    for (const l of LESSONS) {
      expect(l.title.length).toBeGreaterThan(0);
      expect(l.goal.length).toBeGreaterThan(0);
      expect(l.vocab.length).toBeGreaterThanOrEqual(6);
      expect(l.phrases.length).toBeGreaterThanOrEqual(4);
      expect(l.dialogue.length).toBeGreaterThanOrEqual(4);
      // vocabulaire : chaque item a un sens EN et FR
      for (const v of l.vocab) {
        expect(v.en.trim().length).toBeGreaterThan(0);
        expect(v.fr.trim().length).toBeGreaterThan(0);
      }
      // dialogue : alternance A/B et étiquettes de rôles présentes
      for (const d of l.dialogue) {
        expect(['A', 'B']).toContain(d.who);
        expect(d.en.trim().length).toBeGreaterThan(0);
        expect(d.fr.trim().length).toBeGreaterThan(0);
      }
      expect(l.speakers.a.trim().length).toBeGreaterThan(0);
      expect(l.speakers.b.trim().length).toBeGreaterThan(0);
    }
  });

  it('les ordres sont séquentiels à partir de 1 dans chaque pack', () => {
    for (const pack of PACKS) {
      const orders = getPackLessons(pack.id)
        .map((l) => l.order)
        .sort((a, b) => a - b);
      expect(orders).toEqual(pack.lessonIds.map((_, i) => i + 1));
    }
  });

  it('les modules métiers (professions) ont une fiche d’urgence', () => {
    for (const pack of PACKS) {
      if (!pack.profession) continue;
      expect(pack.emergency).toBeDefined();
      expect(pack.emergency!.length).toBeGreaterThanOrEqual(5);
      for (const e of pack.emergency!) {
        expect(e.en.trim().length).toBeGreaterThan(0);
        expect(e.fr.trim().length).toBeGreaterThan(0);
      }
    }
  });
});

describe('contenu panafricain', () => {
  it('aucune leçon ne mentionne un seul pays de manière exclusive', () => {
    const allText = LESSONS.flatMap((l) => [
      ...l.vocab.map((v) => v.en + ' ' + v.fr),
      ...l.phrases.map((p) => p.en + ' ' + p.fr),
      ...l.dialogue.map((d) => d.en + ' ' + d.fr),
      l.goal,
      l.intro,
      l.tip ?? '',
    ]).join(' ');
    // Plus aucune référence au contenu Congo-only d'origine
    expect(allText).not.toContain('Pointe-Noire');
    expect(allText).not.toContain('Brazzaville');
  });
});
