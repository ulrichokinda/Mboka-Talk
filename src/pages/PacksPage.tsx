import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  Ear,
  Loader2,
  Lock,
  LockOpen,
  LifeBuoy,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';
import { PACKS, getPackLessons } from '../data/lessons';
import { SOUNDS } from '../data/sounds';
import { store, useMboka } from '../lib/store';
import { payments, buildPurchase } from '../lib/payments';
import { formatFcfa, SUBSCRIPTION_PRICE_FCFA } from '../lib/subscription';
import AudioButton from '../components/AudioButton';
import type { Pack } from '../types';

export default function PacksPage() {
  useMboka();
  const [checkout, setCheckout] = useState<Pack | null>(null);

  return (
    <div className="space-y-5 p-4 pt-6">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">Packs de leçons</h1>
        <p className="text-sm text-stone-500">
          Un seul abonnement mensuel débloque tous les packs — modules métiers et tronc commun.
          La 1re leçon de chaque pack reste gratuite pour essayer.
        </p>
      </div>

      {PACKS.filter((p) => p.section !== 'grammar').map((pack, i, visiblePacks) => {
        // Séparateur entre le contenu général et les modules métiers.
        const showSection = pack.profession && (i === 0 || !visiblePacks[i - 1]?.profession);
        const section = showSection ? (
          <div key="section-jobs" className="pt-2">
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-stone-400">
              Modules métiers — Afrique francophone
            </h2>
            <p className="text-xs text-stone-400">
              L’anglais de ton travail : 7 métiers, chaque module = 5-6 leçons de 6-8 minutes.
            </p>
          </div>
        ) : null;
        return (
          <div key={pack.id} className="space-y-5">
            {section}
            <PackCard pack={pack} onBuy={() => setCheckout(pack)} />
          </div>
        );
      })}

      {/* Module « Sons difficiles » : gratuit, zéro IA vocale */}
      <SoundSection />

      <div className="card bg-brand-50/60 !ring-brand-200">
        <p className="text-sm text-brand-900">
          <Crown size={16} className="mr-1 inline text-brand-700" />
          <span className="font-semibold">Abonnement unique :</span>{' '}
          {formatFcfa(SUBSCRIPTION_PRICE_FCFA)} par mois, tous les packs, sans engagement (résiliable
          depuis ton profil). Paiement mobile money sécurisé (SasPay) — Orange Money, MTN MoMo, Wave,
          Airtel Money.
        </p>
      </div>

      {checkout && <CheckoutModal pack={checkout} onClose={() => setCheckout(null)} />}
    </div>
  );
}

