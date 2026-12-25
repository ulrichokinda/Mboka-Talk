import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Crown,
  Ear,
  Headphones,
  Lock,
  Repeat,
} from 'lucide-react';
import { CHAPTERS, CHAPTERS_BY_ID, chapterForPlacement } from '../data/curriculum';
import { LESSONS_BY_ID } from '../data/lessons';
import { store, useMboka } from '../lib/store';
import {
  chapterUnlocked,
  isReviewUnit,
  requiredChapter,
  unitLessons,
  unitTitle,
  unitUnlocked,
} from '../lib/curriculum';
import { formatFcfa, SUBSCRIPTION_PRICE_FCFA } from '../lib/subscription';

/** Une unité : sa liste de leçons (contenu existant), son son, son écoute. */
export default function UnitPage() {
  useMboka();
  const { chapterId, unitId } = useParams<{ chapterId: string; unitId: string }>();
  const chapter = chapterId ? CHAPTERS_BY_ID[chapterId] : undefined;
  const unit = chapter?.units.find((u) => u.id === unitId);

  if (!chapter || !unit) {
    return (
      <div className="space-y-3 p-6 text-center">
        <p className="text-stone-500">Cette unité n’existe pas.</p>
        <Link to="/parcours" className="btn-primary">
          Retour au parcours
        </Link>
      </div>
    );
  }

  const isDone = (id: string) => store.isLessonDone(id);
  const unlocked = chapterUnlocked(
    chapter,
    CHAPTERS,
    LESSONS_BY_ID,
    isDone,
    (id) => store.isChapterPassed(id),
    store.progress.placement ? chapterForPlacement(store.progress.placement.level) : undefined,
  );
  const open = unitUnlocked(
    unit,
    chapter,
    LESSONS_BY_ID,
    (lesson) => store.isLessonUnlocked(lesson),
    store.hasActiveSubscription(),
  );
  const chapterIndex = CHAPTERS.findIndex((c) => c.id === chapter.id);
  // Prérequis réel : chapitre précédent, ou chapitre de bifurcation (métiers).
  const required = requiredChapter(chapter, CHAPTERS);
  const requiredNumber = required ? CHAPTERS.findIndex((c) => c.id === required.id) + 1 : 0;

  // Unité suivante réelle : la prochaine unité de contenu du chapitre, sinon
  // le test de passage (la révision est accessible depuis la liste).
  const contentUnits = chapter.units.filter((u) => !isReviewUnit(u));
  const unitIndex = contentUnits.findIndex((u) => u.id === unit.id);
  const nextInChapter = unitIndex >= 0 ? contentUnits[unitIndex + 1] : undefined;
  const nextTo = nextInChapter
    ? `/parcours/${chapter.id}/${nextInChapter.id}`
    : `/parcours/${chapter.id}/test`;

  return (
    <div className="space-y-4 p-4 pt-6">
      <Link to="/parcours" className="flex items-center gap-1 text-xs font-semibold text-stone-500">
        <ArrowLeft size={14} /> Parcours
      </Link>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-wide text-stone-400">
          Chapitre {chapterIndex + 1} · {chapter.level} · {chapter.title}
        </p>
        <h1 className="text-2xl font-extrabold text-stone-900">{unitTitle(unit, LESSONS_BY_ID)}</h1>
        <p className="text-sm text-stone-500">
          {isReviewUnit(unit)
            ? 'Session de révision : les cartes dues reviennent au bon moment.'
            : `${unit.lessonIds.length} leçon${unit.lessonIds.length > 1 ? 's' : ''} · 5 à 7 minutes · hors-ligne`}
        </p>
      </div>

      {!isReviewUnit(unit) && unit.image && (
        <div className="card overflow-hidden !p-0">
          <img
            src={unit.image}
            alt={unitTitle(unit, LESSONS_BY_ID)}
            className="h-40 w-full object-cover"
          />
          {unit.example && (
            <div className="p-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-stone-400">
                Exemple du quotidien
              </p>
              <p className="text-sm font-semibold text-stone-900">{unit.example.en}</p>
              <p className="text-xs text-stone-500">{unit.example.fr}</p>
            </div>
          )}
        </div>
      )}

      {!unlocked ? (
        <div className="card space-y-3 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-stone-100 text-stone-500">
            <Lock size={26} />
          </span>
          <p className="text-sm font-bold text-stone-900">Chapitre encore fermé</p>
          <p className="text-sm text-stone-500">
            Termine le chapitre {requiredNumber} à 80 % pour ouvrir « {chapter.title} ».
          </p>
          <Link to="/parcours" className="btn-primary w-full">
            Retour au parcours
          </Link>
          {required && (
            <p className="text-xs text-stone-400">Chapitre requis : {required.title}</p>
          )}
        </div>
      ) : isReviewUnit(unit) ? (
        <div className="card space-y-3 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700">
            <Repeat size={26} />
          </span>
          <p className="text-sm font-bold text-stone-900">Réviser ce chapitre</p>
          <p className="text-sm text-stone-500">
            10 cartes parmi celles du chapitre, choisies par la répétition espacée.
          </p>
          <Link to="/review" className="btn-primary w-full">
            Commencer la révision
          </Link>
        </div>
      ) : !open ? (
        <div className="card space-y-3 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700">
            <Crown size={26} />
          </span>
          <p className="text-sm font-bold text-stone-900">Unité incluse dans l’abonnement</p>
          <p className="text-sm text-stone-500">
            {formatFcfa(SUBSCRIPTION_PRICE_FCFA)} par mois : tous les chapitres, les modules
            métiers et les outils, hors-ligne.
          </p>
          <Link to="/packs" className="btn-primary w-full">
            <Crown size={16} /> S’abonner
          </Link>
        </div>
      ) : (
        <>
          <div className="card divide-y divide-stone-100 !p-0">
            {unitLessons(unit, LESSONS_BY_ID).map((lesson) => {
              const done = store.isLessonDone(lesson.id);
              const lessonOpen = store.isLessonUnlocked(lesson);
              return (
                <Link
                  key={lesson.id}
                  to={`/lesson/${lesson.id}`}
                  className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-sand-100"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      done
                        ? 'bg-success-600 text-white'
                        : lessonOpen
                          ? 'bg-brand-50 text-brand-700'
                          : 'bg-stone-100 text-stone-400'
                    }`}
                  >
                    {done ? <Check size={16} /> : lessonOpen ? lesson.order : <Lock size={14} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-semibold ${
                        lessonOpen ? 'text-stone-900' : 'text-stone-400'
                      }`}
                    >
                      {lesson.title}
                    </p>
                    <p className="text-xs text-stone-400">{lesson.durationMin} min</p>
                  </div>
                  <ChevronRight size={18} className="shrink-0 text-stone-300" />
                </Link>
              );
            })}
          </div>

          {/* Activités rattachées à l'unité (modules existants, pas de doublon) */}
          {(unit.soundId || unit.listenId) && (
            <div className="card space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
                Pour aller plus loin
              </p>
              {unit.soundId && (
                <Link
                  to={`/sound/${unit.soundId}`}
                  className="flex items-center gap-2 text-sm font-semibold text-brand-700"
                >
                  <Ear size={16} /> Travailler le son de l’unité
                  <ChevronRight size={16} className="ml-auto text-stone-300" />
                </Link>
              )}
              {unit.listenId && (
                <Link
                  to={`/listening/${unit.listenId}`}
                  className="flex items-center gap-2 text-sm font-semibold text-brand-700"
                >
                  <Headphones size={16} /> Écouter le dialogue associé
                  <ChevronRight size={16} className="ml-auto text-stone-300" />
                </Link>
              )}
            </div>
          )}

          <Link
            to={nextTo}
            className="btn-outline flex w-full items-center justify-center gap-1"
          >
            {nextInChapter ? 'Unité suivante' : 'Test du chapitre'} <ArrowRight size={16} />
          </Link>
        </>
      )}
    </div>
  );
}
