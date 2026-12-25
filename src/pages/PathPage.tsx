import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Crown,
  Ear,
  FileText,
  Gift,
  Lock,
  Repeat,
  Sparkles,
  Trophy,
  Wallet,
} from 'lucide-react';
import { CHAPTERS, CHAPTERS_BY_ID, chapterForPlacement } from '../data/curriculum';
import { soundsForChapter } from '../data/sounds';
import { FICHE_STATUS_LABEL, ficheStatus } from '../lib/soundFiches';
import { LESSONS_BY_ID } from '../data/lessons';
import { store, useMboka } from '../lib/store';
import {
  chapterStats,
  chapterUnlocked,
  currentChapter,
  isReviewUnit,
  nextUnit,
  requiredChapter,
  unitDone,
  unitTitle,
  unitUnlocked,
} from '../lib/curriculum';
import { formatFcfa, SUBSCRIPTION_PRICE_FCFA } from '../lib/subscription';

/**
 * Le parcours visible : 12 chapitres (généraux, métiers, maîtrise), des unités
 * courtes, une progression qui
 * se débloque à 80 % du chapitre précédent. Aucun contenu n'est retiré : les
 * leçons s'ouvrent aussi par les écrans Packs / Grammaire.
 */
export default function PathPage() {
  useMboka();
  const isDone = (id: string) => store.isLessonDone(id);
  const isPassed = (id: string) => store.isChapterPassed(id);
  const subscribed = store.hasActiveSubscription();
  // Test de niveau : le chapitre de placement ouvre la chaîne et devient le
  // chapitre courant (au lieu de renvoyer l'apprenant au chapitre 1).
  const startChapterId = store.progress.placement
    ? chapterForPlacement(store.progress.placement.level)
    : undefined;
  const current = currentChapter(CHAPTERS, LESSONS_BY_ID, isDone, isPassed, startChapterId);
  const [openId, setOpenId] = useState(current.id);

  // Chapitre gratuit « Vie pratique » (c13) épinglé en haut : visible sans
  // faire défiler les 14 chapitres. On ne le DÉPLACE pas dans la liste —
  // cela renuméroterait tout le parcours et déplacerait le chapitre de
  // placement A2/B1. C'est un raccourci, avec son numéro et son ordre intacts.
  const vieChapter = CHAPTERS_BY_ID.c13;
  const vieStats = chapterStats(vieChapter, LESSONS_BY_ID, isDone);
  const vieNext = nextUnit(vieChapter, LESSONS_BY_ID, isDone);
  const vieUnlocked = chapterUnlocked(
    vieChapter,
    CHAPTERS,
    LESSONS_BY_ID,
    isDone,
    isPassed,
    startChapterId,
  );
  const vieFirstUnit = vieChapter.units.find((u) => !isReviewUnit(u));
  const vieTo =
    vieUnlocked && vieNext
      ? `/parcours/${vieChapter.id}/${vieNext.id}`
      : vieUnlocked
        ? `/parcours/${vieChapter.id}/test`
        : `/parcours/${vieChapter.id}/${vieFirstUnit?.id ?? ''}`;

  const forkChapter = CHAPTERS[1];
  const forkOpen =
    forkChapter && chapterStats(forkChapter, LESSONS_BY_ID, isDone).percent >= 80;

  return (
    <div className="space-y-4 p-4 pt-6">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">Mon parcours</h1>
        <p className="text-sm text-stone-500">
          Unités de 5 à 7 minutes, hors-ligne. Le chapitre 1 est gratuit pour toujours ; les
          suivants s’ouvrent avec l’abonnement.
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          <Link
            to="/certificats"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-800"
          >
            <Award size={13} /> Mes certificats
          </Link>
          <Link
            to="/metiers"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-800"
          >
            <Briefcase size={13} /> Parcours métiers
          </Link>
          <Link
            to="/parcours/c13/c13-plus"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-800"
          >
            <FileText size={13} /> Vie pratique
          </Link>
          <Link
            to="/parcours/c14/c14-plus"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-800"
          >
            <Wallet size={13} /> Argent &amp; sécurité
          </Link>
        </div>
      </div>

      {/* Test de niveau : positionne, ne verrouille jamais */}
      {!store.progress.placement && (
        <Link to="/placement" className="card flex items-center gap-3 !bg-brand-50/70 !ring-brand-200">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white">
            <Sparkles size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-stone-900">Déjà des bases ?</p>
            <p className="text-xs text-stone-500">
              12 questions, 3 minutes : on te place au bon chapitre.
            </p>
          </div>
          <ChevronRight size={18} className="shrink-0 text-brand-600" />
        </Link>
      )}

      {/* Chapitre gratuit épinglé : les démarches du quotidien, sans défilement */}
      <Link to={vieTo} className="card block !bg-teal-50/70 !ring-teal-200">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wide text-teal-700">
              Gratuit · Chapitre 13 · {vieChapter.level}
            </p>
            <p className="text-base font-extrabold text-stone-900">{vieChapter.title}</p>
            <p className="text-xs text-stone-500">
              {vieUnlocked
                ? vieNext
                  ? `Prochaine unité : ${unitTitle(vieNext, LESSONS_BY_ID)}`
                  : 'Chapitre terminé — passe son test.'
                : 'Termine le chapitre 1 à 80 % pour l’ouvrir.'}
            </p>
          </div>
          {vieUnlocked ? (
            <FileText size={20} className="shrink-0 text-teal-700" />
          ) : (
            <Lock size={16} className="shrink-0 text-stone-400" />
          )}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-sand-200">
            <div
              className="h-2 rounded-full bg-teal-700 transition-all"
              style={{ width: `${vieStats.percent}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-stone-500">
            {vieStats.done}/{vieStats.total}
          </span>
          <ChevronRight size={16} className="shrink-0 text-teal-700" />
        </div>
      </Link>

      {CHAPTERS.map((chapter, chapterIndex) => {
        const stats = chapterStats(chapter, LESSONS_BY_ID, isDone);
        const unlocked = chapterUnlocked(
          chapter,
          CHAPTERS,
          LESSONS_BY_ID,
          isDone,
          isPassed,
          startChapterId,
        );
        const expanded = openId === chapter.id && unlocked;
        const isCurrent = chapter.id === current.id;
        const next = nextUnit(chapter, LESSONS_BY_ID, isDone);
        const required = requiredChapter(chapter, CHAPTERS);
        const requiredNumber = required ? CHAPTERS.findIndex((c) => c.id === required.id) + 1 : 0;

        return (
          <div
            key={chapter.id}
            className={`card overflow-hidden !p-0 ${unlocked ? '' : 'opacity-70'} ${
              isCurrent ? '!ring-brand-300' : ''
            }`}
          >
            <button
              type="button"
              onClick={() => unlocked && setOpenId(expanded ? '' : chapter.id)}
              className="w-full text-left"
              aria-expanded={expanded}
            >
              <div className="p-4" style={{ borderLeft: `4px solid ${chapter.color}` }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-stone-400">
                      Chapitre {chapterIndex + 1} · {chapter.level}
                      {isCurrent ? ' · en cours' : ''}
                    </p>
                    <h2 className="text-lg font-extrabold text-stone-900">{chapter.title}</h2>
                    <p className="text-xs text-stone-500">{chapter.subtitle}</p>
                    {chapter.image && (
                      <div className="mt-2 flex items-center gap-2">
                        <img
                          src={chapter.image}
                          alt=""
                          loading="lazy"
                          className="h-12 w-16 shrink-0 rounded-lg object-cover ring-1 ring-sand-200"
                        />
                        {chapter.example && (
                          <p className="text-[11px] leading-snug text-stone-500">
                            <span className="font-semibold text-stone-700">Au quotidien :</span>{' '}
                            « {chapter.example.en} » — {chapter.example.fr}
                          </p>
                        )}
                      </div>
                    )}
                    {chapter.id === startChapterId && (
                      <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                        <Compass size={11} /> Ton point de départ (test de niveau)
                      </p>
                    )}
                  </div>
                  <span
                    className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      chapter.access === 'free'
                        ? 'bg-success-600/10 text-success-700'
                        : 'bg-brand-50 text-brand-700'
                    }`}
                  >
                    {chapter.access === 'free' ? <Gift size={12} /> : <Crown size={12} />}
                    {chapter.access === 'free' ? 'Gratuit' : 'Abonné'}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-sand-200">
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{ width: `${stats.percent}%`, background: chapter.color }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-stone-500">
                    {stats.done}/{stats.total}
                  </span>
                  {unlocked && (
                    <ChevronDown
                      size={16}
                      className={`shrink-0 text-stone-400 transition-transform ${
                        expanded ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </div>

                {unlocked && !expanded && next && (
                  <p className="mt-2 text-xs text-stone-500">
                    Prochaine unité : <span className="font-semibold">{unitTitle(next, LESSONS_BY_ID)}</span>
                  </p>
                )}
              </div>
            </button>

            {expanded && (
              <div className="border-t border-stone-100">
                {stats.percent === 100 && (
                  <div className="flex items-center gap-2 bg-success-600/10 px-4 py-3 text-sm font-bold text-success-700">
                    <Trophy size={18} /> Chapitre terminé — bravo !
                  </div>
                )}

                {chapter.units.map((unit, unitIndex) => {
                  const done = unitDone(unit, LESSONS_BY_ID, isDone);
                  const review = isReviewUnit(unit);
                  const open = unitUnlocked(
                    unit,
                    chapter,
                    LESSONS_BY_ID,
                    (lesson) => store.isLessonUnlocked(lesson),
                    subscribed,
                  );
                  const to = review
                    ? '/review'
                    : open
                      ? `/parcours/${chapter.id}/${unit.id}`
                      : '/packs';

                  return (
                    <Link
                      key={unit.id}
                      to={to}
                      className="flex items-center gap-3 border-b border-stone-100 px-4 py-3 last:border-0 transition hover:bg-sand-100"
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          done
                            ? 'bg-success-600 text-white'
                            : review
                              ? 'bg-brand-50 text-brand-700'
                              : 'bg-stone-100 text-stone-500'
                        }`}
                      >
                        {done ? (
                          <Check size={16} />
                        ) : review ? (
                          <Repeat size={15} />
                        ) : (
                          unitIndex + 1
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-sm font-semibold ${
                            open ? 'text-stone-900' : 'text-stone-400'
                          }`}
                        >
                          {unitTitle(unit, LESSONS_BY_ID)}
                        </p>
                        <p className="text-xs text-stone-400">
                          {review
                            ? 'Session de révision (répétition espacée)'
                            : `${unit.lessonIds.length} leçon${unit.lessonIds.length > 1 ? 's' : ''}`}
                        </p>
                      </div>
                      {open ? (
                        <ChevronRight size={18} className="shrink-0 text-stone-300" />
                      ) : (
                        <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-brand-700">
                          <Lock size={13} /> S’abonner
                        </span>
                      )}
                    </Link>
                  );
                })}

                {/* Fiches « Sons difficiles » rattachées à ce chapitre (1 ou 2) */}
                {soundsForChapter(chapter.id).length > 0 && (
                  <div className="border-t border-stone-100 px-4 py-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-stone-400">
                      <Ear size={13} /> Sons difficiles du chapitre
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {soundsForChapter(chapter.id).map((f) => {
                        const st = ficheStatus(store.progress, f.id);
                        return (
                          <Link
                            key={f.id}
                            to={`/sound/${f.id}`}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 transition ${
                              st === 'mastered'
                                ? 'bg-success-50 text-success-700 ring-success-200'
                                : st === 'doing'
                                  ? 'bg-amber-50 text-amber-800 ring-amber-200'
                                  : 'bg-brand-50 text-brand-800 ring-brand-200'
                            }`}
                            title={`${f.title} — ${FICHE_STATUS_LABEL[st]}`}
                          >
                            {st === 'mastered' ? '✓ ' : ''}
                            {f.title}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 px-4 py-3">
                  <Link to={`/parcours/${chapter.id}/test`} className="btn-outline flex-1 !py-2 text-xs">
                    <Trophy size={14} /> Test du chapitre
                  </Link>
                  <Link to="/review" className="btn-ghost flex-1 !py-2 text-xs">
                    <Repeat size={14} /> Réviser
                  </Link>
                </div>
              </div>
            )}

            {!unlocked && (
              <div className="border-t border-stone-100 px-4 py-3">
                <p className="flex items-center gap-1.5 text-xs text-stone-500">
                  <Lock size={13} />
                  Termine le chapitre {requiredNumber} à 80 % (ou réussis son test) pour ouvrir
                  celui-ci.
                </p>
              </div>
            )}
          </div>
        );
      })}

      {/* Bifurcation métier : ouverte à 80 % du chapitre 2 */}
      {forkOpen && (
        <Link to="/metiers" className="card flex items-center gap-3 !bg-brand-50/70 !ring-brand-200">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white">
            <Briefcase size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-stone-900">Ton métier en anglais</p>
            <p className="text-xs text-stone-500">
              5 parcours complets (chauffeur, sécurité, hôtellerie, aéroport &amp; tourisme, vente
              &amp; relation client) — chapitres 7 à 11, inclus dans l’abonnement.
            </p>
          </div>
          <ChevronRight size={18} className="shrink-0 text-brand-600" />
        </Link>
      )}

      {!subscribed && (
        <Link to="/packs" className="btn-primary w-full">
          <Crown size={16} /> Débloquer les chapitres 2 à {CHAPTERS.length} —{' '}
          {formatFcfa(SUBSCRIPTION_PRICE_FCFA)}/mois
        </Link>
      )}
    </div>
  );
}
