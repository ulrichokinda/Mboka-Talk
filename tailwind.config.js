/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Palette africaine douce : terracotta (argile, latérite) — couleur
        // principale de l'app (boutons, accents, progression). Tons chauds,
        // peu saturés, faciles pour les yeux.
        brand: {
          50: '#fdf5ee',
          100: '#fae9d9',
          200: '#f4d2b0',
          300: '#ebb385',
          400: '#e18e5a',
          500: '#d4703a',
          600: '#c05830',
          700: '#9d4526',
          800: '#7e3720',
          900: '#662d1b',
        },
        // Vert savane (succès, complétions, bonnes réponses) — doux et chaud.
        success: {
          50: '#f3f7ef',
          100: '#e2ecd8',
          200: '#c6d9b1',
          300: '#a3c085',
          400: '#83a75f',
          500: '#678c44',
          600: '#516f36',
          700: '#415a2d',
          800: '#354825',
          900: '#2b3b20',
        },
        // Fond sable chaud (remplace le gris froid stone-100) : tons papier
        // crème, sans blanc pur, pour ménager les yeux.
        sand: {
          DEFAULT: '#f6efe0',
          50: '#fcf8f0',
          100: '#f7f0e3',
          200: '#eee0c9',
          300: '#e2d0af',
        },
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Ubuntu',
          'Cantarell',
          'Noto Sans',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
