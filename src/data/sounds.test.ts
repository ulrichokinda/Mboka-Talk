// Intégrité des données du module « Sons difficiles » (src/data/sounds-fiches.json).
import { describe, expect, it } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SOUNDS, SOUND_GROUPS, soundsForChapter } from './sounds';
import { CHAPTERS } from './curriculum';

const chapterIds = new Set(CHAPTERS.map((c) => c.id));
const groupIds = new Set(SOUND_GROUPS.map((g) => g.id));

describe('module Sons difficiles — données JSON', () => {
  it('contient 21 fiches avec des ids uniques', () => {
    expect(SOUNDS).toHaveLength(21);
    const ids = SOUNDS.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('chaque fiche porte un accent, un groupe, un niveau et un chapitre valides', () => {
    for (const f of SOUNDS) {
      expect(f.accent, f.id).toBe('en-GB');
      expect(groupIds.has(f.group), `${f.id} groupe`).toBe(true);
      expect(f.level, f.id).toMatch(/^(A1|A1\+|A2|B1|B1\+|B2)$/);
      expect(chapterIds.has(f.chapitre), `${f.id} chapitre`).toBe(true);
      expect(f.title.trim().length, f.id).toBeGreaterThan(0);
    }
  });

  it('chaque fiche a une astuce, une erreur typique, 3 à 5 mots, 4+ paires, 5 QCM, 5 questions de test et 3 phrases', () => {
    for (const f of SOUNDS) {
      expect(f.tip.trim().length, `${f.id} astuce`).toBeGreaterThan(40);
      expect(f.erreur.trim().length, `${f.id} erreur`).toBeGreaterThan(40);
      expect(f.words.length, `${f.id} mots`).toBeGreaterThanOrEqual(3);
      expect(f.words.length, `${f.id} mots`).toBeLessThanOrEqual(5);
      expect(f.pairs.length, `${f.id} paires`).toBeGreaterThanOrEqual(4);
      expect(f.qcm.length, `${f.id} qcm`).toBe(5);
      expect(f.test.length, `${f.id} test`).toBe(5);
      expect(f.shadowing.length, `${f.id} shadowing`).toBe(3);
      for (const p of f.pairs) {
        expect(p.a, `${f.id}/${p.id}`).not.toBe(p.b);
        expect(p.note.trim().length, `${f.id}/${p.id}`).toBeGreaterThan(0);
        expect(p.audioA, `${f.id}/${p.id}`).toBeTruthy();
        expect(p.audioB, `${f.id}/${p.id}`).toBeTruthy();
        expect(p.audioALent, `${f.id}/${p.id}`).toBeTruthy();
        expect(p.audioBLent, `${f.id}/${p.id}`).toBeTruthy();
      }
      for (const w of f.words) {
        expect(w.en.trim().length, f.id).toBeGreaterThan(0);
        expect(w.fr.trim().length, f.id).toBeGreaterThan(0);
        expect(w.audio, `${f.id}/${w.en}`).toBeTruthy();
      }
      for (const s of f.shadowing) {
        expect(s.en.trim().length, f.id).toBeGreaterThan(0);
        expect(s.fr.trim().length, f.id).toBeGreaterThan(0);
        expect(s.audio, `${f.id}/${s.id}`).toBeTruthy();
        expect(s.audioLent, `${f.id}/${s.id}`).toBeTruthy();
      }
    }
  });

  it('chaque question QCM / test propose la bonne réponse parmi ses options et un audio', () => {
    for (const f of SOUNDS) {
      for (const q of [...f.qcm, ...f.test]) {
        expect(q.options, `${f.id}/${q.id}`).toContain(q.answer);
        expect(q.options.length, `${f.id}/${q.id}`).toBeGreaterThanOrEqual(2);
        expect(q.audio, `${f.id}/${q.id}`).toBeTruthy();
        expect(q.explication.trim().length, `${f.id}/${q.id}`).toBeGreaterThan(0);
      }
    }
  });

  it('les chemins audio respectent la convention son_<fiche>_<mot>_gb.mp3', () => {
    for (const f of SOUNDS) {
      for (const w of f.words) {
        expect(w.audio, `${f.id}/${w.en}`).toMatch(
          new RegExp(`^audio/sounds-fiches/${f.id}/son_${f.id}_[a-z0-9-]+_gb\\.mp3$`),
        );
      }
      for (const s of f.shadowing) {
        expect(s.audio, `${f.id}/${s.id}`).toMatch(
          new RegExp(`^audio/sounds-fiches/${f.id}/son_${f.id}_phrase-\\d+_gb\\.mp3$`),
        );
      }
    }
  });

  it('chaque fiche est rattachée à un chapitre et un chapitre a au plus 2 fiches', () => {
    const byChapter = new Map<string, number>();
    for (const f of SOUNDS) {
      expect(soundsForChapter(f.chapitre).some((x) => x.id === f.id)).toBe(true);
      byChapter.set(f.chapitre, (byChapter.get(f.chapitre) ?? 0) + 1);
    }
    for (const [chapter, count] of byChapter) {
      expect(count, chapter).toBeGreaterThanOrEqual(1);
      expect(count, chapter).toBeLessThanOrEqual(2);
    }
  });

  it('tous les audios des fiches existent sur le disque et dans le manifest', () => {
    const manifestPath = join(process.cwd(), 'public', 'audio', 'sounds-fiches', 'manifest.json');
    expect(existsSync(manifestPath), 'lancer `npm run audio:sons` avant les tests').toBe(true);
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
      fichiers: Record<string, { octets: number }>;
    };
    for (const f of SOUNDS) {
      const paths = new Set<string>();
      f.words.forEach((w) => paths.add(w.audio));
      f.pairs.forEach((p) => {
        paths.add(p.audioA);
        paths.add(p.audioB);
        if (p.audioALent) paths.add(p.audioALent);
        if (p.audioBLent) paths.add(p.audioBLent);
      });
      f.shadowing.forEach((s) => {
        if (s.audio) paths.add(s.audio);
        if (s.audioLent) paths.add(s.audioLent);
      });
      [...f.qcm, ...f.test].forEach((q) => paths.add(q.audio));
      for (const p of paths) {
        const entry = manifest.fichiers[p];
        expect(entry, `${f.id} -> ${p}`).toBeTruthy();
        expect(entry.octets, p).toBeGreaterThan(500);
        expect(existsSync(join(process.cwd(), 'public', p)), p).toBe(true);
      }
    }
  });
});
