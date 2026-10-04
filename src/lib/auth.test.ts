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

const { KEYS, storage } = await import('./storage');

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

describe('auth — empreinte de mot de passe (PBKDF2)', () => {
  it('utilise PBKDF2 avec 100 000 itérations et jamais de SHA-256 simple', async () => {
    const hash = await hashPassword('secret123', 'sel1');
    expect(hash).toMatch(/^pbkdf2\$100000\$[0-9a-f]{64}$/);
    // La source ne doit pas être en clair dans l'empreinte.
    expect(hash).not.toContain('secret123');
  });

  it('est déterministe pour un même sel et change avec le sel', async () => {
    const a = await hashPassword('secret123', 'sel1');
    const b = await hashPassword('secret123', 'sel1');
    const c = await hashPassword('secret123', 'sel2');
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).not.toContain('secret123');
  });

  it('deux mots de passe différents donnent deux empreintes distinctes', async () => {
    expect(await hashPassword('secret123', 'sel1')).not.toBe(
      await hashPassword('secret124', 'sel1'),
    );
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

  it('migre une ancienne empreinte SHA-256 sans verrouiller le compte (§6 SECURITY)', async () => {
    const salt = 'ancien-sel';
    const digest = await globalThis.crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(`${salt}:ancien123`),
    );
    const legacy = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
    await storage.set(KEYS.localAccounts, {
      'old@ex.com': {
        uid: 'u-old',
        email: 'old@ex.com',
        salt,
        hash: legacy,
        createdAt: new Date().toISOString(),
      },
    });

    // L’ancien compte peut se reconnecter…
    const user = await auth.signIn('old@ex.com', 'ancien123');
    expect(user.uid).toBe('u-old');

    // …et son empreinte est réécrite en PBKDF2 (migration en une passe).
    const saved = (await storage.get<Record<string, { hash: string }>>(KEYS.localAccounts, {}));
    expect(saved['old@ex.com'].hash).toMatch(/^pbkdf2\$100000\$/);
  });

  it('n’accepte pas l’ancien format comme passe-partout : mauvais mot de passe refusé', async () => {
    const salt = 'ancien-sel';
    const digest = await globalThis.crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(`${salt}:ancien123`),
    );
    const legacy = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
    await storage.set(KEYS.localAccounts, {
      'old@ex.com': { uid: 'u-old', email: 'old@ex.com', salt, hash: legacy, createdAt: new Date().toISOString() },
    });
    await expect(auth.signIn('old@ex.com', 'mauvais')).rejects.toMatchObject({
      code: 'local/invalid-credential',
    });
    const saved = (await storage.get<Record<string, { hash: string }>>(KEYS.localAccounts, {}));
    expect(saved['old@ex.com'].hash).toBe(legacy); // pas de réécriture sur échec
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
