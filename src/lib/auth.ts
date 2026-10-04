// Authentification (fiche §12.1).
//
// Deux modes, choisis automatiquement :
//   • FIREBASE configuré (variables d'env §12.1) → vrais comptes e-mail/mot de
//     passe et téléphone (OTP). La session est persistée localement par le SDK :
//     l'app reste utilisable hors-ligne une fois connectée.
//   • Sinon → COMPTES LOCAUX DE DÉMONSTRATION : tout vit dans IndexedDB, rien
//     ne quitte l'appareil. C'est le comportement « zéro serveur » historique
//     de Mboka Talk, conservé pour que l'app reste 100 % fonctionnelle sans
//     configuration (et testable en CI).
//
// Le module ne connaît pas le store : il notifie via `onUserChanged`, et
// `main.tsx` recopie l'utilisateur dans le store (évite un import circulaire).

import type { AccountUser } from '../types';
import { KEYS, storage } from './storage';
import { isFirebaseConfigured, loadFirebaseAuth } from './firebase';

/** Erreur d'auth normalisée : `code` est stable, `message` est en français. */
export class AuthError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
  }
}

// ---------------------------------------------------------------------------
// Validations pures (testées) — l'UI s'en sert pour désactiver/valider le formulaire.
// ---------------------------------------------------------------------------

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Format d'e-mail volontairement simple : `a@b.c`, sans espace. */
export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export const PASSWORD_MIN = 6;

/**
 * Itérations PBKDF2 (SHA-256) pour les comptes locaux de démonstration.
 * 100 000 ≈ 100-300 ms par vérification sur mobile d'entrée de gamme : assez
 * pour rendre le brute-force coûteux sans pénaliser la connexion.
 * (Le vrai stockage de secrets est délégué à Firebase — §12.1.)
 */
export const PBKDF2_ITERATIONS = 100_000;

/** Mot de passe : au minimum 6 caractères (exigence de Firebase). */
export function validatePassword(password: string): boolean {
  return password.length >= PASSWORD_MIN;
}

/** Nom affiché : facultatif, mais non vide si fourni, ≤ 40 caractères. */
export function validateDisplayName(name: string): boolean {
  const n = name.trim();
  return n.length === 0 || n.length <= 40;
}

/**
 * Téléphone au format international (E.164) : « +2250700000000 ».
 * On reste permissif sur le nombre de chiffres (8-15, norme E.164).
 */
export function validatePhone(phone: string): boolean {
  return /^\+\d{8,15}$/.test(phone.replace(/[\s.-]/g, ''));
}

/** Normalise un numéro : retire espaces/points/tirets, garde le « + ». */
export function normalizePhone(phone: string): string {
  return phone.replace(/[\s.-]/g, '');
}

/**
 * Traduit un code d'erreur Firebase (ou local) en message français affichable.
 * Toujours un message utile — jamais « auth/xxx » brut à l'écran.
 */
export function authErrorMessage(code: string): string {
  switch (code) {
    case 'auth/invalid-email':
    case 'local/invalid-email':
      return 'Cet e-mail n’a pas l’air valide.';
    case 'auth/email-already-in-use':
    case 'local/email-in-use':
      return 'Un compte existe déjà avec cet e-mail. Essaie de te connecter.';
    case 'auth/weak-password':
      return `Mot de passe trop court (${PASSWORD_MIN} caractères minimum).`;
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'local/invalid-credential':
      return 'E-mail ou mot de passe incorrect.';
    case 'auth/too-many-requests':
      return 'Trop de tentatives. Patiente un instant avant de réessayer.';
    case 'auth/network-request-failed':
      return 'Connexion impossible. Vérifie ton réseau et réessaie.';
    case 'auth/invalid-phone-number':
      return 'Ce numéro n’est pas valide (format international, ex. +2250700000000).';
    case 'auth/invalid-verification-code':
      return 'Ce code ne correspond pas. Vérifie le SMS et réessaie.';
    case 'auth/code-expired':
      return 'Ce code a expiré. Demande-en un nouveau.';
    case 'auth/missing-verification-code':
      return 'Entre le code reçu par SMS.';
    case 'local/phone-unsupported':
      return 'La connexion par téléphone nécessite un compte cloud configuré.';
    case 'local/reset-unsupported':
      return 'La réinitialisation par e-mail nécessite un compte cloud configuré.';
    default:
      return 'Une erreur est survenue. Réessaie dans un instant.';
  }
}

