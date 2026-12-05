// Encaissement SasPay (fiche §12.2).
//
// ⚠️ CONTRAT SERVEUR — la clé secrète SasPay (`sk_...`) ne doit JAMAIS être
// dans le navigateur : elle donne accès complet au compte marchand (voir la
// doc SasPay, « Authentification »). Le client parle donc à NOTRE service
// (`VITE_PAYMENTS_API_URL`) qui, côté serveur, crée la session de checkout,
// vérifie le paiement et reçoit les webhooks. Voir `server/README.md` pour le
// contrat d'API exact et un exemple de déploiement.
//
// Sans service configuré, on bascule en MODE SIMULATION : aucune somme n'est
// débitée, l'UI et les entitlements restent testables (et l'app reste 100 %
// hors-ligne, fidèle à l'esprit du projet).
//
// Parcours :
//   1. createCheckout(pack)  → notre serveur appelle SasPay
//        POST https://api.saspay.me/api/v1/checkout-sessions/
//        et renvoie { id, checkout_url }.
//   2. on redirige l'utilisateur vers checkout_url (page hébergée SasPay).
//   3. au retour (return_url) → verify(id) interroge notre serveur, qui appelle
//        GET https://api.saspay.me/api/v1/payments/{id}/verify/
//        (ou se fie au webhook `transaction.success`).
//   4. `success` → déblocage du pack + reçu local (§12.3).

import type { PaymentStatus, Purchase } from '../types';
import {
  SUBSCRIPTION_CURRENCY,
  SUBSCRIPTION_INTERVAL,
  SUBSCRIPTION_PLAN_ID,
  SUBSCRIPTION_PRICE_FCFA,
  subscriptionDescription,
} from './subscription';

/** Devise de la zone franc CFA (ISO 4217). */
export const SASPAY_CURRENCY = SUBSCRIPTION_CURRENCY;

/** Base de NOTRE service de paiement (jamais l'API SasPay en direct). */
const PAYMENTS_API_URL = (import.meta.env.VITE_PAYMENTS_API_URL ?? '').replace(/\/+$/, '');

/** Un service de paiement est-il configuré ? (sinon : mode simulation) */
export function paymentsConfigured(apiBase: string = PAYMENTS_API_URL): boolean {
  return apiBase.length > 0;
}

export class PaymentError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = 'PaymentError';
    this.code = code;
  }
}

export interface CheckoutSession {
  /** Id côté serveur (notre service) — sert ensuite à vérifier le statut */
  id: string;
  /** URL de la page de paiement hébergée SasPay (vide en simulation) */
  checkoutUrl: string;
  status: PaymentStatus;
  /** true = aucune somme débitée (service non configuré) */
  simulated: boolean;
}

// ---------------------------------------------------------------------------
// Helpers purs (testés)
// ---------------------------------------------------------------------------

