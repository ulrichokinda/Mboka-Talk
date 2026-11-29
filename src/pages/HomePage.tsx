import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CalendarCheck,
  Flame,
  Layers,
  MessageSquare,
  PenLine,
  Play,
  Target,
  Users,
  Zap,
} from 'lucide-react';
import { LESSONS, PACKS } from '../data/lessons';
import { SONGS } from '../data/songs';
import { SOUNDS } from '../data/sounds';
import { LISTENING } from '../data/listening';
import { WRITING_TASKS } from '../data/writing';
import { dailyChallenge, isDailyDone } from '../lib/daily';
import { levelFromXp, store, useMboka } from '../lib/store';
import { ArtListening, ArtReview, ArtSongs, ArtStory, ArtWriting } from '../components/Illustrations';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 6) return 'Bonne nuit 🌙';
  if (h < 12) return 'Bonjour 👋';
  if (h < 18) return 'Bon après-midi ☀️';
  return 'Bonsoir 🌇';
}

/** Tuile d'accès rapide : illustration d'abord, texte ensuite (lisible sans lire). */
function Tile({
  to,
  art,
  label,
  hint,
  progress,
}: {
  to: string;
  art: ReactNode;
  label: string;
  hint: string;
  progress: string;
}) {
  return (
    <Link to={to} className="tile group">
      <div className="tile-art">
        <div className="absolute inset-0 flex items-center justify-center [&>svg]:h-full [&>svg]:w-full">
          {art}
        </div>
      </div>
      <p className="text-sm font-bold text-stone-900">{label}</p>
      <p className="text-xs leading-snug text-stone-400">{hint}</p>
      <p className="mt-1 text-[11px] font-semibold text-brand-800">{progress}</p>
      <ArrowRight
        size={16}
        className="absolute right-3 top-3 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-brand-800"
      />
    </Link>
  );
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
  const challenge = dailyChallenge(LESSONS, store.progress);
  const doneToday = isDailyDone(store.progress);

  return (
    <div className="stagger space-y-5 p-4 pt-6">
      {/* En-tête ------------------------------------------------------- */}
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-white shadow-lg shadow-brand-700/30 ring-1 ring-white/10"
            style={{ backgroundImage: 'linear-gradient(160deg,#e18e5a,#b4522b)' }}
            aria-hidden="true"
          >
            M
          </span>
          <div>
            <p className="text-xs font-medium text-stone-400">{greeting()}</p>
            <h1 className="text-xl font-extrabold tracking-tight text-stone-900">
              Mboka <span className="text-brand-600">Talk</span>
            </h1>
            <p className="text-[11px] text-stone-500">L’anglais du quotidien, même hors-ligne.</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className="chip">
            <Flame size={13} className="text-orange-400" />
            {store.progress.streak} j
          </span>
          <span className="chip">
            <Zap size={13} className="text-yellow-400" />
            {store.progress.xp} XP
          </span>
        </div>
      </header>

      {/* Carte « continuer » — l'action principale, mise en avant ---- */}
      {next ? (
        <button
          type="button"
          onClick={() => {
            window.location.hash = `#/lesson/${next.id}`;
          }}
          className="relative block w-full overflow-hidden rounded-3xl p-5 text-left shadow-xl shadow-black/30 ring-1 ring-sand-200/80 transition active:scale-[0.995]"
          style={{
            backgroundImage:
              'linear-gradient(150deg, rgba(90,45,24,0.85) 0%, #262a31 55%, #1d2026 100%)',
          }}
        >
          <span className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-brand-500/25 blur-2xl anim-halo" />
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brand-800">
            <Play size={13} />
            Continuer
          </div>
          <h2 className="relative text-lg font-extrabold leading-tight text-stone-900">{next.title}</h2>
          <p className="mt-1 max-w-[80%] text-sm leading-snug text-stone-500">{next.goal}</p>
          <div className="mt-3 flex items-center gap-2 text-[11px] text-stone-400">
            <span className="rounded-full bg-black/25 px-2 py-0.5">{next.durationMin} min</span>
            <span className="rounded-full bg-black/25 px-2 py-0.5">
              Leçon {next.order} · {PACKS.find((p) => p.id === next.packId)?.title}
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="h-1.5 w-full max-w-[180px] overflow-hidden rounded-full bg-black/30">
              <div
                className="lesson-progress h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700"
                style={{
                  width: `${LESSONS.length ? Math.min(100, Math.round((completedCount / LESSONS.length) * 100)) : 0}%`,
                }}
              />
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 text-sm font-bold text-[#3a1f12] shadow">
              Commencer <ArrowRight size={16} />
            </span>
          </div>
        </button>
      ) : (
        <div className="card">
          <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
            <Target size={18} className="text-brand-600" /> Bravo, leçons terminées !
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Toutes les leçons débloquées sont finies. Continue avec la révision pour ancrer ton
            vocabulaire.
          </p>
        </div>
      )}

      {/* Défi du jour : une seule chose à faire --------------------- */}
      {challenge && (
        <Link
          to={challenge.kind === 'lesson' ? `/lesson/${challenge.lesson.id}` : `/sound/${challenge.focusId}`}
          className={`card flex items-center gap-3 !bg-orange-950/50 !p-4 !ring-orange-800/60 transition hover:-translate-y-0.5 ${
            doneToday ? 'opacity-60' : ''
          }`}
        >
          <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-500/90 text-white">
            {doneToday ? <CalendarCheck size={20} /> : <Flame size={20} className="anim-float" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-stone-900">
              🔥 Défi du jour{' '}
              {doneToday && <span className="text-sm font-normal text-success-600">— réussi !</span>}
            </p>
            <p className="truncate text-sm text-stone-500">
              {challenge.kind === 'lesson' ? challenge.lesson.title : challenge.title}
            </p>
            <p className="text-xs font-semibold text-orange-300">
              {challenge.label}
              {!doneToday && ' · +5 XP'}
            </p>
          </div>
          <ArrowRight size={18} className="shrink-0 text-orange-300" />
        </Link>
      )}

      {/* Phrase du jour : production écrite quotidienne (fiche §13.16) -- */}
      <Link
        to="/phrase-du-jour"
        className="card flex items-center gap-3 !p-4 transition hover:-translate-y-0.5"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white">
          <PenLine size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-stone-900">✍️ La phrase du jour</p>
          <p className="text-sm text-stone-500">
            Une phrase à écrire en anglais — gardée sur ton téléphone.
          </p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-brand-800" />
      </Link>

      {/* Communauté : échange dans l'appli, 2 à 5 apprenants (fiche §13.17.10) */}
      <Link
        to="/communaute"
        className="card flex items-center gap-3 !p-4 transition hover:-translate-y-0.5"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-600/90 text-white">
          <Users size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-stone-900">🤝 Communauté</p>
          <p className="text-sm text-stone-500">
            Écris une phrase, fais-la corriger, défends ton pays au concours de la semaine.
          </p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-teal-300" />
      </Link>

      {/* Parcours : quatre entrées illustrées ----------------------- */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-stone-400">Ton parcours</h2>
          <Link to="/packs" className="text-xs font-semibold text-brand-800">
            Tout voir
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Tile
            to="/listening"
            art={<ArtListening />}
            label="Écouter"
            hint="Des dialogues réels, à ton rythme."
            progress={`${LISTENING.filter((e) => store.isListenDone(e.id)).length}/${LISTENING.length} dialogues`}
          />
          <Tile
            to="/writing"
            art={<ArtWriting />}
            label="Écrire"
            hint="SMS, WhatsApp, e-mail : corrigés."
            progress={`${WRITING_TASKS.filter((w) => store.isWritingDone(w.id)).length}/${WRITING_TASKS.length} missions`}
          />
          <Tile
            to="/stories"
            art={<ArtStory />}
            label="Histoires"
            hint="Des récits courts avec leur audio."
            progress="Lire & écouter"
          />
          <Tile
            to="/songs"
            art={<ArtSongs />}
            label="Chansons"
            hint="Apprendre en chantant."
            progress={`${SONGS.filter((s) => store.isSongDone(s.id)).length}/${SONGS.length} travaillées`}
          />
        </div>
      </section>

      {/* Sons difficiles ------------------------------------------- */}
      <Link
        to="/packs"
        className="card flex items-center gap-3 !p-4 transition hover:-translate-y-0.5 hover:!ring-sky-700/70"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-600/90 text-white">
          <Layers size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-stone-900">
            Sons difficiles{' '}
            <span className="rounded-full bg-emerald-900/50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
              GRATUIT
            </span>
          </p>
          <p className="text-sm text-stone-500">ship/sheep, think/sink, le « h »… sans micro ni IA.</p>
          <p className="mt-0.5 text-xs font-semibold text-sky-300">
            {SOUNDS.filter((s) => store.isSoundDone(s.id)).length}/{SOUNDS.length} sons travaillés
          </p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-sky-300" />
      </Link>

      {/* Révision + statistiques ----------------------------------- */}
      <Link
        to="/review"
        className={`card flex items-center gap-3 !p-0 transition hover:-translate-y-0.5 ${
          due > 0 ? '!ring-orange-800/70' : ''
        }`}
      >
        <div className="h-24 w-24 shrink-0 overflow-hidden">
          <ArtReview className="h-full w-full" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-stone-900">Révision du jour</p>
          <p className="text-sm text-stone-500">
            {due > 0 ? `${due} carte${due > 1 ? 's' : ''} à revoir` : 'Rien de dû — parfait !'}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-brand-800">
            {due > 0 ? 'Réviser 3 min' : 'Reviens demain'}
          </p>
        </div>
        <ArrowRight size={18} className="mr-4 shrink-0 text-stone-400" />
      </Link>

      <div className="grid grid-cols-3 gap-3">
        <div className="card !p-3 text-center">
          <CalendarCheck size={18} className="mx-auto mb-1 text-brand-600" />
          <p className="text-lg font-extrabold text-stone-900">{completedCount}</p>
          <p className="text-[11px] text-stone-500">leçons finies</p>
        </div>
        <div className="card !p-3 text-center">
          <Zap size={18} className="mx-auto mb-1 text-yellow-400" />
          <p className="text-lg font-extrabold text-stone-900">{level.level}</p>
          <p className="text-[11px] text-stone-500">niveau</p>
        </div>
        <div className="card !p-3 text-center">
          <Target size={18} className="mx-auto mb-1 text-sky-400" />
          <p className="text-lg font-extrabold text-stone-900">{store.cards.length}</p>
          <p className="text-[11px] text-stone-500">mots appris</p>
        </div>
      </div>

      {/* Proposition mode lite — connexion faible détectée (fiche §8.3) */}
      {proposeLite && (
        <div className="card !bg-amber-950/50 !ring-amber-800/70">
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
          className="card flex items-center gap-3 !bg-green-950/50 !p-4 !ring-green-800/60 transition hover:-translate-y-0.5"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
            <MessageSquare size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-stone-900">👥 Invite un ami, débloque le pack Voyage</p>
            <p className="text-sm text-stone-500">
              Un code à partager sur WhatsApp — le pack « Voyage &amp; Entretien » offert pour vous
              deux (1 500 FCFA).
            </p>
          </div>
          <ArrowRight size={18} className="shrink-0 text-green-300" />
        </Link>
      )}

      {/* Certificat de niveau (fiche §13.17.8) — après le test seulement */}
      {store.progress.placement && (
        <Link
          to="/certificat"
          className="card flex items-center gap-3 !p-4 transition hover:-translate-y-0.5"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-600/90 text-white">
            <Award size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-stone-900">🎓 Mon certificat de niveau</p>
            <p className="text-sm text-stone-500">
              Niveau {store.progress.placement.level.toUpperCase()} — une carte vérifiable à
              partager sur WhatsApp.
            </p>
          </div>
          <ArrowRight size={18} className="shrink-0 text-amber-300" />
        </Link>
      )}

      {/* Test de niveau (fiche §6.3) — au premier lancement */}
      {!store.progress.placement && !store.progress.placementSkipped && (
        <Link
          to="/placement"
          className="card flex items-center gap-3 !bg-brand-50 !p-4 !ring-brand-300 transition hover:-translate-y-0.5"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white">
            <Target size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-stone-900">📍 Petit test de niveau (4 min)</p>
            <p className="text-sm text-stone-500">
              12 questions pour te proposer le bon point de départ. Optionnel, oriente sans bloquer.
            </p>
          </div>
          <ArrowRight size={18} className="shrink-0 text-brand-800" />
        </Link>
      )}

      {/* Conseil du jour ------------------------------------------- */}
      <div className="card border-dashed !border-brand-300/70 !bg-brand-50/60">
        <p className="text-sm font-semibold text-brand-900">💡 Le secret qui marche</p>
        <p className="mt-1 text-sm text-stone-500">
          5 minutes chaque jour valent mieux qu’une heure par semaine. La répétition espacée s’en
          occupe : réviser un peu et souvent.
        </p>
      </div>

      <footer className="pb-2 pt-2 text-center text-[11px] text-stone-400">
        Mboka Talk — V1 · 100% hors-ligne · données locales uniquement
      </footer>
    </div>
  );
}