function PackCard({ pack, onBuy }: { pack: Pack; onBuy: () => void }) {
  const lessons = getPackLessons(pack.id);
  const doneCount = lessons.filter((l) => store.isLessonDone(l.id)).length;
  const unlocked = store.isPackUnlocked(pack.id);
  const allDone = doneCount === lessons.length;
  const hasEmergency = Boolean(pack.emergency?.length);

  return (
    <div className="card overflow-hidden !p-0">
      {/* Bandeau */}
      <div
        className="p-5"
        style={{ background: `linear-gradient(135deg, ${pack.color}, ${pack.color}cc)` }}
      >
        <div className="flex items-start justify-between">
          <div className="text-white">
            <h2 className="text-xl font-extrabold">{pack.title}</h2>
            <p className="mt-0.5 text-sm text-white/85">{pack.subtitle}</p>
          </div>
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-full ${
              allDone ? 'bg-white text-success-700' : 'bg-white/20 text-white'
            }`}
          >
            {allDone ? <Check size={22} /> : unlocked ? <LockOpen size={20} /> : <Lock size={20} />}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-white">
          <span className="rounded-full bg-white/20 px-2.5 py-1">
            {doneCount}/{lessons.length} leçons
          </span>
          {pack.priceFcfa ? (
            <span className="rounded-full bg-white/20 px-2.5 py-1">Inclus dans l’abonnement</span>
          ) : (
            <span className="rounded-full bg-white/25 px-2.5 py-1">Gratuit</span>
          )}
          {pack.profession && (
            <span className="rounded-full bg-white/25 px-2.5 py-1">🧰 Module métier</span>
          )}
          {pack.priceFcfa && (
            <span className="rounded-full bg-white/25 px-2.5 py-1">1re leçon gratuite</span>
          )}
        </div>
      </div>

      {/* Liste des leçons */}
      <div className="divide-y divide-stone-100">
        {lessons.map((lesson) => {
          const done = store.isLessonDone(lesson.id);
          // Pack gratuit/débloqué → toutes les leçons ; sinon uniquement la 1re (essai gratuit).
          const canOpen = unlocked || lesson.order === 1;
          if (canOpen) {
            return (
              <Link
                key={lesson.id}
                to={`/lesson/${lesson.id}`}
                className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-sand-100"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    done ? 'bg-success-600 text-white' : 'bg-brand-50 text-brand-700'
                  }`}
                >
                  {done ? <Check size={16} /> : lesson.order}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-stone-900">{lesson.title}</p>
                  <p className="text-xs text-stone-400">{lesson.durationMin} min</p>
                </div>
                {!unlocked && lesson.order === 1 && (
                  <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                    Essai gratuit
                  </span>
                )}
                <ChevronRight size={18} className="shrink-0 text-stone-300" />
              </Link>
            );
          }
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={onBuy}
              className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-sand-100"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-bold text-stone-400">
                {lesson.order}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-stone-400">{lesson.title}</p>
                <p className="text-xs text-stone-400">{lesson.durationMin} min</p>
              </div>
              <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-brand-700">
                <Lock size={13} /> S’abonner
              </span>
            </button>
          );
        })}
      </div>

      {/* Fiche d'urgence (module métier débloqué) */}
      {unlocked && hasEmergency && (
        <details className="border-t border-stone-100 bg-orange-50/40 px-5 py-3">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-bold text-stone-700">
            <LifeBuoy size={16} className="text-orange-600" />
            {pack.profession ? 'Fiche d’urgence du métier' : 'Fiche d’urgence du quotidien'}
            <span className="ml-auto text-xs font-medium text-stone-400">
              {pack.emergency!.length} phrases à connaître
            </span>
          </summary>
          <ul className="mt-2 space-y-2">
            {pack.emergency!.map((e, i) => (
              <li
                key={i}
                className="flex items-start gap-2 rounded-lg bg-sand-50 px-3 py-2 ring-1 ring-orange-100"
              >
                <span className="mt-1 text-[10px] font-bold text-orange-400">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-stone-900">{e.en}</p>
                  <p className="text-xs text-stone-500">{e.fr}</p>
                </div>
                <AudioButton text={e.en} size={30} />
              </li>
            ))}
          </ul>
        </details>
      )}

      {/* Pied de carte */}
      <div className="border-t border-sand-200 bg-sand-100/60 px-5 py-3">
        {unlocked ? (
          <p className="flex items-center gap-1.5 text-xs text-stone-500">
            <ChevronLeft size={14} className="text-stone-400" />
            {allDone ? 'Pack terminé — bravo !' : 'Touche une leçon pour commencer.'}
          </p>
        ) : (
          <div className="space-y-1.5">
            <p className="text-[11px] text-stone-400">
              Essaie la 1re leçon gratuitement, puis prends l’abonnement pour ouvrir tous les packs.
            </p>
            <button type="button" onClick={onBuy} className="btn-primary w-full">
              <LockOpen size={16} /> S’abonner — {formatFcfa(SUBSCRIPTION_PRICE_FCFA)}/mois
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Module « Sons difficiles » : gratuit, accessibles dès le début. */
function SoundSection() {
  const doneCount = SOUNDS.filter((s) => store.isSoundDone(s.id)).length;

  return (
    <section className="space-y-2">
      <div className="pt-2">
        <h2 className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-stone-400">
          <Ear size={15} className="text-brand-600" /> Sons difficiles — prononciation
        </h2>
        <p className="text-xs text-stone-400">
          Les sons qui trahissent le francophone, travaillés à l’oreille : paires à écouter, quiz de
          discrimination, shadowing. Sans micro ni IA — 100 % hors-ligne.
        </p>
      </div>

      <div className="card overflow-hidden !p-0">
        <div className="bg-gradient-to-r from-brand-700 to-brand-500 p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-extrabold">🎧 9 sons à entraîner</h3>
              <p className="mt-0.5 text-sm text-white/85">Gratuit · 5 min par son · sans IA</p>
            </div>
            <span className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold">
              {doneCount}/{SOUNDS.length} faits
            </span>
          </div>
        </div>
        <div className="divide-y divide-stone-100">
          {SOUNDS.map((sound) => {
            const done = store.isSoundDone(sound.id);
            return (
              <Link
                key={sound.id}
                to={`/sound/${sound.id}`}
                className="flex items-center gap-3 px-4 py-3 transition hover:bg-sand-100"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    done ? 'bg-success-600 text-white' : 'bg-stone-100 text-stone-500'
                  }`}
                >
                  {done ? <Check size={16} /> : <Ear size={15} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-stone-900">{sound.title}</p>
                  <p className="text-xs text-stone-400">{sound.ipa}</p>
                </div>
                <ChevronRight size={18} className="shrink-0 text-stone-300" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * Paiement (fiche §12.2) : on passe par NOTRE service (`VITE_PAYMENTS_API_URL`)
 * qui détient la clé secrète SasPay. Deux issues :
 *   • service configuré → on ouvre la page de paiement hébergée SasPay
 *     (`checkout_url`) et on vérifie le statut réel avant de débloquer ;
 *   • service absent → MODE SIMULATION (aucun débit), l'UI reste testable.
 * Un compte est requis pour acheter (fiche §12.4).
 */
function CheckoutModal({ pack, onClose }: { pack: Pack; onClose: () => void }) {
  const navigate = useNavigate();
  const signedIn = store.isSignedIn();
  const [stage, setStage] = useState<'auth' | 'review' | 'waiting' | 'paid' | 'error'>(
    signedIn ? 'review' : 'auth',
  );
  const [simulated, setSimulated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const firstLesson = getPackLessons(pack.id)[0];

  async function finish(id: string): Promise<void> {
    const status = await payments.verify(id);
    await store.addPurchase(buildPurchase({ id, status }));
    if (status === 'success') {
      setStage('paid');
    } else {
      setError('Le paiement n’est pas encore confirmé. Réessaie dans un instant.');
      setStage('error');
    }
  }

  async function startPayment(): Promise<void> {
    setBusy(true);
    setError(null);
    try {
      const session = await payments.createCheckout();
      setSimulated(session.simulated);
      setStage('waiting');
      if (session.simulated) {
        await finish(session.id);
      } else {
        if (session.checkoutUrl) window.open(session.checkoutUrl, '_blank', 'noopener');
        // On mémorise un reçu « en attente » pour pouvoir vérifier au retour.
        await store.addPurchase(buildPurchase({ id: session.id, status: 'pending' }));
      }
    } catch (e) {
      setError((e as Error).message);
      setStage('review');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-30 flex items-end justify-center bg-stone-900/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Abonnement Mboka Talk"
    >
      <div className="card w-full max-w-sm">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-extrabold text-stone-900">S’abonner — tous les packs</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100"
          >
            <X size={18} />
          </button>
        </div>

        {stage === 'auth' ? (
          <>
            <div className="mt-3 rounded-xl bg-brand-50 p-4 ring-1 ring-brand-200">
              <p className="text-sm text-brand-900">
                <UserRound size={15} className="mr-1 inline" />
                Connecte-toi pour acheter : ton compte retrouve tes packs sur un autre téléphone.
              </p>
            </div>
            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => navigate('/auth', { state: { from: '/packs' } })}
                className="btn-primary w-full"
              >
                Se connecter / m’inscrire
              </button>
              <button type="button" onClick={onClose} className="btn-ghost w-full">
                Plus tard
              </button>
            </div>
          </>
        ) : stage === 'review' ? (
          <>
            <div className="mt-3 rounded-xl bg-brand-50 p-4 ring-1 ring-brand-200">
              <p className="text-sm text-brand-900">
                <span className="text-2xl font-bold">{formatFcfa(SUBSCRIPTION_PRICE_FCFA)}</span>
                <span className="ml-1 text-xs">/ mois · tous les packs, sans engagement</span>
              </p>
              <p className="mt-1 text-xs text-brand-700/80">
                Débloque d’un coup les {PACKS.filter((x) => x.priceFcfa).length} packs payants,
                dont « {pack.title} », et tous les modules métiers.
              </p>
            </div>
            {error && (
              <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700 ring-1 ring-red-200">
                {error}
              </p>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => void startPayment()}
              className="btn-primary mt-4 w-full disabled:opacity-40"
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : <LockOpen size={16} />}
              {busy ? 'Préparation…' : `S’abonner pour ${formatFcfa(SUBSCRIPTION_PRICE_FCFA)}`}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1 text-[11px] text-stone-400">
              <ShieldCheck size={13} /> Paiement sécurisé — aucun numéro de carte, jamais.
            </p>
            {payments.configured ? null : (
              <p className="mt-2 text-center text-[11px] text-amber-600">
                Mode démonstration : aucun débit réel n’aura lieu.
              </p>
            )}
          </>
        ) : stage === 'waiting' ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <Loader2 size={30} className="animate-spin" />
            </span>
            <h3 className="text-lg font-extrabold text-stone-900">
              {simulated ? 'Confirmation…' : 'Complète le paiement'}
            </h3>
            <p className="text-sm text-stone-500">
              {simulated
                ? 'Simulation du paiement en cours (aucun débit).'
                : 'Une page de paiement s’est ouverte : choisis ton opérateur et valide. Reviens ensuite ici.'}
            </p>
            {!simulated && (
              <button type="button" onClick={onClose} className="btn-outline w-full">
                J’ai payé — vérifier plus tard
              </button>
            )}
          </div>
        ) : stage === 'paid' ? (
          <div className="flex flex-col items-center gap-3 py-2 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <CheckCircle2 size={34} />
            </span>
            <h3 className="text-xl font-extrabold text-stone-900">Abonnement actif !</h3>
            <p className="text-sm text-stone-500">
              Tous les packs sont à toi pendant {store.hasActiveSubscription() ? 'les 30 prochains jours' : '30 jours'},
              même hors-ligne. Résiliable à tout moment depuis ton profil.
            </p>
            {firstLesson && (
              <Link
                to={`/lesson/${firstLesson.id}`}
                onClick={onClose}
                className="btn-primary w-full"
              >
                Commencer la 1re leçon
              </Link>
            )}
            <button type="button" onClick={onClose} className="btn-ghost w-full">
              Plus tard
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
              <X size={28} />
            </span>
            <h3 className="text-lg font-extrabold text-stone-900">Paiement non confirmé</h3>
            <p className="text-sm text-stone-500">{error}</p>
            <button
              type="button"
              onClick={() => setStage('review')}
              className="btn-primary w-full"
            >
              Réessayer
            </button>
            <button type="button" onClick={onClose} className="btn-ghost w-full">
              Fermer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
