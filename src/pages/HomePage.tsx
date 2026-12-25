import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CalendarCheck,
  Check,
  Compass,
  Ear,
  Flame,
  GraduationCap,
  Layers,
  MessageCircleQuestion,
  MessageSquare,
  Mic,
  PenLine,
  Play,
  Table2,
  Target,
  Trophy,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { LESSONS, LESSONS_BY_ID, PACKS, getPackLessons } from '../data/lessons';
import { CHAPTERS, chapterForPlacement } from '../data/curriculum';
import {
  chapterStats,
  currentChapter,
  nextUnit,
  unitLessons,
  unitTitle,
  unitUnlocked,
} from '../lib/curriculum';
import { CONJUGATION_TENSES } from '../data/conjugaison';
import { ALL_EXPRESSIONS } from '../data/realEnglish';
import { CULTURE_TIPS } from '../data/culture';
import { TOOLBOX_SUMMARY } from '../data/toolboxSummary';
import { SOUNDS } from '../data/sounds';
import { LISTENING } from '../data/listening';
import { WRITING_TASKS } from '../data/writing';
import { dailyChallenge, isDailyDone } from '../lib/daily';
import { CONVERSATIONS } from '../data/conversations';
import { levelFromXp, store, useMboka } from '../lib/store';
import { ArtListening, ArtReview, ArtStory, ArtWriting } from '../components/Illustrations';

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

/** Carte de référence (conjugueur, boîte à outils, anglais réel, culture, quiz). */
function RefCard({
  to,
  icon: Icon,
  label,
  hint,
  color,
}: {
  to: string;
  icon: LucideIcon;
  label: string;
  hint: string;
  color: string;
}) {
  return (
    <Link to={to} className="card !p-3 transition hover:-translate-y-0.5 hover:shadow-md">
      <span
        className="flex h-9 w-9 items-center justify-center rounded-full text-white"
        style={{ background: color }}
      >
        <Icon size={18} />
      </span>
      <p className="mt-2 text-sm font-bold leading-snug text-stone-900">{label}</p>
      <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-stone-400">{hint}</p>
    </Link>
  );
}

