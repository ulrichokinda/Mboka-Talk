import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { Capacitor } from '@capacitor/core';
import { store } from './lib/store';
import { auth } from './lib/auth';
import { registerSW } from 'virtual:pwa-register';

// Chargement de la progression locale (IndexedDB) avant le rendu.
store.init().finally(() => {
  // Compte (fiche §12.1) : l'auth notifie, le store conserve (source unique
  // pour l'UI) — sans import circulaire entre les deux modules. Firebase (si
  // configuré) restaure la session en tâche de fond : on ne bloque JAMAIS le
  // rendu sur le réseau, l'app reste utilisable hors-ligne.
  auth.subscribe((user) => {
    void store.setAccount(user);
  });
  void auth.init();

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
});

// Service worker généré par vite-plugin-pwa : hors-ligne en production uniquement
// (pas en dev, pour éviter le cache périmé). autoUpdate recharge l'app quand une
// nouvelle version est prête.
//
// Dans l'APK Android (Capacitor), le service worker est DÉSACTIVÉ : les assets
// sont déjà embarqués dans le paquet, le WebView les sert en local. Un second
// cache ne ferait que dupliquer le stockage et pourrait resservir une version
// périmée après une mise à jour de l'APK — l'APK lui-même est la version.
if ('serviceWorker' in navigator && import.meta.env.PROD && !Capacitor.isNativePlatform()) {
  registerSW({ immediate: true });
}
