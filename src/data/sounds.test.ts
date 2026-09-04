// Intégrité des données du module « Sons difficiles » (fiche projet §2).
import { describe, expect, it } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SOUNDS } from './sounds';
import { PACKS } from './lessons';
import { tokenSlug } from '../lib/audioTokens';

const packIds = new Set(PACKS.map((p) => p.id));

function allTokens(focus: (typeof SOUNDS)[number]): string[] {
  return [
    ...focus.pairs.flatMap((p) => [p.a, p.b]),
    ...focus.words.map((w) => w.en),
    ...focus.shadowing.map((s) => s.en),
  ];
}

describe('module Sons difficiles — données', () => {
  it('contient au moins 8 sons prioritaires aux ids uniques', () => {
    expect(SOUNDS.length).toBeGreaterThanOrEqual(8);
    const ids = SOUNDS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('chaque son a un titre, un IPA, une explication et une astuce', () => {
    for (const s of SOUNDS) {
      expect(s.title.trim().length, s.id).toBeGreaterThan(0);
      expect(s.ipa.trim().length, s.id).toBeGreaterThan(0);
      expect(s.why.trim().length, s.id).toBeGreaterThan(40);
      expect(s.tip.trim().length, s.id).toBeGreaterThan(40);
      expect(s.difficulty).toBeGreaterThanOrEqual(1);
      expect(s.difficulty).toBeLessThanOrEqual(3);
    }
  });

  it('chaque son a au moins 2 paires minimales valides', () => {
    for (const s of SOUNDS) {
      expect(s.pairs.length, s.id).toBeGreaterThanOrEqual(2);
      const pairIds = s.pairs.map((p) => p.id);
      expect(new Set(pairIds).size, s.id).toBe(pairIds.length);
      for (const p of s.pairs) {
        expect(p.a, `${s.id}/${p.id}`).not.toBe(p.b);
        expect(p.note.trim().length, `${s.id}/${p.id}`).toBeGreaterThan(0);
      }
    }
  });

  it('chaque son a des mots d’exemple et des phrases de shadowing', () => {
    for (const s of SOUNDS) {
      expect(s.words.length, s.id).toBeGreaterThanOrEqual(4);
      expect(s.shadowing.length, s.id).toBeGreaterThanOrEqual(3);
      for (const w of s.words) {
        expect(w.en.trim().length, s.id).toBeGreaterThan(0);
        expect(w.fr.trim().length, s.id).toBeGreaterThan(0);
      }
      for (const line of s.shadowing) {
        expect(line.en.trim().length, s.id).toBeGreaterThan(0);
        expect(line.fr.trim().length, s.id).toBeGreaterThan(0);
      }
    }
  });

  it('les liens métiers référencent des packs existants', () => {
    for (const s of SOUNDS) {
      for (const job of s.jobs) {
        expect(packIds.has(job), `${s.id} -> ${job}`).toBe(true);
      }
    }
  });

  it('slugs de fichiers non vides et sans collision dans un même son', () => {
    for (const s of SOUNDS) {
      const slugs = [...new Set(allTokens(s))].map((t) => {
        const slug = tokenSlug(t);
        expect(slug.length, `${s.id}/${t}`).toBeGreaterThan(0);
        return slug;
      });
      expect(new Set(slugs).size, s.id).toBe(slugs.length);
    }
  });

  it('tous les tokens ont un fichier audio préenregistré (manifest)', () => {
    const manifestPath = join(process.cwd(), 'public', 'audio', 'sounds', 'manifest.json');
    expect(existsSync(manifestPath), 'lancer `npm run audio` avant les tests').toBe(true);
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
      files: Record<string, Record<string, string>>;
    };
    for (const s of SOUNDS) {
      const perFocus = manifest.files[s.id] ?? {};
      for (const t of new Set(allTokens(s))) {
        expect(perFocus[t], `${s.id}/${t}`).toBeTruthy();
      }
    }
  });
});
