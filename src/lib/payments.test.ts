import { describe, expect, it } from 'vitest';
import {
  buildCheckoutBody,
  buildPurchase,
  buildReturnUrl,
  normalizeStatus,
  parseCheckoutSession,
  parseVerifyResult,
  payments,
  paymentsConfigured,
  PaymentError,
  SASPAY_CURRENCY,
} from './payments';
import { SUBSCRIPTION_PRICE_FCFA, formatFcfa } from './subscription';

describe('payments — helpers purs (abonnement mensuel, §12.2)', () => {
  it('construit un corps de checkout pour le SEUL abonnement', () => {
    const body = buildCheckoutBody('https://app/#/profile?paid=1', {
      email: 'awa@example.com',
      name: 'Awa',
    });
    expect(body).toEqual({
      planId: 'abonnement',
      amount: '1199.00',
      currency: SASPAY_CURRENCY,
      interval: 'month',
      description: 'Mboka Talk — abonnement mensuel (accès complet)',
      returnUrl: 'https://app/#/profile?paid=1',
      customerEmail: 'awa@example.com',
      customerName: 'Awa',
    });
    expect(body.amount).toBe(SUBSCRIPTION_PRICE_FCFA.toFixed(2));
  });

  it('envoie des champs client vides plutôt qu’absents (SasPay les exige)', () => {
    const body = buildCheckoutBody('https://app/#/profile?paid=1');
    expect(body.customerEmail).toBe('');
    expect(body.customerName).toBe('');
  });

  it('normalise les statuts SasPay vers le domaine', () => {
    expect(normalizeStatus('SUCCESS')).toBe('success');
    expect(normalizeStatus('pending')).toBe('pending');
    expect(normalizeStatus('FAILED')).toBe('failed');
    expect(normalizeStatus('CANCELLED')).toBe('failed');
    expect(normalizeStatus(undefined)).toBe('pending');
    expect(normalizeStatus('inconnu')).toBe('pending');
  });

  it('parse une session de checkout (snake_case et camelCase)', () => {
    const a = parseCheckoutSession({
      id: 'c9a1',
      checkout_url: 'https://pay.saspay.me/checkout/x',
      status: 'PENDING',
    });
    expect(a).toEqual({
      id: 'c9a1',
      checkoutUrl: 'https://pay.saspay.me/checkout/x',
      status: 'pending',
      simulated: false,
    });
    const b = parseCheckoutSession({ data: { id: 'z', checkoutUrl: 'u', status: 'SUCCESS' } });
    expect(b.checkoutUrl).toBe('u');
    expect(b.status).toBe('success');
  });

  it('rejette une réponse de checkout sans id', () => {
    expect(() => parseCheckoutSession({ checkout_url: 'x' })).toThrow(PaymentError);
  });

  it('parse le statut d’une vérification (enveloppe `data`)', () => {
    expect(parseVerifyResult({ data: { status: 'SUCCESS' } })).toBe('success');
    expect(parseVerifyResult({ status: 'FAILED' })).toBe('failed');
  });

  it('construit une URL de retour vers le profil (HashRouter)', () => {
    expect(buildReturnUrl('http://localhost:5175/#/packs')).toBe(
      'http://localhost:5175/#/profile?paid=1',
    );
    expect(buildReturnUrl('pas une url')).toBe('#/profile?paid=1');
  });

  it('construit un reçu d’abonnement cohérent', () => {
    const p = buildPurchase({ id: 'tx1', status: 'success', network: 'mtn_bj' });
    expect(p.packId).toBe('abonnement');
    expect(p.amountFcfa).toBe(1199);
    expect(p.currency).toBe('XOF');
    expect(p.interval).toBe('month');
    expect(p.provider).toBe('saspay');
    expect(p.status).toBe('success');
    expect(p.network).toBe('mtn_bj');
    expect(p.via).toBe('checkout');
    expect(p.verifiedAt).toBeTruthy();
  });
});

describe('subscription — formatage et durée (§12.2)', () => {
  it('affiche le montant mensuel au format FCFA', () => {
    expect(SUBSCRIPTION_PRICE_FCFA).toBe(1199);
    // Intl insère une espace insécable fine (U+202F) : on normalise les
    // espaces au lieu de figer un caractère invisible dans l’assertion.
    const plain = (s: string) => s.replace(/\s+/g, ' ');
    expect(plain(formatFcfa(1199))).toBe('1 199 FCFA');
    expect(plain(formatFcfa(0))).toBe('0 FCFA');
    expect(plain(formatFcfa(1799.5))).toBe('1 799,50 FCFA');
  });
});

describe('payments — mode simulation (service non configuré)', () => {
  it('signale l’absence de service et ne prétend pas être configuré', () => {
    expect(paymentsConfigured('')).toBe(false);
    expect(paymentsConfigured('https://pay.exemple.app')).toBe(true);
    expect(payments.configured).toBe(false);
  });

  it('crée une session simulée sans URL de checkout', async () => {
    const session = await payments.createCheckout();
    expect(session.simulated).toBe(true);
    expect(session.checkoutUrl).toBe('');
    expect(session.status).toBe('pending');
    expect(session.id.startsWith('sim_abonnement_')).toBe(true);
  });

  it('confirme un paiement simulé après le délai de vérification', async () => {
    const session = await payments.createCheckout();
    const status = await payments.verify(session.id);
    expect(status).toBe('success');
  });

  it('renvoie « failed » pour un id de paiement inconnu', async () => {
    expect(await payments.verify('sim_inconnu_xyz')).toBe('failed');
  });
});
