// Générateur audio : module « Sons difficiles » + écoutes progressives (fiche §6.1).
//
// Usage : npm run audio
//
// 1. Importe SOUNDS (src/data/sounds.ts) et LISTENING (src/data/listening.ts)
//    (Node >= 23 : type stripping natif).
// 2. Construit la liste des tokens audio (paires, mots, shadowing + répliques
//    des dialogues), un fichier par token :
//      - public/audio/sounds/<focusId>/<slug>.mp3
//      - public/audio/listening/<dialogueId>/<slug>.mp3
// 3. Délègue la synthèse à scripts/gen-audio-edge.py (edge-tts, voix anglaise
//    neurale, MP3 24 kHz — zéro coût serveur, tout est local).
// 4. Écrit les manifest.json (token -> fichier) que l'app charge pour jouer
//    l'audio (avec repli synthèse vocale si absent).
//
// Ajouter un son ou un dialogue = ajouter une entrée dans les données puis
// relancer `npm run audio` (les fichiers existants ne sont pas regénérés)
// et `npm run build` (précache PWA).

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SOUNDS_DIR = join(ROOT, 'public', 'audio', 'sounds');
const LISTENING_DIR = join(ROOT, 'public', 'audio', 'listening');
const STORIES_DIR = join(ROOT, 'public', 'audio', 'stories');

const VOICE = process.env.MBOKA_AUDIO_VOICE ?? 'en-US-AriaNeural';

// Voix africaines pour les dialogues d'écoute (fiche §8.2) : les scènes réelles
// (aéroport, réclamation, centre d'appels) sont jouées par des voix du continent
// — l'accent que l'utilisateur entendra vraiment. Alternance A/B entre deux voix
// nigérianes ; l'anglais à répéter (leçons, sons) garde la voix neutre US.
// Autres accents dispo : en-KE-AsiliaNeural, en-ZA-LeahNeural, en-TZ-ImaniNeural.
const LISTEN_VOICE_A = process.env.MBOKA_LISTEN_VOICE_A ?? 'en-NG-EzinneNeural';
const LISTEN_VOICE_B = process.env.MBOKA_LISTEN_VOICE_B ?? 'en-NG-AbeoNeural';

const { SOUNDS } = await import(pathToFileURL(join(ROOT, 'src', 'data', 'sounds.ts')).href);
const { LISTENING } = await import(pathToFileURL(join(ROOT, 'src', 'data', 'listening.ts')).href);
const { STORIES } = await import(pathToFileURL(join(ROOT, 'src', 'data', 'stories.ts')).href);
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
    jobs.push({ text: t, voice: VOICE, rate, rel: `${focus.id}/${slug}.mp3`, root: 'sounds' });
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

// ---- tokens du module « Écoute progressive » (fiche §6.1) -----------------
// Une réplique par fichier, légèrement ralentie (-10 %) pour la compréhension.

const listenFiles = {}; // dialogueId -> texte -> fichier

for (const ex of LISTENING) {
  const perDialogue = {};
  const usedSlugs = new Set();
  for (const line of ex.lines) {
    const t = line.en.trim();
    if (perDialogue[t]) continue;
    let slug = tokenSlug(t);
    let n = 2;
    while (usedSlugs.has(slug)) {
      slug = `${tokenSlug(t)}-${n++}`;
    }
    usedSlugs.add(slug);
    perDialogue[t] = `${slug}.mp3`;
    // Alternance des voix : A parle en premier (qui = A dans le dialogue).
    const voice = (line.who === 'A' ? LISTEN_VOICE_A : LISTEN_VOICE_B);
    jobs.push({ text: t, voice, rate: '-10%', rel: `${ex.id}/${slug}.mp3`, root: 'listening' });
  }
  listenFiles[ex.id] = perDialogue;
}

// ---- tokens du module « Histoires courtes » (fiche §10) -------------------
// Un fichier par paragraphe (lecture continue), voix africaine (§8.2), débit
// normal (-5 %) : on lit une histoire, on ne répète pas une réplique.

const storyFiles = {}; // storyId -> index de paragraphe -> fichier

for (const story of STORIES) {
  const perStory = {};
  for (let i = 0; i < story.paragraphs.length; i++) {
    const text = story.paragraphs[i].en.trim();
    const slug = `p${String(i + 1).padStart(2, '0')}-${tokenSlug(text).slice(0, 40)}.mp3`;
    perStory[String(i)] = slug;
    jobs.push({
      text,
      voice: LISTEN_VOICE_A,
      rate: '-5%',
      rel: `${story.id}/${slug}`,
      root: 'stories',
    });
  }
  storyFiles[story.id] = perStory;
}

const total = jobs.length;
console.log(
  `Tokens audio : ${total} — ${SOUNDS.length} sons + ${LISTENING.length} dialogues + ${STORIES.length} histoires.`,
);

// ---- synthèse ------------------------------------------------------------

mkdirSync(SOUNDS_DIR, { recursive: true });
mkdirSync(LISTENING_DIR, { recursive: true });
mkdirSync(STORIES_DIR, { recursive: true });
const jobsFile = join(ROOT, '.freebuff', 'audio-jobs.json');
mkdirSync(dirname(jobsFile), { recursive: true });
writeFileSync(jobsFile, JSON.stringify(jobs, null, 2), 'utf8');

