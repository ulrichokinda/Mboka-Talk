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
};

export default config;