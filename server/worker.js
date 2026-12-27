// Service de paiement Mboka Talk — Cloudflare Worker (API SasPay).
//
// Rôle : détenir la clé secrète SasPay (`sk_...`) et exposer à l'app le petit
// contrat décrit dans server/README.md :
//
//   POST /checkout            → POST https://api.saspay.me/api/v1/checkout-sessions/
//   GET  /payments/{id}       → GET  https://api.saspay.me/api/v1/payments/{id}/verify/
//   POST /webhooks/saspay     → vérifie la signature HMAC du webhook signé
//   GET  /health              → « ok » (vérification de déploiement)
//
// Le montant et la devise viennent de la table `PLANS` ci-dessous, JAMAIS du
// client : sinon n'importe qui pourrait payer 1 FCFA.
//
// Variables d'environnement (jamais dans le dépôt) :
//   SASPAY_SECRET_KEY       clé `sk_test_...` / `sk_live_...`
//   SASPAY_API_BASE         optionnel — défaut https://api.saspay.me/api/v1
//                           (sandbox : https://sandbox-api.saspay.me/api/v1)
//   SASPAY_WEBHOOK_SECRET   `signing_secret` du webhook (dashboard SasPay)
//   ALLOWED_ORIGINS         origines CORS autorisées, séparées par des virgules
//                           (ex. https://app.mbokatalk.app). Les origines
//                           natives Capacitor sont toujours acceptées.

const SASPAY_DEFAULT_BASE = 'https://api.saspay.me/api/v1';

/** Table de prix côté serveur — source de vérité de ce qui est encaissé. */
const PLANS = {
  abonnement: {
    amount: '1199.00',
    currency: 'XOF',
    interval: 'month',
    description: 'Mboka Talk — abonnement mensuel (accès complet)',
  },
};

/** Origines du WebView Capacitor (APK / iOS) : pas d'origine web classique. */
const NATIVE_ORIGINS = ['https://localhost', 'capacitor://localhost', 'http://localhost'];

/** Valeurs de repli : SasPay exige un e-mail ET un nom sur le checkout. */
const FALLBACK_EMAIL = 'client@mbokatalk.app';
const FALLBACK_NAME = 'Client Mboka Talk';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = corsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: cors.allowed ? 204 : 403, headers: cors.headers });
    }
    if (!cors.allowed) {
      return json({ error: 'origin_not_allowed' }, 403, cors.headers);
    }

    if (url.pathname === '/health') {
      return json({ ok: true, configured: Boolean(env.SASPAY_SECRET_KEY) }, 200, cors.headers);
    }

    if (url.pathname === '/checkout' && request.method === 'POST') {
      return createCheckout(request, env, cors);
    }

    const verify = url.pathname.match(/^\/payments\/([A-Za-z0-9_-]+)$/);
    if (verify && request.method === 'GET') {
      return verifyPayment(verify[1], env, cors);
    }

    if (url.pathname === '/webhooks/saspay' && request.method === 'POST') {
      return receiveWebhook(request, env);
    }

    return json({ error: 'not_found' }, 404, cors.headers);
  },
};

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

