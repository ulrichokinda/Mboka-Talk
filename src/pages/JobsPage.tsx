import { Link } from 'react-router-dom';
import { ArrowLeft, Briefcase, ChevronRight, Crown, Lock } from 'lucide-react';
import { CHAPTERS, CHAPTERS_BY_ID, chapterForPlacement } from '../data/curriculum';
import { LESSONS_BY_ID } from '../data/lessons';
import { store, useMboka } from '../lib/store';
import {
  chapterStats,
  chapterUnlocked,
  nextUnit,
  unitTitle,
} from '../lib/curriculum';
import { formatFcfa, SUBSCRIPTION_PRICE_FCFA } from '../lib/subscription';

/** Chapitres métiers du parcours (modules professionnels existants). */
const JOB_CHAPTER_IDS = ['c7', 'c8', 'c9', 'c10', 'c11'];

/**
 * Bifurcation métier : les 5 chapitres professionnels du parcours, avec leur
 * progression et un accès direct à la prochaine unité. Le contenu existait déjà
 * (modules chauffeur, sécurité, hôtellerie, aéroport/tourisme, vente et
 * relation client) : cet écran est la porte d'entrée « mon métier ».
 */
export default function JobsPage() {
  useMboka();
  const isDone = (id: string) => store.isLessonDone(id);
  const isPassed = (id: string) => store.isChapterPassed(id);
  const startChapterId = store.progress.placement
    ? chapterForPlacement(store.progress.placement.level)
    : undefined;
  const subscribed = store.hasActiveSubscription();
  const jobs = JOB_CHAPTER_IDS.map((id) => CHAPTERS_BY_ID[id]).filter(Boolean);

  return (
    <div className="space-y-4 p-4 pt-6">
      <Link to="/parcours" className="flex items-center gap-1 text-xs font-semibold text-stone-500">
        <ArrowLeft size={14} /> Parcours
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">Ton métier en anglais</h1>
        <p className="text-sm text-stone-500">
          Cinq parcours professionnels, chacun adossé à un chapitre du parcours. Tu peux les suivre
          en parallèle : tu reprends ensuite là où tu t’étais arrêté.
        </p>
      </div>

      {jobs.map((chapter) => {
        const stats = chapterStats(chapter, LESSONS_BY_ID, isDone);
        const unlocked = chapterUnlocked(
          chapter,
          CHAPTERS,
          LESSONS_BY_ID,
          isDone,
          isPassed,
          startChapterId,
        );
        const next = nextUnit(chapter, LESSONS_BY_ID, isDone);
        const to = unlocked && next ? `/parcours/${chapter.id}/${next.id}` : '/packs';
        const locked = !unlocked;

        return (
          <Link
            key={chapter.id}
            to={to}
            className={`card block !p-4 transition hover:-translate-y-0.5 ${
              locked ? 'opacity-70' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wide text-stone-400">
                  {chapter.level} · {stats.done}/{stats.total} unités
                </p>
                <p className="flex items-center gap-1.5 text-sm font-bold text-stone-900">
                  <Briefcase size={15} style={{ color: chapter.color }} /> {chapter.title}
                </p>
                <p className="text-xs text-stone-500">{chapter.subtitle}</p>
              </div>
              {locked ? (
                <Lock size={16} className="shrink-0 text-stone-400" />
              ) : (
                <ChevronRight size={18} className="shrink-0 text-stone-300" />
              )}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-sand-200">
                <div
                  className="h-2 rounded-full transition-all"
                  style={{ width: `${stats.percent}%`, background: chapter.color }}
                />
              </div>
              <span className="text-xs font-semibold text-stone-500">{stats.percent} %</span>
            </div>

            {locked ? (
              <p className="mt-2 text-xs text-stone-500">
                Ouvre ce chapitre en terminant le précédent à 80 % (ou avec son test de passage).
              </p>
            ) : next ? (
              <p className="mt-2 text-xs text-stone-500">
                Prochaine unité : <span className="font-semibold">{unitTitle(next, LESSONS_BY_ID)}</span>
              </p>
            ) : (
              <p className="mt-2 text-xs text-stone-500">Chapitre terminé — passe son test.</p>
            )}
          </Link>
        );
      })}

      {!subscribed && (
        <Link to="/packs" className="btn-primary w-full">
          <Crown size={16} /> Débloquer les parcours métiers —{' '}
          {formatFcfa(SUBSCRIPTION_PRICE_FCFA)}/mois
        </Link>
      )}
    </div>
  );
}
