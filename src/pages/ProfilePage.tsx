import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BadgeCheck,
  CheckCircle2,
  KeyRound,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Ticket,
  UserRound,
} from 'lucide-react';
import { PACKS } from '../data/lessons';
import { store, useMboka } from '../lib/store';
import { auth } from '../lib/auth';
import { payments, buildPurchase } from '../lib/payments';
import {
  formatFcfa,
  subscriptionDaysLeft,
  SUBSCRIPTION_PLAN_ID,
  SUBSCRIPTION_PRICE_FCFA,
} from '../lib/subscription';
import type { Pack } from '../types';

/**
 * Page Profil (fiche §12.3) : identité du compte, packs débloqués, historique
 * d'achat (reçus), restauration des entitlements et codes d'accès.
 * Gère aussi le retour de la page de paiement hébergée (`?paid=1`).
 */
export default function ProfilePage() {
  useMboka();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [code, setCode] = useState('');
  const [codeMsg, setCodeMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [restoreMsg, setRestoreMsg] = useState<string | null>(null);

  const account = store.account;
  const paidPacks = PACKS.filter((p) => p.priceFcfa && p.section !== 'parcours');

  // Retour du checkout hébergé : on vérifie les paiements en attente (jamais de
  // confiance à un délai — fiche §12.2 point 4). Si l'opérateur confirme avec
  // quelques secondes de retard, on réessaie un peu au lieu d'abandonner.
  useEffect(() => {
    if (params.get('paid') !== '1') return;
    const pending = store.purchases.filter((p) => p.status === 'pending');
    if (!pending.length) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let tries = 0;
    const check = async (): Promise<void> => {
      let stillPending = false;
      for (const p of pending) {
        const status = await payments.verify(p.id);
        if (cancelled) return;
        if (status === 'pending') {
          stillPending = true;
          continue;
        }
        await store.addPurchase(buildPurchase({ id: p.id, status }));
      }
      if (stillPending && tries < 5) {
        tries += 1;
        timer = setTimeout(() => void check(), 2000);
        return;
      }
      navigate('/profile', { replace: true });
    };
    void check();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function redeem(e: React.FormEvent) {
    e.preventDefault();
    const result = await store.redeemAccessCode(code);
    if (result.status === 'ok') {
      const pack = PACKS.find((p) => p.id === result.packId);
      setCodeMsg({ ok: true, text: `Pack « ${pack?.title ?? result.packId} » débloqué !` });
      setCode('');
    } else if (result.status === 'empty') {
      setCodeMsg({ ok: false, text: 'Entre un code complet.' });
    } else {
      setCodeMsg({ ok: false, text: 'Ce code n’est pas reconnu. Vérifie la saisie.' });
    }
  }

  async function restore() {
    setRestoring(true);
    setRestoreMsg(null);
    const added = await store.restoreEntitlements();
    setRestoring(false);
    setRestoreMsg(
      added > 0
        ? `${added} pack(s) restauré(s) depuis tes reçus.`
        : 'Tout est déjà à jour — aucun pack à restaurer.',
    );
  }

  const purchases = store.purchaseList();

  return (
    <div className="space-y-5 p-4 pt-6">
      <h1 className="text-2xl font-extrabold text-stone-900">Mon compte</h1>

      {/* Abonnement mensuel unique (fiche §12.2) */}
      <div
        className={`card ${
          store.hasActiveSubscription() ? 'bg-brand-50/60 !ring-brand-200' : 'bg-stone-50'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-extrabold text-stone-900">Abonnement mensuel</p>
            <p className="text-xs text-stone-500">
              {store.hasActiveSubscription()
                ? `Actif jusqu’au ${new Date(store.subscriptionExpiryAt()!).toLocaleDateString('fr-FR')} · ${(() => { const d = subscriptionDaysLeft(store.subscription); return d <= 1 ? 'dernier jour' : `${d} jours restants`; })()}`
                : `Aucun abonnement actif — ${formatFcfa(SUBSCRIPTION_PRICE_FCFA)} / mois`}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
              store.hasActiveSubscription() ? 'bg-success-600 text-white' : 'bg-stone-200 text-stone-600'
            }`}
          >
            {store.hasActiveSubscription() ? 'Actif' : 'Inactif'}
          </span>
        </div>
        <div className="mt-3 flex gap-2">
          {store.hasActiveSubscription() ? (
            <>
              <Link to="/packs" className="btn-outline flex-1">
                Gérer
              </Link>
              <button
                type="button"
                onClick={() => void store.cancelSubscription()}
                className="btn-ghost flex-1 text-stone-500"
              >
                Résilier
              </button>
            </>
          ) : (
            <Link to="/packs" className="btn-primary w-full">
              S’abonner — {formatFcfa(SUBSCRIPTION_PRICE_FCFA)}/mois
            </Link>
          )}
        </div>
      </div>

      {/* Identité */}
      <div className="card">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-700">
            <UserRound size={24} />
          </span>
          <div className="min-w-0">
            <p className="truncate font-bold text-stone-900">
              {account?.displayName || account?.email || account?.phone || 'Utilisateur'}
            </p>
            <p className="truncate text-xs text-stone-500">
              {account?.email ?? account?.phone ?? '—'}
            </p>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2 py-0.5 font-semibold text-stone-600">
            {account?.provider === 'firebase' ? (
              <>
                <ShieldCheck size={12} /> Compte cloud
              </>
            ) : (
              <>
                <BadgeCheck size={12} /> Compte local (démo)
              </>
            )}
          </span>
          {account?.createdAt && (
            <span className="text-stone-400">
              depuis le {new Date(account.createdAt).toLocaleDateString('fr-FR')}
            </span>
          )}
        </div>
      </div>

      {/* Portfolio de preuves (fiche §13.16 rang 11) */}
      <Link to="/portfolio" className="card flex items-center justify-between !p-4">
        <span>
          <span className="block text-sm font-semibold text-stone-900">Mon portfolio</span>
          <span className="block text-xs text-stone-500">
            Le récapitulatif exportable de ce que tu sais faire.
          </span>
        </span>
        <BadgeCheck size={16} className="shrink-0 text-brand-700" />
      </Link>

      {/* Mes packs */}
      <section className="space-y-2">
        <h2 className="text-sm font-extrabold uppercase tracking-wide text-stone-400">Mes packs</h2>
        <div className="card divide-y divide-stone-100 !p-0">
          {paidPacks.map((p) => (
            <PackRow key={p.id} pack={p} />
          ))}
        </div>
      </section>

      {/* Historique d'achats */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-stone-400">
            Mes achats
          </h2>
          <button
            type="button"
            onClick={() => void restore()}
            disabled={restoring}
            className="flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline disabled:opacity-40"
          >
            <RefreshCw size={13} className={restoring ? 'animate-spin' : ''} /> Restaurer
          </button>
        </div>
        {restoreMsg && (
          <p className="rounded-xl bg-brand-50 px-3 py-2 text-xs text-brand-900 ring-1 ring-brand-200">
            {restoreMsg}
          </p>
        )}
        {purchases.length === 0 ? (
          <p className="card text-sm text-stone-500">
            Aucun achat pour le moment. Tes reçus apparaîtront ici, même hors-ligne.
          </p>
        ) : (
          <div className="card divide-y divide-stone-100 !p-0">
            {purchases.map((p) => {
              const pack = PACKS.find((x) => x.id === p.packId);
              // Reçu d'abonnement, de code d'accès, ou ancien achat par pack
              // (tarifs abandonnés au profit de l'abonnement mensuel unique).
              const isCode = p.via === 'access-code';
              const isSub = !isCode && p.packId === SUBSCRIPTION_PLAN_ID;
              const title = isSub
                ? 'Abonnement mensuel (tous les packs)'
                : isCode
                  ? 'Code d’accès'
                  : (pack?.title ?? p.packId);
              const label = isCode
                ? 'code d’accès'
                : isSub
                  ? 'abonnement mensuel'
                  : 'achat par pack (ancien tarif)';
              return (
                <div key={p.id} className="flex items-center gap-3 px-4 py-3">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      p.status === 'success'
                        ? 'bg-success-600 text-white'
                        : p.status === 'pending'
                          ? 'bg-amber-900/50 text-amber-300'
                          : 'bg-red-900/50 text-red-300'
                    }`}
                  >
                    {p.status === 'success' ? <CheckCircle2 size={16} /> : <Ticket size={16} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-stone-900">
                      {title}
                    </p>
                    <p className="text-xs text-stone-400">
                      {new Date(p.createdAt).toLocaleDateString('fr-FR')} · {label}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-stone-700">
                      {p.amountFcfa ? formatFcfa(p.amountFcfa) : '—'}
                    </p>
                    <p
                      className={`text-xs font-semibold ${
                        p.status === 'success'
                          ? 'text-success-700'
                          : p.status === 'pending'
                            ? 'text-amber-300'
                            : 'text-red-300'
                      }`}
                    >
                      {p.status === 'success'
                        ? 'Confirmé'
                        : p.status === 'pending'
                          ? 'En attente'
                          : 'Échoué'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Code d'accès */}
      <section className="space-y-2">
        <h2 className="text-sm font-extrabold uppercase tracking-wide text-stone-400">
          Code d’accès
        </h2>
        <form onSubmit={(e) => void redeem(e)} className="card space-y-2">
          <p className="text-xs text-stone-500">
            Tu as reçu un code (école, ONG, entreprise, carte cadeau) ? Entre-le pour débloquer ton
            pack, sans paiement.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setCodeMsg(null);
              }}
              placeholder="MBOKA-VOYAGE-2026"
              className="min-w-0 flex-1 rounded-xl border-2 border-sand-200 bg-sand-50 px-3 py-2.5 text-sm font-semibold uppercase tracking-wide outline-none focus:border-brand-500"
            />
            <button type="submit" className="btn-primary">
              <KeyRound size={16} /> Activer
            </button>
          </div>
          {codeMsg && (
            <p
              className={`text-xs font-medium ${codeMsg.ok ? 'text-success-700' : 'text-red-300'}`}
            >
              {codeMsg.text}
            </p>
          )}
        </form>
      </section>

      <div className="space-y-2">
        <Link to="/packs" className="btn-outline w-full">
          Voir les packs
        </Link>
        <button
          type="button"
          onClick={() =>
            void (async () => {
              await auth.signOut();
              navigate('/', { replace: true });
            })()
          }
          className="btn-ghost w-full text-red-300"
        >
          <LogOut size={16} /> Se déconnecter
        </button>
      </div>

      <p className="text-center text-xs text-stone-400">
        Ta progression reste sur ton téléphone ; le compte sert à retrouver tes achats.
      </p>
    </div>
  );
}

/** Une ligne « pack possédé ou non » dans Mes packs. */
function PackRow({ pack }: { pack: Pack }) {
  const owned = store.isPackUnlocked(pack.id) || store.hasPurchased(pack.id);
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          owned ? 'bg-success-600 text-white' : 'bg-stone-100 text-stone-400'
        }`}
      >
        {owned ? <CheckCircle2 size={16} /> : <Ticket size={16} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-stone-900">{pack.title}</p>
        <p className="truncate text-xs text-stone-400">{pack.subtitle}</p>
      </div>
      {owned ? (
        <span className="shrink-0 text-xs font-bold text-success-700">Débloqué</span>
      ) : (
        <Link to="/packs" className="shrink-0 text-xs font-bold text-brand-700">
          Débloquer
        </Link>
      )}
    </div>
  );
}
