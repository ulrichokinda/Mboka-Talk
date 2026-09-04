// Générateur audio du module « Sons difficiles ».
//
// Usage : npm run audio
//
// 1. Importe SOUNDS depuis src/data/sounds.ts (Node >= 23 : type stripping natif).
// 2. Construit la liste des tokens audio (paires, mots d'exemple, shadowing),
//    un fichier par token dans public/audio/sounds/<focusId>/<slug>.mp3.
// 3. Délègue la synthèse à scripts/gen-audio-edge.py (edge-tts, voix anglaise
//    neurale, MP3 24 kHz — zéro coût serveur, tout est local).
// 4. Écrit public/audio/sounds/manifest.json : la table token -> fichier que
//    l'app charge pour jouer l'audio (avec repli synthèse vocale si absent).
//
// Ajouter un son = ajouter une entrée dans SOUNDS puis relancer `npm run audio`
// (les fichiers existants ne sont pas regénérés) et `npm run build`.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT_DIR = join(ROOT, 'public', 'audio', 'sounds');

const VOICE = process.env.MBOKA_AUDIO_VOICE ?? 'en-US-AriaNeural';

const { SOUNDS } = await import(pathToFileURL(join(ROOT, 'src', 'data', 'sounds.ts')).href);
const { tokenSlug } = await import(pathToFileURL(join(ROOT, 'src', 'lib', 'audioTokens.ts')).href);

// ---- collecte des tokens ------------------------------------------------

const jobs = []; // [{ text, voice, rate, rel }]
const files = {}; // focusId -> token -> nom de fichier

for (const focus of SOUNDS) {
  const perFocus = {};
  const added = new Set(); // tokens déjà inclus dans ce focus
  const usedSlugs = new Set();

  const add = (token, rate) => {
    const t = token.trim();
    if (added.has(t)) return;
    added.add(t);
    let slug = tokenSlug(t);
    let n = 2;
    while (usedSlugs.has(slug)) {
      slug = `${tokenSlug(t)}-${n++}`;
    }
    usedSlugs.add(slug);
    perFocus[t] = `${slug}.mp3`;
    jobs.push({ text: t, voice: VOICE, rate, rel: `${focus.id}/${slug}.mp3` });
  };

  for (const p of focus.pairs) {
    add(p.a, '+0%');
    add(p.b, '+0%');
  }
  for (const w of focus.words) add(w.en, '+0%');
  // Shadowing : légèrement ralenti pour la répétition
  for (const s of focus.shadowing) add(s.en, '-15%');
  files[focus.id] = perFocus;
}

const total = jobs.length;
console.log(`Tokens audio : ${total} répartis sur ${SOUNDS.length} sons.`);

// ---- synthèse ------------------------------------------------------------

mkdirSync(OUT_DIR, { recursive: true });
const jobsFile = join(ROOT, '.freebuff', 'audio-jobs.json');
mkdirSync(dirname(jobsFile), { recursive: true });
writeFileSync(jobsFile, JSON.stringify(jobs, null, 2), 'utf8');

const py = spawnSync('python', ['scripts/gen-audio-edge.py', jobsFile, OUT_DIR], {
  cwd: ROOT,
  encoding: 'utf8',
  timeout: 600_000,
});
process.stdout.write(py.stdout ?? '');
process.stderr.write(py.stderr ?? '');
if (py.status !== 0) {
  console.error(`\nGénération audio en échec (code ${py.status}).`);
  process.exit(1);
}

// ---- manifest : uniquement les fichiers réellement présents ---------------

const missing = [];
for (const [focusId, perFocus] of Object.entries(files)) {
  for (const [token, file] of Object.entries(perFocus)) {
    if (!existsSync(join(OUT_DIR, focusId, file))) {
      missing.push(`${focusId}/${file} (${token})`);
      delete files[focusId][token];
    }
  }
}

writeFileSync(
  join(OUT_DIR, 'manifest.json'),
  JSON.stringify(
    {
      version: 1,
      generatedAt: new Date().toISOString(),
      voice: VOICE,
      files,
    },
    null,
    2,
  ),
  'utf8',
);

if (missing.length > 0) {
  console.error(`\n${missing.length} token(s) sans fichier audio (repli TTS) :`);
  for (const m of missing) console.error(`  - ${m}`);
  process.exit(1);
}

// ---- bilan poids ----------------------------------------------------------

let totalBytes = 0;
for (const [focusId, perFocus] of Object.entries(files)) {
  let bytes = 0;
  for (const file of Object.values(perFocus)) {
    bytes += statSync(join(OUT_DIR, focusId, file)).size;
  }
  totalBytes += bytes;
  const n = Object.keys(perFocus).length;
  console.log(
    `  ${focusId.padEnd(14)} ${String(n).padStart(3)} fichiers  ${(bytes / 1024).toFixed(0)} Ko`,
  );
}
console.log(
  `Total audio : ${(totalBytes / 1024 / 1024).toFixed(2)} Mo — précaché hors-ligne par le service worker.`,
);
console.log(`Voix : ${VOICE} (definir MBOKA_AUDIO_VOICE pour changer).`);
console.log('Manifest : public/audio/sounds/manifest.json');