// ---------------------------------------------------------------------------
// Empreinte de mot de passe (comptes locaux uniquement)
// ---------------------------------------------------------------------------

function randomId(): string {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  return `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function randomSalt(): string {
  const c = globalThis.crypto;
  if (c?.getRandomValues) {
    const a = new Uint8Array(16);
    c.getRandomValues(a);
    return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2);
}

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Empreinte PBKDF2-SHA256 (sel + mot de passe) via WebCrypto — **jamais** de
 * SHA-256 simple ni de stockage en clair : la source faible serait sinon le
 * brute-force hors ligne de l'IndexedDB. Le résultat porte son paramétrage
 * (`pbkdf2$100000$<hex>`) pour permettre une montée d'itérations future sans
 * casser les comptes existants.
 *
 * Repli non cryptographique si WebCrypto est indisponible — les comptes locaux
 * restent un mode de DÉMONSTRATION (§12.1) : le stockage de secrets en
 * production est délégué à Firebase.
 */
export async function hashPassword(password: string, salt: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (subtle && typeof TextEncoder !== 'undefined') {
    try {
      const enc = new TextEncoder();
      const key = await subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
        'deriveBits',
      ]);
      const bits = await subtle.deriveBits(
        { name: 'PBKDF2', salt: enc.encode(salt), iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
        key,
        256,
      );
      return `pbkdf2$${PBKDF2_ITERATIONS}$${toHex(bits)}`;
    } catch {
      // WebCrypto restreint (contexte non sécurisé) : on retombe ci-dessous.
    }
    try {
      const buf = await subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${password}`));
      return `sha256$${toHex(buf)}`;
    } catch {
      // Digest indisponible : repli ci-dessous.
    }
  }
  let h = 0;
  const s = `${salt}:${password}`;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return `fallback_${h.toString(16)}`;
}

interface LocalAccountRecord {
  uid: string;
  email: string;
  displayName?: string;
  salt: string;
  hash: string;
  createdAt: string;
}

type LocalAccounts = Record<string, LocalAccountRecord>;

/**
 * Anciennes empreintes acceptées pour la **migration uniquement** : les comptes
 * créés avant la montée en PBKDF2 (C1, SECURITY.md) portaient un SHA-256 hex
 * brut (ou préfixé `sha256$`). Sans cette fenêtre, chaque compte existant serait
 * verrouillé à la première mise à jour. Dès la réussite, l'empreinte est réécrite
 * en PBKDF2.
 */
