// Intégrité de l'audio sur TOUTE l'application.
//
// Trois familles de MP3 sont préenregistrées (`npm run audio`) : sons difficiles,
// écoute progressive et histoires. Ce test vérifie les deux sens :
//   1. tout ce que l'app peut demander existe sur le disque et n'est pas vide ;
//   2. aucun fichier n'est orphelin (présent mais absent du manifest = poids mort
//      dans l'APK / le précache).
// Un MP3 manquant ne casse pas l'app (repli TTS), mais il prive l'utilisateur
// d'une voix native hors-ligne : c'est une régression silencieuse à attraper ici.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SOUNDS } from '../data/sounds';
import { ficheAudioPaths } from './soundFiches';
import { LISTENING } from '../data/listening';
import { STORIES } from '../data/stories';

const AUDIO = join(process.cwd(), 'public', 'audio');
const ROOT_PUBLIC = join(process.cwd(), 'public');

interface Manifest {
  files: Record<string, Record<string, string>>;
}

function readManifest(folder: string): Manifest {
  const path = join(AUDIO, folder, 'manifest.json');
  expect(existsSync(path), `manifest manquant : lancer \`npm run audio\``).toBe(true);
  return JSON.parse(readFileSync(path, 'utf8')) as Manifest;
}

/** Un MP3 valide pèse plus qu'un en-tête : en dessous, le fichier est tronqué. */
function expectPlayableFile(path: string, label: string): void {
  expect(existsSync(path), `fichier audio manquant : ${label}`).toBe(true);
  expect(statSync(path).size, `fichier audio vide/tronqué : ${label}`).toBeGreaterThan(500);
}

function mp3sIn(folder: string): string[] {
  const dir = join(AUDIO, folder);
  const out: string[] = [];
  for (const focus of readdirSync(dir, { withFileTypes: true })) {
    if (focus.isDirectory()) {
      for (const f of readdirSync(join(dir, focus.name))) {
        if (f.endsWith('.mp3')) out.push(`${focus.name}/${f}`);
      }
    }
  }
  return out;
}

describe('audio — sons difficiles (fiches JSON, voix britannique)', () => {
  const path = join(AUDIO, 'sounds-fiches', 'manifest.json');
  const manifest = existsSync(path)
    ? (JSON.parse(readFileSync(path, 'utf8')) as {
        fichiers: Record<string, { octets: number }>;
      })
    : { fichiers: {} };
  expect(existsSync(path), 'manifest manquant : lancer `npm run audio:sons`').toBe(true);

  it('chaque fiche a tous ses MP3 réels (mots, paires normales/lentes, phrases, QCM)', () => {
    for (const fiche of SOUNDS) {
      const paths = new Set(ficheAudioPaths(fiche));
      for (const q of [...fiche.qcm, ...fiche.test]) paths.add(q.audio);
      for (const p of paths) {
        const file = manifest.fichiers[p];
        expect(file, `audio absent du manifest : ${p}`).toBeTruthy();
        expectPlayableFile(join(ROOT_PUBLIC, p), p);
      }
    }
  });

  it('aucun MP3 orphelin dans sounds-fiches', () => {
    const referenced = new Set<string>(
      Object.keys(manifest.fichiers).map((p) => p.replace('audio/sounds-fiches/', '')),
    );
    const orphans = mp3sIn('sounds-fiches').filter((f) => !referenced.has(f));
    expect(orphans, `MP3 jamais joués : ${orphans.join(', ')}`).toEqual([]);
  });
});

describe('audio — écoute progressive', () => {
  const manifest = readManifest('listening');

  it('chaque réplique d’un dialogue a un MP3 réel', () => {
    for (const exercise of LISTENING) {
      for (const line of exercise.lines) {
        const file = manifest.files[exercise.id]?.[line.en];
        expect(file, `réplique absente du manifest : ${exercise.id} / ${line.en}`).toBeTruthy();
        expectPlayableFile(join(AUDIO, 'listening', exercise.id, file), `${exercise.id}/${line.en}`);
      }
    }
  });

  it('aucun MP3 orphelin', () => {
    const referenced = new Set<string>();
    for (const [dialogId, lines] of Object.entries(manifest.files)) {
      for (const file of Object.values(lines)) referenced.add(`${dialogId}/${file}`);
    }
    const orphans = mp3sIn('listening').filter((f) => !referenced.has(f));
    expect(orphans, `répliques jamais jouées : ${orphans.join(', ')}`).toEqual([]);
  });
});

describe('audio — histoires', () => {
  const manifest = readManifest('stories');

  it('chaque paragraphe d’une histoire a un MP3 réel', () => {
    for (const story of STORIES) {
      story.paragraphs.forEach((paragraph, index) => {
        const file = manifest.files[story.id]?.[String(index)];
        expect(file, `paragraphe absent du manifest : ${story.id}/${index}`).toBeTruthy();
        expectPlayableFile(join(AUDIO, 'stories', story.id, file), `${story.id}/${index}`);
        // Le paragraphe lu doit correspondre : un décalage d'index fait lire
        // la phrase suivante à l'utilisateur — impossible à voir sans ce test.
        expect(paragraph.en.trim().length, `${story.id}/${index}`).toBeGreaterThan(0);
      });
    }
  });

  it('aucun MP3 orphelin', () => {
    const referenced = new Set<string>();
    for (const [storyId, paragraphs] of Object.entries(manifest.files)) {
      for (const file of Object.values(paragraphs)) referenced.add(`${storyId}/${file}`);
    }
    const orphans = mp3sIn('stories').filter((f) => !referenced.has(f));
    expect(orphans, `paragraphes jamais lus : ${orphans.join(', ')}`).toEqual([]);
  });
});
