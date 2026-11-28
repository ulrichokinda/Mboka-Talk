// Génère la clé de signature de release Android et ses identifiants locaux.
//
// Pourquoi un script plutôt qu'une commande `keytool` recopiée à la main :
//  - les mots de passe ne doivent apparaître NI dans l'historique du shell NI
//    dans les logs (donc jamais en argument de ligne de commande) ;
//  - écraser un keystore existant rend l'app non installable par mise à jour
//    (Android refuse une APK signée par une autre clé), donc on refuse
//    explicitement de régénérer plutôt que d'écraser en silence ;
//  - `npm run android:apk` échoue sans identifiants (voir app/build.gradle),
//    il faut donc une commande documentée qui les crée.
//
// Usage : npm run android:keystore
//
// MBOKA_KEYSTORE_DIR permet de générer ailleurs (tests, signature séparée).
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, process.env.MBOKA_KEYSTORE_DIR || 'android');
const keystoreName = 'mbokatalk-release.jks';
const keystorePath = join(outDir, keystoreName);
const propsPath = join(outDir, 'keystore.properties');
const alias = process.env.MBOKA_KEY_ALIAS || 'mbokatalk';
const dname =
  process.env.MBOKA_KEY_DNAME || 'CN=Mboka Talk, OU=Mobile, O=Mboka Talk, L=Douala, C=CM';

// Idempotence : ne JAMAIS écraser une clé existante.
if (existsSync(keystorePath) || existsSync(propsPath)) {
  console.log(`Clé déjà présente — rien à faire :`);
  console.log(`  ${keystorePath}`);
  console.log(`  ${propsPath}`);
  console.log(
    'Régénérer invaliderait les mises à jour de l’app déjà installée. Supprimez les DEUX\n' +
      'fichiers à la main si c’est vraiment ce que vous voulez (nouvelle identité de signature).',
  );
  process.exit(0);
}

// keytool vient du JDK : on le cherche dans JAVA_HOME, sinon sur le PATH.
const isWindows = process.platform === 'win32';
const keytoolName = isWindows ? 'keytool.exe' : 'keytool';
const keytoolCandidates = [
  process.env.JAVA_HOME && join(process.env.JAVA_HOME, 'bin', keytoolName),
  isWindows && process.env.USERPROFILE
    ? join(
        process.env.USERPROFILE,
        'AppData',
        'Local',
        'Programs',
        'Android Studio',
        'jbr',
        'bin',
        keytoolName,
      )
    : null,
  '/Applications/Android Studio.app/Contents/jbr/Contents/Home/bin/keytool',
].filter(Boolean);

let keytool = keytoolCandidates.find((c) => existsSync(c));
if (!keytool) {
  // Dernier recours : laisser le shell résoudre `keytool` (PATH).
  const probe = spawnSync('keytool', ['-help'], { stdio: 'ignore' });
  keytool = probe.error ? null : 'keytool';
}
if (!keytool) {
  console.error(
    'keytool introuvable. Installez un JDK 17+ (ou Android Studio) et définissez JAVA_HOME.',
  );
  process.exit(2);
}

// Mot de passe aléatoire, sans caractères spéciaux qui casseraient le fichier
// .properties (`=`, `:`, `\\`) ou l'analyse de la ligne de commande.
const password = randomBytes(24).toString('base64url');

mkdirSync(outDir, { recursive: true });

// `:env` évite de passer le mot de passe dans les arguments du processus
// (visibles par tout utilisateur de la machine via la liste des processus).
const res = spawnSync(
  keytool,
  [
    '-genkeypair',
    '-v',
    '-keystore',
    keystorePath,
    '-alias',
    alias,
    '-keyalg',
    'RSA',
    '-keysize',
    '2048',
    '-validity',
    '10000',
    '-storetype',
    'PKCS12',
    '-dname',
    dname,
    '-storepass:env',
    'MBOKA_KS_PASS',
  ],
  { env: { ...process.env, MBOKA_KS_PASS: password }, stdio: 'inherit' },
);

if (res.error) {
  console.error(res.error.message);
  process.exit(1);
}
if (res.status !== 0) {
  console.error(`keytool a échoué (code ${res.status ?? 'inconnu'}).`);
  process.exit(res.status ?? 1);
}

// Les identifiants ne sont écrits qu'APRÈS un keytool réussi : pas de fichier
// de mots de passe pointant vers un keystore inexistant.
writeFileSync(
  propsPath,
  [
    '# Signature de l’APK de release — FICHIER LOCAL, IGNORÉ PAR GIT.',
    '# Ne jamais versionner ce fichier ni le .jks (voir .gitignore).',
    '#',
    '# Généré par `npm run android:keystore`. Pour une vraie publication sur le',
    '# Play Store, remplacer par une clé gérée (Play App Signing) et garder ce',
    '# fichier hors de tout dépôt et de toute machine partagée.',
    '',
    `storeFile=${keystoreName}`,
    `storePassword=${password}`,
    `keyAlias=${alias}`,
    `keyPassword=${password}`,
  ].join('\n') + '\n',
  'utf8',
);
try {
  // Lecture seule pour le propriétaire quand le système le permet.
  chmodSync(propsPath, 0o600);
} catch {
  /* Windows : ACL par défaut, rien à faire. */
}

// Le mot de passe n'est volontairement PAS affiché : la sortie des scripts
// finit dans des logs et des transcriptions.
console.log(`✓ ${keystorePath}`);
console.log(`✓ ${propsPath}`);
console.log(`  alias : ${alias}`);
console.log(
  '\nSauvegardez ces deux fichiers hors du dépôt : sans eux, impossible de publier\n' +
    'une mise à jour installable par-dessus cette APK. Ils ne vont jamais dans git.',
);
