import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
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
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  registerSW({ immediate: true });
}
