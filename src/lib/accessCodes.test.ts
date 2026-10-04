import { describe, expect, it } from 'vitest';
import {
  ACCESS_CODES,
  formatAccessCode,
  normalizeAccessCode,
  resolveAccessCode,
} from './accessCodes';

describe('accessCodes — codes d’accès hors-ligne (§12.5)', () => {
  it('normalise la saisie (casse et séparateurs)', () => {
    expect(normalizeAccessCode(' mboka-voyage-2026 ')).toBe('MBOKAVOYAGE2026');
    expect(normalizeAccessCode('Mboka.Voyage.2026')).toBe('MBOKAVOYAGE2026');
  });

  it('formate un code lisible par blocs de 5', () => {
    expect(formatAccessCode('MBOKAVOYAGE2026')).toBe('MBOKA-VOYAG-E2026');
  });

  it('résout un code réel vers son pack, quel que soit le formatage', () => {
    expect(resolveAccessCode('MBOKA-VOYAGE-2026')).toEqual({
      status: 'ok',
      packId: 'pack-voyage',
    });
    expect(resolveAccessCode('mbokachauffeur2026')).toEqual({
      status: 'ok',
      packId: 'pro-chauffeur',
    });
  });

  it('rejette un code inconnu', () => {
    expect(resolveAccessCode('MBOKA-INEXISTANT')).toEqual({ status: 'invalid' });
  });

  it('signale une saisie trop courte', () => {
    expect(resolveAccessCode('abc')).toEqual({ status: 'empty' });
    expect(resolveAccessCode('')).toEqual({ status: 'empty' });
  });

  it('accepte une table injectée (V2 serveur)', () => {
    // Code absent de la table injectée (assez long pour ne pas être « vide »).
    expect(resolveAccessCode('AUTRECODE', { ESSAI2026: 'pack-voyage' })).toEqual({
      status: 'invalid',
    });
    expect(resolveAccessCode('ESSAI2026', { ESSAI2026: 'pack-voyage' })).toEqual({
      status: 'ok',
      packId: 'pack-voyage',
    });
  });

  it('contient des codes de lancement valides', () => {
    for (const [code, packId] of Object.entries(ACCESS_CODES)) {
      expect(code).toBe(normalizeAccessCode(code));
      expect(packId).toMatch(/^pack-|^pro-/);
    }
  });
});
