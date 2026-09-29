import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Ear,
  Flame,
  Headphones,
  MessageSquare,
  Music,
  Play,
  Repeat,
  Target,
  Zap,
} from 'lucide-react';
import { LESSONS, PACKS } from '../data/lessons';
import { SONGS } from '../data/songs';
import { t } from '../lib/i18n';
import { SOUNDS } from '../data/sounds';
import { LISTENING } from '../data/listening';
import { WRITING_TASKS } from '../data/writing';
import { dailyChallenge, isDailyDone } from '../lib/daily';
import { levelFromXp, store, useMboka } from '../lib/store';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 6) return 'Bonne nuit 🌙';
  if (h < 12) return 'Bonjour 👋';
  if (h < 18) return 'Bon après-midi ☀️';
  return 'Bonsoir 🌇';
}

export default function HomePage() {
  useMboka();
  const due = store.dueCards().length;
  const next = store.nextLesson(LESSONS);
  const completedCount = Object.keys(store.progress.completedLessons).length;
  const level = levelFromXp(store.progress.xp);

  // Détection connexion faible (fiche §8.3) : proposition du mode lite une
  // seule fois, jamais re-demandée — l'utilisateur décide, l'app ne force pas.
  const conn =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } })
          .connection
      : undefined;
  const weakConnection =
    (conn?.saveData ?? false) || ['slow-2g', '2g'].includes(conn?.effectiveType ?? '');
  const proposeLite = weakConnection && !store.progress.dataSaverProposed && !store.settings.dataSaver;

  return (
    <div className="space-y-5 p-4 pt-6">
      {/* En-tête */}
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm text-stone-500">{greeting()}</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">
            Mboka <span className="text-brand-700">Talk</span>
          </h1>
          <p className="text-xs text-stone-500">Apprends l’anglais, même avec peu de connexion.</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className="chip">
            <Flame size={13} className="text-orange-500" />
            {store.progress.streak} jour{store.progress.streak > 1 ? 's' : ''}
          </span>
          <span className="chip">
            <Zap size={13} className="text-yellow-500" />
            {store.progress.xp} XP
          </span>
        </div>
      </header>

      {/* Carte « continuer » */}
      {next ? (
        <button
          type="button"
          onClick={() => {
            window.location.hash = `#/lesson/${next.id}`;
          }}
          className="card block w-full cursor-pointer text-left transition hover:shadow-md"
        >
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-700">
            <Play size={14} />
            Continuer
          </div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-stone-900">{next.title}</h2>
              <p className="mt-0.5 text-sm text-stone-500">{next.goal}</p>
              <div className="mt-2 flex items-center gap-2 text-xs text-stone-400">
                <span>{next.durationMin} min</span>
                <span>•</span>
                <span>
                  Leçon {next.order} du pack « {PACKS.find((p) => p.id === next.packId)?.title} »
                </span>
              </div>
            </div>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white shadow">
              <ArrowRight size={22} />
            </span>
          </div>
        </button>
      ) : (
        <div className="card">
          <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
            <Target size={18} className="text-brand-700" /> Bravo, leçons terminées !
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Toutes les leçons débloquées sont finies. Continue avec la révision pour ancrer ton
            vocabulaire.
          </p>
        </div>
      )}

      {/* Défi du jour (fiche §4.3) : une seule chose à faire */}
      {(() => {
        const challenge = dailyChallenge(LESSONS, store.progress);
        if (!challenge) return null;
        const doneToday = isDailyDone(store.progress);
        const href =
          challenge.kind === 'lesson' ? `/lesson/${challenge.lesson.id}` : `/sound/${challenge.focusId}`;
        return (
          <Link
            to={href}
            className={`card flex items-center gap-3 !border-orange-200 !bg-orange-50/50 transition hover:shadow-md ${
              doneToday ? 'opacity-60' : ''
            }`}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white">
              {doneToday ? <CalendarCheck size={20} /> : <Flame size={20} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-stone-900">
                🔥 Défi du jour {doneToday && <span className="text-sm font-normal text-success-600">— réussi !</span>}
              </p>
              <p className="truncate text-sm text-stone-500">
                {challenge.kind === 'lesson' ? challenge.lesson.title : challenge.title}
              </p>
              <p className="text-[11px] font-semibold text-orange-600">
                {challenge.label}
                {!doneToday && ' · +5 XP'}
              </p>
            </div>
            <ArrowRight size={18} className="shrink-0 text-orange-400" />
          </Link>
        );
      })()}

      {/* Proposition mode lite — connexion faible détectée (fiche §8.3) */}
      {proposeLite && (
        <div className="card !border-amber-300 !bg-amber-50">
          <p className="text-sm font-semibold text-stone-900">📶 Connexion lente détectée</p>
          <p className="mt-1 text-xs text-stone-500">
            Active le mode économie de données : l'app utilise la voix de ton téléphone au lieu des
            fichiers audio — ton forfait n'est pas consommé. Tu pourras changer d'avis dans
            Réglages.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className="btn-primary flex-1 !py-2 text-xs"
              onClick={() => void store.answerDataSaverProposal(true)}
            >
              Activer le mode lite
            </button>
            <button
              type="button"
              className="btn-outline flex-1 !py-2 text-xs"
              onClick={() => void store.answerDataSaverProposal(false)}
            >
              Non merci
            </button>
          </div>
        </div>
      )}

      {/* Parrainage WhatsApp (fiche §7.3) — tant que pas utilisé */}
      {!store.progress.referralUsed && (
        <Link
          to="/referral"
          className="card flex items-center gap-3 !border-green-200 !bg-green-50/60 transition hover:shadow-md"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
            <MessageSquare size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-stone-900">👥 Invite un ami, débloque le pack Voyage</p>
            <p className="text-sm text-stone-500">
              Un code à partager sur WhatsApp — le pack « Voyage &amp; Entretien » offert pour vous
              deux (1 500 FCFA).
            </p>
            <p className="text-[11px] font-semibold text-green-700">via WhatsApp · sans internet après</p>
          </div>
          <ArrowRight size={18} className="shrink-0 text-green-400" />
        </Link>
      )}

      {/* Test de niveau (fiche §6.3) — au premier lancement */}
      {!store.progress.placement && !store.progress.placementSkipped && (
        <Link
          to="/placement"
          className="card flex items-center gap-3 !border-brand-300 !bg-brand-50/60 transition hover:shadow-md"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white">
            <Target size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-stone-900">📍 Petit test de niveau (4 min)</p>
            <p className="text-sm text-stone-500">
              12 questions pour te proposer le bon point de départ. Optionnel, oriente sans bloquer.
            </p>
          </div>
          <ArrowRight size={18} className="shrink-0 text-brand-400" />
        </Link>
      )}

      {/* Écoute progressive (fiche §6.1) */}
      <Link
        to="/listening"
        className="card flex items-center gap-3 !border-sky-200 !bg-sky-50/60 transition hover:shadow-md"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white">
          <Headphones size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-stone-900">
            🗣️ Écoute progressive —{' '}
            <span className="rounded-full bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-700">
              GRATUIT
            </span>
          </p>
          <p className="text-sm text-stone-500">
            Des dialogues réels à comprendre — ton oreille d'abord, la transcription si tu veux.
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-sky-700">
            {LISTENING.filter((e) => store.isListenDone(e.id)).length}/{LISTENING.length} dialogues
            travaillés
          </p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-sky-400" />
      </Link>

      {/* Écrit guidé (fiche §6.2) */}
      <Link
        to="/writing"
        className="card flex items-center gap-3 !border-emerald-200 !bg-emerald-50/50 transition hover:shadow-md"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
          <MessageSquare size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-stone-900">
            ✍️ Écrire en vrai —{' '}
            <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
              GRATUIT
            </span>
          </p>
          <p className="text-sm text-stone-500">
            SMS, WhatsApp, e-mail : des messages que tu enverras vraiment, corrigés sur ton
            téléphone.
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-emerald-700">
            {WRITING_TASKS.filter((t) => store.isWritingDone(t.id)).length}/{WRITING_TASKS.length}{' '}missions
            complétées
          </p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-emerald-400" />
      </Link>

      {/* Apprendre par les chansons (fiche §11) — seul module qui exige une connexion */}
      <Link
        to="/songs"
        className="card flex items-center gap-3 !border-violet-200 !bg-violet-50/60 transition hover:shadow-md"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white">
          <Music size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-stone-900">🎵 {t('home.songs')}</p>
          <p className="text-sm text-stone-500">{t('home.songs.desc')}</p>
          <p className="mt-0.5 text-[11px] font-semibold text-amber-700">
            ⚠️ {t('songs.online')} ·{' '}
            {SONGS.filter((s) => store.isSongDone(s.id)).length}/{SONGS.length} travaillées
          </p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-violet-400" />
      </Link>

      {/* Module Sons difficiles — gratuit */}
      <Link
        to="/packs"
        className="card flex items-center gap-3 !border-sky-200 !bg-sky-50/60 transition hover:shadow-md"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white">
          <Ear size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-stone-900">
            🎧 Sons difficiles —{' '}
            <span className="rounded-full bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-700">
              GRATUIT
            </span>
          </p>
          <p className="text-sm text-stone-500">
            ship/sheep, think/sink, le « h »… entraîne ton oreille, sans micro ni IA.
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-sky-700">
            {SOUNDS.filter((s) => store.isSoundDone(s.id)).length}/{SOUNDS.length} sons travaillés
          </p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-sky-400" />
      </Link>

      {/* Révision du jour */}
      <Link
        to="/review"
        className={`card flex items-center justify-between transition hover:shadow-md ${
          due > 0 ? 'ring-orange-200' : ''
        }`}
      >
        <div className="flex items-center gap-3">
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-full ${
              due > 0 ? 'bg-orange-100 text-orange-600' : 'bg-stone-100 text-stone-400'
            }`}
          >
            <Repeat size={22} />
          </span>
          <div>
            <p className="font-semibold text-stone-900">Révision du jour</p>
            <p className="text-sm text-stone-500">
              {due > 0 ? `${due} carte${due > 1 ? 's' : ''} à revoir` : 'Rien de dû — parfait !'}
            </p>
          </div>
        </div>
        {due > 0 && <ArrowRight size={18} className="text-stone-400" />}
      </Link>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card !p-3 text-center">
          <CalendarCheck size={18} className="mx-auto mb-1 text-brand-700" />
          <p className="text-lg font-extrabold text-stone-900">{completedCount}</p>
          <p className="text-[11px] text-stone-500">leçons finies</p>
        </div>
        <div className="card !p-3 text-center">
          <Zap size={18} className="mx-auto mb-1 text-yellow-500" />
          <p className="text-lg font-extrabold text-stone-900">{level.level}</p>
          <p className="text-[11px] text-stone-500">niveau</p>
        </div>
        <div className="card !p-3 text-center">
          <Target size={18} className="mx-auto mb-1 text-sky-600" />
          <p className="text-lg font-extrabold text-stone-900">{store.cards.length}</p>
          <p className="text-[11px] text-stone-500">mots appris</p>
        </div>
      </div>

      {/* Défi du jour (petit coup de pouce) */}
      <div className="card border-dashed !border-brand-300 !bg-brand-50/60">
        <p className="text-sm font-semibold text-brand-900">💡 Le secret qui marche</p>
        <p className="mt-1 text-sm text-brand-800/80">
          5 minutes chaque jour valent mieux qu’une heure par semaine. La répétition espacée s’en
          occupe : réviser un peu et souvent.
        </p>
      </div>

      <footer className="pb-2 pt-2 text-center text-[11px] text-stone-400">
        Mboka Talk — prototype V1 · 100% hors-ligne · données locales uniquement
      </footer>
    </div>
  );
}
