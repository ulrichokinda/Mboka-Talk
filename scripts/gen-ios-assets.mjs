// Génère les images natives iOS depuis le logo Mboka Talk : icône de l'écran
// d'accueil (1024×1024) et écran de lancement (2732×2732, fond ardoise).
//
// Pourquoi : Capacitor pose par défaut ses propres visuels (logo bleu « C ») dans
// `ios/App/App/Assets.xcassets`. Sans cette commande, l'app installée sur un
// iPhone s'appellerait Mboka Talk mais afficherait l'icône de Capacitor, et le
// lancement montrerait un écran bleu avant notre voile animé.
//
// Même encodeur PNG que `gen-icons.mjs` (zlib + CRC32) : aucune dépendance.
// Usage : npm run ios:icons   (après `npx cap add ios`)
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { drawIcon, encodePng, encodeRgba } from './gen-icons.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const assets = join(root, 'ios', 'App', 'App', 'Assets.xcassets');

if (!existsSync(assets)) {
  console.error(
    `Dossier introuvable : ${assets}\n` +
      'La plateforme iOS n’est pas encore ajoutée. Lancer d’abord : npx cap add ios',
  );
  process.exit(2);
}

// --- Icône de l'application (1024×1024, opaque : iOS refuse la transparence) --
const iconSize = 1024;
const iconDir = join(assets, 'AppIcon.appiconset');
const iconFile = join(iconDir, 'AppIcon-512@2x.png');
writeFileSync(iconFile, encodePng(iconSize, drawIcon(iconSize)));
console.log(`✓ ${iconFile}`);

// --- Écran de lancement : fond ardoise + logo centré ------------------------
// 2732×2732 est la taille que demande Capacitor pour couvrir tous les formats
// d'iPhone et d'iPad. Même fond que le voile animé web (#15171a) : aucun flash.
const splashSize = 2732;
const logoSize = 512;
const bg = [0x15, 0x17, 0x1a];

const canvas = Buffer.alloc(splashSize * splashSize * 4);
for (let i = 0; i < splashSize * splashSize; i++) {
  canvas[i * 4] = bg[0];
  canvas[i * 4 + 1] = bg[1];
  canvas[i * 4 + 2] = bg[2];
  canvas[i * 4 + 3] = 255;
}

const logo = drawIcon(logoSize);
const offset = Math.floor((splashSize - logoSize) / 2);
for (let y = 0; y < logoSize; y++) {
  const dest = ((offset + y) * splashSize + offset) * 4;
  logo.copy(canvas, dest, y * logoSize * 4, (y + 1) * logoSize * 4);
}

const splashPng = encodeRgba(splashSize, splashSize, canvas);
const splashDir = join(assets, 'Splash.imageset');
for (const name of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']) {
  const file = join(splashDir, name);
  writeFileSync(file, splashPng);
  console.log(`✓ ${file}`);
}
