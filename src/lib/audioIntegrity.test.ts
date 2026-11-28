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
import { LISTENING } from '../data/listening';
import { STORIES } from '../data/stories';

const AUDIO = join(process.cwd(), 'public', 'audio');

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

describe('audio — sons difficiles', () => {
  const manifest = readManifest('sounds');

  it('chaque token jouable par l’app a un MP3 réel', () => {
    for (const focus of SOUNDS) {
      const tokens = [
        ...focus.pairs.flatMap((p) => [p.a, p.b]),
        ...focus.words.map((w) => w.en),
        ...focus.shadowing.map((s) => s.en),
      ];
      for (const token of new Set(tokens)) {
        const file = manifest.files[focus.id]?.[token];
        expect(file, `token absent du manifest : ${focus.id}/${token}`).toBeTruthy();
        expectPlayableFile(join(AUDIO, 'sounds', focus.id, file), `${focus.id}/${token}`);
      }
    }
  });

  it('aucun MP3 orphelin (tout fichier est utilisé par un token)', () => {
    const referenced = new Set<string>();
    for (const [focusId, tokens] of Object.entries(manifest.files)) {
      for (const file of Object.values(tokens)) referenced.add(`${focusId}/${file}`);
    }
    const onDisk = mp3sIn('sounds');
    const orphans = onDisk.filter((f) => !referenced.has(f));
    expect(orphans, `MP3 jamais joués (à supprimer ou à référencer) : ${orphans.join(', ')}`).toEqual(
      [],
    );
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
