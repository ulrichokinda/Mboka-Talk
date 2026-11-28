import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Mail, MessageSquare, User, UserPlus } from 'lucide-react';
import { auth, authErrorMessage, validateEmail, validatePassword, PASSWORD_MIN } from '../lib/auth';
import { store, useMboka } from '../lib/store';

type Mode = 'signin' | 'signup' | 'reset' | 'otp';

/**
 * Écran de connexion / inscription (fiche §12.1).
 * Quatre modes : connexion, inscription, mot de passe oublié, code SMS (OTP).
 * Si Firebase n'est pas configuré, l'app le dit clairement et bascule sur des
 * comptes locaux de démonstration — jamais d'écran bloqué.
 */
export default function AuthPage() {
  useMboka();
  const navigate = useNavigate();
  const location = useLocation();
  // Où revenir après connexion (route protégée qui a redirigé ici).
  const from = (location.state as { from?: string } | null)?.from ?? '/profile';

  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const emailOk = validateEmail(email);
  const passwordOk = validatePassword(password);

  async function run(fn: () => Promise<unknown>, successMsg?: string): Promise<void> {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await fn();
      if (successMsg) {
        setNotice(successMsg);
      } else {
        navigate(from, { replace: true });
      }
    } catch (e) {
      const code = (e as { code?: string })?.code ?? 'unknown';
      setError(authErrorMessage(code));
    } finally {
      setBusy(false);
    }
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'signin') {
      void run(() => auth.signIn(email, password));
    } else if (mode === 'signup') {
      void run(() => auth.signUp(email, password, name));
    } else if (mode === 'reset') {
      void run(
        () => auth.sendPasswordReset(email),
        'Si un compte existe pour cet e-mail, un lien de réinitialisation vient de partir.',
      );
    } else {
      void run(() => auth.confirmPhoneCode(code));
    }
  };

  return (
    <div className="space-y-5 p-4 pt-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm font-semibold text-stone-500 hover:text-stone-700"
      >
        <ArrowLeft size={16} /> Retour
      </button>

      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">
          {mode === 'signup'
            ? 'Créer un compte'
            : mode === 'reset'
              ? 'Mot de passe oublié'
              : mode === 'otp'
                ? 'Connexion par SMS'
                : 'Se connecter'}
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Ton compte garde tes packs et tes achats. La progression reste sur ton téléphone.
        </p>
      </div>

      {!auth.firebaseEnabled && (
        <div className="card !p-3 bg-amber-950/70 !ring-amber-800/70">
          <p className="text-xs text-amber-300">
            <span className="font-semibold">Mode démonstration local.</span> Aucun serveur n’est
            configuré : le compte est créé uniquement sur cet appareil (rien n’est envoyé sur
            internet). Pour de vrais comptes, renseigne les variables Firebase (voir `.env.example`).
          </p>
        </div>
      )}

      {mode === 'otp' && otpSent && (
        <div className="card !p-3 bg-brand-50/60 !ring-brand-200">
          <p className="text-xs text-brand-900">
            Un code à 6 chiffres a été envoyé au <span className="font-semibold">{phone}</span>.
          </p>
        </div>
      )}

      <form onSubmit={submit} className="card space-y-3">
        {mode === 'signup' && (
          <label className="block">
            <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-600">
              <User size={14} /> Ton nom (facultatif)
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex. Awa"
              autoComplete="name"
              className="w-full rounded-xl border-2 border-sand-200 bg-sand-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
            />
          </label>
        )}

        {mode === 'otp' ? (
          <>
            {!otpSent ? (
              <label className="block">
                <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-600">
                  <MessageSquare size={14} /> Numéro de téléphone
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+225 07 00 00 00 00"
                  autoComplete="tel"
                  className="w-full rounded-xl border-2 border-sand-200 bg-sand-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                />
              </label>
            ) : (
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-stone-600">
                  Code reçu par SMS
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  autoComplete="one-time-code"
                  className="w-full rounded-xl border-2 border-sand-200 bg-sand-50 px-4 py-2.5 text-center text-lg font-bold tracking-widest outline-none focus:border-brand-500"
                />
              </label>
            )}
          </>
        ) : (
          <>
            <label className="block">
              <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-600">
                <Mail size={14} /> E-mail
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="toi@exemple.com"
                autoComplete="email"
                className="w-full rounded-xl border-2 border-sand-200 bg-sand-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
              />
            </label>

            {mode !== 'reset' && (
              <label className="block">
                <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-600">
                  <KeyRound size={14} /> Mot de passe
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={`${PASSWORD_MIN} caractères minimum`}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  className="w-full rounded-xl border-2 border-sand-200 bg-sand-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                />
              </label>
            )}
          </>
        )}

        {error && (
          <p className="rounded-xl bg-red-950/40 px-3 py-2 text-xs font-medium text-red-300 ring-1 ring-red-800/70">
            {error}
          </p>
        )}
        {notice && (
          <p className="rounded-xl bg-success-50 px-3 py-2 text-xs font-medium text-success-700 ring-1 ring-green-800/70">
            {notice}
          </p>
        )}

        {mode === 'otp' && !otpSent ? (
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await auth.startPhoneVerification(phone, 'recaptcha-container');
                setOtpSent(true);
              })
            }
            className="btn-primary w-full disabled:opacity-40"
          >
            <MessageSquare size={16} /> Recevoir le code
          </button>
        ) : (
          <button
            type="submit"
            disabled={
              busy ||
              (mode === 'otp'
                ? code.replace(/\s/g, '').length < 4
                : mode === 'reset'
                  ? !emailOk
                  : !emailOk || !passwordOk)
            }
            className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy
              ? 'Un instant…'
              : mode === 'signup'
                ? 'Créer mon compte'
                : mode === 'reset'
                  ? 'Envoyer le lien'
                  : mode === 'otp'
                    ? 'Valider le code'
                    : 'Se connecter'}
          </button>
        )}
      </form>

      {/* Conteneur reCAPTCHA invisible (Firebase téléphone) */}
      <div id="recaptcha-container" />

      {/* Liens secondaires */}
      <div className="space-y-2 text-center text-sm">
        {mode === 'signin' && (
          <>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
                setNotice(null);
              }}
              className="block w-full font-semibold text-brand-700 hover:underline"
            >
              <UserPlus size={15} className="mr-1 inline" /> Je n’ai pas de compte — m’inscrire
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('otp');
                setError(null);
                setNotice(null);
              }}
              className="block w-full font-semibold text-brand-700 hover:underline"
            >
              <MessageSquare size={15} className="mr-1 inline" /> Continuer par téléphone (SMS)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('reset');
                setError(null);
                setNotice(null);
              }}
              className="block w-full text-stone-500 hover:underline"
            >
              Mot de passe oublié ?
            </button>
          </>
        )}
        {mode !== 'signin' && (
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setOtpSent(false);
              setError(null);
              setNotice(null);
            }}
            className="font-semibold text-brand-700 hover:underline"
          >
            J’ai déjà un compte — me connecter
          </button>
        )}
        <p className="pt-1">
          <Link to="/" className="text-stone-400 hover:underline">
            Continuer sans compte
          </Link>
        </p>
      </div>

      <p className="text-center text-xs text-stone-400">
        {store.isSignedIn() ? 'Tu es connecté(e).' : 'Aucune inscription n’est obligatoire pour apprendre.'}
      </p>
    </div>
  );
}
