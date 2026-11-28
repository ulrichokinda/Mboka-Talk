import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';

// Écran de lancement animé (demande produit : au moins 2 s).
//
// En APK, Android affiche son `splash.png` statique pendant le démarrage du
// WebView : l'utilisateur voit un logo figé. Ce composant prend le relais dès
// le premier rendu React et anime la marque le temps que l'app se stabilise,
// puis s'efface en douceur. Il ne retarde rien : il se superpose à l'app déjà
// montée (donc l'accueil est prêt derrière quand le voile disparaît).
const MIN_VISIBLE_MS = 2000;
const FADE_MS = 400;
/** Durée du fondu du splash natif Android, alignée sur la transition du voile. */
const NATIVE_FADE_MS = 250;

export default function SplashScreen() {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  // Enchaînement natif → voile animé : dès que ce composant est peint, le
  // `splash.png` d'Android s'efface en 250 ms pendant que le monogramme animé
  // apparaît. Sur le web, ce bloc ne fait rien (import chargé à la demande).
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;
    const raf = window.requestAnimationFrame(() => {
      void import('@capacitor/splash-screen')
        .then(({ SplashScreen: NativeSplash }) =>
          NativeSplash.hide({ fadeOutDuration: NATIVE_FADE_MS }),
        )
        .catch(() => {});
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const fade = window.setTimeout(() => setLeaving(true), MIN_VISIBLE_MS);
    const done = window.setTimeout(() => setGone(true), MIN_VISIBLE_MS + FADE_MS);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(done);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      className={`splash ${leaving ? 'splash-out' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Mboka Talk se prépare"
    >
      <div className="splash-mark" aria-hidden="true">
        <span className="splash-ring" />
        <span className="splash-ring splash-ring-late" />
        <span className="splash-logo">M</span>
      </div>
      <p className="splash-wordmark">
        Mboka <span>Talk</span>
      </p>
      <p className="splash-tagline">Apprends l’anglais, même avec peu de connexion.</p>
      <div className="splash-bar" aria-hidden="true">
        <span />
      </div>
    </div>
  );
}