async function createCheckout(request, env, cors) {
  if (!env.SASPAY_SECRET_KEY) {
    return json({ error: 'payment_service_not_configured' }, 503, cors.headers);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid_json' }, 400, cors.headers);
  }

  const plan = PLANS[body?.planId];
  if (!plan) return json({ error: 'unknown_plan' }, 400, cors.headers);

  const returnUrl = safeUrl(body?.returnUrl);

  const payload = {
    // Le montant vient de la table serveur, jamais du client.
    amount: plan.amount,
    currency: plan.currency,
    description: plan.description,
    customer_email: normaliseEmail(body?.customerEmail),
    customer_name: normaliseName(body?.customerName),
  };
  if (returnUrl) payload.return_url = returnUrl;

  // Clé d'idempotence reçue de l'app (une par intention de paiement) :
  // transmise à SasPay pour qu'un renvoi réseau ne crée pas deux débits.
  const idempotencyKey = request.headers.get('Idempotency-Key');
  const res = await fetch(`${apiBase(env)}/checkout-sessions/`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.SASPAY_SECRET_KEY}`,
      'Content-Type': 'application/json',
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    body: JSON.stringify(payload),
  });

  const data = await readSasPay(res);
  if (!res.ok) {
    return json(
      { error: 'saspay_error', status: res.status, message: data?.message ?? data?.detail ?? null },
      res.status === 401 ? 502 : res.status,
      cors.headers,
    );
  }

  const session = unwrap(data);
  if (!session?.id) return json({ error: 'invalid_response' }, 502, cors.headers);

  return json(
    {
      id: String(session.id),
      checkout_url: session.checkout_url ?? session.checkoutUrl ?? '',
      status: session.status ?? 'PENDING',
    },
    200,
    cors.headers,
  );
}

async function verifyPayment(id, env, cors) {
  if (!env.SASPAY_SECRET_KEY) {
    return json({ error: 'payment_service_not_configured' }, 503, cors.headers);
  }

  const res = await fetch(`${apiBase(env)}/payments/${encodeURIComponent(id)}/verify/`, {
    headers: { Authorization: `Bearer ${env.SASPAY_SECRET_KEY}`, Accept: 'application/json' },
  });

  const data = await readSasPay(res);
  if (!res.ok) {
    return json({ error: 'saspay_error', status: res.status }, 502, cors.headers);
  }

  const payment = unwrap(data);
  const status = payment?.status ?? payment?.transaction?.status ?? 'PENDING';
  return json(
    {
      id,
      status,
      network: payment?.network ?? payment?.transaction?.network ?? null,
      msisdn: payment?.msisdn ?? payment?.customer?.msisdn ?? null,
    },
    200,
    cors.headers,
  );
}

/**
 * Webhook signé SasPay. Deux contrôles obligatoires : l'âge (< 5 min) et la
 * signature HMAC-SHA256 calculée sur le corps BRUT. Le statut de paiement
 * n'est de toute façon jamais cru sur parole : l'app revérifie via
 * `GET /payments/{id}` (voir src/lib/payments.ts).
 */
async function receiveWebhook(request, env) {
  if (!env.SASPAY_WEBHOOK_SECRET) {
    return json({ error: 'webhook_not_configured' }, 500, {});
  }

  const rawBody = await request.text();
  const signature = request.headers.get('X-Webhook-Signature') ?? '';
  const timestamp = request.headers.get('X-Webhook-Timestamp') ?? '';
  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!timestamp || !Number.isFinite(age) || age > 300) {
    return json({ error: 'stale_webhook' }, 401, {});
  }

  const expected = await hmacHex(env.SASPAY_WEBHOOK_SECRET, `${timestamp}.${rawBody}`);
  if (!safeEqual(expected, signature.toLowerCase())) {
    return json({ error: 'invalid_signature' }, 401, {});
  }

  // Signature valide : accusé de réception. Les droits d'accès sont accordés
  // par la vérification côté app après un `SUCCESS`.
  return json({ received: true }, 200, {});
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function apiBase(env) {
  return (env.SASPAY_API_BASE || SASPAY_DEFAULT_BASE).replace(/\/+$/, '');
}

/** Enveloppe SasPay : `{ data: {...} }` ou objet direct. */
function unwrap(data) {
  if (!data || typeof data !== 'object') return null;
  return data.data && typeof data.data === 'object' ? data.data : data;
}

async function readSasPay(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') ?? '';
  const configured = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  const allowed = origin === '' || [...configured, ...NATIVE_ORIGINS].includes(origin);

  const headers = {
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Idempotency-Key, Accept',
    'Access-Control-Max-Age': '86400',
  };
  if (origin) headers['Access-Control-Allow-Origin'] = origin;
  return { allowed, headers };
}

function json(payload, status, headers) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function normaliseEmail(value) {
  const email = typeof value === 'string' ? value.trim() : '';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : FALLBACK_EMAIL;
}

function normaliseName(value) {
  const name = typeof value === 'string' ? value.trim().slice(0, 120) : '';
  return name || FALLBACK_NAME;
}

/** N'accepte qu'une URL http(s) absolue : SasPay refuse le reste. */
function safeUrl(value) {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : '';
  } catch {
    return '';
  }
}

async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return [...new Uint8Array(signature)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Comparaison à temps constant. */
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
