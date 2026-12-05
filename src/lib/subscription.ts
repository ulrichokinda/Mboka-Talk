// Abonnement mensuel unique (fiche §12.2, révision « un seul abonnement »).
//
// On est passé d'un achat pack par pack à un ABONNEMENT UNIQUE : 1 199 FCFA
// par mois qui débloquent toute l'appli (tronc commun, modules métiers, outils). Le
// prix est fixé ICI, côté client, uniquement pour l'affichage : la source de
// vérité côté serveur reste la table de prix (voir server/README.md) — jamais
// ce module ne doit décider du montant encaissé.

import type { Subscription } from '../types';

/** Identifiant du plan envoyé au service de paiement (table de prix serveur). */
export const SUBSCRIPTION_PLAN_ID = 'abonnement';

/** Montant affiché de l'abonnement (FCFA, mensuel). */
export const SUBSCRIPTION_PRICE_FCFA = 1199;
export const SUBSCRIPTION_CURRENCY = 'XOF';
export const SUBSCRIPTION_INTERVAL = 'month' as const;
/** Durée d'un mois d'abonnement en jours (renouvellement par nouvel encaissement). */
const SUBSCRIPTION_DURATION_DAYS = 30;

/** Formatage monétaire « 1 199 FCFA » (centimes affichés seulement s'il y en a). */
export function formatFcfa(amount: number): string {
  const hasCents = !Number.isInteger(amount);
  const n = new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${n} FCFA`;
}

/** Date d'expiration d'un abonnement payé à partir d'une date ISO. */
export function subscriptionExpiry(fromIso: string, days = SUBSCRIPTION_DURATION_DAYS): string {
  const start = new Date(fromIso);
  if (Number.isNaN(start.getTime())) return new Date(0).toISOString();
  return new Date(start.getTime() + days * 86_400_000).toISOString();
}

/** Abonnement en cours de validité ? (aucun abonnement = non) */
export function isActiveSubscription(sub: Subscription | null | undefined, now = new Date()): boolean {
  if (!sub || sub.status !== 'active') return false;
  const end = new Date(sub.expiresAt);
  return !Number.isNaN(end.getTime()) && end.getTime() > now.getTime();
}

/** Jours restants (arrondi supérieur, minimum 0) pour l'affichage. */
export function subscriptionDaysLeft(sub: Subscription | null | undefined, now = new Date()): number {
  if (!isActiveSubscription(sub, now)) return 0;
  const end = new Date(sub!.expiresAt);
  return Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 86_400_000));
}

/** Construit l'abonnement actif à partir d'un encaissement confirmé. */
export function startSubscription(now = new Date()): Subscription {
  const iso = now.toISOString();
  return { status: 'active', startedAt: iso, expiresAt: subscriptionExpiry(iso) };
}

/** Libellé de description envoyé au service de paiement (facture SasPay). */
export function subscriptionDescription(): string {
  return `Mboka Talk — abonnement mensuel (accès complet)`;
}
