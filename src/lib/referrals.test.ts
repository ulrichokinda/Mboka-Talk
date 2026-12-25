import { describe, expect, it } from 'vitest';
import {
  canEnterReferralCode,
  duelMessage,
  generateReferralCode,
  isValidReferralCode,
  normalizeReferralCode,
  referralMessage,
  REFERRAL_PACK_ID,
  sponsorRewardDue,
  whatsappShareUrl,
} from './referrals';

describe('parrainage WhatsApp (fiche §7.3)', () => {
  it('generateReferralCode : 6 chars de l’alphabet sans ambiguïté', () => {
    for (let i = 0; i < 50; i++) {
      const code = generateReferralCode();
      expect(code).toMatch(/^[2-9A-HJKMNP-Z]{6}$/);
    }
    // Déterministe avec un random injecté (testable).
    expect(generateReferralCode(() => 0)).toBe('222222');
    expect(generateReferralCode(() => 0.999)).toBe('ZZZZZZ');
  });

  it('validation et normalisation des codes saisis', () => {
    expect(isValidReferralCode('k7m2xa')).toBe(true);
    expect(isValidReferralCode(' K7M2XA ')).toBe(true);
    expect(isValidReferralCode('K7M2X')).toBe(false); // 5 chars
    expect(isValidReferralCode('K7M2XA0')).toBe(false); // 7 chars
    expect(isValidReferralCode('O1LIAA')).toBe(false); // caractères ambigus exclus
    expect(normalizeReferralCode(' k7 m2xa ')).toBe('K7M2XA');
  });

  it('le message et l’URL WhatsApp sont bien formés', () => {
    const msg = referralMessage('https://mboka.example');
    expect(msg).toContain('Mboka Talk');
    expect(msg).toContain('https://mboka.example');
    expect(whatsappShareUrl(msg)).toMatch(/^https:\/\/wa\.me\/\?text=/);
    expect(decodeURIComponent(whatsappShareUrl(msg))).toContain(msg);
  });

  it('canEnterReferralCode : 1re leçon faite, code perso généré, jamais utilisé', () => {
    expect(
      canEnterReferralCode({ completedLessons: {}, referralCode: 'K7M2XA' }),
    ).toBe(false);
    expect(canEnterReferralCode({ completedLessons: {} })).toBe(false);
    expect(
      canEnterReferralCode({ completedLessons: { 'l-1': 'x' }, referralCode: 'K7M2XA' }),
    ).toBe(true);
    expect(
      canEnterReferralCode({
        completedLessons: { 'l-1': 'x' },
        referralCode: 'K7M2XA',
        referralUsed: 'AB2345',
      }),
    ).toBe(false);
  });

  it('sponsorRewardDue : seulement après 48 h, une seule fois', () => {
    const shared = Date.now() - 47 * 60 * 60 * 1000;
    const shared2 = Date.now() - 49 * 60 * 60 * 1000;
    expect(sponsorRewardDue({ referralSharedAt: new Date(shared).toISOString() })).toBe(false);
    expect(sponsorRewardDue({ referralSharedAt: new Date(shared2).toISOString() })).toBe(true);
    expect(
      sponsorRewardDue({
        referralSharedAt: new Date(shared2).toISOString(),
        referralRewarded: new Date().toISOString(),
      }),
    ).toBe(false);
    expect(sponsorRewardDue({})).toBe(false);
    // Date invalide → pas de récompense.
    expect(sponsorRewardDue({ referralSharedAt: 'not-a-date' })).toBe(false);
  });

  it('duelMessage : le score, le défi et le lien de l’appli', () => {
    const msg = duelMessage(8, 10, 'https://mboka.example');
    expect(msg).toContain('8/10');
    expect(msg).toContain('concours');
    expect(msg).toContain('https://mboka.example');
    // Score borné même si une donnée aberrante arrive.
    expect(duelMessage(99, 10, 'x')).toContain('10/10');
    expect(duelMessage(-3, 10, 'x')).toContain('0/10');
  });

  it('le pack de récompense est celui du catalogue (Voyage & Entretien)', () => {
    expect(REFERRAL_PACK_ID).toBe('pack-voyage');
  });
});
