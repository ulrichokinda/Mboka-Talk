// Codes d'accès (fiche §12.5).
//
// Un code d'accès débloque un pack sans passer par un paiement : c'est le canal
// hors-ligne pour les partenariats (école, ONG, entreprise, concours), et le
// secours quand l'utilisateur a payé mais que la confirmation ne revient pas.
//
// En V2, les codes sont émis et vérifiés côté serveur (un code par acheteur,
// usage unique, rattaché à une transaction). En V1, on embarque une petite
// table locale : elle sert de démonstration et de « cartes cadeaux » de lancement.

/** Normalise une saisie : majuscules, sans espaces ni tirets ni points. */
export function normalizeAccessCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** Forme lisible affichée (« MBOKA-VOYAGE-2026 »). */
export function formatAccessCode(input: string): string {
  const n = normalizeAccessCode(input);
  return n.replace(/(.{5})/g, '$1-').replace(/-$/, '');
}

/**
 * Table locale code → packId (V1). Les clés sont déjà normalisées
 * (majuscules, sans séparateurs).
 */
export const ACCESS_CODES: Record<string, string> = {
  MBOKAVOYAGE2026: 'pack-voyage',
  MBOKACHAUFFEUR2026: 'pro-chauffeur',
  MBOKASECURITE2026: 'pro-securite',
  MBOKAHOTEL2026: 'pro-hotel',
};

export type AccessCodeResult =
  | { status: 'ok'; packId: string }
  | { status: 'invalid' }
  | { status: 'empty' };

/**
 * Résout un code saisi vers un pack, ou signale l'échec.
 * Fonction pure : la table est injectable (tests, V2 serveur).
 */
export function resolveAccessCode(
  input: string,
  table: Record<string, string> = ACCESS_CODES,
): AccessCodeResult {
  const code = normalizeAccessCode(input);
  if (code.length < 6) return { status: 'empty' };
  const packId = table[code];
  return packId ? { status: 'ok', packId } : { status: 'invalid' };
}
