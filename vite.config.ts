import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Mboka Talk — PWA offline-first.
// Tailwind est configuré via postcss.config.js (chargé automatiquement par Vite).
// Le service worker est généré par vite-plugin-pwa : precache des assets hashés,
// fallback de navigation vers index.html, mise à jour automatique du SW.
//
// Deux builds (fiche §8.3 — mode « données ultra-légères ») :
//   npm run build        → complet : code + images précachés, audio mis en
//                          cache à la première écoute (~0,7 Mo à l'installation)
//   npm run build:lite   → lite (`vite build --mode lite`) : aucun cache audio,
//                          l'app lit alors tout en synthèse vocale (réglage
//                          dataSaver proposé sur l'accueil).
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
          // Seuls le code et les images sont précachés à l'installation.
          // L'audio (sons difficiles, écoutes, histoires ≈ 6,7 Mo) n'est plus
          // téléchargé d'office : il est mis en cache à la PREMIÈRE écoute
          // (CacheFirst ci-dessous). Hors-ligne, un fichier déjà écouté reste
          // disponible ; un fichier jamais écouté bascule sur la synthèse vocale,
          // comme en build lite. On divise ainsi le poids d'installation par ~10.
          globPatterns: ['**/*.{js,css,html,png,svg,webmanifest}'],
          runtimeCaching: LITE
            ? []
            : [
                {
                  urlPattern: /\/audio\/.*\.(?:mp3|json)$/,
                  handler: 'CacheFirst',
                  options: {
                    // Même cache que le téléchargement par chapitre (soundDownloads.ts) :
                    // sons difficiles, écoutes et histoires partagent ~500 fichiers.
                    cacheName: 'mboka-audio-v1',
                    expiration: {
                      maxEntries: 900,
                      maxAgeSeconds: 60 * 60 * 24 * 180,
                    },
                    cacheableResponse: { statuses: [0, 200] },
                  },
                },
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
