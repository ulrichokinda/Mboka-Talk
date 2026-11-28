// Génère les ressources d'icône et d'écran de démarrage Android (wrapper
// Capacitor) à partir du MÊME dessin que les icônes web — une seule source de
// vérité, aucun outil externe (comme gen-icons.mjs : encodeur PNG maison).
//
// Densités Android (mipmap-*dpi) : mdpi 48, hdpi 72, xhdpi 96, xxhdpi 144,
// xxxhdpi 192. L'icône adaptative (Android 8+) est un canevas de 108dp : son
// premier plan ne doit occuper que le cercle de sureté central (~66 %), sinon
// le masque du constructeur (cercle, carré arrondi…) rogne le logo.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePng, encodeRgba, drawIcon } from './gen-icons.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const resDir = join(root, 'android', 'app', 'src', 'main', 'res');

/** Couleurs de la marque (mêmes valeurs que public/manifest.webmanifest). */
const BRAND = [157, 69, 38]; // #9d4526 — theme_color
const BG = [21, 23, 26]; // #15171a — background_color (thème sombre)

function write(file, w, h, rgba) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, w === h ? encodePng(w, rgba) : encodeRgba(w, h, rgba));
  console.log(`✓ ${file.replace(`${root}/`, '').replaceAll('\\', '/')} (${w}×${h})`);
}

/**
 * Premier plan adaptatif : le logo blanc seul (bulle + points), transparent
 * autour, centré et réduit à ~50 % du canevas pour rester dans le cercle de
 * sureté. Le fond terracotta est fourni par values/ic_launcher_background.xml.
 */
function adaptiveForeground(size) {
  const px = Buffer.alloc(size * size * 4);
  const inner = Math.round(size * 0.5);
  const logo = drawIcon(inner);
  const off = Math.round((size - inner) / 2);
  for (let y = 0; y < inner; y++) {
    for (let x = 0; x < inner; x++) {
      const si = (y * inner + x) * 4;
      // On ne garde que ce qui est clair (bulle blanche + points) : le fond
      // dégradé du logo PWA devient transparent.
      if (logo[si] < 200) continue;
      const di = ((y + off) * size + (x + off)) * 4;
      px[di] = logo[si];
      px[di + 1] = logo[si + 1];
      px[di + 2] = logo[si + 2];
      px[di + 3] = 255;
    }
  }
  return px;
}

/** Écran de démarrage : fond beige, logo centré (~28 % du plus petit côté). */
function splash(w, h) {
  const px = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    px[i * 4] = BG[0];
    px[i * 4 + 1] = BG[1];
    px[i * 4 + 2] = BG[2];
    px[i * 4 + 3] = 255;
  }
  const inner = Math.round(Math.min(w, h) * 0.28);
  const logo = drawIcon(inner);
  const offX = Math.round((w - inner) / 2);
  const offY = Math.round((h - inner) / 2);
  for (let y = 0; y < inner; y++) {
    for (let x = 0; x < inner; x++) {
      const si = (y * inner + x) * 4;
      const di = ((y + offY) * w + (x + offX)) * 4;
      px[di] = logo[si];
      px[di + 1] = logo[si + 1];
      px[di + 2] = logo[si + 2];
      px[di + 3] = 255;
    }
  }
  return px;
}

// ---- Icônes de lancement (legacy, ronde et adaptative) ----
for (const [density, size] of [
  ['mdpi', 48],
  ['hdpi', 72],
  ['xhdpi', 96],
  ['xxhdpi', 144],
  ['xxxhdpi', 192],
]) {
  const dir = join(resDir, `mipmap-${density}`);
  const icon = drawIcon(size);
  write(join(dir, 'ic_launcher.png'), size, size, icon);
  write(join(dir, 'ic_launcher_round.png'), size, size, icon);
  const fg = Math.round(size * 1.5); // canevas adaptatif = 108dp
  write(join(dir, 'ic_launcher_foreground.png'), fg, fg, adaptiveForeground(fg));
}

// ---- Écrans de démarrage (portrait + paysage, 5 densités) ----
for (const [dir, w, h] of [
  ['port-mdpi', 320, 480],
  ['port-hdpi', 480, 800],
  ['port-xhdpi', 720, 1280],
  ['port-xxhdpi', 960, 1600],
  ['port-xxxhdpi', 1280, 1920],
  ['land-mdpi', 480, 320],
  ['land-hdpi', 800, 480],
  ['land-xhdpi', 1280, 720],
  ['land-xxhdpi', 1600, 960],
  ['land-xxxhdpi', 1920, 1280],
]) {
  write(join(resDir, `drawable-${dir}`, 'splash.png'), w, h, splash(w, h));
}

// ---- Fallback générique `drawable/splash.png` ----
// Capacitor livre ce fichier avec son logo bleu par défaut : s'il manque, un
// appareil sans variante de densité afficherait une marque étrangère au
// lancement. On le génère donc aussi, aux couleurs de l'app.
write(join(resDir, 'drawable', 'splash.png'), 480, 320, splash(480, 320));

// ---- Couleur de fond de l'icône adaptative ----
const bgColor = `#${BRAND.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
const bgFile = join(resDir, 'values', 'ic_launcher_background.xml');
mkdirSync(dirname(bgFile), { recursive: true });
writeFileSync(
  bgFile,
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <!-- ${bgColor} : theme_color de public/manifest.webmanifest.
         Généré par \`npm run android:icons\` — ne pas éditer à la main. -->
    <color name="ic_launcher_background">${bgColor}</color>
</resources>
`,
);
console.log(`✓ ${bgFile.replace(`${root}/`, '').replaceAll('\\', '/')} (${bgColor})`);