import { beforeEach, describe, expect, it } from 'vitest';
import type { AccountUser } from '../types';

// Environnement Node : même shim que store.test.ts — localStorage en mémoire,
// pas d'IndexedDB. Sans configuration Firebase, l'auth bascule sur les comptes
// locaux de démonstration (fiche §12.1).
class MemoryLocalStorage {
  private m = new Map<string, string>();
  getItem(key: string): string | null {
    return this.m.has(key) ? this.m.get(key)! : null;
  }
  setItem(key: string, value: string): void {
    this.m.set(key, value);
  }
  removeItem(key: string): void {
    this.m.delete(key);
  }
  clear(): void {
    this.m.clear();
  }
}

const memory = new MemoryLocalStorage();
Object.defineProperty(globalThis, 'localStorage', {
  value: memory,
  configurable: true,
  writable: true,
});
Object.defineProperty(globalThis, 'indexedDB', {
  value: undefined,
  configurable: true,
  writable: true,
});

const {
  auth,
  AuthError,
  authErrorMessage,
  hashPassword,
  normalizeEmail,
  normalizePhone,
  validateDisplayName,
  validateEmail,
  validatePassword,
  validatePhone,
  PASSWORD_MIN,
} = await import('./auth');

beforeEach(() => {
  memory.clear();
  auth.user = null;
});

describe('auth — validations (§12.1)', () => {
  it('valide les e-mails', () => {
    expect(validateEmail('a@b.co')).toBe(true);
    expect(validateEmail('  toi@exemple.com ')).toBe(true);
    expect(validateEmail('pas-un-email')).toBe(false);
    expect(validateEmail('a@b')).toBe(false);
    expect(validateEmail('a b@c.d')).toBe(false);
  });

  it(`exige ${PASSWORD_MIN} caractères de mot de passe`, () => {
    expect(validatePassword('12345')).toBe(false);
    expect(validatePassword('123456')).toBe(true);
  });

  it('valide un nom facultatif mais borné', () => {
    expect(validateDisplayName('')).toBe(true);
    expect(validateDisplayName('Awa')).toBe(true);
    expect(validateDisplayName('x'.repeat(41))).toBe(false);
  });

  it('valide un téléphone au format international', () => {
    expect(validatePhone('+2250700000000')).toBe(true);
    expect(validatePhone('+225 07 00 00 00 00')).toBe(true);
    expect(validatePhone('0700000000')).toBe(false);
    expect(validatePhone('+123')).toBe(false);
  });

  it('normalise e-mail et téléphone', () => {
    expect(normalizeEmail('  Toi@Exemple.COM ')).toBe('toi@exemple.com');
    expect(normalizePhone('+225 07.00-00')).toBe('+225070000');
  });

  it('traduit les codes d’erreur en français, sans jamais laisser fuiter le code brut', () => {
    expect(authErrorMessage('auth/invalid-credential')).toMatch(/incorrect/i);
    expect(authErrorMessage('auth/email-already-in-use')).toMatch(/existe déjà/i);
    expect(authErrorMessage('auth/too-many-requests')).toMatch(/tentatives/i);
    expect(authErrorMessage('code-inconnu-xyz')).not.toMatch(/auth\//);
    expect(authErrorMessage('code-inconnu-xyz')).toMatch(/erreur/i);
  });
});

describe('auth — empreinte de mot de passe', () => {
  it('est déterministe pour un même sel et change avec le sel', async () => {
    const a = await hashPassword('secret123', 'sel1');
    const b = await hashPassword('secret123', 'sel1');
    const c = await hashPassword('secret123', 'sel2');
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).not.toContain('secret123');
  });
});

describe('auth — comptes locaux de démonstration (Firebase non configuré)', () => {
  it('n’active pas Firebase par défaut en test', () => {
    expect(auth.firebaseEnabled).toBe(false);
  });

  it('inscrit puis reconnecte avec le bon mot de passe', async () => {
    const created = await auth.signUp('Awa@Exemple.com', 'secret123', 'Awa');
    expect(created.provider).toBe('local');
    expect(created.email).toBe('awa@exemple.com');
    expect(created.displayName).toBe('Awa');
    expect(created.uid).toBeTruthy();
    expect(auth.user?.uid).toBe(created.uid);

    await auth.signOut();
    expect(auth.user).toBeNull();

    const again = await auth.signIn('awa@exemple.com', 'secret123');
    expect(again.uid).toBe(created.uid);
  });

  it('refuse un mot de passe incorrect avec un code normalisé', async () => {
    await auth.signUp('awa@exemple.com', 'secret123');
    await auth.signOut();
    await expect(auth.signIn('awa@exemple.com', 'mauvais')).rejects.toMatchObject({
      code: 'local/invalid-credential',
    });
  });

  it('refuse un e-mail déjà utilisé', async () => {
    await auth.signUp('awa@exemple.com', 'secret123');
    await expect(auth.signUp('AWA@exemple.com', 'autre123')).rejects.toMatchObject({
      code: 'local/email-in-use',
    });
  });

  it('refuse un e-mail invalide à l’inscription', async () => {
    await expect(auth.signUp('pas-un-email', 'secret123')).rejects.toBeInstanceOf(AuthError);
  });

  it('refuse un mot de passe trop court', async () => {
    await expect(auth.signUp('a@b.co', '123')).rejects.toMatchObject({
      code: 'auth/weak-password',
    });
  });

  it('explique que reset et téléphone nécessitent un compte cloud', async () => {
    await expect(auth.sendPasswordReset('a@b.co')).rejects.toMatchObject({
      code: 'local/reset-unsupported',
    });
    await expect(auth.startPhoneVerification('+2250700000000', 'rc')).rejects.toMatchObject({
      code: 'local/phone-unsupported',
    });
  });

  it('restaure la session persistée à l’init', async () => {
    const created = await auth.signUp('a@b.co', 'secret123');
    auth.user = null;
    await auth.init();
    // Relecture via un local typé : évite le rétrécissement de type après `= null`.
    const restored = auth.user as AccountUser | null;
    expect(restored?.uid).toBe(created.uid);
  });
});
