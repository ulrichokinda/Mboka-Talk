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
import type { Pack } from '../types';

const PACK: Pack = {
  id: 'pack-voyage',
  title: 'Voyage & Entretien',
  subtitle: 'Se déplacer, voyager, décrocher un emploi',
  priceFcfa: 1500,
  color: '#c08a2e',
  lessonIds: ['l-ville'],
};

describe('payments — helpers purs (§12.2)', () => {
  it('construit un corps de checkout avec un montant décimal en chaîne', () => {
    const body = buildCheckoutBody(PACK, 'https://app/#/profile?paid=1');
    expect(body).toEqual({
      packId: 'pack-voyage',
      amount: '1500.00',
      currency: SASPAY_CURRENCY,
      description: 'Mboka Talk — pack « Voyage & Entretien »',
      returnUrl: 'https://app/#/profile?paid=1',
    });
    expect(body.currency).toBe('XOF');
  });

  it('normalise un montant à 2 décimales', () => {
    expect(buildCheckoutBody({ ...PACK, priceFcfa: 2000 }, 'x').amount).toBe('2000.00');
    expect(buildCheckoutBody({ ...PACK, priceFcfa: undefined }, 'x').amount).toBe('0.00');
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

  it('construit un reçu cohérent avec le pack', () => {
    const p = buildPurchase(PACK, { id: 'tx1', status: 'success', network: 'mtn_bj' });
    expect(p.packId).toBe('pack-voyage');
    expect(p.amountFcfa).toBe(1500);
    expect(p.currency).toBe('XOF');
    expect(p.provider).toBe('saspay');
    expect(p.status).toBe('success');
    expect(p.network).toBe('mtn_bj');
    expect(p.via).toBe('checkout');
    expect(p.verifiedAt).toBeTruthy();
  });
});

describe('payments — mode simulation (service non configuré)', () => {
  it('signale l’absence de service et ne prétend pas être configuré', () => {
    expect(paymentsConfigured('')).toBe(false);
    expect(paymentsConfigured('https://pay.exemple.app')).toBe(true);
    expect(payments.configured).toBe(false);
  });

  it('crée une session simulée sans URL de checkout', async () => {
    const session = await payments.createCheckout(PACK);
    expect(session.simulated).toBe(true);
    expect(session.checkoutUrl).toBe('');
    expect(session.status).toBe('pending');
    expect(session.id.startsWith('sim_pack-voyage_')).toBe(true);
  });

  it('confirme un paiement simulé après le délai de vérification', async () => {
    const session = await payments.createCheckout(PACK);
    const status = await payments.verify(session.id);
    expect(status).toBe('success');
  });

  it('renvoie « failed » pour un id de paiement inconnu', async () => {
    expect(await payments.verify('sim_inconnu_xyz')).toBe('failed');
  });
});
