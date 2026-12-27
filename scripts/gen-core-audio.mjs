// Générateur audio du tronc et des conversations guidées (fiche §3.4, §8.2).
//
// Usage : npm run audio:core   (ou node scripts/gen-core-audio.mjs)
//
// 1. Lit le contenu déjà écrit via Vite (src/data/conversations.ts et les
//    leçons du tronc « Premiers pas » + « Voyage & Entretien »).
// 2. Synthèse locale avec Kokoro-82M (voix bf_emma, en-GB, Apache 2.0) en
//    réutilisant scripts/gen-sound-fiches-kokoro.py — même pipeline que les
//    « Sons difficiles », zéro service tiers.
// 3. Écrit public/audio/core/manifest.json : texte -> fichier. L'app joue le
//    MP3 s'il existe, sinon elle retombe sur la voix du téléphone (TTS).
//
// Ajouter une leçon ou une conversation = enrichir les données puis relancer ce
// script (les fichiers déjà générés sont sautés ; MBOKA_AUDIO_FORCE=1 pour tout
// refaire). Format : MP3 mono 24 kHz, 40 kbit/s (~13 Ko par phrase).

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT_DIR = join(ROOT, 'public', 'audio', 'core');
const JOBS_FILE = join(ROOT, '.freebuff', 'core-audio-jobs.json');
const VOICE = 'bf_emma';
const SPEED = 0.95;

const { tokenSlug } = await import(pathToFileURL(join(ROOT, 'src', 'lib', 'audioTokens.ts')).href);

const server = await createServer({
  root: ROOT,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});
let CONVERSATIONS;
let LESSONS;
try {
  ({ CONVERSATIONS } = await server.ssrLoadModule('/src/data/conversations.ts'));
  ({ LESSONS } = await server.ssrLoadModule('/src/data/lessons.ts'));
} finally {
  await server.close();
}

const files = {}; // texte (trim) -> chemin relatif sous public/audio/core/
const jobs = [];
const rows = [];
const usedPaths = new Set();

function add(text, folder, scope, kind) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return;
  if (files[clean]) return;
  const base = tokenSlug(clean);
  let name = `${base}.mp3`;
  let n = 2;
  while (usedPaths.has(`${folder}/${name}`)) name = `${base}-${n++}.mp3`;
  const rel = `${folder}/${name}`;
  usedPaths.add(rel);
  files[clean] = rel;
  jobs.push({ text: clean, voice: VOICE, speed: SPEED, out: `audio/core/${rel}` });
  rows.push({ scope, kind, text: clean, rel });
}

// Conversations guidées : ce que dit l'autre + la bonne réponse à répéter.
for (const scenario of CONVERSATIONS) {
  for (const step of scenario.steps) {
    add(step.other.en, `conv/${scenario.id}`, scenario.id, 'autre');
    for (const option of step.options) {
      if (option.ok) add(option.en, `conv/${scenario.id}`, scenario.id, 'réponse');
    }
  }
}

// Tronc : pack gratuit « Premiers pas » + « Voyage & Entretien » (phrases +
// répliques de dialogue ; le vocabulaire isolé reste en TTS, trop nombreux).
const CORE_PACKS = ['pack-debut', 'pack-voyage'];
for (const lesson of LESSONS) {
  if (!CORE_PACKS.includes(lesson.packId)) continue;
  for (const phrase of lesson.phrases) add(phrase.en, `lesson/${lesson.id}`, lesson.id, 'phrase');
  for (const line of lesson.dialogue) add(line.en, `lesson/${lesson.id}`, lesson.id, 'dialogue');
}

console.log(`Audio tronc + conversations : ${jobs.length} fichiers.`);

mkdirSync(OUT_DIR, { recursive: true });
mkdirSync(dirname(JOBS_FILE), { recursive: true });
writeFileSync(JOBS_FILE, JSON.stringify(jobs, null, 2), 'utf8');

const py = spawnSync(
  'python',
  ['scripts/gen-sound-fiches-kokoro.py', JOBS_FILE, join(ROOT, 'public')],
  { cwd: ROOT, encoding: 'utf8', timeout: 3_600_000 },
);
process.stdout.write(py.stdout ?? '');
process.stderr.write(py.stderr ?? '');
if (py.status !== 0) {
  console.error(`\nGénération audio en échec (code ${py.status}).`);
  process.exit(1);
}

let total = 0;
for (const row of rows) {
  const abs = join(OUT_DIR, row.rel);
  if (!existsSync(abs) || statSync(abs).size < 500) {
    console.error(`Fichier manquant ou vide : audio/core/${row.rel}`);
    process.exit(1);
  }
  total += statSync(abs).size;
}

writeFileSync(
  join(OUT_DIR, 'manifest.json'),
  JSON.stringify(
    {
      version: 1,
      generatedAt: new Date().toISOString(),
      voice: VOICE,
      engine: 'Kokoro-82M',
      licence: 'Apache-2.0',
      files,
    },
    null,
    2,
  ),
  'utf8',
);

console.log(`Total : ${(total / 1024 / 1024).toFixed(2)} Mo (${rows.length} fichiers).`);
console.log('Manifest : public/audio/core/manifest.json');