/** Clé d'idempotence (SasPay la recommande fortement sur les routes d'argent). */
function newIdempotencyKey(): string {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Identité transmise au service de paiement (SasPay l'exige sur le checkout). */
export interface CustomerInfo {
  email?: string;
  name?: string;
}

/**
 * Corps envoyé à notre service pour créer un checkout.
 * Un SEUL abonnement mensuel (fiche §12.2) : plus d'achat pack par pack.
 * Le montant n'est envoyé qu'à titre indicatif — le service reprend la table
 * de prix côté serveur.
 *
 * `customer_email` et `customer_name` sont REQUIS par SasPay sur
 * `POST /checkout-sessions/` : un compte local sans e-mail reçoit une valeur de
 * repli côté service (voir server/worker.js).
 */
export function buildCheckoutBody(
  returnUrl: string,
  customer: CustomerInfo = {},
): {
  planId: string;
  amount: string;
  currency: string;
  interval: 'month';
  description: string;
  returnUrl: string;
  customerEmail: string;
  customerName: string;
} {
  return {
    planId: SUBSCRIPTION_PLAN_ID,
    // SasPay attend un montant décimal en chaîne (ex. « 1799.99 »).
    amount: SUBSCRIPTION_PRICE_FCFA.toFixed(2),
    currency: SASPAY_CURRENCY,
    interval: SUBSCRIPTION_INTERVAL,
    description: subscriptionDescription(),
    returnUrl,
    customerEmail: customer.email ?? '',
    customerName: customer.name ?? '',
  };
}

/**
 * Extrait une session de la réponse de notre service. Tolère les deux
 * casses (`checkout_url` façon SasPay, `checkoutUrl` façon JS).
 */
export function parseCheckoutSession(json: unknown): CheckoutSession {
  const raw = json as Record<string, unknown> | null | undefined;
  const data = (raw?.data as Record<string, unknown> | undefined) ?? raw ?? {};
  const id = String(data.id ?? '');
  const checkoutUrl = String(data.checkoutUrl ?? data.checkout_url ?? '');
  const status = normalizeStatus(data.status);
  if (!id) {
    throw new PaymentError('invalid_response', 'Réponse de paiement illisible. Réessaie.');
  }
  return { id, checkoutUrl, status, simulated: false };
}

/** Extrait le statut d'une réponse de vérification. */
export function parseVerifyResult(json: unknown): PaymentStatus {
  const raw = json as Record<string, unknown> | null | undefined;
  const data = (raw?.data as Record<string, unknown> | undefined) ?? raw ?? {};
  return normalizeStatus(data.status);
}

/** Normalise les statuts SasPay (PENDING/SUCCESS/FAILED…) vers le domaine. */
export function normalizeStatus(status: unknown): PaymentStatus {
  const s = String(status ?? '').toUpperCase();
  if (s === 'SUCCESS' || s === 'SUCCEEDED' || s === 'PAID' || s === 'COMPLETED') return 'success';
  if (s === 'FAILED' || s === 'CANCELLED' || s === 'CANCELED' || s === 'EXPIRED') return 'failed';
  return 'pending';
}

/** URL de retour vers l'app (HashRouter) : où SasPay renvoie l'utilisateur. */
export function buildReturnUrl(href: string): string {
  try {
    const u = new URL(href);
    u.hash = '#/profile?paid=1';
    u.search = '';
    return u.toString();
  } catch {
    return '#/profile?paid=1';
  }
}

/** Reçu local construit après un paiement réussi (mode simulation ou réel). */
export function buildPurchase(
  session: { id: string; status: PaymentStatus; network?: string; msisdn?: string },
  verifiedAt = new Date().toISOString(),
): Purchase {
  return {
    id: session.id,
    packId: SUBSCRIPTION_PLAN_ID,
    amountFcfa: SUBSCRIPTION_PRICE_FCFA,
    currency: SASPAY_CURRENCY,
    status: session.status,
    provider: 'saspay',
    network: session.network,
    msisdn: session.msisdn,
    createdAt: new Date().toISOString(),
    verifiedAt,
    via: 'checkout',
    interval: SUBSCRIPTION_INTERVAL,
  };
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

/** Délai de la « confirmation opérateur » simulée (aucun débit). */
const SIMULATION_DELAY_MS = 2200;

class PaymentService {
  readonly configured = paymentsConfigured();
  private simulated = new Map<string, PaymentStatus>();

  /** Crée une session de paiement pour l'abonnement mensuel. */
  async createCheckout(customer: CustomerInfo = {}): Promise<CheckoutSession> {
    if (!this.configured) return this.simulateCheckout();

    const returnUrl = buildReturnUrl(window.location.href);
    let res: Response;
    try {
      res = await fetch(`${PAYMENTS_API_URL}/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': newIdempotencyKey(),
        },
        body: JSON.stringify(buildCheckoutBody(returnUrl, customer)),
      });
    } catch {
      throw new PaymentError('network', 'Service de paiement injoignable. Vérifie ta connexion.');
    }
    if (!res.ok) {
      throw new PaymentError('server', 'Le paiement n’a pas pu démarrer. Réessaie dans un instant.');
    }
    return parseCheckoutSession(await res.json());
  }

  /** Interroge le statut réel d'un paiement — jamais de confiance à un délai. */
  async verify(paymentId: string): Promise<PaymentStatus> {
    if (!this.configured) return this.simulateVerify(paymentId);
    try {
      const res = await fetch(`${PAYMENTS_API_URL}/payments/${encodeURIComponent(paymentId)}`, {
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) return 'pending';
      return parseVerifyResult(await res.json());
    } catch {
      // Réseau coupé : on ne conclut pas, on retentera (le webhook tranchera).
      return 'pending';
    }
  }

  // ---- mode simulation ----

  private simulateCheckout(): CheckoutSession {
    const id = `sim_${SUBSCRIPTION_PLAN_ID}_${newIdempotencyKey()}`;
    this.simulated.set(id, 'pending');
    return { id, checkoutUrl: '', status: 'pending', simulated: true };
  }

  private async simulateVerify(paymentId: string): Promise<PaymentStatus> {
    if (!this.simulated.has(paymentId)) return 'failed';
    if (this.simulated.get(paymentId) === 'pending') {
      await new Promise((r) => setTimeout(r, SIMULATION_DELAY_MS));
      this.simulated.set(paymentId, 'success');
    }
    return this.simulated.get(paymentId) ?? 'failed';
  }
}

export const payments = new PaymentService();
