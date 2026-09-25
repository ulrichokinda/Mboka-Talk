import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Mboka Talk — PWA offline-first.
// Tailwind est configuré via postcss.config.js (chargé automatiquement par Vite).
// Le service worker est généré par vite-plugin-pwa : precache des assets hashés,
// fallback de navigation vers index.html, mise à jour automatique du SW.
export default defineConfig({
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
        // 100 % hors-ligne après 1re ouverture.
        globPatterns: [
          '**/*.{js,css,html,png,svg,webmanifest}',
          'audio/sounds/**/*.mp3',
          'audio/sounds/manifest.json',
          'audio/listening/**/*.mp3',
          'audio/listening/manifest.json',
        ],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