export default function HomePage() {
  useMboka();
  const due = store.dueCards().length;
  const isDone = (id: string) => store.isLessonDone(id);
  const startChapterId = store.progress.placement
    ? chapterForPlacement(store.progress.placement.level)
    : undefined;
  const pathChapter = currentChapter(
    CHAPTERS,
    LESSONS_BY_ID,
    isDone,
    (id) => store.isChapterPassed(id),
    startChapterId,
  );
  const pathStats = chapterStats(pathChapter, LESSONS_BY_ID, isDone);
  const pathUnit = nextUnit(pathChapter, LESSONS_BY_ID, isDone);
  const pathIndex = CHAPTERS.findIndex((c) => c.id === pathChapter.id) + 1;

  // « Continuer » suit le parcours : prochaine unité NON TERMINÉE du chapitre
  // de placement (ou du chapitre courant), et non la première leçon du pack.
  const continueLesson = pathUnit
    ? (unitLessons(pathUnit, LESSONS_BY_ID).find((l) => !isDone(l.id)) ?? null)
    : null;
  const continueUnitOpen = pathUnit
    ? unitUnlocked(
        pathUnit,
        pathChapter,
        LESSONS_BY_ID,
        (lesson) => store.isLessonUnlocked(lesson),
        store.hasActiveSubscription(),
      )
    : false;
  // Unité ouverte : on entre directement dans sa leçon à faire. Unité payante
  // non ouverte : on ouvre sa page, qui affiche l'offre d'abonnement en contexte.
  // Chapitre entièrement terminé : on propose son test de passage.
  const continueTarget = pathUnit
    ? continueUnitOpen && continueLesson
      ? {
          to: `/lesson/${continueLesson.id}`,
          title: continueLesson.title,
          goal: continueLesson.goal,
          minutes: continueLesson.durationMin,
        }
      : {
          to: `/parcours/${pathChapter.id}/${pathUnit.id}`,
          title: unitTitle(pathUnit, LESSONS_BY_ID),
          goal: `${pathUnit.lessonIds.length} leçon${pathUnit.lessonIds.length > 1 ? 's' : ''} de l’unité`,
          minutes: unitLessons(pathUnit, LESSONS_BY_ID).reduce((n, l) => n + l.durationMin, 0),
        }
    : {
        to: `/parcours/${pathChapter.id}/test`,
        title: `Test du chapitre ${pathIndex}`,
        goal: '8 questions, 7 bonnes réponses pour valider le chapitre.',
        minutes: 4,
      };
  const parcoursComplete =
    pathChapter.id === CHAPTERS[CHAPTERS.length - 1].id && pathStats.percent === 100;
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
  // Défi aligné sur le parcours : la prochaine leçon de l'unité en cours, et
  // jamais une leçon verrouillée (l'ancien tirage ignorait les deux).
  const challenge = dailyChallenge(LESSONS, store.progress, new Date(), {
    parcoursLesson: continueLesson,
    isUnlocked: (id) => {
      const lesson = LESSONS_BY_ID[id];
      return lesson ? store.isLessonUnlocked(lesson) : false;
    },
  });
  const doneToday = isDailyDone(store.progress);
  // Annonce du concours à la première ouverture de la semaine (garantie, sans
  // permission de notification) — voir lib/weeklyAnnouncement.ts.
  const showContest = store.shouldShowWeeklyAnnouncement();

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

      {/* Première victoire en 2 minutes : sans compte, sans attendre ----- */}
      {completedCount === 0 && !store.isConversationDone('s1') && (
        <Link
          to="/conversations/s1"
          className="relative block overflow-hidden rounded-3xl bg-brand-700 p-4 text-white shadow-lg shadow-brand-700/25 transition active:scale-[0.995]"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-100">
            🎯 Ta première victoire · 2 min · gratuit
          </p>
          <p className="mt-1 text-base font-extrabold leading-snug">
            Dis 3 phrases en anglais tout de suite
          </p>
          <p className="mt-1 text-xs leading-snug text-brand-100">
            Une conversation « Se présenter » : tu choisis quoi dire, tu écoutes, tu répètes. Sans
            compte.
          </p>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-brand-800">
            Essayer maintenant <ArrowRight size={14} />
          </span>
        </Link>
      )}

      {/* Parcours en chapitres : porte d'entrée principale -------------- */}
      <Link to="/parcours" className="card block !bg-brand-50/70 !ring-brand-200">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-brand-700">
            <Compass size={13} /> Mon parcours
          </p>
          <span className="chip">
            {pathStats.done}/{pathStats.total}
          </span>
        </div>
        <p className="mt-1 text-base font-extrabold text-stone-900">
          Chapitre {pathIndex} · {pathChapter.title}
        </p>
        <p className="text-xs text-stone-500">
          {pathUnit
            ? `Prochaine unité : ${unitTitle(pathUnit, LESSONS_BY_ID)}`
            : 'Chapitre terminé — passe le test du chapitre.'}
        </p>
        <div className="mt-2 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-sand-200">
            <div
              className="h-2 rounded-full bg-brand-600 transition-all"
              style={{ width: `${pathStats.percent}%` }}
            />
          </div>
          <ArrowRight size={16} className="shrink-0 text-brand-700" />
        </div>
      </Link>

      {/* Concours de la semaine : annonce vue une fois par semaine ----- */}
      {showContest && (
        <div className="card relative !border-brand-300 !bg-brand-50/70 !ring-brand-300">
          <button
            type="button"
            aria-label="Marquer l'annonce comme lue"
            onClick={() => void store.markWeeklyAnnouncementSeen()}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full text-stone-400 transition hover:bg-black/10"
          >
            <X size={16} />
          </button>
          <div className="flex items-start gap-3 pr-7">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white">
              <Trophy size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-stone-900">🏆 Nouveau concours de la semaine</p>
              <p className="mt-0.5 text-xs leading-snug text-stone-500">
                10 questions imposées, un score immédiat, la moyenne de ton pays. Le tirage change
                chaque lundi — à toi de jouer.
              </p>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <Link
              to="/communaute"
              onClick={() => void store.markWeeklyAnnouncementSeen()}
              className="btn-primary flex-1 !py-2 text-xs"
            >
              Jouer le concours
            </Link>
            <button
              type="button"
              onClick={() => void store.markWeeklyAnnouncementSeen()}
              className="btn-outline flex-1 !py-2 text-xs"
            >
              Plus tard
            </button>
          </div>
        </div>
      )}

      {/* Carte « continuer » — l'action principale, mise en avant ---- */}
      {!parcoursComplete ? (
        <Link
          to={continueTarget.to}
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
          <h2 className="relative text-lg font-extrabold leading-tight text-stone-900">
            {continueTarget.title}
          </h2>
          <p className="mt-1 max-w-[80%] text-sm leading-snug text-stone-500">
            {continueTarget.goal}
          </p>
          <div className="mt-3 flex items-center gap-2 text-[11px] text-stone-400">
            <span className="rounded-full bg-black/25 px-2 py-0.5">{continueTarget.minutes} min</span>
            <span className="rounded-full bg-black/25 px-2 py-0.5">
              Chapitre {pathIndex} · {pathChapter.title}
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="h-1.5 w-full max-w-[180px] overflow-hidden rounded-full bg-black/30">
              <div
                className="lesson-progress h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700"
                style={{ width: `${pathStats.percent}%` }}
              />
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 text-sm font-bold text-[#3a1f12] shadow">
              Commencer <ArrowRight size={16} />
            </span>
          </div>
        </Link>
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

      {/* Parler : conversations guidées (choisir, écouter, répéter) ------ */}
      <Link
        to="/conversations"
        className="card flex items-center gap-3 !p-4 transition hover:-translate-y-0.5"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white">
          <Mic size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-stone-900">🗣️ Parler — conversations guidées</p>
          <p className="text-sm text-stone-500">
            Au marché, à la douane, en entretien : choisis ta réponse et répète à voix haute.
          </p>
          <p className="mt-0.5 text-xs font-semibold text-brand-800">
            {CONVERSATIONS.filter((c) => store.isConversationDone(c.id)).length}/{CONVERSATIONS.length}{' '}
            conversations terminées
          </p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-brand-800" />
      </Link>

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
        </div>
      </section>

      {/* Sons difficiles ------------------------------------------- */}
      <Link
        to="/sounds"
        className="card flex items-center gap-3 !p-4 transition hover:-translate-y-0.5 hover:!ring-sky-700/70"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-600/90 text-white">
          <Ear size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-stone-900">Sons difficiles</p>
          <p className="text-sm text-stone-500">
            Accent britannique : paires, QCM d’écoute, shadowing — sans IA, hors-ligne.
          </p>
          <p className="mt-0.5 text-xs font-semibold text-sky-300">
            {SOUNDS.filter((s) => store.isSoundDone(s.id)).length}/{SOUNDS.length} fiches maîtrisées
          </p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-sky-300" />
      </Link>

      {/* Packs de leçons : une carte par pack ---------------------- */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-stone-400">
            Packs de leçons
          </h2>
          <Link to="/packs" className="text-xs font-semibold text-brand-800">
            Tout voir
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {PACKS.filter((p) => p.section !== 'grammar' && p.section !== 'parcours').map((pack) => {
            const lessons = getPackLessons(pack.id);
            const doneCount = lessons.filter((l) => store.isLessonDone(l.id)).length;
            const allDone = doneCount === lessons.length;
            const percent = lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0;
            return (
              <Link
                key={pack.id}
                to="/packs"
                className="card flex flex-col gap-2 !p-3 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full text-white"
                    style={{ background: pack.color }}
                  >
                    {allDone ? <Check size={15} /> : <Layers size={15} />}
                  </span>
                  <span className="text-[11px] font-semibold text-stone-400">
                    {doneCount}/{lessons.length}
                  </span>
                </div>
                <p className="line-clamp-2 text-sm font-bold leading-snug text-stone-900">
                  {pack.title}
                </p>
                <p className="line-clamp-2 text-[11px] leading-snug text-stone-400">
                  {pack.subtitle}
                </p>
                <div className="mt-auto h-1 overflow-hidden rounded-full bg-sand-200">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${percent}%`, background: pack.color }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Références & jeux : cartes sorties de la page Grammaire ---- */}
      <section className="space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider text-stone-400">
          Références &amp; jeux
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <RefCard
            to="/conjugaison"
            icon={Table2}
            label="Conjugueur"
            hint={`${CONJUGATION_TENSES.length} temps, tableaux et verbes irréguliers`}
            color="#b4522b"
          />
          <RefCard
            to="/toolbox"
            icon={Wrench}
            label="Boîte à outils"
            hint={`${TOOLBOX_SUMMARY.phrases} phrases + ${TOOLBOX_SUMMARY.entries} mots utiles`}
            color="#0284c7"
          />
          <RefCard
            to="/real-english"
            icon={MessageCircleQuestion}
            label="Anglais réel — parlé"
            hint={`${ALL_EXPRESSIONS.length} expressions que les manuels n’écrivent pas`}
            color="#f97316"
          />
          <RefCard
            to="/culture"
            icon={Compass}
            label="Réflexes culturels — US / UK"
            hint={`${CULTURE_TIPS.length} réflexes : miles, dollars, formel ou pas`}
            color="#0d9488"
          />
          <RefCard
            to="/quiz/modaux"
            icon={GraduationCap}
            label="Jeux de quiz"
            hint="Quiz verbes modaux et quiz boîte à outils"
            color="#7c3aed"
          />
        </div>
      </section>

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
