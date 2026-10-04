// Lance une tâche Gradle du projet Android, multiplateforme.
//
// Pourquoi ce lanceur plutôt que `cd android && gradlew.bat …` dans un script
// npm : le nom nu `gradlew.bat` n'est PAS résolu par le shell (il faut un
// chemin), et un chemin Windows casserait sur macOS/Linux. Ce script choisit
// le bon exécutable, fournit ANDROID_HOME/ANDROID_SDK_ROOT si l'utilisateur ne
// les a pas dans son environnement, et propage le code de sortie de Gradle —
// un `npm run android:apk` qui « réussit » alors que le build a échoué serait
// le pire des cas.
//
// Usage : node scripts/android-gradle.mjs assembleRelease
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const androidDir = join(root, 'android');
const task = process.argv[2];

if (!task) {
  console.error('Usage : node scripts/android-gradle.mjs <tâche Gradle> [args…]');
  process.exit(2);
}

const isWindows = process.platform === 'win32';
const wrapper = join(androidDir, isWindows ? 'gradlew.bat' : 'gradlew');
if (!existsSync(wrapper)) {
  console.error(`Wrapper Gradle introuvable : ${wrapper}`);
  process.exit(2);
}

// ANDROID_HOME : on respecte l'environnement, sinon android/local.properties,
// sinon les emplacements par défaut de l'installeur officiel du SDK.
const env = { ...process.env };
if (!env.ANDROID_HOME && !env.ANDROID_SDK_ROOT) {
  const localProps = join(androidDir, 'local.properties');
  let sdkDir = '';
  if (existsSync(localProps)) {
    const m = readFileSync(localProps, 'utf8').match(/^sdk\.dir=(.*)$/m);
    // Format Java properties : les antislashs sont échappés (`C:\\Users\\…`).
    if (m) sdkDir = m[1].trim().replaceAll('\\\\', '\\');
  }
  if (!sdkDir) {
    const home = process.env.USERPROFILE || process.env.HOME || '';
    const candidates = isWindows
      ? [join(home, 'AppData', 'Local', 'Android', 'Sdk')]
      : [join(home, 'Android', 'Sdk'), join(home, 'Library', 'Android', 'sdk')];
    sdkDir = candidates.find((c) => existsSync(c)) || '';
  }
  if (!sdkDir) {
    console.error(
      'SDK Android introuvable. Définissez ANDROID_HOME ou créez android/local.properties.',
    );
    process.exit(2);
  }
  env.ANDROID_HOME = sdkDir;
  env.ANDROID_SDK_ROOT = sdkDir;
  // local.properties est consommé par Gradle sur toutes les plateformes.
  mkdirSync(androidDir, { recursive: true });
  writeFileSync(join(androidDir, 'local.properties'), `sdk.dir=${sdkDir.replaceAll('\\', '\\\\')}\n`);
  console.log(`→ ANDROID_HOME=${sdkDir}`);
}

const extra = process.argv.slice(3);
let res;
if (isWindows) {
  // Piège Windows : le chemin du projet contient un espace (« Mboka Talk »).
  // `shell: true` ET le quoting cmd.exe cassent tous deux sur ce cas. On
  // travaille donc en relatif, avec cwd = android/ : la ligne de commande
  // elle-même ne contient plus aucun chemin avec espace.
  const cmd = process.env.ComSpec || 'cmd.exe';
  // cmd.exe n'exécute pas un fichier du répertoire courant sans `.\`.
  const line = ['call .\\gradlew.bat', task, ...extra].join(' ');
  res = spawnSync(cmd, ['/d', '/s', '/c', line], { cwd: androidDir, env, stdio: 'inherit' });
} else {
  res = spawnSync('./gradlew', [task, ...extra], { cwd: androidDir, env, stdio: 'inherit' });
}

if (res.error) {
  console.error(res.error.message);
  process.exit(1);
}
// Code de sortie réel de Gradle : `npm run android:apk` doit échouer si le
// build échoue.
process.exit(res.status ?? 1);