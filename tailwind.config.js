/**
 * Palette sombre « veillée » : ardoise chaude en fond, texte crème, accents
 * terracotta de la marque. Les noms historiques (`sand`, `stone`) sont
 * conservés pour ne pas toucher les 24 écrans : leur rampe est simplement
 * inversée — `sand-50` reste la surface des cartes, `stone-900` reste le texte
 * principal, mais les valeurs sont celles d'un thème sombre.
 *
 * @type {import('tailwindcss').Config}
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Accent de marque : terracotta (argile, latérite). Les nuances
        // basses servent de surfaces teintées, les hautes de texte clair.
        brand: {
          50: '#2a1a13',
          100: '#3a241a',
          200: '#533425',
          300: '#71472f',
          400: '#9c5f3d',
          500: '#d4703a',
          600: '#e18e5a',
          700: '#c05830',
          800: '#f0b48f',
          900: '#f8d6bd',
        },
        // Vert savane : succès, complétions, bonnes réponses.
        success: {
          50: '#1b2417',
          100: '#24301d',
          200: '#33452a',
          300: '#415a2d',
          400: '#83a75f',
          500: '#a3c085',
          600: '#bcd6a3',
          700: '#cfe4bd',
          800: '#e0f0d3',
          900: '#eef8e5',
        },
        // Surfaces : gris ardoise chaud, du plus clair (cartes) au plus
        // sombre (fond de page). Aucun blanc pur — on évite l'éblouissement.
        sand: {
          DEFAULT: '#15171a',
          50: '#20232a',
          100: '#282c34',
          200: '#343941',
          300: '#424852',
        },
        // Texte : `stone-900` = crème principal, `stone-400` = légende.
        stone: {
          50: '#23262c',
          100: '#2b2f36',
          200: '#3a3f47',
          300: '#5a606a',
          400: '#8d939d',
          500: '#a8aeb8',
          600: '#c3c8d0',
          700: '#d5d9df',
          800: '#e6e9ed',
          900: '#f3f1ec',
          950: '#faf8f4',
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
