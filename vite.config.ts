import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Mboka Talk — PWA offline-first.
// Tailwind est configuré via postcss.config.js (chargé automatiquement par Vite).
// Le service worker est généré par vite-plugin-pwa : precache des assets hashés,
// fallback de navigation vers index.html, mise à jour automatique du SW.
//
// Deux builds (fiche §8.3 — mode « données ultra-légères ») :
//   npm run build        → complet : audio sons + écoutes précachés (~4,6 Mo)
//   npm run build:lite   → lite (`vite build --mode lite`) : précache sans
//                          audio (~2,3 Mo), l'app lit alors tout en synthèse
//                          vocale (réglage dataSaver proposé sur l'accueil).
// Le mode Vite est utilisé plutôt qu'une variable d'environnement : syntaxe
// identique Windows/macOS/Linux (cmd.exe ne comprend pas « VAR=1 commande »).
export default defineConfig(({ mode }) => {
  const LITE = mode === 'lite';
  return {
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        // Le manifest reste dans public/ (manifest.webmanifest), on n'en génère pas un autre.
        manifest: false,
        workbox: {
          navigateFallback: '/index.html',
          // L'audio des modules « Sons difficiles » et « Écoute progressive »
          // (généré par npm run audio) est précaché : les deux fonctionnent
          // 100 % hors-ligne après 1re ouverture. En build lite, l'audio est
          // exclu du précache (téléchargement 2× plus léger, TTS à la place).
          globPatterns: [
            '**/*.{js,css,html,png,svg,webmanifest}',
            ...(LITE
              ? []
              : [
                  'audio/sounds/**/*.mp3',
                  'audio/sounds/manifest.json',
                  'audio/listening/**/*.mp3',
                  'audio/listening/manifest.json',
                  'audio/stories/**/*.mp3',
                  'audio/stories/manifest.json',
                ]),
          ],
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
        },
      }),
    ],
    build: {
      outDir: LITE ? 'dist-lite' : 'dist',
      sourcemap: false,
    },
    define: {
      // L'app sait si elle tourne en version lite (pour proposer le réglage dataSaver).
      __LITE_BUILD__: JSON.stringify(LITE),
    },
  };
});
