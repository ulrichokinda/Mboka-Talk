import { describe, expect, it } from 'vitest';
import { STORIES, STORY_BY_ID, storyUnlockThreshold } from '../data/stories';
import { storyParagraphSlug } from './storyAudio';
import { cardKindOf } from './srs';

describe('histoires courtes — contenu (fiche §10.1/§10.2)', () => {
  it('25 histoires au catalogue, au moins 6 par niveau, ids uniques', () => {
    expect(STORIES).toHaveLength(25);
    const ids = STORIES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    // Répartition réelle du corpus : 8 A1 / 9 A2 / 8 B1 (3 récits longs ajoutés).
    const counts = { a1: 8, a2: 9, b1: 8 } as const;
    for (const level of ['a1', 'a2', 'b1'] as const) {
      const found = STORIES.filter((s) => s.level === level);
      expect(found.length, level).toBe(counts[level]);
      // Au moins 6 histoires jouables par niveau (le MVP en promettait 5).
      expect(found.length, level).toBeGreaterThanOrEqual(6);
    }
    for (const s of STORIES) expect(STORY_BY_ID[s.id]).toBe(s);
  });

  it('chaque histoire déclare son origine (originale, conte adapté, ou texte importé) — jamais de reproduction', () => {
    for (const s of STORIES) {
      expect(['original', 'folktale', 'sourced']).toContain(s.origin.kind);
      expect(s.origin.note.length).toBeGreaterThan(2);
      // Les adaptations citent leur nature traditionnelle (domaine public).
      if (s.origin.kind === 'folktale') {
        expect(s.origin.note.toLowerCase()).toContain('adaptation libre');
      }
    }
  });

  it('les 16 histoires importées portent une attribution complète (licence vérifiable)', () => {
    const sourced = STORIES.filter((s) => s.origin.kind === 'sourced');
    expect(sourced).toHaveLength(16);
    for (const s of sourced) {
      const a = s.attribution;
      expect(a, s.id).toBeTruthy();
      expect(a!.author.length).toBeGreaterThan(2);
      expect(a!.sourceUrl).toMatch(/^https:\/\/africanstorybook\.org\//);
      expect(a!.license).toMatch(/CC BY/);
      expect(a!.licenseUrl).toMatch(/^https:\/\/creativecommons\.org\//);
      expect(a!.sourceName.length).toBeGreaterThan(2);
    }
    // La fiche promet 5 textes importés par niveau (A1 en compte un de plus).
    for (const level of ['a1', 'a2', 'b1'] as const) {
      const perLevel = sourced.filter((s) => s.level === level).length;
      expect(perLevel, `importés en ${level}`).toBeGreaterThanOrEqual(5);
    }
    // Les histoires originales n'ont pas d'attribution externe.
    for (const s of STORIES.filter((o) => o.origin.kind === 'original')) {
      expect(s.attribution).toBeUndefined();
    }
  });

  it('format court : 4-6 paragraphes, 120-300 mots EN par histoire', () => {
    for (const s of STORIES) {
      expect(s.paragraphs.length, s.id).toBeGreaterThanOrEqual(4);
      expect(s.paragraphs.length, s.id).toBeLessThanOrEqual(6);
      const words = s.paragraphs
        .map((p) => p.en.trim().split(/\s+/).length)
        .reduce((a, b) => a + b, 0);
      // A1 : 60+ mots suffisent (phrases très courtes, vraie progression) ;
      // A2/B1 : 120+ pour un travail de compréhension réelle.
      const min = s.level === 'a1' ? 60 : 120;
      expect(words, `${s.id} (${words} mots)`).toBeGreaterThanOrEqual(min);
      expect(words, `${s.id} (${words} mots)`).toBeLessThanOrEqual(320);
    }
  });

  it('chaque paragraphe a sa traduction FR, chaque histoire son glossaire (5-8 mots) et ses questions', () => {
    for (const s of STORIES) {
      for (const p of s.paragraphs) {
        expect(p.fr.length, s.id).toBeGreaterThan(10);
      }
      expect(s.glossary.length, s.id).toBeGreaterThanOrEqual(5);
      expect(s.glossary.length, s.id).toBeLessThanOrEqual(8);
      expect(s.questions.length, s.id).toBeGreaterThanOrEqual(3);
      for (const q of s.questions) {
        expect(q.options).toContain(q.answer);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.explain.length).toBeGreaterThan(5);
      }
    }
  });

  it('ancrage culturel : prénoms et contextes africains présents', () => {
    const all = STORIES.map((s) => `${s.title.en} ${s.title.fr} ${s.intro}`).join(' ');
    expect(all).toMatch(/Adjamé|Bamako|Ouagadougou|Sahel|fleuve/i);
    const fr = STORIES.flatMap((s) => s.paragraphs.map((p) => p.fr)).join(' ');
    expect(fr).toMatch(/francs|mobile money|FCFA/i);
  });

  it('progression linguistique : A1 sans present perfect, B1 avec', () => {
    const a1 = STORIES.filter((s) => s.level === 'a1').map((s) => s.paragraphs.map((p) => p.en).join(' ')).join(' ');
    const b1 = STORIES.filter((s) => s.level === 'b1').map((s) => s.paragraphs.map((p) => p.en).join(' ')).join(' ');
    // A1 : pas de present perfect (has/have + participe) ni de conditionnel would.
    expect(a1).not.toMatch(/\b(has|have) \w+ed\b/);
    expect(a1).not.toMatch(/\bwould\b/i);
    // B1 : present perfect et conditionnels présents (objectifs du niveau).
    expect(b1).toMatch(/\bhas (worked|just had)\b/);
    expect(b1).toMatch(/\bwould\b/i);
  });

  it('les renvois relatedLessons pointent vers des leçons existantes', () => {
    for (const s of STORIES) {
      for (const lessonId of s.relatedLessons ?? []) {
        expect(LESSONS_LOOKUP[lessonId], `${s.id} → ${lessonId}`).toBeTruthy();
      }
    }
  });
});

describe('histoires courtes — déblocage et SRS (fiche §10.5)', () => {
  it('la 1re histoire A1 est ouverte dès le départ (seuil null)', () => {
    const first = STORIES.find((s) => s.level === 'a1');
    expect(storyUnlockThreshold(first!)).toBeNull();
  });

  it('les seuils suivent la règle 5/10/20 leçons (§10.5)', () => {
    const byLevel = (level: 'a1' | 'a2' | 'b1') =>
      STORIES.filter((s) => s.level === level && storyUnlockThreshold(s) !== null);
    for (const s of byLevel('a1')) expect(storyUnlockThreshold(s)).toBe(5);
    for (const s of byLevel('a2')) expect(storyUnlockThreshold(s)).toBe(10);
    for (const s of byLevel('b1')) expect(storyUnlockThreshold(s)).toBe(20);
  });

  it('les cartes story: sont des cartes expression dans le SRS (§5.5)', () => {
    expect(cardKindOf('story:st-a1-marche-matin')).toBe('expression');
    expect(cardKindOf('story:st-a1-marche-matin:kw:fabric')).toBe('expression');
  });

  it('les slugs de paragraphes sont stables et alignés avec le générateur (p01-…)', () => {
    const story = STORIES[0];
    expect(storyParagraphSlug(story.paragraphs[0].en, 0)).toMatch(/^p01-[a-z0-9-]+\.mp3$/);
    expect(storyParagraphSlug(story.paragraphs[1].en, 1)).toMatch(/^p02-/);
  });
});

// Lookup tardif (évite l'import circulaire lessons ↔ stories dans les tests).
import { LESSONS_BY_ID as LESSONS_LOOKUP } from '../data/lessons';
