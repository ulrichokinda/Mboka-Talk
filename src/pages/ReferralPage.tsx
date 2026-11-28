// Parrainage WhatsApp (fiche §7.3) : partager son code, saisir celui d'un ami,
// débloquer le pack « Voyage & Entretien » — parrain ET filleul. Zéro serveur :
// un lien wa.me, un code dictable, des règles claires en 3 puces.

import { useState } from 'react';
import { ArrowLeft, Check, Copy, Gift, Send, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { store, useMboka } from '../lib/store';
import { referralMessage, whatsappShareUrl, normalizeReferralCode, isValidReferralCode } from '../lib/referrals';

/** URL vers laquelle pointe le partage (Play Store à terme ; PWA en attendant). */
const APP_URL = 'https://ulrichokinda.github.io/Mboka-Talk/';

export default function ReferralPage() {
  useMboka();
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<'ok' | 'invalid' | 'already' | 'locked' | null>(null);

  const code = store.progress.referralCode ?? '………';
  const used = store.progress.referralUsed;
  const rewarded = store.hasSponsorReward();
  const shared = store.hasSharedReferral();
  const canEnter = store.canEnterReferralCode();

  const share = () => {
    void store.markReferralShared();
    const url = whatsappShareUrl(referralMessage(APP_URL));
    window.open(url, '_blank', 'noopener');
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* presse-papiers indisponible : le code reste visible à l'écran */
    }
  };

  const submit = async () => {
    if (!isValidReferralCode(input)) {
      setFeedback('invalid');
      return;
    }
    const result = await store.applyReferralCode(normalizeReferralCode(input));
    setFeedback(result);
  };

  return (
    <div className="space-y-4 p-4 pt-6">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-semibold text-stone-500">
        <ArrowLeft size={16} /> Accueil
      </Link>
      <h1 className="flex items-center gap-2 text-2xl font-extrabold text-stone-900">
        <Users size={24} className="text-brand-700" /> Invite un ami
      </h1>
      <p className="text-sm text-stone-500">
        L'anglais se progresse mieux à deux. Partage ton code : vous débloquez tous les deux le
        pack <strong>Voyage &amp; Entretien</strong> (valeur 1 500 FCFA) — gratuit, pour de vrai.
      </p>

      {/* Mon code */}
      <div className="card bg-gradient-to-br from-brand-50 to-sand-50">
        <p className="text-xs font-bold uppercase tracking-wide text-stone-400">Ton code de parrain</p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="font-mono text-3xl font-extrabold tracking-[0.3em] text-brand-800">{code}</p>
          <button type="button" onClick={copy} className="btn-outline !p-2.5" aria-label="Copier le code">
            {copied ? <Check size={18} className="text-success-600" /> : <Copy size={18} />}
          </button>
        </div>
        <button type="button" onClick={share} className="btn-primary mt-4 w-full">
          <Send size={16} /> Partager sur WhatsApp
        </button>
        {shared && (
          <p className="mt-2 text-center text-xs text-stone-400">
            {rewarded
              ? '🎁 Pack Voyage débloqué — merci d’avoir fait passer le mot !'
              : 'Partage enregistré : ton pack arrive à la prochaine ouverture d’ici 48 h.'}
          </p>
        )}
      </div>

      {/* Saisie du code d'un ami */}
      <div className="card">
        <p className="text-sm font-bold text-stone-900">Un ami t'a invité ?</p>
        {used ? (
          <p className="mt-2 flex items-center gap-2 rounded-xl bg-success-50 p-3 text-sm font-semibold text-success-700">
            <Gift size={16} /> Code <span className="font-mono">{used}</span> déjà activé — pack
            Voyage débloqué !
          </p>
        ) : canEnter ? (
          <>
            <p className="mt-1 text-xs text-stone-500">
              Saisis son code à 6 caractères (il te l'a envoyé sur WhatsApp ou dicté au téléphone).
            </p>
            <input
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setFeedback(null);
              }}
              placeholder="Ex. K7M2XA"
              maxLength={6}
              aria-label="Code de ton ami"
              className="mt-3 w-full rounded-xl border-2 border-sand-200 bg-sand-50 px-4 py-3 text-center font-mono text-xl font-bold uppercase tracking-[0.3em] text-stone-900 outline-none focus:border-brand-500"
            />
            <button type="button" onClick={submit} className="btn-primary mt-3 w-full">
              Débloquer le pack
            </button>
            {feedback === 'invalid' && (
              <p className="mt-2 text-xs font-semibold text-red-300">
                Ce code ne ressemble pas à un code Mboka (6 caractères, chiffres et lettres).
              </p>
            )}
            {feedback === 'locked' && (
              <p className="mt-2 text-xs font-semibold text-red-300">
                Termine d'abord ta première leçon — après seulement, tu pourras activer un code.
              </p>
            )}
            {feedback === 'already' && (
              <p className="mt-2 text-xs font-semibold text-stone-500">Un seul code par appareil.</p>
            )}
          </>
        ) : (
          <p className="mt-2 rounded-xl bg-sand-100 p-3 text-sm text-stone-500">
            Termine ta première leçon pour activer un code de parrainage — ça prend 6 minutes.
          </p>
        )}
      </div>

      {/* Règles (3 puces, fiche §7.3) */}
      <div className="card">
        <p className="text-sm font-bold text-stone-900">Les règles, en clair</p>
        <ul className="mt-2 space-y-2 text-sm text-stone-600">
          <li>1. Un seul code par appareil, à saisir après ta première leçon.</li>
          <li>2. Toi et ton ami débloquez le même pack : Voyage &amp; Entretien.</li>
          <li>3. Ton code marche même hors-ligne — il est enregistré sur ton téléphone.</li>
        </ul>
      </div>
    </div>
  );
}
