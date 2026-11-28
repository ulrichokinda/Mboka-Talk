import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'dist-lite/**',
      // Sortie de build du déploiement (bundle minifié, ignoré par Git) :
      // elle n'est pas du code que nous maintenons.
      'freebuff-sites-build/**',
      'node_modules/**',
      'public/**',
      'scripts/artifacts/**',
      '.vite/**',
      // Wrapper Android (Capacitor) : ce sont des artefacts GÉNÉRÉS (bridge
      // natif copié par Gradle, ressources, intermediates), pas du code que
      // nous maintenons — les sources pilotées restent dans src/.
      'android/app/build/**',
      'android/build/**',
      'android/app/src/main/assets/**',
      'android/capacitor-cordova-android-plugins/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // Scripts Node (génération d'icônes, test E2E Playwright).
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      globals: {
        console: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        indexedDB: 'readonly',
      },
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      // TypeScript (et ses libs DOM) gère déjà ces cas.
      'no-undef': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
);
