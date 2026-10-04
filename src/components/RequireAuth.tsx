import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { store, useMboka } from '../lib/store';

/**
 * Route protégée (fiche §12.4) : sans compte connecté, on redirige vers
 * l'écran de connexion en mémorisant la destination (`from`), pour y revenir
 * automatiquement après connexion.
 */
export default function RequireAuth({ children }: { children: ReactNode }) {
  useMboka();
  const location = useLocation();
  if (!store.isSignedIn()) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}
