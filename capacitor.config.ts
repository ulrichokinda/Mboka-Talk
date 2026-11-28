import type { CapacitorConfig } from '@capacitor/cli';

// Mboka Talk — configuration Capacitor (wrapper Android de la PWA).
//
// Le contenu servi est le build Vite (`dist`) : le code est embarqué dans
// l'APK, donc l'app fonctionne 100 % hors-ligne dès l'installation, sans
// serveur web à héberger. Le service worker PWA est volontairement désactivé
// en natif (voir src/main.tsx) : les fichiers sont déjà dans l'APK, un second
// cache ne ferait que doubler le stockage et risquerait de servir du contenu
// périmé après une mise à jour de l'APK.
const config: CapacitorConfig = {
  appId: 'app.mbokatalk',
  appName: 'Mboka Talk',
  webDir: 'dist',
  backgroundColor: '#FFFBF2',
  android: {
    // Pas de cleartext : tout ce qui part sur le réseau doit être en HTTPS
    // (Firebase, le service de paiement). Cohérent avec la CSP de
    // deploy/security-headers.conf.
    allowMixedContent: false,
    // Le WebView ne charge que nos propres assets : le debug distant n'a rien
    // à faire dans un APK de production et élargirait la surface d'attaque.
    webContentsDebuggingEnabled: false,
  },
  ios: {
    // `never` : le WKWebView occupe tout l'écran, y compris sous l'encoche et la
    // barre gestuelle. C'est ce qui rend `env(safe-area-inset-*)` utile côté CSS
    // (index.css, BottomNav.tsx) ; avec `automatic`, iOS ajouterait SA marge et
    // nos marges feraient doublon.
    contentInset: 'never',
    // Même fond ardoise que le voile de lancement : pas de flash clair au
    // démarrage.
    backgroundColor: '#15171a',
    // Schéma local des assets (Capacitor le déduit de l'appId par défaut).
    scheme: 'mbokatalk',
  },
  plugins: {
    // Splash natif Android = le `splash.png` statique affiché pendant le
    // démarrage du WebView. Il ne se cache pas tout seul : c'est le voile
    // animé (src/components/SplashScreen.tsx) qui appelle `hide()` dès qu'il
    // est peint. Le fondu de 250 ms fait glisser le logo statique vers le
    // monogramme animé, puis le voile poursuit ses 2 s avant de s'effacer.
    SplashScreen: {
      launchAutoHide: false,
      launchShowDuration: 0,
      launchFadeOutDuration: 250,
      // Même gris ardoise que le haut du dégradé du voile web : pas de flash
      // clair entre les deux écrans.
      backgroundColor: '#15171a',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: false,
      splashImmersive: false,
    },
  },
};

export default config;