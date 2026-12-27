import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from '../../server/worker.js';

const ENV = {
  SASPAY_SECRET_KEY: 'sk_test_secret',
  SASPAY_WEBHOOK_SECRET: 'whsec_test',
  SASPAY_API_BASE: 'https://sandbox-api.saspay.me/api/v1',
  ALLOWED_ORIGINS: 'https://app.mbokatalk.app',
};

function call(path: string, init: RequestInit = {}, env: Record<string, string | undefined> = ENV) {
  return worker.fetch(
    new Request(`https://pay.mbokatalk.app${path}`, {
      ...init,
      headers: { Origin: 'https://app.mbokatalk.app', ...(init.headers ?? {}) },
    }),
    env,
  );
}

async function sign(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('worker paiement — contrat SasPay (mode réel)', () => {
  it('refuse une origine inconnue', async () => {
    const res = await worker.fetch(
      new Request('https://pay.mbokatalk.app/health', { headers: { Origin: 'https://evil.example' } }),
      ENV,
    );
    expect(res.status).toBe(403);
  });

  it('répond au health avec l’état de configuration', async () => {
    const res = await call('/health');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, configured: true });
  });

  it('crée un checkout au prix serveur (jamais le montant du client) et transmet l’idempotence', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { id: 'pay_123', checkout_url: 'https://pay.saspay.me/x', status: 'PENDING' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const res = await call('/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem-abc' },
      body: JSON.stringify({ planId: 'abonnement', amount: '1.00', currency: 'XOF', returnUrl: 'https://app.mbokatalk.app/#/profile?paid=1' }),
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      id: 'pay_123',
      checkout_url: 'https://pay.saspay.me/x',
      status: 'PENDING',
    });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://sandbox-api.saspay.me/api/v1/checkout-sessions/');
    expect(init.headers.Authorization).toBe('Bearer sk_test_secret');
    expect(init.headers['Idempotency-Key']).toBe('idem-abc');
    const sent = JSON.parse(init.body);
    expect(sent.amount).toBe('1199.00');
    expect(sent.currency).toBe('XOF');
    expect(sent.customer_email).toContain('@');
  });

  it('refuse un plan inconnu et ne contacte pas SasPay', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const res = await call('/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planId: 'pack-gratuit' }),
    });
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('vérifie un paiement auprès de SasPay et renvoie son statut réel', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 'pay_123', status: 'SUCCESS', network: 'mtn', msisdn: '06...' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const res = await call('/payments/pay_123');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      id: 'pay_123',
      status: 'SUCCESS',
      network: 'mtn',
      msisdn: '06...',
    });
    expect(fetchMock.mock.calls[0][0]).toBe('https://sandbox-api.saspay.me/api/v1/payments/pay_123/verify/');
  });

  it('refuse le webhook sans configuration ou avec une signature invalide', async () => {
    const resNoSecret = await call('/webhooks/saspay', { method: 'POST', body: '{}' }, { ...ENV, SASPAY_WEBHOOK_SECRET: '' });
    expect(resNoSecret.status).toBe(500);

    const now = String(Math.floor(Date.now() / 1000));
    const raw = '{"event":"transaction.success"}';
    const bad = await call('/webhooks/saspay', {
      method: 'POST',
      headers: { 'X-Webhook-Signature': 'deadbeef', 'X-Webhook-Timestamp': now },
      body: raw,
    });
    expect(bad.status).toBe(401);
  });

  it('accepte un webhook signé et récent, refuse un webhook périmé', async () => {
    const raw = '{"event":"transaction.success"}';
    const now = Math.floor(Date.now() / 1000);
    const freshSig = await sign(ENV.SASPAY_WEBHOOK_SECRET, `${now}.${raw}`);
    const ok = await call('/webhooks/saspay', {
      method: 'POST',
      headers: { 'X-Webhook-Signature': freshSig, 'X-Webhook-Timestamp': String(now) },
      body: raw,
    });
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ received: true });

    const old = now - 600;
    const oldSig = await sign(ENV.SASPAY_WEBHOOK_SECRET, `${old}.${raw}`);
    const stale = await call('/webhooks/saspay', {
      method: 'POST',
      headers: { 'X-Webhook-Signature': oldSig, 'X-Webhook-Timestamp': String(old) },
      body: raw,
    });
    expect(stale.status).toBe(401);
  });
});
