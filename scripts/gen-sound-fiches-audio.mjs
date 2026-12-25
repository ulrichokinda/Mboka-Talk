// Générateur audio du module « Sons difficiles » (fiches JSON).
//
// Usage : npm run audio:sons   (ou node scripts/gen-sound-fiches-audio.mjs)
//
// 1. Lit src/data/sounds-fiches.json (source unique : fiches, mots, paires,
//    phrases, chemins audio explicites).
// 2. Synthèse locale avec Kokoro-82M (Apache 2.0, voix britannique bf_emma)
//    via scripts/gen-sound-fiches-kokoro.py — aucun service tiers.
// 3. Écrit public/audio/sounds-fiches/manifest.json (tailles + textes) et la
//    liste des audios à produire public/audio/sounds-fiches/AUDIO-A-PRODUIRE.md.
//
// Ajouter une fiche = remplir sounds-fiches.json puis relancer ce script
// (les fichiers déjà générés sont sautés ; MBOKA_AUDIO_FORCE=1 pour tout refaire).

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DATA_FILE = join(ROOT, 'src', 'data', 'sounds-fiches.json');
const OUT_DIR = join(ROOT, 'public', 'audio', 'sounds-fiches');
const JOBS_FILE = join(ROOT, '.freebuff', 'sound-fiches-jobs.json');

const data = JSON.parse(readFileSync(DATA_FILE, 'utf8'));
const voiceOf = (accentId) =>
  (data.accents ?? []).find((a) => a.id === accentId)?.voix ?? 'bf_emma';

const SPEED_NORMAL = 1.0;
const SPEED_LENT = 0.78;

/** Jobs audio + libellé lisible pour la liste des audios à produire. */
const jobs = [];
const seen = new Set();
const rows = [];
const add = (fiche, text, out, vitesse, kind) => {
  if (seen.has(out)) return;
  seen.add(out);
  jobs.push({
    text,
    voice: voiceOf(fiche.accent),
    speed: vitesse === 'lente' ? SPEED_LENT : SPEED_NORMAL,
    out,
  });
  rows.push({ ficheId: fiche.id, fiche: fiche.titre, kind, text, out, vitesse });
};

for (const fiche of data.fiches) {
  for (const w of fiche.mots) add(fiche, w.en, w.audio, 'normale', 'mot');
  for (const p of fiche.paires) {
    add(fiche, p.a, p.audioA, 'normale', 'paire A');
    add(fiche, p.b, p.audioB, 'normale', 'paire B');
    if (p.audioALent) add(fiche, p.a, p.audioALent, 'lente', 'paire A');
    if (p.audioBLent) add(fiche, p.b, p.audioBLent, 'lente', 'paire B');
  }
  for (const s of fiche.shadowing) {
    if (s.audio) add(fiche, s.en, s.audio, 'normale', 'phrase');
    if (s.audioLent) add(fiche, s.en, s.audioLent, 'lente', 'phrase');
  }
  // Les QCM et le mini-test réutilisent les audios des mots/paires.
  const paths = new Set(jobs.filter((j) => j.out.startsWith(`audio/sounds-fiches/${fiche.id}/`)).map((j) => j.out));
  for (const q of [...fiche.qcm, ...fiche.test]) {
    if (!paths.has(q.audio)) {
      console.error(`QCM sans audio : ${fiche.id}/${q.id} -> ${q.audio}`);
      process.exit(1);
    }
  }
}

console.log(`Fiches audio : ${jobs.length} fichiers (${data.fiches.length} fiches).`);

mkdirSync(OUT_DIR, { recursive: true });
mkdirSync(dirname(JOBS_FILE), { recursive: true });
writeFileSync(JOBS_FILE, JSON.stringify(jobs, null, 2), 'utf8');

const py = spawnSync('python', ['scripts/gen-sound-fiches-kokoro.py', JOBS_FILE, join(ROOT, 'public')], {
  cwd: ROOT,
  encoding: 'utf8',
  timeout: 1_800_000,
});
process.stdout.write(py.stdout ?? '');
process.stderr.write(py.stderr ?? '');
if (py.status !== 0) {
  console.error(`\nGénération audio en échec (code ${py.status}).`);
  process.exit(1);
}

// ---- manifest + liste livrable -------------------------------------------

const files = {};
let total = 0;
for (const row of rows) {
  const abs = join(ROOT, 'public', row.out);
  if (!existsSync(abs)) {
    console.error(`Fichier manquant : ${row.out}`);
    process.exit(1);
  }
  const octets = statSync(abs).size;
  total += octets;
  files[row.out] = {
    octets,
    texte: row.text,
    type: row.kind,
    vitesse: row.vitesse,
    fiche: row.ficheId,
  };
}

writeFileSync(
  join(OUT_DIR, 'manifest.json'),
  JSON.stringify(
    {
      version: 1,
      generatedAt: new Date().toISOString(),
      accent: data.accent,
      voix: 'bf_emma',
      moteur: 'Kokoro-82M',
      licence: 'Apache-2.0',
      fichiers: files,
    },
    null,
    2,
  ),
  'utf8',
);

const md = [
  '# Sons difficiles — audios à produire (accent britannique)',
  '',
  `Voix de référence : anglais britannique (RP / standard), voix \`bf_emma\` de Kokoro-82M (licence Apache 2.0).`,
  `Format cible : MP3 mono 24 kHz, 40 kbit/s. Poids total : ${(total / 1024 / 1024).toFixed(2)} Mo (${rows.length} fichiers).`,
  '',
  '| Fiche | Type | Mot ou phrase | Fichier | Vitesse |',
  '| --- | --- | --- | --- | --- |',
  ...rows.map(
    (r) =>
      `| ${r.ficheId} | ${r.kind} | ${r.text.replace(/\|/g, '\\|')} | \`${r.out.split('/').pop()}\` | ${r.vitesse} |`,
  ),
  '',
];
writeFileSync(join(OUT_DIR, 'AUDIO-A-PRODUIRE.md'), md.join('\n'), 'utf8');

console.log(`Total : ${(total / 1024 / 1024).toFixed(2)} Mo (${rows.length} fichiers).`);
console.log('Manifest : public/audio/sounds-fiches/manifest.json');
console.log('Liste : public/audio/sounds-fiches/AUDIO-A-PRODUIRE.md');
