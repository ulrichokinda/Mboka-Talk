import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, Crown, KeyRound, ShieldCheck } from 'lucide-react';
import { store, useMboka } from '../lib/store';
import { formatFcfa, SUBSCRIPTION_PRICE_FCFA } from '../lib/subscription';

/**
 * Mur payant de l'appli. Le contenu GRATUIT reste ouvert sans abonnement :
 * accueil, leçons (la page Leçon décide elle-même pack gratuit / leçon d'essai /
 * verrou), sons difficiles, révision des acquis, progrès et réglages. Les pages
 * de l'offre, du compte et de connexion restent ouvertes elles aussi — sinon on
 * ne pourrait plus s'abonner. Les certificats (niveau et chapitre) restent
 * ouverts : un lien de vérification partagé sur WhatsApp doit s'afficher pour
 * un employeur qui n'a pas l'abonnement.
 */
const FREE_PATHS = [
  '/',
  '/lesson',
  '/sound',
  '/sounds',
  '/review',
  '/progress',
  '/settings',
  '/packs',
  '/parcours',
  '/conversations',
  '/certificat',
  '/certificats',
  '/metiers',
  '/profile',
  '/auth',
  // Console du modérateur, entraînement à corriger et portfolio : toujours ouverts.
  '/moderation',
  '/corriger',
  '/portfolio',
];

const BENEFITS = [
  'Les packs Voyage & Entretien et les 7 modules métiers',
  'Grammaire A1 → C2, conjugueur et boîte à outils',
  'Écoute, écrit, histoires et certificat',
  'Quiz, concours de la semaine et communauté',
  '100 % hors-ligne : tout reste sur ton téléphone',
];

export default function SubscriptionGate({ children }: { children: ReactNode }) {
  useMboka();
  const { pathname } = useLocation();

  if (store.hasActiveSubscription()) return <>{children}</>;
  if (FREE_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return <>{children}</>;
  }
  return <Paywall />;
}

function Paywall() {
  return (
    <div className="space-y-4 p-4 pt-8">
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-700 text-white shadow-lg shadow-brand-700/30">
          <Crown size={30} />
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-stone-900">Continue avec l’abonnement</h1>
        <p className="mx-auto mt-1 max-w-xs text-sm text-stone-500">
          Les leçons de base et les sons restent gratuits. Un abonnement mensuel ouvre tout le reste :
          voyage, métiers, grammaire et outils.
        </p>
      </div>

      <div className="card !bg-brand-50/70 !ring-brand-300">
        <p className="text-center">
          <span className="text-3xl font-extrabold text-stone-900">
            {formatFcfa(SUBSCRIPTION_PRICE_FCFA)}
          </span>
          <span className="text-sm font-semibold text-stone-500"> / mois</span>
        </p>
        <p className="mt-1 text-center text-xs font-semibold text-brand-700">
          Sans engagement · résiliable depuis ton profil
        </p>
        <ul className="mt-4 space-y-2">
          {BENEFITS.map((b) => (
            <li key={b} className="flex items-start gap-2 text-sm text-stone-700">
              <Check size={16} className="mt-0.5 shrink-0 text-success-600" />
              {b}
            </li>
          ))}
        </ul>
      </div>

      <Link to="/packs" className="btn-primary w-full">
        <Crown size={16} /> S’abonner — {formatFcfa(SUBSCRIPTION_PRICE_FCFA)}/mois
      </Link>
      <Link to="/profile" className="btn-outline w-full">
        <KeyRound size={16} /> J’ai un code d’accès
      </Link>

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-stone-400">
        <ShieldCheck size={13} /> Paiement mobile money (Orange Money, MTN MoMo, Wave, Airtel Money) —
        aucun numéro de carte.
      </p>
    </div>
  );
}