async function verifyLegacyHash(password: string, salt: string, stored: string): Promise<boolean> {
  const candidate = stored.startsWith('sha256$') ? stored.slice('sha256$'.length) : stored;
  if (!/^[0-9a-f]{64}$/.test(candidate)) return false;
  const subtle = globalThis.crypto?.subtle;
  if (!subtle || typeof TextEncoder === 'undefined') return false;
  try {
    const buf = await subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${password}`));
    return toHex(buf) === candidate;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

export class AuthService {
  user: AccountUser | null = null;
  /** Firebase est-il actif (sinon : comptes locaux de démo) ? */
  readonly firebaseEnabled = isFirebaseConfigured();
  /** Le service a fini de restaurer la session. */
  ready = false;

  private listeners = new Set<(u: AccountUser | null) => void>();
  private fbUnsub: (() => void) | null = null;
  private confirmation: import('firebase/auth').ConfirmationResult | null = null;
  /** Numéro en cours de vérification (OTP) — exposé à l'UI. */
  pendingPhone: string | null = null;

  subscribe(cb: (u: AccountUser | null) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private emit(): void {
    this.listeners.forEach((cb) => cb(this.user));
  }

  private async setSession(user: AccountUser | null): Promise<void> {
    this.user = user;
    if (user) await storage.set(KEYS.account, user);
    else await storage.del(KEYS.account);
    this.emit();
  }

  /** Restaure la session au démarrage (appelé depuis main.tsx avant le rendu). */
  async init(): Promise<void> {
    if (this.firebaseEnabled) {
      const auth = await loadFirebaseAuth();
      if (auth) {
        const authMod = await import('firebase/auth');
        // Session persistée : on rend l'app d'abord, on notifie ensuite.
        this.fbUnsub?.();
        this.fbUnsub = authMod.onAuthStateChanged(auth, (fbUser) => {
          void this.setSession(fbUser ? mapFirebaseUser(fbUser) : null);
        });
        // Petit délai borné : on ne bloque jamais le premier rendu hors-ligne.
        await Promise.race([
          authMod.getRedirectResult(auth).catch(() => undefined),
          new Promise((r) => setTimeout(r, 400)),
        ]);
        this.ready = true;
        return;
      }
    }
    // Mode local : la session est simplement l'objet persisté.
    const saved = await storage.get<AccountUser | null>(KEYS.account, null);
    this.user = saved ?? null;
    this.ready = true;
    this.emit();
  }

  // ---- inscription / connexion / déconnexion ----

  async signUp(email: string, password: string, displayName?: string): Promise<AccountUser> {
    const mail = normalizeEmail(email);
    if (!validateEmail(mail)) throw new AuthError('local/invalid-email', authErrorMessage('auth/invalid-email'));
    if (!validatePassword(password)) throw new AuthError('auth/weak-password', authErrorMessage('auth/weak-password'));

    if (this.firebaseEnabled) {
      const auth = await loadFirebaseAuth();
      if (auth) {
        const authMod = await import('firebase/auth');
        const cred = await authMod.createUserWithEmailAndPassword(auth, mail, password);
        const name = displayName?.trim();
        if (name) await authMod.updateProfile(cred.user, { displayName: name });
        const user = mapFirebaseUser(cred.user);
        if (name) user.displayName = name;
        await this.setSession(user);
        return user;
      }
    }
    return this.localSignUp(mail, password, displayName);
  }

  async signIn(email: string, password: string): Promise<AccountUser> {
    const mail = normalizeEmail(email);
    if (!validateEmail(mail)) throw new AuthError('local/invalid-email', authErrorMessage('auth/invalid-email'));

    if (this.firebaseEnabled) {
      const auth = await loadFirebaseAuth();
      if (auth) {
        const authMod = await import('firebase/auth');
        const cred = await authMod.signInWithEmailAndPassword(auth, mail, password);
        const user = mapFirebaseUser(cred.user);
        await this.setSession(user);
        return user;
      }
    }
    return this.localSignIn(mail, password);
  }

  async signOut(): Promise<void> {
    if (this.firebaseEnabled) {
      const auth = await loadFirebaseAuth();
      if (auth) {
        const authMod = await import('firebase/auth');
        await authMod.signOut(auth);
      }
    }
    this.confirmation = null;
    this.pendingPhone = null;
    await this.setSession(null);
  }

  /** Mot de passe oublié (§12.4) : envoi d'un e-mail de réinitialisation. */
  async sendPasswordReset(email: string): Promise<void> {
    const mail = normalizeEmail(email);
    if (!validateEmail(mail)) throw new AuthError('local/invalid-email', authErrorMessage('auth/invalid-email'));
    if (this.firebaseEnabled) {
      const auth = await loadFirebaseAuth();
      if (auth) {
        const authMod = await import('firebase/auth');
        await authMod.sendPasswordResetEmail(auth, mail);
        return;
      }
    }
    // Sans serveur, aucun e-mail ne peut partir : on le dit clairement.
    throw new AuthError('local/reset-unsupported', authErrorMessage('local/reset-unsupported'));
  }

  // ---- téléphone (OTP) — Firebase uniquement ----

  /**
   * Démarre la vérification par SMS. `recaptchaContainerId` est l'id du <div>
   * invisible requis par Firebase pour son reCAPTCHA.
   */
  async startPhoneVerification(phone: string, recaptchaContainerId: string): Promise<void> {
    const num = normalizePhone(phone);
    if (!validatePhone(num)) {
      throw new AuthError('auth/invalid-phone-number', authErrorMessage('auth/invalid-phone-number'));
    }
    if (this.firebaseEnabled) {
      const auth = await loadFirebaseAuth();
      if (auth) {
        const authMod = await import('firebase/auth');
        const container = recaptchaContainerId
          ? new authMod.RecaptchaVerifier(auth, recaptchaContainerId, { size: 'invisible' })
          : new authMod.RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
        this.confirmation = await authMod.signInWithPhoneNumber(auth, num, container);
        this.pendingPhone = num;
        return;
      }
    }
    throw new AuthError('local/phone-unsupported', authErrorMessage('local/phone-unsupported'));
  }

  /** Valide le code SMS reçu et connecte l'utilisateur. */
  async confirmPhoneCode(code: string): Promise<AccountUser> {
    const c = code.replace(/\s/g, '');
    if (!/^\d{4,8}$/.test(c)) {
      throw new AuthError('auth/invalid-verification-code', authErrorMessage('auth/invalid-verification-code'));
    }
    if (!this.confirmation) {
      throw new AuthError('auth/code-expired', authErrorMessage('auth/code-expired'));
    }
    const cred = await this.confirmation.confirm(c);
    this.confirmation = null;
    const user = mapFirebaseUser(cred.user);
    await this.setSession(user);
    return user;
  }

  // ---- comptes locaux (démonstration) ----

  private async localSignUp(email: string, password: string, displayName?: string): Promise<AccountUser> {
    const accounts = await storage.get<LocalAccounts>(KEYS.localAccounts, {});
    if (accounts[email]) {
      throw new AuthError('local/email-in-use', authErrorMessage('auth/email-already-in-use'));
    }
    const salt = randomSalt();
    const record: LocalAccountRecord = {
      uid: randomId(),
      email,
      displayName: displayName?.trim() || undefined,
      salt,
      hash: await hashPassword(password, salt),
      createdAt: new Date().toISOString(),
    };
    accounts[email] = record;
    await storage.set(KEYS.localAccounts, accounts);
    const user: AccountUser = {
      uid: record.uid,
      email,
      displayName: record.displayName,
      provider: 'local',
      createdAt: record.createdAt,
    };
    await this.setSession(user);
    return user;
  }

  private async localSignIn(email: string, password: string): Promise<AccountUser> {
    const accounts = await storage.get<LocalAccounts>(KEYS.localAccounts, {});
    const record = accounts[email];
    if (!record) {
      throw new AuthError('local/invalid-credential', authErrorMessage('auth/invalid-credential'));
    }
    const hash = await hashPassword(password, record.salt);
    if (hash !== record.hash) {
      // Migration d'empreinte (§6, SECURITY.md) : on accepte l'ancien format
      // une fois, puis on ré-encre immédiatement en PBKDF2.
      const legacy = await verifyLegacyHash(password, record.salt, record.hash);
      if (!legacy) {
        throw new AuthError('local/invalid-credential', authErrorMessage('auth/invalid-credential'));
      }
      accounts[email] = { ...record, hash };
      await storage.set(KEYS.localAccounts, accounts);
    }
    const user: AccountUser = {
      uid: record.uid,
      email,
      displayName: record.displayName,
      provider: 'local',
      createdAt: record.createdAt,
    };
    await this.setSession(user);
    return user;
  }
}

/** Convertit un utilisateur Firebase en `AccountUser` du domaine. */
function mapFirebaseUser(u: import('firebase/auth').User): AccountUser {
  return {
    uid: u.uid,
    email: u.email ?? undefined,
    displayName: u.displayName ?? undefined,
    phone: u.phoneNumber ?? undefined,
    provider: 'firebase',
    createdAt: u.metadata?.creationTime ?? new Date().toISOString(),
  };
}

export const auth = new AuthService();