const py = spawnSync(
  'python',
  ['scripts/gen-audio-edge.py', jobsFile, SOUNDS_DIR, LISTENING_DIR, STORIES_DIR],
  {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: 600_000,
  },
);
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
    if (!existsSync(join(SOUNDS_DIR, focusId, file))) {
      missing.push(`sounds/${focusId}/${file} (${token})`);
      delete files[focusId][token];
    }
  }
}

writeFileSync(
  join(SOUNDS_DIR, 'manifest.json'),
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

// Manifest des écoutes : les répliques sont stockées à plat (rel = <id>/<slug>),
// on ne garde que celles réellement présentes (repli TTS sinon).
const listenMissing = [];
for (const [dialogueId, perDialogue] of Object.entries(listenFiles)) {
  for (const [text, file] of Object.entries(perDialogue)) {
    if (!existsSync(join(LISTENING_DIR, dialogueId, file))) {
      listenMissing.push(`listening/${dialogueId}/${file}`);
      delete listenFiles[dialogueId][text];
    }
  }
}
writeFileSync(
  join(LISTENING_DIR, 'manifest.json'),
  JSON.stringify(
    {
      version: 1,
      generatedAt: new Date().toISOString(),
      voice: `${LISTEN_VOICE_A} / ${LISTEN_VOICE_B} (alternance A/B, fiche §8.2)`,
      files: listenFiles,
    },
    null,
    2,
  ),
  'utf8',
);

if (missing.length > 0) {
  console.error(`\n${missing.length} token(s) de sons sans fichier audio (repli TTS) :`);
  for (const m of missing) console.error(`  - ${m}`);
  process.exit(1);
}
if (listenMissing.length > 0) {
  console.error(`\n${listenMissing.length} réplique(s) d'écoute sans fichier (repli TTS) :`);
  for (const m of listenMissing.slice(0, 20)) console.error(`  - ${m}`);
  if (listenMissing.length > 20) console.error(`  … et ${listenMissing.length - 20} autres`);
  process.exit(1);
}

// Manifest des histoires : un fichier par paragraphe (index → fichier).
const storyMissing = [];
for (const [storyId, perStory] of Object.entries(storyFiles)) {
  for (const [idx, file] of Object.entries(perStory)) {
    if (!existsSync(join(STORIES_DIR, storyId, file))) {
      storyMissing.push(`stories/${storyId}/${file}`);
      delete storyFiles[storyId][idx];
    }
  }
}
writeFileSync(
  join(STORIES_DIR, 'manifest.json'),
  JSON.stringify(
    {
      version: 1,
      generatedAt: new Date().toISOString(),
      voice: LISTEN_VOICE_A,
      files: storyFiles,
    },
    null,
    2,
  ),
  'utf8',
);
if (storyMissing.length > 0) {
  console.error(`\n${storyMissing.length} paragraphe(s) d'histoire sans fichier (repli TTS) :`);
  for (const m of storyMissing.slice(0, 20)) console.error(`  - ${m}`);
  process.exit(1);
}

// ---- bilan poids ----------------------------------------------------------

let totalBytes = 0;
for (const [focusId, perFocus] of Object.entries(files)) {
  let bytes = 0;
  for (const file of Object.values(perFocus)) {
    bytes += statSync(join(SOUNDS_DIR, focusId, file)).size;
  }
  totalBytes += bytes;
  const n = Object.keys(perFocus).length;
  console.log(
    `  sons ${focusId.padEnd(14)} ${String(n).padStart(3)} fichiers  ${(bytes / 1024).toFixed(0)} Ko`,
  );
}
let listenBytes = 0;
let listenCount = 0;
for (const [dialogueId, perDialogue] of Object.entries(listenFiles)) {
  let bytes = 0;
  for (const file of Object.values(perDialogue)) {
    bytes += statSync(join(LISTENING_DIR, dialogueId, file)).size;
  }
  listenBytes += bytes;
  listenCount += Object.keys(perDialogue).length;
  console.log(
    `  écoute ${dialogueId.padEnd(14)} ${String(Object.keys(perDialogue).length).padStart(3)} fichiers  ${(bytes / 1024).toFixed(0)} Ko`,
  );
}
let storyBytes = 0;
let storyCount = 0;
for (const [storyId, perStory] of Object.entries(storyFiles)) {
  let bytes = 0;
  for (const file of Object.values(perStory)) {
    bytes += statSync(join(STORIES_DIR, storyId, file)).size;
  }
  storyBytes += bytes;
  storyCount += Object.keys(perStory).length;
  console.log(
    `  histoire ${storyId.padEnd(22)} ${String(Object.keys(perStory).length).padStart(3)} fichiers  ${(bytes / 1024).toFixed(0)} Ko`,
  );
}
console.log(
  `Total audio : ${((totalBytes + listenBytes + storyBytes) / 1024 / 1024).toFixed(2)} Mo (sons + écoutes + histoires) — précaché hors-ligne par le service worker.`,
);
console.log(`Répliques d'écoute : ${listenCount} fichiers. Paragraphes d'histoires : ${storyCount} fichiers.`);
console.log(`Voix : ${VOICE} (definir MBOKA_AUDIO_VOICE pour changer).`);
console.log('Manifests : public/audio/sounds/manifest.json + public/audio/listening/manifest.json');
