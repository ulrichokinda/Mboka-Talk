import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  Ear,
  LifeBuoy,
  Lock,
  LockOpen,
  Phone,
  X,
} from 'lucide-react';
import { PACKS, getPackLessons } from '../data/lessons';
import { SOUNDS } from '../data/sounds';
import { store, useMboka } from '../lib/store';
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
          Le premier pack est gratuit, les modules métiers se débloquent un par un (pay-as-you-go,
          sans abonnement).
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
          <span className="font-semibold">Pay-as-you-go :</span> chaque module métier est offert en
          leçon d’essai, puis se débloque pour toujours. Bientôt : Orange Money, MTN MoMo, Wave et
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
            <span className="rounded-full bg-white/20 px-2.5 py-1">{pack.priceFcfa} FCFA</span>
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
                <Lock size={13} /> Débloquer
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
              Commence par la 1re leçon gratuite, puis débloque le pack.
            </p>
            <button type="button" onClick={onBuy} className="btn-primary w-full">
              <LockOpen size={16} /> Débloquer pour {pack.priceFcfa} FCFA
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
 * Paiement mobile money (fiche §8.4) : parcours réel par opérateur (numéro,
 * push USSD, code de confirmation) — le flux UI est celui de la V2 CinetPay,
 * la confirmation serveur reste simulée en V1 (aucun débit). Les opérateurs
 * affichés sont ceux réellement actifs par pays (Annexe B).
 */
interface Operator {
  id: string;
  name: string;
  color: string;
  countries: string[];
}

// Opérateurs mobile money actifs par pays (fiche §8.4 / Annexe B).
const OPERATORS: Operator[] = [
  { id: 'orange', name: 'Orange Money', color: '#FF7900', countries: ['ci', 'sn', 'cm', 'bf', 'ml'] },
  { id: 'mtn', name: 'MTN MoMo', color: '#FFCC00', countries: ['ci', 'cm', 'bj', 'gh'] },
  { id: 'wave', name: 'Wave', color: '#1DC8FF', countries: ['sn', 'ci'] },
  { id: 'moov', name: 'Moov Money', color: '#0066B3', countries: ['ci', 'bj', 'tg'] },
  { id: 'airtel', name: 'Airtel Money', color: '#E40000', countries: ['cd', 'ga'] },
];

function CheckoutModal({ pack, onClose }: { pack: Pack; onClose: () => void }) {
  // Étape 1 : choix opérateur → 2 : numéro → 3 : attente push USSD → 4 : succès.
  const [stage, setStage] = useState<'operator' | 'phone' | 'waiting' | 'paid'>('operator');
  const [operator, setOperator] = useState<Operator | null>(null);
  const [phone, setPhone] = useState('');
  const firstLesson = getPackLessons(pack.id)[0];

  const phoneOk = /^\+?\d{8,12}$/.test(phone.replace(/\s/g, ''));

  const startPayment = () => {
    if (!phoneOk || !operator) return;
    setStage('waiting');
    // V1 : la « confirmation opérateur » est simulée après 3 s (aucun débit).
    // V2 (CinetPay) : ouverture du lien de paiement hébergé, puis webhook
    // serveur → token de déblocage signé (fiche §8.4 point 3).
    window.setTimeout(() => {
      void store.unlockPack(pack.id);
      setStage('paid');
    }, 3000);
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-end justify-center bg-stone-900/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Paiement mobile money"
    >
      <div className="card w-full max-w-sm">
        {stage === 'operator' ? (
          <>
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-extrabold text-stone-900">Débloquer « {pack.title} »</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-3 rounded-xl bg-brand-50 p-4 ring-1 ring-brand-200">
              <p className="text-sm text-brand-900">
                <span className="text-2xl font-bold">{pack.priceFcfa} FCFA</span>
                <span className="ml-1 text-xs">· paiement unique, pack à toi pour toujours</span>
              </p>
              <p className="mt-1 text-xs text-brand-700/80">
                {getPackLessons(pack.id).length} leçons : {pack.subtitle}
              </p>
            </div>
            <p className="mt-4 text-sm font-semibold text-stone-700">Choisis ton opérateur :</p>
            <div className="mt-2 grid gap-2">
              {OPERATORS.map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => {
                    setOperator(op);
                    setStage('phone');
                  }}
                  className="flex items-center gap-3 rounded-xl border-2 border-sand-200 bg-white px-3 py-2.5 text-left transition hover:border-brand-300"
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-extrabold text-white"
                    style={{ backgroundColor: op.color }}
                  >
                    {op.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="text-sm font-semibold text-stone-900">{op.name}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-stone-400">
              🔒 Paiement mobile money — aucun numéro de carte demandé, jamais.
            </p>
          </>
        ) : stage === 'phone' ? (
          <>
            <h2 className="text-lg font-extrabold text-stone-900">
              {operator?.name} — {pack.priceFcfa} FCFA
            </h2>
            <p className="mt-2 text-sm text-stone-500">
              Entre ton numéro {operator?.name.includes('Orange') ? 'Orange Money' : 'mobile money'} :
            </p>
            <input
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Ex. 07 55 22 41 09"
              aria-label="Numéro mobile money"
              className="mt-3 w-full rounded-xl border-2 border-sand-200 bg-white px-4 py-3 text-lg font-bold text-stone-900 outline-none focus:border-brand-500"
            />
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setStage('operator')} className="btn-outline flex-1">
                Retour
              </button>
              <button
                type="button"
                disabled={!phoneOk}
                onClick={startPayment}
                className="btn-primary flex-1 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <LockOpen size={16} /> Payer
              </button>
            </div>
            <p className="mt-3 text-[11px] text-stone-400">
              Tu recevras une demande de confirmation {operator?.name} sur ton téléphone : valide
              avec ton code secret.
            </p>
          </>
        ) : stage === 'waiting' ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <span className="flex h-16 w-16 animate-pulse items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <Phone size={30} />
            </span>
            <h2 className="text-lg font-extrabold text-stone-900">Regarde ton téléphone</h2>
            <p className="text-sm text-stone-500">
              {operator?.name} t'envoie une demande de confirmation pour {pack.priceFcfa} FCFA.
              Entre ton code secret pour valider.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-2 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <CheckCircle2 size={34} />
            </span>
            <h2 className="text-xl font-extrabold text-stone-900">Pack débloqué !</h2>
            <p className="text-sm text-stone-500">
              « {pack.title} » est à toi. Les {getPackLessons(pack.id).length} leçons sont
              maintenant accessibles, même hors-ligne.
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
        )}
      </div>
    </div>
  );
}
