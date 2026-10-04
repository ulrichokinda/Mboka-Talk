// Constantes injectées au build (vite.config.ts → define).
declare const __LITE_BUILD__: boolean;

// Variables d'environnement Vite (fiche §11.1 et §12) — préfixe VITE_ requis
// pour être exposées au navigateur. Renseignées dans .env (voir .env.example).
interface ImportMetaEnv {
  /** Clé YouTube Data API v3 (facultative, §11.1) */
  readonly VITE_YOUTUBE_API_KEY?: string;
  /** Configuration Firebase Auth (§12.1) — absente = comptes locaux de démo */
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  /** Base du service de paiement (proxy SasPay côté serveur, §12.2) */
  readonly VITE_PAYMENTS_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
